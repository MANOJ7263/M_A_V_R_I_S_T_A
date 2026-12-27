package com.mavrista.controller;

import com.mavrista.config.SecurityConfig;
import com.mavrista.dto.InternshipInfoPayloadDto;
import com.mavrista.dto.InternshipProgramConfigDto;
import com.mavrista.security.JwtTokenProvider;
import com.mavrista.security.UserDetailsServiceImpl;
import com.mavrista.service.InternshipInfoService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import java.util.List;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {PublicInternshipInfoController.class, AdminInternshipInfoController.class})
@Import(SecurityConfig.class)
class InternshipInfoSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private InternshipInfoService internshipInfoService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @Test
    void publicInternshipInfoIsAccessibleWithoutAuth() throws Exception {
        when(internshipInfoService.getPublicInternshipInfo())
                .thenReturn(new InternshipInfoPayloadDto(new InternshipProgramConfigDto(), List.of(), List.of()));

        mockMvc.perform(get("/api/public/internship-info")).andExpect(status().isOk());
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void studentCannotUpdateInternshipInfo() throws Exception {
        String validJson = """
                {
                  "heroTitle":"T",
                  "heroDescription":"D",
                  "durationSummary":"1-3 Months",
                  "workMode":"Remote",
                  "eligibility":"UG",
                  "requirements":"Laptop",
                  "feesNote":"Free",
                  "expectations":"Original work",
                  "completionCriteria":"All tasks",
                  "whatStudentsReceive":"Tasks",
                  "applicationsOpen":true
                }
                """;
        mockMvc.perform(put("/api/admin/internship-info")
                .contentType(MediaType.APPLICATION_JSON)
                .content(validJson))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "PERM_DOMAIN_MANAGE")
    void authorizedStaffCanReadAdminInternshipInfo() throws Exception {
        when(internshipInfoService.getAdminConfig()).thenReturn(new InternshipProgramConfigDto());

        mockMvc.perform(get("/api/admin/internship-info")).andExpect(status().isOk());
    }
}
