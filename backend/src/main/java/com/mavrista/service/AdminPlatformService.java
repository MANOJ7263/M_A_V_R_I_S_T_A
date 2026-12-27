package com.mavrista.service;

import com.mavrista.dto.PageResponse;
import com.mavrista.dto.TrainerDtos;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.AppErrorLog;
import com.mavrista.model.Role;
import com.mavrista.model.RoleName;
import com.mavrista.model.User;
import com.mavrista.repository.AppErrorLogRepository;
import com.mavrista.repository.RoleRepository;
import com.mavrista.repository.UserRepository;
import com.zaxxer.hikari.HikariDataSource;
import com.zaxxer.hikari.HikariPoolMXBean;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import javax.sql.DataSource;
import java.lang.management.ManagementFactory;
import java.time.Duration;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

@Service
public class AdminPlatformService {

    public record SystemHealthDto(
            String databaseStatus,
            long totalUsers,
            long uptimeSeconds,
            long usedMemoryMb,
            long maxMemoryMb,
            int availableProcessors,
            int activeThreads,
            int dbPoolActive,
            int dbPoolIdle,
            int dbPoolTotal,
            long totalApiRequests,
            long serverErrors5xx,
            long clientErrors4xx,
            double avgLatencyMs,
            long p95LatencyMs,
            long openErrorCount,
            long criticalErrorCount,
            long investigatingErrorCount,
            List<AppMetricsRegistry.SlowEndpointSample> slowOrFailedRequests
    ) {}

    public record AppErrorLogDto(
            String id,
            String source,
            String severity,
            String status,
            String endpoint,
            String httpMethod,
            Integer httpStatus,
            String exceptionType,
            String message,
            String stackTrace,
            String userEmail,
            int occurrenceCount,
            String resolutionNote,
            String resolvedBy,
            Instant firstSeenAt,
            Instant lastSeenAt,
            Instant resolvedAt
    ) {
        public static AppErrorLogDto from(AppErrorLog e) {
            return new AppErrorLogDto(
                    e.getId(), e.getSource(), e.getSeverity(), e.getStatus(), e.getEndpoint(),
                    e.getHttpMethod(), e.getHttpStatus(), e.getExceptionType(), e.getMessage(),
                    e.getStackTrace(), e.getUserEmail(), e.getOccurrenceCount(), e.getResolutionNote(),
                    e.getResolvedBy(), e.getFirstSeenAt(), e.getLastSeenAt(), e.getResolvedAt()
            );
        }
    }

    @Autowired private UserRepository userRepository;
    @Autowired private RoleRepository roleRepository;
    @Autowired private AppErrorLogRepository errorLogRepository;
    @Autowired private AppMetricsRegistry metricsRegistry;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private RefreshTokenService refreshTokenService;
    @Autowired private AuditService auditService;
    @Autowired(required = false) private DataSource dataSource;

    @Transactional(readOnly = true)
    public SystemHealthDto getSystemHealth() {
        String dbStatus = "UP";
        long totalUsers = 0;
        try {
            totalUsers = userRepository.count();
        } catch (Exception ex) {
            dbStatus = "DOWN";
        }

        int dbActive = 0;
        int dbIdle = 0;
        int dbTotal = 0;
        if (dataSource instanceof HikariDataSource hikari) {
            HikariPoolMXBean mxBean = hikari.getHikariPoolMXBean();
            if (mxBean != null) {
                dbActive = mxBean.getActiveConnections();
                dbIdle = mxBean.getIdleConnections();
                dbTotal = mxBean.getTotalConnections();
            }
        }

        Runtime rt = Runtime.getRuntime();
        long usedMb = (rt.totalMemory() - rt.freeMemory()) / (1024 * 1024);
        long maxMb = rt.maxMemory() / (1024 * 1024);
        int threads = ManagementFactory.getThreadMXBean().getThreadCount();
        long uptime = Duration.between(metricsRegistry.getStartedAt(), Instant.now()).getSeconds();

        long openErrors = errorLogRepository.countByStatusNot("RESOLVED");
        long criticalErrors = errorLogRepository.countBySeverityAndStatusNot("CRITICAL", "RESOLVED");
        long investigating = errorLogRepository.searchErrors("INVESTIGATING", null, null, null, PageRequest.of(0, 1)).getTotalElements();

        return new SystemHealthDto(
                dbStatus,
                totalUsers,
                uptime,
                usedMb,
                maxMb,
                rt.availableProcessors(),
                threads,
                dbActive,
                dbIdle,
                dbTotal,
                metricsRegistry.getTotalRequests(),
                metricsRegistry.getServerErrors5xx(),
                metricsRegistry.getClientErrors4xx(),
                metricsRegistry.getAverageLatencyMs(),
                metricsRegistry.getP95LatencyMs(),
                openErrors,
                criticalErrors,
                investigating,
                metricsRegistry.getRecentSlowOrFailedSamples()
        );
    }

