package com.mavrista.controller;

import com.mavrista.config.SecurityConfig;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.UserSessionDto;
import com.mavrista.security.JwtTokenProvider;
import com.mavrista.security.UserDetailsServiceImpl;
import com.mavrista.service.AccountManagementService;
import com.mavrista.service.AdminSecurityService;
import com.mavrista.service.AuthSecurityService;
import com.mavrista.service.AuditService;
import com.mavrista.service.RefreshTokenService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import java.util.List;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = {AuthController.class, AccountController.class, AdminSecurityController.class})
@Import(SecurityConfig.class)
class Module08AuthSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AuthSecurityService authSecurityService;

    @MockBean
    private RefreshTokenService refreshTokenService;

    @MockBean
    private AccountManagementService accountService;

    @MockBean
    private AdminSecurityService securityService;

    @MockBean
    private AuditService auditService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @Test
    void loginSetsHttpOnlyCookiesAndOmitsTokensFromJsonBody() throws Exception {
        UserSessionDto session = new UserSessionDto("u-1", "priya@mavrista.local", "Priya", "S", List.of("ROLE_STUDENT"), List.of(), true, null);
        when(authSecurityService.login(any(), any(), any()))
                .thenReturn(new AuthSecurityService.LoginOutcome(session, "jwt-secret-val", 900, "refresh-secret-val", 604800));

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"priya@mavrista.local\",\"password\":\"StrongPass123\",\"rememberMe\":true}"))
                .andExpect(status().isOk())
                .andExpect(header().stringValues(HttpHeaders.SET_COOKIE,
                        org.hamcrest.Matchers.hasItems(
                                containsString("mavrista_access=jwt-secret-val"),
                                containsString("mavrista_refresh=refresh-secret-val")
                        )))
                .andExpect(content().string(not(containsString("jwt-secret-val"))))
                .andExpect(content().string(not(containsString("refresh-secret-val"))));
    }

    @Test
    void forgotPasswordAndRegisterReturnUniformResponses() throws Exception {
        mockMvc.perform(post("/api/auth/forgot-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"nobody@example.com\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                          "fullName":"Priya Sharma",
                          "email":"priya@example.com",
                          "mobileNumber":"+919876543210",
                          "password":"Password123",
                          "confirmPassword":"Password123",
                          "termsAccepted":true
                        }
                        """))
                .andExpect(status().isOk());
    }

    @Test
    void accountEndpointRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/account/overview"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void studentCannotAccessAdminSecurityEndpoints() throws Exception {
        mockMvc.perform(get("/api/admin/security/users"))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/security/audit-logs"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "PERM_USER_MANAGE")
    void adminWithUserManageCanListUsers() throws Exception {
        when(securityService.listUsers(null, null, 0, 30))
                .thenReturn(new PageResponse<>(List.of(), 0, 30, 0, 0, true));

        mockMvc.perform(get("/api/admin/security/users"))
                .andExpect(status().isOk());
    }
}
