package com.mavrista.service;

import com.mavrista.dto.AdminTaskRequest;
import com.mavrista.dto.AdminTaskResponse;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.StaffAssigneeDto;
import com.mavrista.dto.TaskAnalyticsDto;
import com.mavrista.dto.TaskEvaluationRequest;
import com.mavrista.dto.TaskSubmissionDto;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.InternshipBatch;
import com.mavrista.model.Project;
import com.mavrista.model.StudentProfile;
import com.mavrista.model.StudentTaskProgress;
import com.mavrista.model.TaskItem;
import com.mavrista.model.TaskSubmission;
import com.mavrista.model.User;
import com.mavrista.repository.InternshipBatchRepository;
import com.mavrista.repository.ProjectRepository;
import com.mavrista.repository.StudentProfileRepository;
import com.mavrista.repository.StudentTaskProgressRepository;
import com.mavrista.repository.TaskItemRepository;
import com.mavrista.repository.TaskSubmissionRepository;
import com.mavrista.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.time.Instant;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
public class AdminTasksService {

    private static final Set<String> ALLOWED_PRIORITIES = Set.of("LOW", "MEDIUM", "HIGH", "CRITICAL");
    private static final Set<String> ALLOWED_EVAL_STATUSES = Set.of("UNDER_REVIEW", "REVISION_REQUIRED", "APPROVED", "REJECTED");

    @Autowired private TaskItemRepository taskRepository;
    @Autowired private TaskSubmissionRepository submissionRepository;
    @Autowired private StudentTaskProgressRepository progressRepository;
    @Autowired(required = false) private CourseEnrollmentService courseEnrollmentService;
    @Autowired private ProjectRepository projectRepository;
    @Autowired private InternshipBatchRepository batchRepository;
    @Autowired private StudentProfileRepository studentProfileRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private FileStorageService fileStorageService;
    @Autowired private NotificationService notificationService;
    @Autowired private AuditService auditService;

