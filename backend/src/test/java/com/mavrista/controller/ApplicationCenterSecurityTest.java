package com.mavrista.controller;

import com.mavrista.config.SecurityConfig;
import com.mavrista.dto.PageResponse;
import com.mavrista.security.JwtTokenProvider;
import com.mavrista.security.UserDetailsServiceImpl;
import com.mavrista.service.ApplicationCenterService;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {ApplicationCenterController.class, AdminApplicationsController.class})
@Import(SecurityConfig.class)
class ApplicationCenterSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ApplicationCenterService applicationService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @Test
    void unauthenticatedCannotListOrTrackApplications() throws Exception {
        mockMvc.perform(get("/api/applications/my"))
                .andExpect(status().is4xxClientError());
        mockMvc.perform(get("/api/applications/track").param("applicationNumber", "APP-20261224-123456"))
                .andExpect(status().is4xxClientError());
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void studentCannotAccessAdminApplicationsOrChangeStatus() throws Exception {
        mockMvc.perform(get("/api/admin/applications"))
                .andExpect(status().isForbidden());
        mockMvc.perform(patch("/api/admin/applications/app-1/status")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"APPROVED\",\"sendEmail\":false}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "PERM_APPLICATION_REVIEW")
    void hrReviewerCanListAndExportAdminApplications() throws Exception {
        when(applicationService.listAdminApplications(null, null, null, null, 0, 20))
                .thenReturn(new PageResponse<>(List.of(), 0, 20, 0, 0, true));
        when(applicationService.exportAdminApplicationsCsv(null, null, null, null))
                .thenReturn("Application ID,Pathway\n");

        mockMvc.perform(get("/api/admin/applications"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/admin/applications/export"))
                .andExpect(status().isOk());
    }
}
