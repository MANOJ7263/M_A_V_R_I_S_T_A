package com.mavrista.service;

import com.mavrista.dto.LoginRequest;
import com.mavrista.exception.BadRequestException;
import com.mavrista.model.AuthToken;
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
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StaffOtpAuthServiceTest {

    private final PasswordEncoder encoder = new BCryptPasswordEncoder(4);

    @Mock private UserRepository userRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private StudentProfileRepository studentProfileRepository;
    @Mock private AuthTokenRepository authTokenRepository;
    @Mock private LoginHistoryRepository loginHistoryRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtTokenProvider jwtUtils;
    @Mock private RefreshTokenService refreshTokenService;
    @Mock private EmailService emailService;
    @Mock private AuditService auditService;

    @InjectMocks
    private AuthSecurityService authService;

    @Test
    void staffLoginMatchesExactCaseSensitiveUsernameAndRequiresOtpSentToMasterEmail() {
        User t1 = new User("trainer.1@mavrista.internal", encoder.encode("|^m^|/~\\vista*p@ssworD"), "Trainer", "One");
        ReflectionTestUtils.setField(t1, "id", "tr-1");
        t1.setStaffUsername("M@v|$T@#AT/<!?");
        t1.setRoles(Set.of(new Role(RoleName.ROLE_TRAINER.name())));

        User t2 = new User("trainer.2@mavrista.internal", encoder.encode("|^^|/~\\^ista*p@ssMorD"), "Trainer", "Two");
        ReflectionTestUtils.setField(t2, "id", "tr-2");
        t2.setStaffUsername("M@V|$t@#AT/<!?");
        t2.setRoles(Set.of(new Role(RoleName.ROLE_TRAINER.name())));

        when(userRepository.findAllWithStaffUsername()).thenReturn(List.of(t1, t2));
        when(passwordEncoder.matches(eq("|^^|/~\\^ista*p@ssMorD"), eq(t2.getPasswordHash()))).thenReturn(true);
        when(emailService.sendStaffOtpEmail(anyString(), eq("M@V|$t@#AT/<!?"), eq("Trainer Manager"), anyString()))
                .thenReturn("SENT_SMTP");
        when(emailService.getStaffOtpRecipient()).thenReturn("mavristatechnologies@gmail.com");

        LoginRequest req = new LoginRequest();
        req.setIdentifier("M@V|$t@#AT/<!?");
        req.setPassword("|^^|/~\\^ista*p@ssMorD");

        AuthSecurityService.LoginOutcome outcome = authService.staffLogin(req, "127.0.0.1", "JUnit");

        assertTrue(outcome.otpRequired());
        assertNull(outcome.session());
        assertNull(outcome.accessJwt());
        assertEquals("M@V|$t@#AT/<!?", outcome.otpChallenge().staffUsername());
        assertEquals("mav***@gmail.com", outcome.otpChallenge().maskedRecipient());

        ArgumentCaptor<String> otpCaptor = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendStaffOtpEmail(otpCaptor.capture(), eq("M@V|$t@#AT/<!?"), eq("Trainer Manager"), eq("127.0.0.1"));
        assertEquals(6, otpCaptor.getValue().length());
    }

    @Test
    void wrongCaseStaffUsernameIsRejected() {
        User admin = new User("admin.static@mavrista.internal", "hash", "Admin", "User");
        admin.setStaffUsername("M@v|$t@#AD/<!?");
        when(userRepository.findAllWithStaffUsername()).thenReturn(List.of(admin));
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.empty());

        LoginRequest req = new LoginRequest();
        req.setIdentifier("M@V|$t@#AD/<!?");
        req.setPassword("|^^|/~\\vista*p@ssworD");

        assertThrows(BadCredentialsException.class, () ->
                authService.staffLogin(req, "127.0.0.1", "JUnit"));
    }

    @Test
    void verifyStaffOtpIssuesSessionOnValidCodeAndRejectsWrongCode() {
        User admin = new User("admin.static@mavrista.internal", "hash", "Mavrista", "Admin");
        ReflectionTestUtils.setField(admin, "id", "adm-1");
        admin.setStaffUsername("M@v|$t@#AD/<!?");
        admin.setRoles(Set.of(new Role(RoleName.ROLE_SUPER_ADMIN.name())));

        AuthToken challenge = new AuthToken();
        challenge.setId("chal-123");
        challenge.setUser(admin);
        challenge.setTokenType(AuthSecurityService.TOKEN_STAFF_OTP);
        challenge.setTokenHash(TokenHashUtil.sha256("chal-123:654321"));
        challenge.setExpiresAt(Instant.now().plusSeconds(180));

        when(authTokenRepository.findById("chal-123")).thenReturn(Optional.of(challenge));

        assertThrows(BadRequestException.class, () ->
                authService.verifyStaffOtp("chal-123", "111111", false, "127.0.0.1", "JUnit"));
        assertEquals(1, challenge.getAttempts());

        when(jwtUtils.generateJwtTokenFromEmail("admin.static@mavrista.internal")).thenReturn("jwt-ok");
        when(jwtUtils.getJwtExpirationSeconds()).thenReturn(900L);
        when(refreshTokenService.createRefreshToken(eq(admin), anyBoolean(), any(), any())).thenReturn("ref-ok");
        when(refreshTokenService.getRefreshMaxAgeSeconds(anyBoolean())).thenReturn(604800L);
        when(studentProfileRepository.findByUserId("adm-1")).thenReturn(Optional.empty());

        AuthSecurityService.LoginOutcome verified = authService.verifyStaffOtp("chal-123", "654321", false, "127.0.0.1", "JUnit");
        assertNotNull(verified.session());
        assertEquals("jwt-ok", verified.accessJwt());
        assertNotNull(challenge.getUsedAt());
    }
}
