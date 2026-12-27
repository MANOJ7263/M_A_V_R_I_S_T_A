package com.mavrista.service;

import com.mavrista.dto.AccountOverviewDto;
import com.mavrista.dto.AccountProfileUpdateRequest;
import com.mavrista.dto.DeletionRequestDto;
import com.mavrista.dto.LoginHistoryDto;
import com.mavrista.dto.PasswordUpdateRequest;
import com.mavrista.dto.SessionSummaryDto;
import com.mavrista.dto.UserSessionDto;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.RefreshToken;
import com.mavrista.model.User;
import com.mavrista.repository.LoginHistoryRepository;
import com.mavrista.repository.RefreshTokenRepository;
import com.mavrista.repository.StudentProfileRepository;
import com.mavrista.repository.UserRepository;
import com.mavrista.security.TokenHashUtil;
import com.mavrista.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.List;

@Service
public class AccountManagementService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentProfileRepository studentProfileRepository;

    @Autowired
    private RefreshTokenService refreshTokenService;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private LoginHistoryRepository loginHistoryRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private AuditService auditService;

    @Transactional(readOnly = true)
    public AccountOverviewDto getOverview(String email, String currentRawRefreshToken) {
        User user = findUserByEmailOrThrow(email);
        UserDetailsImpl ud = UserDetailsImpl.build(user);
        boolean profileCompleted = studentProfileRepository.findByUserId(user.getId()).isPresent();
        List<SessionSummaryDto> sessions = refreshTokenService.listActiveSessions(user.getId(), currentRawRefreshToken);
        List<LoginHistoryDto> history = loginHistoryRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId(), PageRequest.of(0, 20))
                .getContent()
                .stream()
                .map(LoginHistoryDto::from)
                .toList();

        return new AccountOverviewDto(UserSessionDto.from(ud, profileCompleted), sessions, history);
    }

    @Transactional
    public UserSessionDto updateProfile(String email, AccountProfileUpdateRequest req, String ip) {
        User user = findUserByEmailOrThrow(email);
        user.setFirstName(req.getFirstName().trim());
        user.setLastName(req.getLastName().trim());
        user.setMobileNumber(req.getMobileNumber() != null && !req.getMobileNumber().isBlank()
                ? req.getMobileNumber().trim()
                : null);

        User saved = userRepository.save(user);
        UserDetailsImpl ud = UserDetailsImpl.build(saved);
        boolean profileCompleted = studentProfileRepository.findByUserId(saved.getId()).isPresent();

        auditService.log(saved.getEmail(), String.join(",", ud.getRoleNames()), "ACCOUNT_PROFILE_UPDATED",
                "User", saved.getId(), "Updated profile name/mobile", ip);
        return UserSessionDto.from(ud, profileCompleted);
    }

    @Transactional
    public void updatePassword(String email, PasswordUpdateRequest req, String ip) {
        User user = findUserByEmailOrThrow(email);
        if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        if (!req.getNewPassword().equals(req.getConfirmPassword())) {
            throw new BadRequestException("New password and confirm password do not match.");
        }
        user.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);
        refreshTokenService.revokeAllForUser(user);

        UserDetailsImpl ud = UserDetailsImpl.build(user);
        auditService.log(user.getEmail(), String.join(",", ud.getRoleNames()), "PASSWORD_UPDATED",
                "User", user.getId(), "Password updated and active refresh sessions revoked", ip);
    }

    @Transactional
    public void revokeSession(String email, String sessionId, String ip) {
        User user = findUserByEmailOrThrow(email);
        refreshTokenService.revokeSessionById(sessionId, user);
        auditService.log(user.getEmail(), "USER", "SESSION_REVOKED", "RefreshToken", sessionId,
                "User revoked session", ip);
    }

    @Transactional
    public void revokeOtherSessions(String email, String currentRawRefreshToken, String ip) {
        User user = findUserByEmailOrThrow(email);
        String currentHash = (currentRawRefreshToken != null && !currentRawRefreshToken.isBlank())
                ? TokenHashUtil.sha256(currentRawRefreshToken)
                : null;
        List<RefreshToken> active = refreshTokenRepository
                .findByUserIdAndRevokedFalseAndExpiresAtAfterOrderByCreatedAtDesc(user.getId(), Instant.now());
        for (RefreshToken rt : active) {
            if (currentHash == null || !currentHash.equals(rt.getTokenHash())) {
                rt.setRevoked(true);
                refreshTokenRepository.save(rt);
            }
        }
        auditService.log(user.getEmail(), "USER", "OTHER_SESSIONS_REVOKED", "User", user.getId(),
                "Revoked all other sessions", ip);
    }

    @Transactional
    public UserSessionDto requestDeletion(String email, DeletionRequestDto req, String ip) {
        User user = findUserByEmailOrThrow(email);
        if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password verification failed.");
        }
        user.setDeletionRequestedAt(Instant.now());
        user.setDeletionReason(req.getReason() != null ? req.getReason().trim() : null);
        User saved = userRepository.save(user);

        notificationService.notifyAdmins(
                "Account Deletion Request",
                saved.getEmail() + " requested account deletion.",
                "SECURITY",
                "/portal/security"
        );
        auditService.log(saved.getEmail(), "USER", "ACCOUNT_DELETION_REQUESTED", "User", saved.getId(),
                "Submitted account deletion request", ip);

        UserDetailsImpl ud = UserDetailsImpl.build(saved);
        boolean profileCompleted = studentProfileRepository.findByUserId(saved.getId()).isPresent();
        return UserSessionDto.from(ud, profileCompleted);
    }

    private User findUserByEmailOrThrow(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
    }
}