    @Transactional(readOnly = true)
    public PageResponse<AppErrorLogDto> listErrors(String status, String severity, String source, String search, int page, int size) {
        String st = normalizeFilter(status);
        String sev = normalizeFilter(severity);
        String src = normalizeFilter(source);
        String q = (search != null && !search.isBlank()) ? search.trim() : null;

        Page<AppErrorLog> p = errorLogRepository.searchErrors(st, sev, src, q, PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100)));
        return PageResponse.from(p.map(AppErrorLogDto::from));
    }

    @Transactional
    public AppErrorLogDto updateErrorStatus(String id, String rawStatus, String note, String actorEmail, String actorRoles, String ip) {
        AppErrorLog log = errorLogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Error alert not found."));
        String nextStatus = rawStatus != null ? rawStatus.trim().toUpperCase(Locale.ROOT) : "";
        if (!Set.of("OPEN", "INVESTIGATING", "RESOLVED").contains(nextStatus)) {
            throw new BadRequestException("Invalid status. Use OPEN, INVESTIGATING, or RESOLVED.");
        }
        log.setStatus(nextStatus);
        log.setResolutionNote(note != null ? note.trim() : log.getResolutionNote());
        if ("RESOLVED".equals(nextStatus)) {
            log.setResolvedAt(Instant.now());
            log.setResolvedBy(actorEmail);
        } else {
            log.setResolvedAt(null);
            log.setResolvedBy(null);
        }
        AppErrorLog saved = errorLogRepository.save(log);
        auditService.log(actorEmail, actorRoles, "ERROR_LOG_UPDATED", "AppErrorLog", saved.getId(),
                "Status -> " + nextStatus, ip);
        return AppErrorLogDto.from(saved);
    }

    @Transactional
    public long clearResolvedErrors(String actorEmail, String actorRoles, String ip) {
        long deleted = errorLogRepository.deleteByStatus("RESOLVED");
        auditService.log(actorEmail, actorRoles, "RESOLVED_ERRORS_CLEARED", "AppErrorLog", null,
                "Deleted " + deleted + " resolved entries", ip);
        return deleted;
    }

    // ── Admin-Only Trainer Authorization Management ──

    @Transactional(readOnly = true)
    public List<TrainerDtos.TrainerSummaryDto> listTrainersAndStaff() {
        return userRepository.findAllWithStaffUsername().stream()
                .map(TrainerDtos.TrainerSummaryDto::from)
                .toList();
    }

    @Transactional
    public TrainerDtos.TrainerSummaryDto createTrainer(TrainerDtos.CreateTrainerRequest req,
                                                       String actorEmail, String actorRoles, String ip) {
        String desiredUsername = req.getUsername().trim();
        for (User existing : userRepository.findAllWithStaffUsername()) {
            if (Objects.equals(desiredUsername, existing.getStaffUsername())) {
                throw new BadRequestException("Trainer username already exists.");
            }
        }

        String internalEmail = "trainer." + UUID.randomUUID().toString().replace("-", "").substring(0, 10) + "@mavrista.internal";
        String[] parts = splitName(req.getDisplayName());
        User trainer = new User(internalEmail, passwordEncoder.encode(req.getPassword()), parts[0], parts[1]);
        trainer.setStaffUsername(desiredUsername);
        trainer.setStaticAccount(false);
        trainer.setEmailVerified(true);
        trainer.setTermsAccepted(true);
        trainer.setActive(true);

        Role trainerRole = roleRepository.findByName(RoleName.ROLE_TRAINER.name())
                .orElseThrow(() -> new IllegalStateException("ROLE_TRAINER not initialized."));
        trainer.setRoles(new HashSet<>(Set.of(trainerRole)));

        User saved = userRepository.save(trainer);
        auditService.log(actorEmail, actorRoles, "TRAINER_ACCOUNT_CREATED", "User", saved.getId(),
                "Created trainer ID: " + desiredUsername, ip);
        return TrainerDtos.TrainerSummaryDto.from(saved);
    }

    @Transactional
    public TrainerDtos.TrainerSummaryDto toggleTrainerStatus(String userId, boolean active,
                                                             String actorEmail, String actorRoles, String ip) {
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Trainer account not found."));
        boolean isSuperAdmin = target.getRoles().stream().anyMatch(r -> "ROLE_SUPER_ADMIN".equals(r.getName()));
        if (isSuperAdmin && !active) {
            throw new BadRequestException("Primary Admin account cannot be deactivated.");
        }
        target.setActive(active);
        User saved = userRepository.save(target);
        if (!active) {
            refreshTokenService.revokeAllForUser(saved);
        }
        auditService.log(actorEmail, actorRoles, "TRAINER_STATUS_CHANGED", "User", saved.getId(),
                "Username=" + saved.getStaffUsername() + " active=" + active, ip);
        return TrainerDtos.TrainerSummaryDto.from(saved);
    }

    @Transactional
    public TrainerDtos.TrainerSummaryDto resetTrainerPassword(String userId, String newPassword,
                                                              String actorEmail, String actorRoles, String ip) {
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Trainer account not found."));
        boolean isSuperAdmin = target.getRoles().stream().anyMatch(r -> "ROLE_SUPER_ADMIN".equals(r.getName()));
        if (isSuperAdmin) {
            throw new BadRequestException("Static Admin credentials cannot be altered here.");
        }
        target.setPasswordHash(passwordEncoder.encode(newPassword));
        target.setFailedLoginAttempts(0);
        target.setLockedUntil(null);
        User saved = userRepository.save(target);
        refreshTokenService.revokeAllForUser(saved);
        auditService.log(actorEmail, actorRoles, "TRAINER_PASSWORD_RESET", "User", saved.getId(),
                "Password reset for trainer " + saved.getStaffUsername(), ip);
        return TrainerDtos.TrainerSummaryDto.from(saved);
    }

    @Transactional
    public void removeTrainer(String userId, String actorEmail, String actorRoles, String ip) {
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Trainer account not found."));
        boolean isSuperAdmin = target.getRoles().stream().anyMatch(r -> "ROLE_SUPER_ADMIN".equals(r.getName()));
        if (isSuperAdmin || target.isStaticAccount()) {
            throw new BadRequestException("Static Admin/Trainer accounts cannot be deleted. You may deactivate a static trainer instead.");
        }
        refreshTokenService.revokeAllForUser(target);
        String uname = target.getStaffUsername();
        try {
            userRepository.delete(target);
            userRepository.flush();
        } catch (Exception fkEx) {
            // Preserve historical records referencing this user by deactivating & stripping staff credentials
            target.setActive(false);
            target.setStaffUsername(null);
            target.setRoles(new HashSet<>());
            userRepository.save(target);
        }
        auditService.log(actorEmail, actorRoles, "TRAINER_ACCOUNT_REMOVED", "User", userId,
                "Removed trainer ID: " + uname, ip);
    }

    private String normalizeFilter(String val) {
        return (val != null && !val.isBlank() && !"ALL".equalsIgnoreCase(val))
                ? val.trim().toUpperCase(Locale.ROOT)
                : null;
    }

    private String[] splitName(String displayName) {
        String clean = displayName.trim().replaceAll("\\s+", " ");
        int idx = clean.indexOf(' ');
        if (idx > 0) {
            return new String[]{clean.substring(0, idx), clean.substring(idx + 1)};
        }
        return new String[]{clean, "Trainer"};
    }
}
