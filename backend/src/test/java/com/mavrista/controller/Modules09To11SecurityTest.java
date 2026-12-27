package com.mavrista.controller;

import com.mavrista.config.SecurityConfig;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.StudentDashboardSummaryDto;
import com.mavrista.dto.TaskAnalyticsDto;
import com.mavrista.repository.InternshipBatchRepository;
import com.mavrista.repository.ProjectRepository;
import com.mavrista.security.JwtTokenProvider;
import com.mavrista.security.UserDetailsServiceImpl;
import com.mavrista.service.AdminStudentsService;
import com.mavrista.service.AdminTasksService;
import com.mavrista.service.StudentDashboardService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import java.util.List;
import java.util.Map;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {StudentPortalController.class, AdminStudentsController.class, AdminTasksController.class})
@Import(SecurityConfig.class)
class Modules09To11SecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private StudentDashboardService studentService;

    @MockBean
    private AdminStudentsService studentsService;

    @MockBean
    private AdminTasksService tasksService;

    @MockBean
    private InternshipBatchRepository batchRepository;

    @MockBean
    private ProjectRepository projectRepository;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @Test
    void unauthenticatedCannotAccessStudentOrAdminPortal() throws Exception {
        mockMvc.perform(get("/api/student/dashboard"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/admin/students"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/admin/tasks"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void studentCannotAccessAdminStudentsOrTasksEndpoints() throws Exception {
        mockMvc.perform(get("/api/admin/students"))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/admin/tasks")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Unauthorized Task\",\"instructions\":\"Read specification\"}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(patch("/api/admin/tasks/submissions/sub-1/evaluate")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"APPROVED\",\"feedback\":\"ok\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "student@mavrista.local", roles = "STUDENT")
    void authenticatedStudentCanAccessOwnDashboard() throws Exception {
        StudentDashboardSummaryDto stubSummary = new StudentDashboardSummaryDto(
                "MV-STU-000001", "MV-INT-000001", "Student One", "student@mavrista.local",
                "APPROVED", "Java Development", "BATCH-1", "Cohort 1", "Mentor", "mentor@mavrista.local",
                null, null, 85, 2, 1, 1, 1, 0, 0, 1, 0, 1, 1, 100, 50, 0,
                Map.of(), List.of(), List.of()
        );
        when(studentService.getDashboardSummary("student@mavrista.local")).thenReturn(stubSummary);

        mockMvc.perform(get("/api/student/dashboard"))
                .andExpect(status().isOk());
    }

    @Test
    @WithMockUser(authorities = {"PERM_APPLICATION_REVIEW", "PERM_TASK_REVIEW"})
    void authorizedStaffCanListStudentsAndViewTaskAnalytics() throws Exception {
        when(studentsService.listStudents(null, null, null, 0, 30))
                .thenReturn(new PageResponse<>(List.of(), 0, 30, 0, 0, true));
        when(tasksService.getAnalytics())
                .thenReturn(new TaskAnalyticsDto(4, 3, 1, 2, 0, 67, 88.5, Map.of(), Map.of()));

        mockMvc.perform(get("/api/admin/students"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/admin/tasks/analytics"))
                .andExpect(status().isOk());
    }
}
