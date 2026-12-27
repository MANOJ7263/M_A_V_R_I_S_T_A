package com.mavrista.service;

import com.mavrista.dto.LoginRequest;
import com.mavrista.dto.SignupRequest;
import com.mavrista.dto.StaffOtpChallengeResponse;
import com.mavrista.dto.UserSessionDto;
import com.mavrista.exception.BadRequestException;
import com.mavrista.model.AuthToken;
import com.mavrista.model.LoginHistory;
import com.mavrista.model.Role;
import com.mavrista.model.RoleName;
import com.mavrista.model.User;
import com.mavrista.repository.AuthTokenRepository;
import com.mavrista.repository.LoginHistoryRepository;
import com.mavrista.repository.RoleRepository;
import com.mavrista.repository.StudentProfileRepository;
import com.mavrista.repository.UserRepository;
import com.mavrista.security.JwtTokenProvider;
import com.mavrista.security.TokenHashUtil;
import com.mavrista.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashSet;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

@Service
public class AuthSecurityService {

    public static final int MAX_FAILED_ATTEMPTS = 5;
    public static final int MAX_OTP_ATTEMPTS = 5;
    public static final long LOCKOUT_MINUTES = 15;
    private static final long VERIFY_TTL_HOURS = 24;
    private static final long RESET_TTL_MINUTES = 30;
    private static final long STAFF_OTP_TTL_MINUTES = 5;
    private static final String TOKEN_VERIFY = "EMAIL_VERIFICATION";
    private static final String TOKEN_RESET = "PASSWORD_RESET";
    public static final String TOKEN_STAFF_OTP = "STAFF_LOGIN_OTP";
    private static final SecureRandom OTP_RANDOM = new SecureRandom();
    // Constant-time dummy bcrypt hash for timing-safe unknown-email checks
    private static final String DUMMY_BCRYPT = "$2a$12$C6UzMDM.H6dfI/f/IKxGhu5f5H9m7f6F5d4c3b2a1Z0y9X8w7V6u.";

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private StudentProfileRepository studentProfileRepository;

    @Autowired
    private AuthTokenRepository authTokenRepository;

    @Autowired
    private LoginHistoryRepository loginHistoryRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider jwtUtils;

    @Autowired
    private RefreshTokenService refreshTokenService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private AuditService auditService;

    @Transactional
    public void register(SignupRequest req, String ip) {
        if (!req.isTermsAccepted()) {
            throw new BadRequestException("You must accept the Terms & Conditions to register.");
        }
        if (!req.getPassword().equals(req.getConfirmPassword())) {
            throw new BadRequestException("Password and Confirm Password do not match.");
        }

        String normalizedEmail = req.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(normalizedEmail)) {
            // Prevent account enumeration: silently audit & exit cleanly with same response
            auditService.log(normalizedEmail, "PUBLIC", "REGISTER_DUPLICATE_IGNORED", "User", null,
                    "Attempted registration for existing email", ip);
            return;
        }

        String[] names = resolveFirstAndLastName(req);
        User user = new User(
                normalizedEmail,
                passwordEncoder.encode(req.getPassword()),
                names[0],
                names[1]
        );
        user.setMobileNumber(req.getMobileNumber().trim());
        user.setTermsAccepted(true);
        user.setEmailVerified(true);
        user.setActive(true);

        Role studentRole = roleRepository.findByName(RoleName.ROLE_STUDENT.name())
                .orElseThrow(() -> new IllegalStateException("Role ROLE_STUDENT not initialized."));
        Set<Role> roles = new HashSet<>();
        roles.add(studentRole);
        user.setRoles(roles);

        User saved = userRepository.save(user);

