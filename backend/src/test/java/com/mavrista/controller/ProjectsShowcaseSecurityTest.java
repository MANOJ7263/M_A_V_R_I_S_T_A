package com.mavrista.controller;

import com.mavrista.config.SecurityConfig;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.ProjectPortfolioPayloadDto;
import com.mavrista.dto.ShowcaseProjectDetailDto;
import com.mavrista.security.JwtTokenProvider;
import com.mavrista.security.UserDetailsServiceImpl;
import com.mavrista.service.ProjectShowcaseService;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {PublicProjectsController.class, AdminShowcaseProjectsController.class})
@Import(SecurityConfig.class)
class ProjectsShowcaseSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ProjectShowcaseService showcaseService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @Test
    void publicPortfolioAndDetailAreAccessibleWithoutAuth() throws Exception {
        when(showcaseService.getPublicPortfolio())
                .thenReturn(new ProjectPortfolioPayloadDto(List.of(), List.of()));
        ShowcaseProjectDetailDto detail = new ShowcaseProjectDetailDto();
        detail.setTitle("Demo Showcase");
        detail.setSlug("demo-showcase");
        when(showcaseService.getPublicProjectBySlug("demo-showcase")).thenReturn(detail);

        mockMvc.perform(get("/api/public/portfolio"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/public/projects/demo-showcase"))
                .andExpect(status().isOk());
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void studentCannotCreateShowcaseProject() throws Exception {
        String validJson = """
                {
                  "title":"Sample Project",
                  "category":"Web Development",
                  "description":"Public showcase test",
                  "difficultyLevel":"INTERMEDIATE",
                  "status":"COMPLETED",
                  "visibility":"PUBLIC"
                }
                """;
        mockMvc.perform(post("/api/admin/showcase-projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content(validJson))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void studentCannotCreateProjectCategory() throws Exception {
        mockMvc.perform(post("/api/admin/showcase-projects/categories")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Blockchain\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "PERM_PROJECT_MANAGE")
    void authorizedStaffCanListAdminShowcaseProjects() throws Exception {
        when(showcaseService.listAdminProjects(0, 50))
                .thenReturn(new PageResponse<>(List.of(), 0, 50, 0, 0, true));

        mockMvc.perform(get("/api/admin/showcase-projects"))
                .andExpect(status().isOk());
    }
}
