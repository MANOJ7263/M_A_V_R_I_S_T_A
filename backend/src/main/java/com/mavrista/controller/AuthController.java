package com.mavrista.controller;

import com.mavrista.dto.ForgotPasswordRequest;
import com.mavrista.dto.LoginRequest;
import com.mavrista.dto.MessageResponse;
import com.mavrista.dto.ResetPasswordRequest;
import com.mavrista.dto.SignupRequest;
import com.mavrista.dto.StaffOtpChallengeResponse;
import com.mavrista.dto.StaffOtpVerifyRequest;
import com.mavrista.dto.UserSessionDto;
import com.mavrista.dto.VerifyEmailRequest;
import com.mavrista.security.CookieUtil;
import com.mavrista.security.UserDetailsImpl;
import com.mavrista.service.AuditService;
import com.mavrista.service.AuthSecurityService;
import com.mavrista.service.RefreshTokenService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthSecurityService authSecurityService;

    @Autowired
    private RefreshTokenService refreshTokenService;

    @Autowired
    private AuditService auditService;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(
            @Valid @RequestBody LoginRequest loginRequest,
            HttpServletRequest req,
            HttpServletResponse res) {
        AuthSecurityService.LoginOutcome outcome = authSecurityService.login(
                loginRequest, AuditService.extractIp(req), req.getHeader("User-Agent"));
        if (outcome.otpRequired()) {
            return ResponseEntity.ok(outcome.otpChallenge());
        }
        CookieUtil.addAccessCookie(req, res, outcome.accessJwt(), outcome.accessMaxAgeSeconds());
        CookieUtil.addRefreshCookie(req, res, outcome.refreshToken(), outcome.refreshMaxAgeSeconds());
        return ResponseEntity.ok(outcome.session());
    }

    @PostMapping("/staff/login")
    public ResponseEntity<StaffOtpChallengeResponse> staffLogin(
            @Valid @RequestBody LoginRequest loginRequest,
            HttpServletRequest req) {
        AuthSecurityService.LoginOutcome outcome = authSecurityService.staffLogin(
                loginRequest, AuditService.extractIp(req), req.getHeader("User-Agent"));
        return ResponseEntity.ok(outcome.otpChallenge());
    }

    @PostMapping("/staff/verify-otp")
    public ResponseEntity<UserSessionDto> verifyStaffOtp(
            @Valid @RequestBody StaffOtpVerifyRequest otpRequest,
            HttpServletRequest req,
            HttpServletResponse res) {
        AuthSecurityService.LoginOutcome outcome = authSecurityService.verifyStaffOtp(
                otpRequest.getChallengeId(),
                otpRequest.getOtp(),
                otpRequest.isRememberMe(),
                AuditService.extractIp(req),
                req.getHeader("User-Agent"));
        CookieUtil.addAccessCookie(req, res, outcome.accessJwt(), outcome.accessMaxAgeSeconds());
        CookieUtil.addRefreshCookie(req, res, outcome.refreshToken(), outcome.refreshMaxAgeSeconds());
        return ResponseEntity.ok(outcome.session());
    }

    @PostMapping("/staff/resend-otp")
    public ResponseEntity<StaffOtpChallengeResponse> resendStaffOtp(
            @RequestBody Map<String, String> body,
            HttpServletRequest req) {
        return ResponseEntity.ok(
                authSecurityService.resendStaffOtp(body.get("challengeId"), AuditService.extractIp(req))
        );
    }

    @PostMapping("/refresh")
    public ResponseEntity<UserSessionDto> refreshToken(
            HttpServletRequest req,
            HttpServletResponse res) {
        String rawRefresh = CookieUtil.extractCookie(req, CookieUtil.REFRESH_COOKIE);
        AuthSecurityService.LoginOutcome outcome = authSecurityService.refresh(
                rawRefresh, AuditService.extractIp(req), req.getHeader("User-Agent"));
        CookieUtil.addAccessCookie(req, res, outcome.accessJwt(), outcome.accessMaxAgeSeconds());
        CookieUtil.addRefreshCookie(req, res, outcome.refreshToken(), outcome.refreshMaxAgeSeconds());
        return ResponseEntity.ok(outcome.session());
    }

    @PostMapping("/logout")
    public ResponseEntity<MessageResponse> logoutUser(
            @AuthenticationPrincipal UserDetailsImpl currentUser,
            HttpServletRequest req,
            HttpServletResponse res) {
        String rawRefresh = CookieUtil.extractCookie(req, CookieUtil.REFRESH_COOKIE);
        refreshTokenService.revokeToken(rawRefresh);
        CookieUtil.clearAuthCookies(req, res);

        if (currentUser != null) {
            auditService.log(
                    currentUser.getEmail(),
                    String.join(",", currentUser.getRoleNames()),
                    "USER_LOGOUT",
                    "User",
                    currentUser.getId(),
                    "User logged out",
                    AuditService.extractIp(req)
            );
        }
        return ResponseEntity.ok(new MessageResponse("Logged out successfully."));
    }

    @GetMapping("/me")
    public ResponseEntity<UserSessionDto> getCurrentSession(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(authSecurityService.buildSession(userDetails));
    }

    @PostMapping("/register")
    public ResponseEntity<MessageResponse> registerUser(
            @Valid @RequestBody SignupRequest signUpRequest,
            HttpServletRequest req) {
        authSecurityService.register(signUpRequest, AuditService.extractIp(req));
        return ResponseEntity.ok(new MessageResponse(
                "Account created successfully. Signing you in..."));
    }

    @PostMapping("/verify-email")
    public ResponseEntity<MessageResponse> verifyEmail(
            @Valid @RequestBody VerifyEmailRequest reqBody,
            HttpServletRequest req) {
        authSecurityService.verifyEmail(reqBody.getToken(), AuditService.extractIp(req));
        return ResponseEntity.ok(new MessageResponse("Email verified successfully. You can now sign in."));
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<MessageResponse> resendVerification(
            @Valid @RequestBody ForgotPasswordRequest reqBody,
            HttpServletRequest req) {
        authSecurityService.resendVerification(reqBody.getEmail(), AuditService.extractIp(req));
        return ResponseEntity.ok(new MessageResponse(
                "If an unverified account matches that email, a verification link has been sent."));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<MessageResponse> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest reqBody,
            HttpServletRequest req) {
        authSecurityService.requestPasswordReset(reqBody.getEmail(), AuditService.extractIp(req));
        return ResponseEntity.ok(new MessageResponse(
                "If an account exists for that email, a password reset link has been sent."));
    }

    @GetMapping("/reset-password/validate")
    public ResponseEntity<MessageResponse> validateResetToken(@RequestParam("token") String token) {
        authSecurityService.validatePasswordResetToken(token);
        return ResponseEntity.ok(new MessageResponse("Reset token is valid."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<MessageResponse> resetPassword(
            @Valid @RequestBody ResetPasswordRequest reqBody,
            HttpServletRequest req) {
        authSecurityService.resetPassword(
                reqBody.getToken(),
                reqBody.getNewPassword(),
                reqBody.getConfirmPassword(),
                AuditService.extractIp(req)
        );
        return ResponseEntity.ok(new MessageResponse("Password reset successfully. Please sign in with your new password."));
    }
}
