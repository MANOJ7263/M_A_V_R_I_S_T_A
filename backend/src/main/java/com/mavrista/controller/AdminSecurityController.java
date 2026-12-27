package com.mavrista.controller;

import com.mavrista.dto.AdminCreateUserRequest;
import com.mavrista.dto.AdminUpdateUserRolesRequest;
import com.mavrista.dto.AdminUpdateUserStatusRequest;
import com.mavrista.dto.AdminUserDto;
import com.mavrista.dto.AuditLogDto;
import com.mavrista.dto.LoginHistoryDto;
import com.mavrista.dto.PageResponse;
import com.mavrista.service.AdminSecurityService;
import com.mavrista.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/security")
public class AdminSecurityController {

    @Autowired
    private AdminSecurityService securityService;

    @GetMapping("/users")
    @PreAuthorize("hasAuthority('PERM_USER_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
    public ResponseEntity<PageResponse<AdminUserDto>> listUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String role,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {
        return ResponseEntity.ok(securityService.listUsers(search, role, page, size));
    }

    @GetMapping("/roles")
    @PreAuthorize("hasAuthority('PERM_USER_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
    public ResponseEntity<List<AdminSecurityService.RolePermissionSummary>> listRoles() {
        return ResponseEntity.ok(securityService.listRoles());
    }

    @PostMapping("/users")
    @PreAuthorize("hasAuthority('PERM_USER_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
    public ResponseEntity<AdminUserDto> createUser(
            @Valid @RequestBody AdminCreateUserRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                securityService.createUser(req, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @PatchMapping("/users/{userId}/roles")
    @PreAuthorize("hasAuthority('PERM_USER_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
    public ResponseEntity<AdminUserDto> updateUserRoles(
            @PathVariable String userId,
            @Valid @RequestBody AdminUpdateUserRolesRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                securityService.updateUserRoles(userId, req.getRoleNames(), actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @PatchMapping("/users/{userId}/status")
    @PreAuthorize("hasAuthority('PERM_USER_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
    public ResponseEntity<AdminUserDto> updateUserStatus(
            @PathVariable String userId,
            @RequestBody AdminUpdateUserStatusRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                securityService.updateUserStatus(userId, req, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @PostMapping("/users/{userId}/process-deletion")
    @PreAuthorize("hasAuthority('PERM_USER_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
    public ResponseEntity<AdminUserDto> processDeletionRequest(
            @PathVariable String userId,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                securityService.processDeletionRequest(userId, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasAuthority('PERM_AUDIT_VIEW') or hasRole('ROLE_SUPER_ADMIN')")
    public ResponseEntity<PageResponse<AuditLogDto>> listAuditLogs(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {
        return ResponseEntity.ok(securityService.listAuditLogs(search, page, size));
    }

    @GetMapping("/login-history")
    @PreAuthorize("hasAuthority('PERM_AUDIT_VIEW') or hasRole('ROLE_SUPER_ADMIN')")
    public ResponseEntity<PageResponse<LoginHistoryDto>> listLoginHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {
        return ResponseEntity.ok(securityService.listLoginHistory(page, size));
    }

    private String actorEmail(Authentication auth) {
        return auth != null ? auth.getName() : "unknown";
    }

    private String actorRoles(Authentication auth) {
        if (auth == null || auth.getAuthorities() == null) return "";
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(a -> a.startsWith("ROLE_"))
                .collect(Collectors.joining(","));
    }
}
