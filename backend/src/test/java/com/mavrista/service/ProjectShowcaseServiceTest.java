package com.mavrista.service;

import com.mavrista.dto.ShowcaseProjectDetailDto;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.Project;
import com.mavrista.repository.ProjectCategoryRepository;
import com.mavrista.repository.ProjectRepository;
import com.mavrista.repository.TaskItemRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProjectShowcaseServiceTest {

    @Mock
    private ProjectRepository projectRepository;

    @Mock
    private ProjectCategoryRepository categoryRepository;

    @Mock
    private TaskItemRepository taskItemRepository;

    @Mock
    private FileStorageService fileStorageService;

    @Mock
    private AuditService auditService;

    @InjectMocks
    private ProjectShowcaseService service;

    @Test
    void confidentialProjectCannotBePublishedPublicly() {
        ShowcaseProjectDetailDto dto = new ShowcaseProjectDetailDto();
        dto.setTitle("Student Submission Repo");
        dto.setCategory("Web Development");
        dto.setDescription("Private student work");
        dto.setConfidentialSource(true);
        dto.setVisibility("PUBLIC");

        assertThrows(BadRequestException.class,
                () -> service.createProject(dto, "admin@mavrista.local", "ROLE_ADMIN", "127.0.0.1"));
    }

    @Test
    void confidentialOrPrivateProjectIsNotReturnedByPublicSlugLookup() {
        Project confidential = new Project();
        confidential.setTitle("Private Client App");
        confidential.setSlug("private-client");
        confidential.setConfidentialSource(true);
        confidential.setVisibility("PUBLIC");

        when(projectRepository.findBySlug("private-client")).thenReturn(Optional.of(confidential));

        assertThrows(ResourceNotFoundException.class, () -> service.getPublicProjectBySlug("private-client"));
    }
}