    @Transactional(readOnly = true)
    public PageResponse<AdminTaskResponse> listTasks(String batchId, String priority, String category, String search, int page, int size) {
        String b = trimFilter(batchId);
        String p = trimFilter(priority);
        String c = trimFilter(category);
        String s = trimToNull(search);
        return PageResponse.from(
                taskRepository.searchAdminTasks(b, p, c, s,
                                PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100),
                                        Sort.by(Sort.Direction.DESC, "createdAt")))
                        .map(AdminTaskResponse::from)
        );
    }

    @Transactional
    public AdminTaskResponse createTask(AdminTaskRequest req, String actorEmail, String actorRoles, String ip) {
        TaskItem t = new TaskItem();
        applyTaskRequest(t, req);
        TaskItem saved = taskRepository.save(t);
        provisionAssignmentsAndNotify(saved);
        auditService.log(actorEmail, actorRoles, "TASK_CREATED", "TaskItem", saved.getId(), saved.getTitle(), ip);
        return AdminTaskResponse.from(saved);
    }

    @Transactional
    public AdminTaskResponse updateTask(String id, AdminTaskRequest req, String actorEmail, String actorRoles, String ip) {
        TaskItem t = taskRepository.findById(id)
                .filter(item -> !item.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found."));
        applyTaskRequest(t, req);
        TaskItem saved = taskRepository.save(t);
        provisionAssignmentsAndNotify(saved);
        auditService.log(actorEmail, actorRoles, "TASK_UPDATED", "TaskItem", saved.getId(), saved.getTitle(), ip);
        return AdminTaskResponse.from(saved);
    }

    @Transactional
    public AdminTaskResponse uploadAttachment(String id, MultipartFile file, String actorEmail, String actorRoles, String ip) {
        TaskItem t = taskRepository.findById(id)
                .filter(item -> !item.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found."));
        String old = t.getAttachmentPath();
        String stored = fileStorageService.storeFile(file, "task-resources", t.getId());
        t.setAttachmentPath(stored);
        TaskItem saved = taskRepository.save(t);
        if (old != null && !old.isBlank()) fileStorageService.deleteStoredFile(old);
        auditService.log(actorEmail, actorRoles, "TASK_ATTACHMENT_UPLOADED", "TaskItem", saved.getId(), saved.getTitle(), ip);
        return AdminTaskResponse.from(saved);
    }

    @Transactional
    public AdminTaskResponse assignTask(
            String id, String batchId, String studentUserId, String actorEmail, String actorRoles, String ip) {
        TaskItem t = taskRepository.findById(id)
                .filter(item -> !item.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found."));
        if (batchId != null && !batchId.isBlank()) {
            InternshipBatch batch = batchRepository.findById(batchId)
                    .filter(b -> !b.isArchived())
                    .orElseThrow(() -> new ResourceNotFoundException("Batch not found."));
            t.setBatch(batch);
        } else {
            t.setBatch(null);
        }
        if (studentUserId != null && !studentUserId.isBlank()) {
            User stu = userRepository.findById(studentUserId)
                    .orElseThrow(() -> new ResourceNotFoundException("Student user not found."));
            t.setAssignedStudent(stu);
        } else {
            t.setAssignedStudent(null);
        }
        TaskItem saved = taskRepository.save(t);
        provisionAssignmentsAndNotify(saved);
        auditService.log(actorEmail, actorRoles, "TASK_ASSIGNED", "TaskItem", saved.getId(), saved.getTitle(), ip);
        return AdminTaskResponse.from(saved);
    }

    @Transactional
    public void archiveTask(String id, String actorEmail, String actorRoles, String ip) {
        TaskItem t = taskRepository.findById(id)
                .filter(item -> !item.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found."));
        t.setArchived(true);
        taskRepository.save(t);
        auditService.log(actorEmail, actorRoles, "TASK_ARCHIVED", "TaskItem", t.getId(), t.getTitle(), ip);
    }

    @Transactional(readOnly = true)
    public PageResponse<TaskSubmissionDto> listSubmissions(
            String status, String taskId, String batchId, String search, int page, int size) {
        return PageResponse.from(
                submissionRepository.searchAdminSubmissions(
                                trimFilter(status), trimFilter(taskId), trimFilter(batchId), trimToNull(search),
                                PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100),
                                        Sort.by(Sort.Direction.DESC, "submittedAt")))
                        .map(TaskSubmissionDto::from)
        );
    }

    @Transactional
    public TaskSubmissionDto evaluateSubmission(
            String submissionId, TaskEvaluationRequest req, String actorEmail, String actorRoles, String ip) {
        String evalStatus = req.getStatus().trim().toUpperCase(Locale.ROOT);
        if (!ALLOWED_EVAL_STATUSES.contains(evalStatus)) {
            throw new BadRequestException("Invalid evaluation status: " + req.getStatus());
        }
        TaskSubmission sub = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found."));
        User reviewer = userRepository.findByEmail(actorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer account not found."));

        if (req.getScore() != null) {
            if (req.getScore() < 0 || req.getScore() > sub.getTask().getMaxScore()) {
                throw new BadRequestException("Score must be between 0 and " + sub.getTask().getMaxScore() + ".");
            }
            sub.setScore(req.getScore());
        }
        sub.setStatus(evalStatus);
        sub.setEvaluationStatus(evalStatus);
        sub.setFeedback(trimToNull(req.getFeedback()));
        sub.setReviewer(reviewer);
        sub.setReviewedAt(Instant.now());
        TaskSubmission saved = submissionRepository.save(sub);

        StudentTaskProgress progress = progressRepository.findByTaskIdAndStudentId(sub.getTask().getId(), sub.getStudent().getId())
                .orElseGet(() -> new StudentTaskProgress(sub.getTask(), sub.getStudent()));
        progress.setStatus(evalStatus);
        progressRepository.save(progress);

        if ("APPROVED".equals(evalStatus) && courseEnrollmentService != null) {
            courseEnrollmentService.syncCourseCompletionIfAllApproved(sub.getStudent(), sub.getTask());
        }

        notificationService.createNotification(
                sub.getStudent(),
                "Submission Feedback: " + sub.getTask().getTitle(),
                "Version v" + sub.getVersionNumber() + " marked " + evalStatus.replace('_', ' ')
                        + (saved.getScore() != null ? " (Score: " + saved.getScore() + "/" + sub.getTask().getMaxScore() + ")" : ""),
                "FEEDBACK",
                "/student/feedback"
        );

        auditService.log(actorEmail, actorRoles, "SUBMISSION_EVALUATED", "TaskSubmission", saved.getId(),
                saved.getTask().getTitle() + " -> " + evalStatus, ip);
        return TaskSubmissionDto.from(saved);
    }

    @Transactional(readOnly = true)
    public ApplicationCenterService.FileDownloadPayload loadSubmissionFile(String submissionId, String kind) {
        TaskSubmission sub = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found."));
        String path = "doc".equalsIgnoreCase(kind) ? sub.getDocPdfPath() : sub.getZipFilePath();
        Resource res = fileStorageService.loadStoredFile(path);
        String name = path.contains("/") ? path.substring(path.lastIndexOf('/') + 1) : path;
        return new ApplicationCenterService.FileDownloadPayload(res, name);
    }

    @Transactional(readOnly = true)
    public TaskAnalyticsDto getAnalytics() {
        List<TaskItem> activeTasks = taskRepository.findByArchivedFalse(PageRequest.of(0, 500)).getContent();
        List<TaskSubmission> subs = submissionRepository.findAll();

        long totalTasks = activeTasks.size();
        long totalSubs = subs.size();
        long pending = subs.stream().filter(s -> "SUBMITTED".equals(s.getStatus()) || "UNDER_REVIEW".equals(s.getStatus())).count();
        long approved = subs.stream().filter(s -> "APPROVED".equals(s.getStatus())).count();
        long revisions = subs.stream().filter(s -> "REVISION_REQUIRED".equals(s.getStatus())).count();
        int approvalRate = totalSubs > 0 ? (int) Math.round((approved * 100.0) / totalSubs) : 0;

        double avgScore = subs.stream()
                .filter(s -> s.getScore() != null)
                .mapToInt(TaskSubmission::getScore)
                .average()
                .orElse(0.0);

        Map<String, Long> byPriority = new LinkedHashMap<>();
        for (String pr : List.of("CRITICAL", "HIGH", "MEDIUM", "LOW")) {
            byPriority.put(pr, activeTasks.stream().filter(t -> pr.equals(t.getPriority())).count());
        }

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (String st : List.of("SUBMITTED", "UNDER_REVIEW", "REVISION_REQUIRED", "APPROVED", "REJECTED")) {
            byStatus.put(st, subs.stream().filter(s -> st.equals(s.getStatus())).count());
        }

        return new TaskAnalyticsDto(totalTasks, totalSubs, pending, approved, revisions, approvalRate,
                Math.round(avgScore * 10.0) / 10.0, byPriority, byStatus);
    }

    @Transactional(readOnly = true)
    public List<StaffAssigneeDto> listAssignableStudents() {
        return userRepository.findDistinctByRolesNameInAndActiveTrue(Set.of("ROLE_STUDENT"))
                .stream().map(StaffAssigneeDto::from).toList();
    }

    private void applyTaskRequest(TaskItem t, AdminTaskRequest req) {
        t.setTitle(req.getTitle().trim());
        t.setDescription(trimToNull(req.getDescription()));
        t.setCategory(req.getCategory() != null && !req.getCategory().isBlank() ? req.getCategory().trim() : "Engineering");
        String prio = req.getPriority() != null && !req.getPriority().isBlank()
                ? req.getPriority().trim().toUpperCase(Locale.ROOT)
                : "MEDIUM";
        if (!ALLOWED_PRIORITIES.contains(prio)) {
            throw new BadRequestException("Invalid priority: " + req.getPriority());
        }
        t.setPriority(prio);
        t.setInstructions(req.getInstructions().trim());
        t.setRequirements(trimToNull(req.getRequirements()));
        t.setExpectedOutput(trimToNull(req.getExpectedOutput()));
        t.setReferenceMaterials(trimToNull(req.getReferenceMaterials()));
        t.setSubmissionGuidelines(trimToNull(req.getSubmissionGuidelines()));
        t.setEvaluationCriteria(trimToNull(req.getEvaluationCriteria()));
        t.setWeekNumber(req.getWeekNumber() != null ? req.getWeekNumber() : 1);
        t.setAssignedDate(req.getAssignedDate() != null ? req.getAssignedDate() : LocalDate.now());
        t.setDueDate(req.getDueDate());
        t.setMaxScore(req.getMaxScore() != null ? req.getMaxScore() : 100);

        if (req.getProjectId() != null && !req.getProjectId().isBlank()) {
            Project proj = projectRepository.findById(req.getProjectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Project not found."));
            t.setProject(proj);
        } else {
            t.setProject(null);
        }
        if (req.getBatchId() != null && !req.getBatchId().isBlank()) {
            InternshipBatch batch = batchRepository.findById(req.getBatchId())
                    .orElseThrow(() -> new ResourceNotFoundException("Batch not found."));
            t.setBatch(batch);
        } else {
            t.setBatch(null);
        }
        if (req.getAssignedStudentId() != null && !req.getAssignedStudentId().isBlank()) {
            User stu = userRepository.findById(req.getAssignedStudentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student account not found."));
            t.setAssignedStudent(stu);
        } else {
            t.setAssignedStudent(null);
        }
    }

    private void provisionAssignmentsAndNotify(TaskItem task) {
        if (task.getAssignedStudent() != null) {
            ensureProgressAndNotify(task, task.getAssignedStudent());
        }
        if (task.getBatch() != null) {
            List<StudentProfile> batchProfiles = studentProfileRepository.findByAssignedBatchId(task.getBatch().getId());
            for (StudentProfile sp : batchProfiles) {
                ensureProgressAndNotify(task, sp.getUser());
            }
        }
    }

    private void ensureProgressAndNotify(TaskItem task, User student) {
        if (progressRepository.findByTaskIdAndStudentId(task.getId(), student.getId()).isEmpty()) {
            progressRepository.save(new StudentTaskProgress(task, student));
            notificationService.createNotification(
                    student,
                    "New Task Assigned: " + task.getTitle(),
                    "Due date: " + (task.getDueDate() != null ? task.getDueDate().toString() : "Flexible")
                            + " · Priority: " + task.getPriority(),
                    "TASK",
                    "/student/tasks/" + task.getId()
            );
        }
    }

    private String trimFilter(String v) {
        if (v == null || v.isBlank() || "ALL".equalsIgnoreCase(v)) return null;
        return v.trim();
    }

    private String trimToNull(String v) {
        return (v == null || v.isBlank()) ? null : v.trim();
    }
}
