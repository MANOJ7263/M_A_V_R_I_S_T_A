package com.mavrista.service;

import com.mavrista.dto.AdminCreateUserRequest;
import com.mavrista.dto.AdminUpdateUserStatusRequest;
import com.mavrista.dto.AdminUserDto;
import com.mavrista.dto.AuditLogDto;
import com.mavrista.dto.LoginHistoryDto;
import com.mavrista.dto.PageResponse;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.Permission;
import com.mavrista.model.Role;
import com.mavrista.model.User;
import com.mavrista.repository.AuditLogRepository;
import com.mavrista.repository.LoginHistoryRepository;
import com.mavrista.repository.RoleRepository;
import com.mavrista.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class AdminSecurityService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired
    private LoginHistoryRepository loginHistoryRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private RefreshTokenService refreshTokenService;

    @Autowired
    private AuditService auditService;

    @Transactional(readOnly = true)
    public PageResponse<AdminUserDto> listUsers(String search, String roleName, int page, int size) {
        String s = search != null && !search.isBlank() ? search.trim() : null;
        String r = roleName != null && !roleName.isBlank() && !"ALL".equalsIgnoreCase(roleName) ? roleName.trim() : null;
        return PageResponse.from(
                userRepository.searchAdminUsers(s, r,
                                PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100),
                                        Sort.by(Sort.Direction.DESC, "createdAt")))
                        .map(AdminUserDto::from)
        );
    }

    @Transactional(readOnly = true)
    public List<RolePermissionSummary> listRoles() {
        return roleRepository.findAll().stream()
                .map(r -> new RolePermissionSummary(
                        r.getName(),
                        r.getPermissions().stream().map(Permission::getName).sorted().toList()
                ))
                .sorted((a, b) -> a.name().compareTo(b.name()))
                .toList();
    }

    @Transactional
    public AdminUserDto createUser(AdminCreateUserRequest req, String actorEmail, String actorRoles, String ip) {
        String email = req.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(email)) {
            throw new BadRequestException("An account with email '" + email + "' already exists.");
        }
        Set<Role> roles = resolveRolesOrThrow(req.getRoleNames());

        User user = new User(
                email,
                passwordEncoder.encode(req.getPassword()),
                req.getFirstName().trim(),
                req.getLastName().trim()
        );
        user.setMobileNumber(req.getMobileNumber() != null && !req.getMobileNumber().isBlank()
                ? req.getMobileNumber().trim()
                : null);
        user.setRoles(roles);
        user.setActive(true);
        user.setEmailVerified(true);
        user.setTermsAccepted(true);

        User saved = userRepository.save(user);
        auditService.log(actorEmail, actorRoles, "ADMIN_USER_CREATED", "User", saved.getId(),
                saved.getEmail() + " roles=" + req.getRoleNames(), ip);
        return AdminUserDto.from(saved);
    }

    @Transactional
    public AdminUserDto updateUserRoles(
            String userId, List<String> roleNames, String actorEmail, String actorRoles, String ip) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Set<Role> roles = resolveRolesOrThrow(roleNames);
        user.setRoles(roles);
        User saved = userRepository.save(user);
        auditService.log(actorEmail, actorRoles, "USER_ROLES_UPDATED", "User", saved.getId(),
                saved.getEmail() + " -> " + roleNames, ip);
        return AdminUserDto.from(saved);
    }

    @Transactional
    public AdminUserDto updateUserStatus(
            String userId, AdminUpdateUserStatusRequest req, String actorEmail, String actorRoles, String ip) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.getEmail().equalsIgnoreCase(actorEmail) && !req.isActive()) {
            throw new BadRequestException("You cannot deactivate your own active administrator session.");
        }
        user.setActive(req.isActive());
        if (!req.isActive()) {
            refreshTokenService.revokeAllForUser(user);
        }
        if (req.isUnlockAccount()) {
            user.setFailedLoginAttempts(0);
            user.setLockedUntil(null);
        }
        if (req.isVerifyEmail()) {
            user.setEmailVerified(true);
        }
        User saved = userRepository.save(user);
        auditService.log(actorEmail, actorRoles, "USER_STATUS_UPDATED", "User", saved.getId(),
                "active=" + saved.isActive() + ", verified=" + saved.isEmailVerified(), ip);
        return AdminUserDto.from(saved);
    }

    @Transactional
    public AdminUserDto processDeletionRequest(String userId, String actorEmail, String actorRoles, String ip) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.getEmail().equalsIgnoreCase(actorEmail)) {
            throw new BadRequestException("You cannot process deletion on your own active administrator account.");
        }
        String originalEmail = user.getEmail();
        user.setActive(false);
        user.setEmail("deleted+" + user.getId() + "@anonymized.mavrista.local");
        user.setFirstName("Deleted");
        user.setLastName("User");
        user.setMobileNumber(null);
        user.setDeletionReason("Processed by admin");
        refreshTokenService.revokeAllForUser(user);
        User saved = userRepository.save(user);

        auditService.log(actorEmail, actorRoles, "ACCOUNT_DELETION_PROCESSED", "User", saved.getId(),
                "Anonymized account formerly " + originalEmail, ip);
        return AdminUserDto.from(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<AuditLogDto> listAuditLogs(String search, int page, int size) {
        PageableHelper helper = new PageableHelper(page, size, "createdAt");
        if (search != null && !search.isBlank()) {
            String q = search.trim();
            return PageResponse.from(
                    auditLogRepository
                            .findByActorEmailContainingIgnoreCaseOrActionContainingIgnoreCaseOrEntityTypeContainingIgnoreCase(
                                    q, q, q, helper.pageRequest())
                            .map(AuditLogDto::from)
            );
        }
        return PageResponse.from(auditLogRepository.findAll(helper.pageRequest()).map(AuditLogDto::from));
    }

    @Transactional(readOnly = true)
    public PageResponse<LoginHistoryDto> listLoginHistory(int page, int size) {
        PageableHelper helper = new PageableHelper(page, size, "createdAt");
        return PageResponse.from(loginHistoryRepository.findAllByOrderByCreatedAtDesc(helper.pageRequest()).map(LoginHistoryDto::from));
    }

    private Set<Role> resolveRolesOrThrow(List<String> roleNames) {
        Set<Role> roles = new HashSet<>();
        for (String name : roleNames) {
            Role role = roleRepository.findByName(name)
                    .orElseThrow(() -> new BadRequestException("Invalid role: " + name));
            roles.add(role);
        }
        return roles;
    }

    private record PageableHelper(int page, int size, String sortField) {
        PageRequest pageRequest() {
            return PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100), Sort.by(Sort.Direction.DESC, sortField));
        }
    }

    public record RolePermissionSummary(String name, List<String> permissions) {}
}
