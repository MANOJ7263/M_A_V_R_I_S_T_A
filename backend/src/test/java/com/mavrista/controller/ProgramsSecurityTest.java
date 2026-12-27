package com.mavrista.controller;

import com.mavrista.config.SecurityConfig;
import com.mavrista.dto.*;
import com.mavrista.security.JwtTokenProvider;
import com.mavrista.security.UserDetailsServiceImpl;
import com.mavrista.service.TrainingProgramService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import java.time.Instant;
import java.util.List;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {PublicProgramsController.class, StudentProgramController.class, AdminTrainingController.class})
@Import(SecurityConfig.class)
class ProgramsSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private TrainingProgramService programService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @Test
    void publicProgramsAndDetailsAreAccessibleWithoutAuth() throws Exception {
        when(programService.listPublicPrograms()).thenReturn(List.of());
        when(programService.getPublicProgramBySlug("java-development"))
                .thenReturn(new ProgramDetailResponse(new TrainingProgramResponse(), List.of(), List.of(), List.of()));

        mockMvc.perform(get("/api/public/programs")).andExpect(status().isOk());
        mockMvc.perform(get("/api/public/programs/java-development")).andExpect(status().isOk());
    }

    @Test
    void unauthenticatedStudentCannotApplyToProgram() throws Exception {
        mockMvc.perform(post("/api/programs/java-development/apply")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"selectedDuration\":\"1 Month\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "student@test.com", roles = "STUDENT")
    void authenticatedStudentCanApplyToProgram() throws Exception {
        when(programService.submitApplication(eq("java-development"), any(), eq("student@test.com"), any()))
                .thenReturn(new ProgramApplicationResponse("1", "APP-1", "Java Development", "java-development", null, null, "1 Month", "SUBMITTED", Instant.now()));

        mockMvc.perform(post("/api/programs/java-development/apply")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"selectedDuration\":\"1 Month\"}"))
                .andExpect(status().isCreated());
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void studentCannotAccessAdminPrograms() throws Exception {
        mockMvc.perform(get("/api/admin/programs")).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "PERM_DOMAIN_MANAGE")
    void authorizedStaffCanToggleProgramEnrollment() throws Exception {
        when(programService.toggleEnrollment(eq("prog-1"), eq(false), any(), any(), any()))
                .thenReturn(new TrainingProgramResponse());

        mockMvc.perform(patch("/api/admin/programs/prog-1/enrollment")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"enrollmentOpen\":false}"))
                .andExpect(status().isOk());
    }
}
