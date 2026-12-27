package com.mavrista.controller;

import com.mavrista.config.SecurityConfig;
import com.mavrista.dto.ItServiceResponse;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.ServiceDetailResponse;
import com.mavrista.dto.ServiceInquiryResponse;
import com.mavrista.security.JwtTokenProvider;
import com.mavrista.security.UserDetailsServiceImpl;
import com.mavrista.service.ItServiceManagementService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import java.util.List;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {PublicServicesController.class, AdminServicesController.class})
@Import(SecurityConfig.class)
class ServicesSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ItServiceManagementService serviceManagement;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @Test
    void publicServicesAreAccessibleWithoutAuth() throws Exception {
        when(serviceManagement.listPublicActiveServices()).thenReturn(List.of(new ItServiceResponse()));

        mockMvc.perform(get("/api/public/services"))
                .andExpect(status().isOk());
    }

    @Test
    void publicInquiryValidatesInput() throws Exception {
        mockMvc.perform(post("/api/public/services/inquiries")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"clientName\":\"\",\"clientEmail\":\"bad\",\"requirements\":\"short\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void publicInquirySucceedsWithValidPayload() throws Exception {
        when(serviceManagement.submitPublicInquiry(any(), anyString())).thenReturn(new ServiceInquiryResponse());

        mockMvc.perform(post("/api/public/services/inquiries")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"clientName\":\"Aarav\",\"clientEmail\":\"aarav@acme.com\",\"requirements\":\"Need a corporate web portal with CRM.\"}"))
                .andExpect(status().isCreated());
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void studentCannotAccessAdminServices() throws Exception {
        mockMvc.perform(get("/api/admin/services"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "PERM_SERVICE_MANAGE")
    void authorizedStaffCanAccessAdminServices() throws Exception {
        when(serviceManagement.listAdminServices(any(), any(), anyInt(), anyInt(), any(), any()))
                .thenReturn(new PageResponse<>(List.of(), 0, 20, 0, 0, true));

        mockMvc.perform(get("/api/admin/services"))
                .andExpect(status().isOk());
    }

    @Test
    void publicServiceDetailBySlugIsAccessible() throws Exception {
        when(serviceManagement.getPublicServiceBySlug("api-development"))
                .thenReturn(new ServiceDetailResponse(new ItServiceResponse(), List.of()));

        mockMvc.perform(get("/api/public/services/api-development"))
                .andExpect(status().isOk());
    }

    @Test
    @WithMockUser(authorities = "PERM_SERVICE_MANAGE")
    void authorizedStaffCanUpdateInquiryStatusAndAssignEmployee() throws Exception {
        when(serviceManagement.updateInquiryStatus(eq("inq-1"), eq("QUOTATION_SENT"), any(), any(), any()))
                .thenReturn(new ServiceInquiryResponse());
        when(serviceManagement.assignInquiry(eq("inq-1"), eq("emp-1"), any(), any(), any()))
                .thenReturn(new ServiceInquiryResponse());

        mockMvc.perform(patch("/api/admin/inquiries/inq-1/status")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"QUOTATION_SENT\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/admin/inquiries/inq-1/assign")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"assigneeId\":\"emp-1\"}"))
                .andExpect(status().isOk());
    }
}
