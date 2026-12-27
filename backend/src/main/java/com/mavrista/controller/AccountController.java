package com.mavrista.controller;

import com.mavrista.dto.AccountOverviewDto;
import com.mavrista.dto.AccountProfileUpdateRequest;
import com.mavrista.dto.DeletionRequestDto;
import com.mavrista.dto.MessageResponse;
import com.mavrista.dto.PasswordUpdateRequest;
import com.mavrista.dto.UserSessionDto;
import com.mavrista.security.CookieUtil;
import com.mavrista.service.AccountManagementService;
import com.mavrista.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/account")
@PreAuthorize("isAuthenticated()")
public class AccountController {

    @Autowired
    private AccountManagementService accountService;

    @GetMapping("/overview")
    public ResponseEntity<AccountOverviewDto> getOverview(Authentication auth, HttpServletRequest req) {
        String rawRefresh = CookieUtil.extractCookie(req, CookieUtil.REFRESH_COOKIE);
        return ResponseEntity.ok(accountService.getOverview(auth.getName(), rawRefresh));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserSessionDto> updateProfile(
            @Valid @RequestBody AccountProfileUpdateRequest reqBody,
            Authentication auth,
            HttpServletRequest req) {
        return ResponseEntity.ok(accountService.updateProfile(auth.getName(), reqBody, AuditService.extractIp(req)));
    }

    @PostMapping("/password")
    public ResponseEntity<MessageResponse> updatePassword(
            @Valid @RequestBody PasswordUpdateRequest reqBody,
            Authentication auth,
            HttpServletRequest req,
            HttpServletResponse res) {
        accountService.updatePassword(auth.getName(), reqBody, AuditService.extractIp(req));
        CookieUtil.clearAuthCookies(req, res);
        return ResponseEntity.ok(new MessageResponse("Password updated. Please sign in again on active devices."));
    }

    @DeleteMapping("/sessions/{sessionId}")
    public ResponseEntity<MessageResponse> revokeSession(
            @PathVariable String sessionId,
            Authentication auth,
            HttpServletRequest req) {
        accountService.revokeSession(auth.getName(), sessionId, AuditService.extractIp(req));
        return ResponseEntity.ok(new MessageResponse("Session revoked."));
    }

    @PostMapping("/sessions/revoke-others")
    public ResponseEntity<MessageResponse> revokeOtherSessions(Authentication auth, HttpServletRequest req) {
        String rawRefresh = CookieUtil.extractCookie(req, CookieUtil.REFRESH_COOKIE);
        accountService.revokeOtherSessions(auth.getName(), rawRefresh, AuditService.extractIp(req));
        return ResponseEntity.ok(new MessageResponse("All other sessions have been signed out."));
    }

    @PostMapping("/deletion-request")
    public ResponseEntity<UserSessionDto> requestDeletion(
            @Valid @RequestBody DeletionRequestDto reqBody,
            Authentication auth,
            HttpServletRequest req) {
        return ResponseEntity.ok(accountService.requestDeletion(auth.getName(), reqBody, AuditService.extractIp(req)));
    }
}
