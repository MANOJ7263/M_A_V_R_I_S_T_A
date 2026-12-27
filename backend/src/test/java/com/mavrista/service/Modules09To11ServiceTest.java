package com.mavrista.service;

import com.mavrista.dto.StudentDashboardSummaryDto;
import com.mavrista.dto.TaskSubmissionDto;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.StudentProfile;
import com.mavrista.model.StudentTaskProgress;
import com.mavrista.model.TaskItem;
import com.mavrista.model.TaskSubmission;
import com.mavrista.model.User;
import com.mavrista.repository.ApplicationSubmissionRepository;
import com.mavrista.repository.IssuedDocumentRepository;
import com.mavrista.repository.NotificationRepository;
import com.mavrista.repository.ProgramApplicationRepository;
import com.mavrista.repository.StudentProfileRepository;
import com.mavrista.repository.StudentTaskProgressRepository;
import com.mavrista.repository.SupportTicketRepository;
import com.mavrista.repository.TaskItemRepository;
import com.mavrista.repository.TaskSubmissionRepository;
import com.mavrista.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class Modules09To11ServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private StudentProfileRepository profileRepository;
    @Mock private TaskItemRepository taskItemRepository;
    @Mock private TaskSubmissionRepository submissionRepository;
    @Mock private StudentTaskProgressRepository progressRepository;
    @Mock private IssuedDocumentRepository documentRepository;
    @Mock private NotificationRepository notificationRepository;
    @Mock private SupportTicketRepository supportRepository;
    @Mock private ApplicationSubmissionRepository applicationSubmissionRepository;
    @Mock private ProgramApplicationRepository programApplicationRepository;
    @Mock private FileStorageService fileStorageService;
    @Mock private NotificationService notificationService;
    @Mock private AuditService auditService;

    @InjectMocks
    private StudentDashboardService service;

    @Test
    void dashboardComputesCompletionAndApprovalRatesFromRealRecords() {
        User student = new User("priya@mavrista.local", "hash", "Priya", "Nair");
        ReflectionTestUtils.setField(student, "id", "stu-1");

        StudentProfile profile = new StudentProfile();
        profile.setUser(student);
        profile.setInternshipDomain("Full Stack Java");
        profile.setApplicationStatus("APPROVED");

        TaskItem t1 = new TaskItem();
        ReflectionTestUtils.setField(t1, "id", "task-1");
        t1.setTaskCode("TSK-101");
        t1.setTitle("REST API");
        t1.setDueDate(LocalDate.now().plusDays(3));

        TaskItem t2 = new TaskItem();
        ReflectionTestUtils.setField(t2, "id", "task-2");
        t2.setTaskCode("TSK-102");
        t2.setTitle("Frontend Integration");
        t2.setDueDate(LocalDate.now().plusDays(5));

        StudentTaskProgress p1 = new StudentTaskProgress(t1, student);
        p1.setStatus("APPROVED");
        StudentTaskProgress p2 = new StudentTaskProgress(t2, student);
        p2.setStatus("IN_PROGRESS");

        TaskSubmission s1 = new TaskSubmission();
        ReflectionTestUtils.setField(s1, "id", "sub-1");
        s1.setTask(t1);
        s1.setStudent(student);
        s1.setVersionNumber(1);
        s1.setStatus("APPROVED");

        TaskSubmission s2 = new TaskSubmission();
        ReflectionTestUtils.setField(s2, "id", "sub-2");
        s2.setTask(t2);
        s2.setStudent(student);
        s2.setVersionNumber(1);
        s2.setStatus("REVISION_REQUIRED");

        TaskSubmission s3 = new TaskSubmission();
        ReflectionTestUtils.setField(s3, "id", "sub-3");
        s3.setTask(t2);
        s3.setStudent(student);
        s3.setVersionNumber(2);
        s3.setStatus("SUBMITTED");

        when(userRepository.findByEmail("priya@mavrista.local")).thenReturn(Optional.of(student));
        when(profileRepository.findByUserId("stu-1")).thenReturn(Optional.of(profile));
        when(taskItemRepository.findAssignedToStudent("stu-1", null)).thenReturn(List.of(t1, t2));
        when(progressRepository.findByStudentId("stu-1")).thenReturn(List.of(p1, p2));
        when(submissionRepository.findByStudentIdOrderBySubmittedAtDesc("stu-1")).thenReturn(List.of(s3, s2, s1));
        when(taskItemRepository.findAllById(List.of("task-1", "task-2"))).thenReturn(List.of(t1, t2));
        when(documentRepository.findByStudentIdOrderByIssuedAtDesc("stu-1")).thenReturn(List.of());
        when(notificationRepository.countByRecipientIdAndReadFalse("stu-1")).thenReturn(2L);

        StudentDashboardSummaryDto summary = service.getDashboardSummary("priya@mavrista.local");

        assertEquals(2, summary.totalAssignedTasks());
        assertEquals(1, summary.completedTasks());
        assertEquals(1, summary.pendingTasks());
        assertEquals(50, summary.completionPercentage());
        assertEquals(3, summary.totalSubmissions());
        assertEquals(1, summary.approvedSubmissions());
        assertEquals(33, summary.submissionApprovalRate());
        assertEquals(2L, summary.unreadNotifications());
    }

    @Test
    void studentCannotViewOrSubmitTaskAssignedToSomeoneElse() {
        User student = new User("priya@mavrista.local", "hash", "Priya", "Nair");
        ReflectionTestUtils.setField(student, "id", "stu-1");

        User otherStudent = new User("other@mavrista.local", "hash", "Other", "User");
        ReflectionTestUtils.setField(otherStudent, "id", "stu-2");

        TaskItem privateTask = new TaskItem();
        ReflectionTestUtils.setField(privateTask, "id", "task-secret");
        privateTask.setAssignedStudent(otherStudent);

        when(userRepository.findByEmail("priya@mavrista.local")).thenReturn(Optional.of(student));
        when(profileRepository.findByUserId("stu-1")).thenReturn(Optional.empty());
        when(taskItemRepository.findById("task-secret")).thenReturn(Optional.of(privateTask));

        assertThrows(ResourceNotFoundException.class, () ->
                service.getMyTaskDetail("priya@mavrista.local", "task-secret"));
    }

    @Test
    void submittingTaskIncrementsRevisionVersionAndPreservesHistory() {
        User student = new User("priya@mavrista.local", "hash", "Priya", "Nair");
        ReflectionTestUtils.setField(student, "id", "stu-1");

        TaskItem task = new TaskItem();
        ReflectionTestUtils.setField(task, "id", "task-1");
        task.setTitle("Build Auth API");
        task.setAssignedStudent(student);

        TaskSubmission v1 = new TaskSubmission();
        ReflectionTestUtils.setField(v1, "id", "sub-v1");
        v1.setTask(task);
        v1.setStudent(student);
        v1.setVersionNumber(1);
        v1.setStatus("REVISION_REQUIRED");

        when(userRepository.findByEmail("priya@mavrista.local")).thenReturn(Optional.of(student));
        when(profileRepository.findByUserId("stu-1")).thenReturn(Optional.empty());
        when(taskItemRepository.findById("task-1")).thenReturn(Optional.of(task));
        when(submissionRepository.findByTaskIdAndStudentIdOrderByVersionNumberDesc("task-1", "stu-1"))
                .thenReturn(List.of(v1));
        when(progressRepository.findByTaskIdAndStudentId("task-1", "stu-1"))
                .thenReturn(Optional.empty());
        when(submissionRepository.save(any(TaskSubmission.class))).thenAnswer(inv -> {
            TaskSubmission s = inv.getArgument(0);
            ReflectionTestUtils.setField(s, "id", "sub-v2");
            return s;
        });

        TaskSubmissionDto result = service.submitTaskWork(
                "priya@mavrista.local",
                "task-1",
                "https://github.com/priya/auth-api",
                "https://auth-demo.example.com",
                "Fixed validation feedback",
                "Please re-check",
                null,
                null,
                "127.0.0.1"
        );

        ArgumentCaptor<TaskSubmission> captor = ArgumentCaptor.forClass(TaskSubmission.class);
        verify(submissionRepository).save(captor.capture());
        assertEquals(2, captor.getValue().getVersionNumber());
        assertEquals("SUBMITTED", captor.getValue().getStatus());
        assertEquals(2, result.versionNumber());
    }

    @Test
    void rejectsJavascriptSchemeInSubmissionUrls() {
        assertThrows(BadRequestException.class, () ->
                service.submitTaskWork(
                        "priya@mavrista.local",
                        "task-1",
                        "javascript:alert(1)",
                        null,
                        null,
                        null,
                        null,
                        null,
                        "127.0.0.1"
                ));
    }
}
