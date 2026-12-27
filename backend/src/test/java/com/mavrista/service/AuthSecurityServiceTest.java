package com.mavrista.service;

import com.mavrista.dto.LoginRequest;
import com.mavrista.dto.SignupRequest;
import com.mavrista.exception.BadRequestException;
import com.mavrista.model.AuthToken;
import com.mavrista.model.Role;
import com.mavrista.model.User;
import com.mavrista.repository.AuthTokenRepository;
import com.mavrista.repository.LoginHistoryRepository;
import com.mavrista.repository.RoleRepository;
import com.mavrista.repository.StudentProfileRepository;
import com.mavrista.repository.UserRepository;
import com.mavrista.security.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.Set;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthSecurityServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private StudentProfileRepository studentProfileRepository;
    @Mock private AuthTokenRepository authTokenRepository;
    @Mock private LoginHistoryRepository loginHistoryRepository;
    @Mock private JwtTokenProvider jwtUtils;
    @Mock private RefreshTokenService refreshTokenService;
    @Mock private EmailService emailService;
    @Mock private AuditService auditService;

    private final PasswordEncoder realEncoder = new BCryptPasswordEncoder(4);

    @Test
    void locksAccountAfterFiveFailedLoginAttempts() {
        AuthSecurityService service = buildService();
        User user = new User("user@mavrista.local", realEncoder.encode("CorrectPass123"), "Test", "User");
        user.setEmailVerified(true);
        user.setActive(true);
        user.setFailedLoginAttempts(4);
        user.setRoles(Set.of(new Role("ROLE_STUDENT")));

        when(userRepository.findByEmail("user@mavrista.local")).thenReturn(Optional.of(user));

        LoginRequest req = new LoginRequest();
        req.setEmail("user@mavrista.local");
        req.setPassword("WrongPass!");

        assertThrows(BadCredentialsException.class, () -> service.login(req, "127.0.0.1", "JUnit"));
        assertEquals(5, user.getFailedLoginAttempts());
        assertNotNull(user.getLockedUntil());
        assertTrue(user.getLockedUntil().isAfter(Instant.now()));
        verify(loginHistoryRepository).save(any());
    }

    @Test
    void duplicateRegistrationSilentlyReturnsWithoutEnumeration() {
        AuthSecurityService service = buildService();
        when(userRepository.existsByEmail("existing@mavrista.local")).thenReturn(true);

        SignupRequest req = new SignupRequest();
        req.setFullName("Existing User");
        req.setEmail("existing@mavrista.local");
        req.setMobileNumber("+919999999999");
        req.setPassword("StrongPass123");
        req.setConfirmPassword("StrongPass123");
        req.setTermsAccepted(true);

        assertDoesNotThrow(() -> service.register(req, "127.0.0.1"));
        verify(userRepository, never()).save(any());
    }

    @Test
    void resetPasswordInvalidatesTokenAndRevokesAllSessions() {
        AuthSecurityService service = buildService();
        User user = new User("user@mavrista.local", realEncoder.encode("OldPass123"), "Test", "User");
        AuthToken token = new AuthToken(user, "hashed", "PASSWORD_RESET", Instant.now().plus(15, ChronoUnit.MINUTES));

        when(authTokenRepository.findByTokenHashAndTokenType(any(), eq("PASSWORD_RESET"))).thenReturn(Optional.of(token));

        service.resetPassword("raw-token", "NewPass1234", "NewPass1234", "127.0.0.1");

        assertNotNull(token.getUsedAt());
        assertTrue(realEncoder.matches("NewPass1234", user.getPasswordHash()));
        verify(refreshTokenService).revokeAllForUser(user);
    }

    @Test
    void expiredResetTokenIsRejected() {
        AuthSecurityService service = buildService();
        User user = new User("user@mavrista.local", "hash", "Test", "User");
        AuthToken expired = new AuthToken(user, "hashed", "PASSWORD_RESET", Instant.now().minus(5, ChronoUnit.MINUTES));

        when(authTokenRepository.findByTokenHashAndTokenType(any(), eq("PASSWORD_RESET"))).thenReturn(Optional.of(expired));

        assertThrows(BadRequestException.class, () -> service.validatePasswordResetToken("raw-token"));
    }

    private AuthSecurityService buildService() {
        AuthSecurityService s = new AuthSecurityService();
        inject(s, "userRepository", userRepository);
        inject(s, "roleRepository", roleRepository);
        inject(s, "studentProfileRepository", studentProfileRepository);
        inject(s, "authTokenRepository", authTokenRepository);
        inject(s, "loginHistoryRepository", loginHistoryRepository);
        inject(s, "passwordEncoder", realEncoder);
        inject(s, "jwtUtils", jwtUtils);
        inject(s, "refreshTokenService", refreshTokenService);
        inject(s, "emailService", emailService);
        inject(s, "auditService", auditService);
        return s;
    }

    private void inject(Object target, String field, Object val) {
        try {
            var f = target.getClass().getDeclaredField(field);
            f.setAccessible(true);
            f.set(target, val);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
