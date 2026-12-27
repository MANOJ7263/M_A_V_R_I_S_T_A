package com.mavrista.controller;

import com.mavrista.config.SecurityConfig;
import com.mavrista.security.JwtTokenProvider;
import com.mavrista.security.UserDetailsServiceImpl;
import com.mavrista.service.AdminPlatformService;
import com.mavrista.service.AppErrorMonitorService;
import com.mavrista.service.AuditService;
import com.mavrista.service.TrainerManagerService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import java.util.List;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {AdminPlatformController.class, TrainerManagerController.class, ClientErrorController.class})
@Import(SecurityConfig.class)
class StaffOtpAndAdminPlatformTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean private AdminPlatformService platformService;
    @MockBean private TrainerManagerService trainerService;
    @MockBean private AppErrorMonitorService errorMonitorService;
    @MockBean private AuditService auditService;
    @MockBean private JwtTokenProvider jwtTokenProvider;
    @MockBean private UserDetailsServiceImpl userDetailsService;

    @Test
    void unauthenticatedCannotAccessAdminPlatformOrTrainerPortal() throws Exception {
        mockMvc.perform(get("/api/admin/platform/health"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/trainer/overview"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "TRAINER")
    void trainerCannotManageTrainersOrAccessAdminBugMonitor() throws Exception {
        mockMvc.perform(get("/api/admin/platform/health"))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/platform/errors"))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/admin/platform/trainers")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"tr3\",\"displayName\":\"Trainer Three\",\"password\":\"StrongPass123\"}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/admin/platform/trainers/t-1"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "SUPER_ADMIN")
    void superAdminCanAccessSystemHealthAndTrainerList() throws Exception {
        when(platformService.getSystemHealth()).thenReturn(
                new AdminPlatformService.SystemHealthDto("UP", 3, 120, 128, 1024, 8, 25, 1, 9, 10, 50, 0, 1, 14.2, 42, 0, 0, 0, List.of())
        );
        when(platformService.listTrainersAndStaff()).thenReturn(List.of());

        mockMvc.perform(get("/api/admin/platform/health"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/admin/platform/trainers"))
                .andExpect(status().isOk());
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void studentCannotAccessTrainerManagerOrDirectMail() throws Exception {
        mockMvc.perform(get("/api/trainer/overview"))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/trainer/mail/send")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"targetType\":\"ALL_STUDENTS\",\"subject\":\"Hi\",\"body\":\"Test\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "TRAINER")
    void trainerCanAccessTrainerManagerOverview() throws Exception {
        when(trainerService.getOverview()).thenReturn(
                new TrainerManagerService.TrainerOverviewDto(10, 2, 3, 8, 2, 5, 65, 1, 4)
        );
        mockMvc.perform(get("/api/trainer/overview"))
                .andExpect(status().isOk());
    }

    @Test
    void publicClientErrorEndpointAcceptsFrontendBugReports() throws Exception {
        mockMvc.perform(post("/api/public/client-errors")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"route\":\"/courses\",\"errorType\":\"TypeError\",\"message\":\"Cannot read x\"}"))
                .andExpect(status().isAccepted());
    }
}
