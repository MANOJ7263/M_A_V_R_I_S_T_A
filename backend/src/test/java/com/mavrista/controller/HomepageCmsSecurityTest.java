package com.mavrista.controller;

import com.mavrista.config.SecurityConfig;
import com.mavrista.dto.HomepagePayloadDto;
import com.mavrista.security.JwtTokenProvider;
import com.mavrista.security.UserDetailsServiceImpl;
import com.mavrista.service.HomepageCmsService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import java.util.List;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {PublicHomepageController.class, AdminCmsController.class})
@Import(SecurityConfig.class)
class HomepageCmsSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private HomepageCmsService cmsService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @Test
    void publicHomepageIsAccessibleWithoutAuth() throws Exception {
        when(cmsService.getPublicHomepageData())
                .thenReturn(new HomepagePayloadDto(List.of(), List.of(), List.of(), List.of(), List.of()));

        mockMvc.perform(get("/api/public/homepage"))
                .andExpect(status().isOk());
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void studentCannotAccessAdminCms() throws Exception {
        mockMvc.perform(get("/api/admin/cms/stats"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "PERM_SERVICE_MANAGE")
    void authorizedStaffCanAccessAdminCms() throws Exception {
        mockMvc.perform(get("/api/admin/cms/stats"))
                .andExpect(status().isOk());
    }
}
