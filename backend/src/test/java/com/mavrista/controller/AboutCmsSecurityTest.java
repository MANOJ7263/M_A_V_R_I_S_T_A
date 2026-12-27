package com.mavrista.controller;

import com.mavrista.config.SecurityConfig;
import com.mavrista.dto.AboutPayloadDto;
import com.mavrista.dto.CompanyProfileDto;
import com.mavrista.security.JwtTokenProvider;
import com.mavrista.security.UserDetailsServiceImpl;
import com.mavrista.service.AboutCmsService;
import com.mavrista.service.FileStorageService;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {PublicAboutController.class, PublicMediaController.class, AdminAboutController.class})
@Import(SecurityConfig.class)
class AboutCmsSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AboutCmsService aboutCmsService;

    @MockBean
    private FileStorageService fileStorageService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @Test
    void publicAboutIsAccessibleWithoutAuth() throws Exception {
        when(aboutCmsService.getPublicAboutPayload())
                .thenReturn(new AboutPayloadDto(new CompanyProfileDto(), List.of(), List.of(), List.of(), List.of(), List.of()));

        mockMvc.perform(get("/api/public/about"))
                .andExpect(status().isOk());
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void studentCannotUpdateCompanyProfile() throws Exception {
        mockMvc.perform(put("/api/admin/cms/company-profile")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"companyName\":\"X\",\"heroTitle\":\"T\",\"heroSubtitle\":\"S\",\"overview\":\"O\",\"mission\":\"M\",\"vision\":\"V\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "PERM_SERVICE_MANAGE")
    void authorizedStaffCanReadAdminCompanyProfile() throws Exception {
        when(aboutCmsService.getAdminCompanyProfile()).thenReturn(new CompanyProfileDto());

        mockMvc.perform(get("/api/admin/cms/company-profile"))
                .andExpect(status().isOk());
    }
}