        auditService.log(
                saved.getEmail(),
                RoleName.ROLE_STUDENT.name(),
                "USER_REGISTERED",
                "User",
                saved.getId(),
                "Registered student account (direct login enabled)",
                ip
        );
    }

    @Transactional(noRollbackFor = {BadCredentialsException.class, DisabledException.class})
    public LoginOutcome login(LoginRequest req, String ip, String userAgent) {
        return authenticateInternal(req, false, ip, userAgent);
    }

    @Transactional(noRollbackFor = {BadCredentialsException.class, DisabledException.class})
    public LoginOutcome staffLogin(LoginRequest req, String ip, String userAgent) {
        return authenticateInternal(req, true, ip, userAgent);
    }

    private LoginOutcome authenticateInternal(LoginRequest req, boolean requireStaffAccount, String ip, String userAgent) {
        String rawIdentifier = req.getEffectiveIdentifier();
        User user = resolveUserForLogin(rawIdentifier);
        String logId = user != null && user.getStaffUsername() != null ? user.getStaffUsername() : rawIdentifier;

        if (user == null) {
            passwordEncoder.matches(req.getPassword(), DUMMY_BCRYPT);
            recordLoginHistory(null, logId, false, "Unknown account", ip, userAgent);
            throw new BadCredentialsException("Invalid credentials.");
        }

        if (requireStaffAccount && !isStaffAccount(user)) {
            recordLoginHistory(user.getId(), logId, false, "Student tried staff portal", ip, userAgent);
            throw new BadCredentialsException("Use the Student Login page for student accounts.");
        }

        Instant now = Instant.now();
        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(now)) {
            recordLoginHistory(user.getId(), logId, false, "Account locked", ip, userAgent);
            auditService.log(user.getEmail(), "USER", "LOGIN_BLOCKED_LOCKED", "User", user.getId(), "Attempt during lockout window", ip);
            throw new BadCredentialsException("Invalid credentials.");
        }

        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            int nextAttempts = user.getFailedLoginAttempts() + 1;
            user.setFailedLoginAttempts(nextAttempts);
            if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
                user.setLockedUntil(now.plus(LOCKOUT_MINUTES, ChronoUnit.MINUTES));
                auditService.log(user.getEmail(), "USER", "ACCOUNT_LOCKED", "User", user.getId(),
                        "Account locked for " + LOCKOUT_MINUTES + "m after " + nextAttempts + " failed attempts", ip);
            }
            userRepository.save(user);
            recordLoginHistory(user.getId(), logId, false, "Bad credentials", ip, userAgent);
            throw new BadCredentialsException("Invalid credentials.");
        }

        if (!user.isActive()) {
            recordLoginHistory(user.getId(), logId, false, "Account disabled", ip, userAgent);
            throw new DisabledException("This account is inactive.");
        }

        if (!user.isEmailVerified() && !isStaffAccount(user)) {
            user.setEmailVerified(true);
        }

        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        userRepository.save(user);

        // Admin & Trainer accounts ALWAYS require a fresh 6-digit OTP sent to mavristatechnologies@gmail.com
        if (isStaffAccount(user)) {
            return createAndDispatchOtpChallenge(user, ip);
        }

        return issueSessionOutcome(user, req.isRememberMe(), ip, userAgent);
    }

    @Transactional(noRollbackFor = {BadRequestException.class, BadCredentialsException.class, DisabledException.class})
    public LoginOutcome verifyStaffOtp(String challengeId, String rawOtp, boolean rememberMe, String ip, String userAgent) {
        if (challengeId == null || challengeId.isBlank() || rawOtp == null || rawOtp.isBlank()) {
            throw new BadRequestException("Challenge ID and 6-digit OTP code are required.");
        }

        AuthToken token = authTokenRepository.findById(challengeId.trim())
                .filter(t -> TOKEN_STAFF_OTP.equals(t.getTokenType()))
                .orElseThrow(() -> new BadRequestException("OTP session is invalid or expired. Please sign in again."));

        Instant now = Instant.now();
        if (token.getUsedAt() != null || token.getExpiresAt().isBefore(now)) {
            throw new BadRequestException("OTP code has expired or was already used. Please sign in again.");
        }

        User user = token.getUser();
        if (!user.isActive()) {
            throw new DisabledException("This account is inactive.");
        }

        String expectedHash = TokenHashUtil.sha256(token.getId() + ":" + rawOtp.trim());
        if (!Objects.equals(expectedHash, token.getTokenHash())) {
            int nextAttempts = token.getAttempts() + 1;
            token.setAttempts(nextAttempts);
            if (nextAttempts >= MAX_OTP_ATTEMPTS) {
                token.setUsedAt(now);
            }
            authTokenRepository.save(token);
            recordLoginHistory(user.getId(), user.getStaffUsername() != null ? user.getStaffUsername() : user.getEmail(),
                    false, "Invalid OTP (" + nextAttempts + "/" + MAX_OTP_ATTEMPTS + ")", ip, userAgent);
            if (nextAttempts >= MAX_OTP_ATTEMPTS) {
                throw new BadRequestException("Too many invalid OTP attempts. Please sign in again.");
            }
            throw new BadRequestException("Incorrect OTP code (" + (MAX_OTP_ATTEMPTS - nextAttempts) + " attempts remaining).");
        }

        token.setUsedAt(now);
        authTokenRepository.save(token);
        authTokenRepository.invalidateUnusedTokens(user.getId(), TOKEN_STAFF_OTP, now);

        return issueSessionOutcome(user, rememberMe, ip, userAgent);
    }

    @Transactional(noRollbackFor = {BadRequestException.class})
    public StaffOtpChallengeResponse resendStaffOtp(String challengeId, String ip) {
        if (challengeId == null || challengeId.isBlank()) {
            throw new BadRequestException("Challenge ID is required.");
        }
        AuthToken previous = authTokenRepository.findById(challengeId.trim())
                .filter(t -> TOKEN_STAFF_OTP.equals(t.getTokenType()))
                .orElseThrow(() -> new BadRequestException("OTP session is invalid. Please sign in again."));
        if (previous.getUsedAt() != null) {
            throw new BadRequestException("This OTP session has already been completed or invalidated. Please sign in again.");
        }
        User user = previous.getUser();
        if (!user.isActive()) {
            throw new DisabledException("This account is inactive.");
        }
        return createAndDispatchOtpChallenge(user, ip).otpChallenge();
    }

    private LoginOutcome createAndDispatchOtpChallenge(User user, String ip) {
        Instant now = Instant.now();
        authTokenRepository.invalidateUnusedTokens(user.getId(), TOKEN_STAFF_OTP, now);

        String challengeId = UUID.randomUUID().toString();
        String otpCode = String.format("%06d", OTP_RANDOM.nextInt(1_000_000));
        AuthToken challenge = new AuthToken();
        challenge.setId(challengeId);
        challenge.setUser(user);
        challenge.setTokenType(TOKEN_STAFF_OTP);
        challenge.setTokenHash(TokenHashUtil.sha256(challengeId + ":" + otpCode));
        challenge.setExpiresAt(now.plus(STAFF_OTP_TTL_MINUTES, ChronoUnit.MINUTES));
        challenge.setAttempts(0);
        authTokenRepository.save(challenge);

        String displayName = user.getStaffUsername() != null ? user.getStaffUsername() : user.getEmail();
        boolean isSuperAdmin = user.getRoles().stream().anyMatch(r -> "ROLE_SUPER_ADMIN".equals(r.getName()));
        String roleLabel = isSuperAdmin ? "Admin" : "Trainer Manager";

        String deliveryStatus = emailService.sendStaffOtpEmail(otpCode, displayName, roleLabel, ip);
        String recipient = emailService.getStaffOtpRecipient();
        String masked = maskEmail(recipient);

        auditService.log(
                user.getEmail(),
                roleLabel,
                "STAFF_OTP_DISPATCHED",
                "User",
                user.getId(),
                "OTP sent to " + masked + " (" + deliveryStatus + ")",
                ip
        );

        String msg = "LOGGED_DEV".equals(deliveryStatus)
                ? "6-digit OTP generated for " + masked + " (SMTP not configured in backend/.env; OTP logged on backend console)."
                : "6-digit OTP sent to " + masked + ". Enter it below to complete sign in.";

        return new LoginOutcome(
                null, null, 0, null, 0,
                new StaffOtpChallengeResponse(
                        true,
                        challengeId,
                        masked,
                        displayName,
                        (int) (STAFF_OTP_TTL_MINUTES * 60),
                        deliveryStatus,
                        msg
                )
        );
    }

    private LoginOutcome issueSessionOutcome(User user, boolean rememberMe, String ip, String userAgent) {
        UserDetailsImpl userDetails = UserDetailsImpl.build(user);
        String accessJwt = jwtUtils.generateJwtTokenFromEmail(user.getEmail());
        String refreshRaw = refreshTokenService.createRefreshToken(user, rememberMe, ip, userAgent);
        boolean profileCompleted = studentProfileRepository.findByUserId(user.getId()).isPresent();

        String logIdentifier = user.getStaffUsername() != null ? user.getStaffUsername() : user.getEmail();
        recordLoginHistory(user.getId(), logIdentifier, true, null, ip, userAgent);
        auditService.log(
                user.getEmail(),
                String.join(",", userDetails.getRoleNames()),
                "USER_LOGIN",
                "User",
                user.getId(),
                rememberMe ? "Login (rememberMe)" : "Login",
                ip
        );

        return new LoginOutcome(
                UserSessionDto.from(userDetails, profileCompleted),
                accessJwt,
                jwtUtils.getJwtExpirationSeconds(),
                refreshRaw,
                refreshTokenService.getRefreshMaxAgeSeconds(rememberMe)
        );
    }

    private User resolveUserForLogin(String rawIdentifier) {
        if (rawIdentifier == null || rawIdentifier.isBlank()) {
            return null;
        }
        String trimmed = rawIdentifier.trim();
        // Exact case-sensitive match against staff usernames first (e.g. M@v|$T@#AT/<!? vs M@V|$t@#AT/<!?)
        for (User staff : userRepository.findAllWithStaffUsername()) {
            if (Objects.equals(trimmed, staff.getStaffUsername())) {
                return staff;
            }
        }
        return userRepository.findByEmail(trimmed.toLowerCase(Locale.ROOT)).orElse(null);
    }

    private boolean isStaffAccount(User user) {
        if (user.getStaffUsername() != null && !user.getStaffUsername().isBlank()) {
            return true;
        }
        return user.getRoles().stream().anyMatch(r -> !"ROLE_STUDENT".equals(r.getName()));
    }

    private String maskEmail(String email) {
        int at = email.indexOf('@');
        if (at <= 2) return "***" + (at >= 0 ? email.substring(at) : "");
        return email.substring(0, 3) + "***" + email.substring(at);
    }

    @Transactional
    public LoginOutcome refresh(String rawRefreshToken, String ip, String userAgent) {
        RefreshTokenService.RotationResult rotated = refreshTokenService.rotateRefreshToken(rawRefreshToken, ip, userAgent);
        User user = rotated.user();
        UserDetailsImpl userDetails = UserDetailsImpl.build(user);
        String newAccess = jwtUtils.generateJwtTokenFromEmail(user.getEmail());
        boolean profileCompleted = studentProfileRepository.findByUserId(user.getId()).isPresent();

        auditService.log(
                user.getEmail(),
                String.join(",", userDetails.getRoleNames()),
                "TOKEN_REFRESH",
                "User",
                user.getId(),
                "Refresh token rotated",
                ip
        );

        return new LoginOutcome(
                UserSessionDto.from(userDetails, profileCompleted),
                newAccess,
                jwtUtils.getJwtExpirationSeconds(),
                rotated.refreshToken(),
                rotated.maxAgeSeconds()
        );
    }

    @Transactional
    public void verifyEmail(String rawToken, String ip) {
        AuthToken token = validateTokenOrThrow(rawToken, TOKEN_VERIFY, "Verification link is invalid or has expired.");
        Instant now = Instant.now();
        token.setUsedAt(now);
        authTokenRepository.save(token);

        User user = token.getUser();
        user.setEmailVerified(true);
        userRepository.save(user);

        authTokenRepository.invalidateUnusedTokens(user.getId(), TOKEN_VERIFY, now);
        auditService.log(user.getEmail(), RoleName.ROLE_STUDENT.name(), "EMAIL_VERIFIED", "User", user.getId(),
                "Verified email ownership", ip);
    }

    @Transactional
    public void resendVerification(String rawEmail, String ip) {
        String email = rawEmail.trim().toLowerCase(Locale.ROOT);
        userRepository.findByEmail(email).ifPresent(user -> {
            if (!user.isEmailVerified() && user.isActive()) {
                String token = issueAuthToken(user, TOKEN_VERIFY, VERIFY_TTL_HOURS, ChronoUnit.HOURS);
                emailService.sendVerificationEmail(
                        user.getEmail(),
                        (user.getFirstName() + " " + user.getLastName()).trim(),
                        token
                );
                auditService.log(email, "USER", "EMAIL_VERIFICATION_RESENT", "User", user.getId(),
                        "Resent verification link", ip);
            }
        });
    }

    @Transactional
    public void requestPasswordReset(String rawEmail, String ip) {
        String email = rawEmail.trim().toLowerCase(Locale.ROOT);
        userRepository.findByEmail(email).ifPresent(user -> {
            if (user.isActive()) {
                String token = issueAuthToken(user, TOKEN_RESET, RESET_TTL_MINUTES, ChronoUnit.MINUTES);
                emailService.sendPasswordResetEmail(
                        user.getEmail(),
                        (user.getFirstName() + " " + user.getLastName()).trim(),
                        token
                );
                auditService.log(email, "USER", "PASSWORD_RESET_REQUESTED", "User", user.getId(),
                        "Issued single-use reset token", ip);
            }
        });
    }

    @Transactional(readOnly = true)
    public void validatePasswordResetToken(String rawToken) {
        validateTokenOrThrow(rawToken, TOKEN_RESET, "Password reset token is invalid or has expired.");
    }

    @Transactional
    public void resetPassword(String rawToken, String newPassword, String confirmPassword, String ip) {
        if (!newPassword.equals(confirmPassword)) {
            throw new BadRequestException("New password and confirm password do not match.");
        }
        AuthToken token = validateTokenOrThrow(rawToken, TOKEN_RESET, "Password reset token is invalid or has expired.");
        Instant now = Instant.now();

        User user = token.getUser();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        userRepository.save(user);

        token.setUsedAt(now);
        authTokenRepository.save(token);
        authTokenRepository.invalidateUnusedTokens(user.getId(), TOKEN_RESET, now);
        refreshTokenService.revokeAllForUser(user);

        auditService.log(user.getEmail(), "USER", "PASSWORD_RESET_COMPLETED", "User", user.getId(),
                "Password updated via reset token and sessions revoked", ip);
    }

    @Transactional(readOnly = true)
    public UserSessionDto buildSession(UserDetailsImpl userDetails) {
        boolean profileCompleted = studentProfileRepository.findByUserId(userDetails.getId()).isPresent();
        return UserSessionDto.from(userDetails, profileCompleted);
    }

    private String issueAuthToken(User user, String tokenType, long amount, ChronoUnit unit) {
        Instant now = Instant.now();
        authTokenRepository.invalidateUnusedTokens(user.getId(), tokenType, now);
        String rawToken = TokenHashUtil.generateSecureToken();
        AuthToken entity = new AuthToken(
                user,
                TokenHashUtil.sha256(rawToken),
                tokenType,
                now.plus(amount, unit)
        );
        authTokenRepository.save(entity);
        return rawToken;
    }

    private AuthToken validateTokenOrThrow(String rawToken, String tokenType, String errorMessage) {
        if (rawToken == null || rawToken.isBlank()) {
            throw new BadRequestException(errorMessage);
        }
        AuthToken token = authTokenRepository.findByTokenHashAndTokenType(TokenHashUtil.sha256(rawToken.trim()), tokenType)
                .orElseThrow(() -> new BadRequestException(errorMessage));
        if (token.getUsedAt() != null || token.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException(errorMessage);
        }
        return token;
    }

    private void recordLoginHistory(String userId, String email, boolean success, String reason, String ip, String userAgent) {
        String ua = userAgent != null && userAgent.length() > 255 ? userAgent.substring(0, 255) : userAgent;
        String safeIp = ip != null && ip.length() > 64 ? ip.substring(0, 64) : ip;
        loginHistoryRepository.save(new LoginHistory(userId, email, success, reason, safeIp, ua));
    }

    private String[] resolveFirstAndLastName(SignupRequest req) {
        if (req.getFullName() != null && !req.getFullName().isBlank()) {
            String trimmed = req.getFullName().trim().replaceAll("\\s+", " ");
            int spaceIdx = trimmed.indexOf(' ');
            if (spaceIdx > 0) {
                return new String[]{trimmed.substring(0, spaceIdx), trimmed.substring(spaceIdx + 1)};
            }
            return new String[]{trimmed, "Member"};
        }
        String fn = req.getFirstName() != null && !req.getFirstName().isBlank() ? req.getFirstName().trim() : "User";
        String ln = req.getLastName() != null && !req.getLastName().isBlank() ? req.getLastName().trim() : "Member";
        return new String[]{fn, ln};
    }

    public record LoginOutcome(
            UserSessionDto session,
            String accessJwt,
            long accessMaxAgeSeconds,
            String refreshToken,
            long refreshMaxAgeSeconds,
            StaffOtpChallengeResponse otpChallenge
    ) {
        public LoginOutcome(
                UserSessionDto session,
                String accessJwt,
                long accessMaxAgeSeconds,
                String refreshToken,
                long refreshMaxAgeSeconds
        ) {
            this(session, accessJwt, accessMaxAgeSeconds, refreshToken, refreshMaxAgeSeconds, null);
        }

        public boolean otpRequired() {
            return otpChallenge != null && otpChallenge.otpRequired();
        }
    }
}
