package com.mavrista.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.CourseEnrollment;
import com.mavrista.model.StudentTaskProgress;
import com.mavrista.model.StudentTaskWorkspace;
import com.mavrista.model.TaskItem;
import com.mavrista.model.TaskSubmission;
import com.mavrista.model.User;
import com.mavrista.repository.CourseEnrollmentRepository;
import com.mavrista.repository.StudentTaskProgressRepository;
import com.mavrista.repository.StudentTaskWorkspaceRepository;
import com.mavrista.repository.TaskItemRepository;
import com.mavrista.repository.TaskSubmissionRepository;
import com.mavrista.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

@Service
public class CourseEnrollmentService {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    public record EnrollmentTaskSummaryDto(
            String id,
            String taskCode,
            String title,
            String category,
            String taskType,
            Integer weekNumber,
            LocalDate dueDate,
            String status,
            boolean verificationPassed,
            int submissionCount,
            Integer latestScore,
            String latestSubmissionId,
            String latestFeedback
    ) {}

    public record CourseEnrollmentStatusDto(
            String id,
            String courseSlug,
            String courseTitle,
            String courseCategory,
            String status,
            int durationMonths,
            String planLabel,
            LocalDate targetEndDate,
            Instant enrolledAt,
            Instant completedAt,
            int totalTasks,
            int approvedTasks,
            int submittedOrReviewTasks,
            int inProgressTasks,
            int progressPercent,
            List<EnrollmentTaskSummaryDto> tasks
    ) {}

    public record WorkspaceViewDto(
            String taskId,
            String taskCode,
            String title,
            String courseSlug,
            String taskType,
            String category,
            String instructions,
            String requirements,
            String expectedOutput,
            String evaluationCriteria,
            String studyNotes,
            String starterCodeJson,
            String status,
            LocalDate dueDate,
            String quizAnswersJson,
            String codeCompletion,
            String codespaceJson,
            boolean verificationPassed,
            String verificationResultJson,
            int submissionCount,
            String latestFeedback,
            Integer latestScore,
            Instant updatedAt
    ) {}

    public record VerificationCheck(String label, boolean passed, String detail) {}

    public record VerificationReport(
            boolean passed,
            int passedCount,
            int totalChecks,
            String verifiedAt,
            List<VerificationCheck> checks
    ) {}

    public record TrainerEnrollmentTrackDto(
            String enrollmentId,
            String studentId,
            String studentName,
            String studentEmail,
            String courseSlug,
            String courseTitle,
            int durationMonths,
            String planLabel,
            LocalDate targetEndDate,
            String status,
            Instant enrolledAt,
            int totalTasks,
            int approvedTasks,
            int submittedTasks,
            int progressPercent,
            List<EnrollmentTaskSummaryDto> tasks
    ) {}

    public record SubmissionSnapshotDto(
            String submissionId,
            String taskId,
            String taskTitle,
            String taskType,
            String studentName,
            String studentEmail,
            int versionNumber,
            String status,
            Integer score,
            String feedback,
            String quizAnswersJson,
            String codeCompletion,
            String codespaceJson,
            String verificationProofJson,
            String githubUrl,
            String liveDemoUrl,
            String notes,
            Instant submittedAt
    ) {}

    public static class EnrollRequest {
        public String courseSlug;
        public String courseTitle;
        public String courseCategory;
        public Integer durationMonths; // 1, 3, 6 (defaults to 1)
    }

    public static class WorkspaceSaveRequest {
        public String quizAnswersJson;
        public String codeCompletion;
        public String codespaceJson;
    }

    public static class WorkspaceSubmitRequest {
        public String quizAnswersJson;
        public String codeCompletion;
        public String codespaceJson;
        public String githubUrl;
        public String liveDemoUrl;
        public String notes;
    }

    @Autowired private CourseEnrollmentRepository enrollmentRepository;
    @Autowired private StudentTaskWorkspaceRepository workspaceRepository;
    @Autowired private TaskItemRepository taskItemRepository;
    @Autowired private TaskSubmissionRepository submissionRepository;
    @Autowired private StudentTaskProgressRepository progressRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private NotificationService notificationService;
    @Autowired private AuditService auditService;

    @Transactional(readOnly = true)
    public CourseEnrollmentStatusDto getMyActiveEnrollment(String email) {
        User user = getUser(email);
        CourseEnrollment active = enrollmentRepository
                .findFirstByStudentIdAndStatusOrderByEnrolledAtDesc(user.getId(), "ACTIVE")
                .orElse(null);
        if (active == null) {
            return null;
        }
        return buildEnrollmentStatus(user, active);
    }

    @Transactional(readOnly = true)
    public List<CourseEnrollmentStatusDto> getMyEnrollmentHistory(String email) {
        User user = getUser(email);
        return enrollmentRepository.findByStudentIdOrderByEnrolledAtDesc(user.getId()).stream()
                .map(e -> buildEnrollmentStatus(user, e))
                .toList();
    }

    @Transactional
    public CourseEnrollmentStatusDto enrollInCourse(String email, EnrollRequest req, String ip) {
        if (req.courseSlug == null || req.courseSlug.isBlank() || req.courseTitle == null || req.courseTitle.isBlank()) {
            throw new BadRequestException("Course slug and title are required.");
        }
        User user = getUser(email);
        CourseEnrollment existing = enrollmentRepository
                .findFirstByStudentIdAndStatusOrderByEnrolledAtDesc(user.getId(), "ACTIVE")
                .orElse(null);
        if (existing != null) {
            throw new BadRequestException(
                    "You are already enrolled in \"" + existing.getCourseTitle()
                            + "\". A student can enroll in only one course at a time. Complete or withdraw your current course first."
            );
        }

        int months = (req.durationMonths != null && (req.durationMonths == 3 || req.durationMonths == 6))
                ? req.durationMonths : 1;
        String label = switch (months) {
            case 3 -> "3-Month Structured Plan";
            case 6 -> "6-Month Mastery Plan";
            default -> "1-Month Intensive Plan";
        };
        LocalDate targetEnd = LocalDate.now().plusDays(months * 30L);

        CourseEnrollment enrollment = new CourseEnrollment();
        enrollment.setStudent(user);
        enrollment.setCourseSlug(req.courseSlug.trim().toLowerCase(Locale.ROOT));
        enrollment.setCourseTitle(req.courseTitle.trim());
        enrollment.setCourseCategory(req.courseCategory != null ? req.courseCategory.trim() : "Software Engineering");
        enrollment.setDurationMonths(months);
        enrollment.setPlanLabel(label);
        enrollment.setTargetEndDate(targetEnd);
        enrollment.setStatus("ACTIVE");
        CourseEnrollment saved = enrollmentRepository.save(enrollment);

        seedFiveTasksForCourse(user, saved);

        notificationService.createNotification(
                user,
                "Enrolled: " + saved.getCourseTitle(),
                "Your 5 structured course tasks (notes, code completion & Codespace projects) are now ready in My Tasks.",
                "ENROLLMENT",
                "/student/tasks"
        );
        notificationService.notifyAdmins(
                "New Course Enrollment: " + user.getFirstName() + " " + user.getLastName(),
                user.getEmail() + " enrolled in " + saved.getCourseTitle() + " (5 tasks assigned).",
                "ENROLLMENT",
                "/portal/trainer"
        );
        auditService.log(user.getEmail(), "ROLE_STUDENT", "COURSE_ENROLLED", "CourseEnrollment", saved.getId(),
                saved.getCourseSlug(), ip);

        return buildEnrollmentStatus(user, saved);
    }

    @Transactional
    public void withdrawActiveEnrollment(String email, String ip) {
        User user = getUser(email);
        CourseEnrollment active = enrollmentRepository
                .findFirstByStudentIdAndStatusOrderByEnrolledAtDesc(user.getId(), "ACTIVE")
                .orElseThrow(() -> new BadRequestException("No active course enrollment found."));
        active.setStatus("WITHDRAWN");
        enrollmentRepository.save(active);
        auditService.log(user.getEmail(), "ROLE_STUDENT", "COURSE_WITHDRAWN", "CourseEnrollment", active.getId(),
                active.getCourseSlug(), ip);
    }

    @Transactional(readOnly = true)
    public WorkspaceViewDto getTaskWorkspace(String email, String taskId) {
        User user = getUser(email);
        TaskItem task = getAuthorizedTask(user, taskId);
        StudentTaskWorkspace ws = workspaceRepository.findByTaskIdAndStudentId(task.getId(), user.getId()).orElse(null);
        List<TaskSubmission> subs = submissionRepository.findByTaskIdAndStudentIdOrderByVersionNumberDesc(task.getId(), user.getId());
        String status = progressRepository.findByTaskIdAndStudentId(task.getId(), user.getId())
                .map(StudentTaskProgress::getStatus)
                .orElse(subs.isEmpty() ? "NOT_STARTED" : subs.get(0).getStatus());

        TaskSubmission latest = subs.isEmpty() ? null : subs.get(0);

        return new WorkspaceViewDto(
                task.getId(),
                task.getTaskCode(),
                task.getTitle(),
                task.getCourseSlug(),
                task.getTaskType() != null ? task.getTaskType() : "STANDARD",
                task.getCategory(),
                task.getInstructions(),
                task.getRequirements(),
                task.getExpectedOutput(),
                task.getEvaluationCriteria(),
                task.getStudyNotes(),
                task.getStarterCodeJson(),
                status,
                task.getDueDate(),
                ws != null ? ws.getQuizAnswersJson() : null,
                ws != null ? ws.getCodeCompletion() : null,
                ws != null ? ws.getCodespaceJson() : null,
                ws != null && ws.isVerificationPassed(),
                ws != null ? ws.getVerificationResultJson() : null,
                subs.size(),
                latest != null ? latest.getFeedback() : null,
                latest != null ? latest.getScore() : null,
                ws != null ? ws.getUpdatedAt() : null
        );
    }

    @Transactional
    public WorkspaceViewDto saveTaskWorkspace(String email, String taskId, WorkspaceSaveRequest req) {
        User user = getUser(email);
        TaskItem task = getAuthorizedTask(user, taskId);

        StudentTaskWorkspace ws = workspaceRepository.findByTaskIdAndStudentId(task.getId(), user.getId())
                .orElseGet(() -> new StudentTaskWorkspace(task, user));
        if (req.quizAnswersJson != null) ws.setQuizAnswersJson(req.quizAnswersJson);
        if (req.codeCompletion != null) ws.setCodeCompletion(req.codeCompletion);
        if (req.codespaceJson != null) ws.setCodespaceJson(req.codespaceJson);
        workspaceRepository.save(ws);

        StudentTaskProgress progress = progressRepository.findByTaskIdAndStudentId(task.getId(), user.getId())
                .orElseGet(() -> new StudentTaskProgress(task, user));
        if ("NOT_STARTED".equals(progress.getStatus())) {
            progress.setStatus("IN_PROGRESS");
            progress.setStartedAt(Instant.now());
            progressRepository.save(progress);
        }
        return getTaskWorkspace(email, taskId);
    }

    @Transactional
    public VerificationReport submitTaskFromWorkspace(String email, String taskId, WorkspaceSubmitRequest req, String ip) {
        User user = getUser(email);
        TaskItem task = getAuthorizedTask(user, taskId);

        StudentTaskWorkspace ws = workspaceRepository.findByTaskIdAndStudentId(task.getId(), user.getId())
                .orElseGet(() -> new StudentTaskWorkspace(task, user));
        if (req.quizAnswersJson != null) ws.setQuizAnswersJson(req.quizAnswersJson);
        if (req.codeCompletion != null) ws.setCodeCompletion(req.codeCompletion);
        if (req.codespaceJson != null) ws.setCodespaceJson(req.codespaceJson);

        VerificationReport report = runVerificationChecks(task, ws);
        String proofJson = writeJson(report);

        ws.setVerificationPassed(report.passed());
        ws.setVerificationResultJson(proofJson);
        workspaceRepository.save(ws);

        if (!report.passed()) {
            throw new BadRequestException(
                    "Verification checks failed (" + report.passedCount() + "/" + report.totalChecks()
                            + "). Complete the required notes/code/files before submitting."
            );
        }

        List<TaskSubmission> prev = submissionRepository.findByTaskIdAndStudentIdOrderByVersionNumberDesc(task.getId(), user.getId());
        int nextVersion = prev.isEmpty() ? 1 : prev.get(0).getVersionNumber() + 1;

        TaskSubmission sub = new TaskSubmission();
        sub.setTask(task);
        sub.setStudent(user);
        sub.setVersionNumber(nextVersion);
        sub.setGithubUrl(trimToNull(req.githubUrl));
        sub.setLiveDemoUrl(trimToNull(req.liveDemoUrl));
        sub.setSubmissionUrl(trimToNull(req.githubUrl) != null ? req.githubUrl.trim() : "workspace://task/" + task.getTaskCode());
        sub.setNotes(trimToNull(req.notes));
        sub.setQuizAnswersJson(ws.getQuizAnswersJson());
        sub.setCodeCompletion(ws.getCodeCompletion());
        sub.setCodespaceJson(ws.getCodespaceJson());
        sub.setVerificationProofJson(proofJson);
        sub.setStatus("SUBMITTED");
        sub.setEvaluationStatus("PENDING");
        submissionRepository.save(sub);

        StudentTaskProgress progress = progressRepository.findByTaskIdAndStudentId(task.getId(), user.getId())
                .orElseGet(() -> new StudentTaskProgress(task, user));
        progress.setStatus("SUBMITTED");
        if (progress.getStartedAt() == null) progress.setStartedAt(Instant.now());
        progressRepository.save(progress);

        notificationService.notifyAdmins(
                "Course Task Verified & Submitted: " + task.getTitle(),
                user.getFirstName() + " " + user.getLastName() + " passed " + report.passedCount() + "/" + report.totalChecks()
                        + " automated checks (v" + nextVersion + "). Ready for trainer review.",
                "SUBMISSION",
                "/portal/trainer"
        );
        auditService.log(user.getEmail(), "ROLE_STUDENT", "COURSE_TASK_SUBMITTED", "TaskSubmission", sub.getId(),
                task.getTaskCode() + " v" + nextVersion + " checks=" + report.passedCount() + "/" + report.totalChecks(), ip);

        return report;
    }

    // ── Trainer / Admin Tracking & Verification Views ──

    @Transactional(readOnly = true)
    public List<TrainerEnrollmentTrackDto> listAllEnrollmentsForTrainer() {
        List<CourseEnrollment> all = enrollmentRepository.findAll().stream()
                .filter(e -> !"WITHDRAWN".equals(e.getStatus()))
                .sorted((a, b) -> b.getEnrolledAt().compareTo(a.getEnrolledAt()))
                .toList();
        List<TrainerEnrollmentTrackDto> out = new ArrayList<>();
        for (CourseEnrollment e : all) {
            CourseEnrollmentStatusDto st = buildEnrollmentStatus(e.getStudent(), e);
            out.add(new TrainerEnrollmentTrackDto(
                    e.getId(),
                    e.getStudent().getId(),
                    (e.getStudent().getFirstName() + " " + e.getStudent().getLastName()).trim(),
                    e.getStudent().getEmail(),
                    e.getCourseSlug(),
                    e.getCourseTitle(),
                    e.getDurationMonths(),
                    e.getPlanLabel(),
                    e.getTargetEndDate(),
                    e.getStatus(),
                    e.getEnrolledAt(),
                    st.totalTasks(),
                    st.approvedTasks(),
                    st.submittedOrReviewTasks(),
                    st.progressPercent(),
                    st.tasks()
            ));
        }
        return out;
    }

    @Transactional(readOnly = true)
    public SubmissionSnapshotDto getSubmissionSnapshot(String submissionId) {
        TaskSubmission s = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found."));
        return new SubmissionSnapshotDto(
                s.getId(),
                s.getTask().getId(),
                s.getTask().getTitle(),
                s.getTask().getTaskType() != null ? s.getTask().getTaskType() : "STANDARD",
                (s.getStudent().getFirstName() + " " + s.getStudent().getLastName()).trim(),
                s.getStudent().getEmail(),
                s.getVersionNumber(),
                s.getStatus(),
                s.getScore(),
                s.getFeedback(),
                s.getQuizAnswersJson(),
                s.getCodeCompletion(),
                s.getCodespaceJson(),
                s.getVerificationProofJson(),
                s.getGithubUrl(),
                s.getLiveDemoUrl(),
                s.getNotes(),
                s.getSubmittedAt()
        );
    }

    @Transactional
    public void syncCourseCompletionIfAllApproved(User student, TaskItem task) {
        if (task.getCourseSlug() == null || task.getCourseSlug().isBlank()) return;
        CourseEnrollment active = enrollmentRepository
                .findFirstByStudentIdAndStatusOrderByEnrolledAtDesc(student.getId(), "ACTIVE")
                .orElse(null);
        if (active == null || !Objects.equals(active.getCourseSlug(), task.getCourseSlug())) return;

        CourseEnrollmentStatusDto st = buildEnrollmentStatus(student, active);
        if (st.totalTasks() > 0 && st.approvedTasks() >= st.totalTasks()) {
            active.setStatus("COMPLETED");
            active.setCompletedAt(Instant.now());
            enrollmentRepository.save(active);
            notificationService.createNotification(
                    student,
                    "Course Completed: " + active.getCourseTitle(),
                    "Congratulations! All " + st.totalTasks() + " tasks have been verified and approved.",
                    "CERTIFICATE",
                    "/student/documents"
            );
        }
    }

    // ── Automated Verification Engine ──

    private VerificationReport runVerificationChecks(TaskItem task, StudentTaskWorkspace ws) {
        String type = task.getTaskType() != null ? task.getTaskType() : "STANDARD";
        List<VerificationCheck> checks = new ArrayList<>();

        if ("CONTENT_EXERCISE".equals(type) || "CODE_EXERCISE".equals(type)) {
            int answered = countNonEmptyJsonAnswers(ws.getQuizAnswersJson());
            checks.add(new VerificationCheck(
                    "Notes / Test Questions Answered",
                    answered >= 2,
                    answered + " question(s) answered (minimum 2 required)."
            ));

            String code = ws.getCodeCompletion() != null ? ws.getCodeCompletion().trim() : "";
            checks.add(new VerificationCheck(
                    "Code Completion Exercise Filled",
                    code.length() >= 30 && !code.contains("// TODO:"),
                    code.contains("// TODO:")
                            ? "Replace all '// TODO:' placeholders with your working solution."
                            : "Solution length: " + code.length() + " characters."
            ));

            checks.add(new VerificationCheck(
                    "Valid Syntax / Implementation Token",
                    containsLanguageToken(code, task.getCourseSlug()),
                    "Verified code contains core language constructs for " + (task.getCourseSlug() != null ? task.getCourseSlug() : "course") + "."
            ));
        } else if ("CODESPACE_PROJECT".equals(type)) {
            List<Map<String, Object>> nodes = parseCodespaceNodes(ws.getCodespaceJson());
            long fileCount = nodes.stream().filter(n -> "file".equals(n.get("type"))).count();
            long folderCount = nodes.stream().filter(n -> "folder".equals(n.get("type"))).count();
            int totalChars = nodes.stream()
                    .filter(n -> "file".equals(n.get("type")))
                    .mapToInt(n -> String.valueOf(n.getOrDefault("content", "")).trim().length())
                    .sum();
            boolean hasReadme = nodes.stream().anyMatch(n ->
                    "file".equals(n.get("type")) && String.valueOf(n.getOrDefault("path", "")).toLowerCase(Locale.ROOT).endsWith("readme.md"));

            checks.add(new VerificationCheck(
                    "Codespace Files Created",
                    fileCount >= 2,
                    fileCount + " file(s) and " + folderCount + " folder(s) present (minimum 2 files required)."
            ));
            checks.add(new VerificationCheck(
                    "Project Code Written",
                    totalChars >= 80,
                    totalChars + " total code/documentation characters (minimum 80 required)."
            ));
            checks.add(new VerificationCheck(
                    "Project README Documentation",
                    hasReadme,
                    hasReadme ? "README.md found in workspace." : "Include a README.md explaining how to run your project."
            ));
        } else {
            checks.add(new VerificationCheck(
                    "Submission Provided",
                    (ws.getCodeCompletion() != null && !ws.getCodeCompletion().isBlank())
                            || (ws.getCodespaceJson() != null && ws.getCodespaceJson().length() > 10),
                    "Checked workspace content."
            ));
        }

        int passed = (int) checks.stream().filter(VerificationCheck::passed).count();
        boolean allPassed = !checks.isEmpty() && passed == checks.size();
        return new VerificationReport(allPassed, passed, checks.size(), Instant.now().toString(), checks);
    }

    private boolean containsLanguageToken(String code, String slug) {
        String lower = code.toLowerCase(Locale.ROOT);
        String s = slug != null ? slug.toLowerCase(Locale.ROOT) : "";
        if (s.contains("python") || s.contains("machine") || s.contains("data")) {
            return lower.contains("def ") || lower.contains("import ") || lower.contains("print(") || lower.contains("return ");
        }
        if (s.contains("sql") || s.contains("database")) {
            return lower.contains("select ") || lower.contains("create ") || lower.contains("insert ");
        }
        if (s.contains("web") || s.contains("react") || s.contains("javascript") || s.contains("frontend")) {
            return lower.contains("function") || lower.contains("const ") || lower.contains("return") || lower.contains("<");
        }
        return lower.contains("class ") || lower.contains("void ") || lower.contains("return") || lower.contains("function") || lower.contains("def ") || code.length() >= 40;
    }

    // ── Seed 5 Structured Tasks for Enrolled Course ──

    private void seedFiveTasksForCourse(User student, CourseEnrollment enrollment) {
        String slug = enrollment.getCourseSlug();
        String title = enrollment.getCourseTitle();
        String shortCode = slug.replaceAll("[^a-zA-Z0-9]", "").toUpperCase(Locale.ROOT);
        if (shortCode.length() > 6) shortCode = shortCode.substring(0, 6);
        String uniqueTag = UUID.randomUUID().toString().replace("-", "").substring(0, 4).toUpperCase(Locale.ROOT);
        LocalDate today = LocalDate.now();

        int months = enrollment.getDurationMonths();
        int[] dayOffsets = switch (months) {
            case 3 -> new int[]{14, 30, 50, 70, 90};
            case 6 -> new int[]{25, 55, 95, 140, 180};
            default -> new int[]{4, 9, 15, 22, 30}; // 1-Month Intensive Plan (primary focus)
        };
        int[] weeks = switch (months) {
            case 3 -> new int[]{2, 4, 7, 10, 13};
            case 6 -> new int[]{4, 8, 14, 20, 26};
            default -> new int[]{1, 2, 2, 3, 4}; // 1-Month Plan weeks
        };

        List<CourseRoadmapCatalog.RoadmapTaskSpec> roadmap =
                CourseRoadmapCatalog.buildRoadmapTasks(slug, title, enrollment.getCourseCategory(), months);

        for (int i = 0; i < roadmap.size() && i < 5; i++) {
            CourseRoadmapCatalog.RoadmapTaskSpec spec = roadmap.get(i);
            String metaJson = spec.questions() != null
                    ? writeJson(Map.of(
                            "questions", spec.questions(),
                            "starterCode", spec.starterCode() != null ? spec.starterCode() : ""
                    ))
                    : null;
            String codespaceJson = spec.starterCodespace() != null
                    ? writeJson(spec.starterCodespace())
                    : null;

            createSeededTask(
                    student,
                    enrollment,
                    shortCode + "-" + uniqueTag + "-T" + (i + 1),
                    weeks[i],
                    today.plusDays(dayOffsets[i]),
                    spec.title(),
                    spec.category(),
                    spec.taskType(),
                    spec.priority(),
                    spec.instructions(),
                    spec.requirements(),
                    spec.expectedOutput(),
                    spec.evaluationCriteria(),
                    spec.studyNotes(),
                    metaJson,
                    spec.starterCode(),
                    codespaceJson
            );
        }
    }

    private void createSeededTask(
            User student, CourseEnrollment enrollment, String taskCode, int week, LocalDate dueDate,
            String title, String category, String taskType, String priority,
            String instructions, String requirements, String expectedOutput, String evalCriteria,
            String studyNotes, String starterMetaJson, String starterCode, String starterCodespaceJson) {
        TaskItem t = new TaskItem();
        t.setTaskCode(taskCode);
        t.setAssignedStudent(student);
        t.setCourseSlug(enrollment.getCourseSlug());
        t.setTitle(title);
        t.setDescription(instructions);
        t.setCategory(category);
        t.setTaskType(taskType);
        t.setPriority(priority);
        t.setInstructions(instructions);
        t.setRequirements(requirements);
        t.setExpectedOutput(expectedOutput);
        t.setEvaluationCriteria(evalCriteria);
        t.setStudyNotes(studyNotes);
        t.setStarterCodeJson(starterMetaJson);
        t.setWeekNumber(week);
        t.setAssignedDate(LocalDate.now());
        t.setDueDate(dueDate);
        t.setMaxScore(100);
        TaskItem saved = taskItemRepository.save(t);

        progressRepository.save(new StudentTaskProgress(saved, student));

        StudentTaskWorkspace ws = new StudentTaskWorkspace(saved, student);
        ws.setCodeCompletion(starterCode);
        ws.setCodespaceJson(starterCodespaceJson);
        workspaceRepository.save(ws);
    }

    private String buildStarterSnippet(String slug, String title) {
        String s = slug.toLowerCase(Locale.ROOT);
        if (s.contains("python") || s.contains("machine") || s.contains("data")) {
            return "# Simple Exercise: Complete the function to return a greeting for each name\n"
                    + "def greet_students(names):\n"
                    + "    # TODO: Format each name like 'Welcome to " + title + ", <name>!'\n"
                    + "    return [f'Hello, {name}!' for name in names]\n\n"
                    + "if __name__ == '__main__':\n"
                    + "    result = greet_students(['Aarav', 'Priya'])\n"
                    + "    for line in result:\n"
                    + "        print(line)\n";
        }
        if (s.contains("web") || s.contains("react") || s.contains("front") || s.contains("javascript")) {
            return "// Simple Exercise: Return uppercase course tags and print the result\n"
                    + "function formatTags(tags) {\n"
                    + "  // TODO: Customize or add a new tag for " + title + "\n"
                    + "  return tags.map((tag) => tag.trim().toUpperCase());\n"
                    + "}\n\n"
                    + "const output = formatTags(['mavrista', '" + slug + "', 'practice']);\n"
                    + "console.log('Formatted Tags:', output);\n";
        }
        return "// Simple Exercise: Complete the solve() method and click Run Code to see the output!\n"
                + "public class ExerciseSolution {\n"
                + "    public static String solve(String studentName) {\n"
                + "        // TODO: Customize this welcome message for " + title + "\n"
                + "        return \"Welcome to " + title + ", \" + studentName + \"!\";\n"
                + "    }\n\n"
                + "    public static void main(String[] args) {\n"
                + "        System.out.println(solve(\"Student\"));\n"
                + "        int totalTasks = 5;\n"
                + "        System.out.println(\"Total tasks in plan: \" + totalTasks);\n"
                + "    }\n"
                + "}\n";
    }

    private String buildStarterCodespace(String slug, String title, boolean capstone) {
        String s = slug.toLowerCase(Locale.ROOT);
        String mainPath = (s.contains("python") || s.contains("machine") || s.contains("data"))
                ? "src/main.py"
                : (s.contains("web") || s.contains("react"))
                    ? "src/index.html"
                    : "src/Main.java";
        String mainContent = (s.contains("python") || s.contains("machine") || s.contains("data"))
                ? "def main():\n    print('Starting " + title + " project')\n\nif __name__ == '__main__':\n    main()\n"
                : (s.contains("web") || s.contains("react"))
                    ? "<!doctype html>\n<html>\n<head><title>" + title + "</title></head>\n<body>\n  <h1>" + title + "</h1>\n</body>\n</html>\n"
                    : "public class Main {\n    public static void main(String[] args) {\n        System.out.println(\"Starting " + title + " project\");\n    }\n}\n";

        List<Map<String, String>> nodes = List.of(
                Map.of("id", UUID.randomUUID().toString(), "path", "src", "type", "folder", "content", ""),
                Map.of("id", UUID.randomUUID().toString(), "path", mainPath, "type", "file", "content", mainContent),
                Map.of("id", UUID.randomUUID().toString(), "path", "README.md", "type", "file",
                        "content", "# " + title + (capstone ? " — Capstone Project" : " — Mini Project") + "\n\n## Overview\nDescribe your implementation here.\n\n## How to Run\nExplain steps to execute your project.\n")
        );
        return writeJson(nodes);
    }

    private CourseEnrollmentStatusDto buildEnrollmentStatus(User user, CourseEnrollment e) {
        List<TaskItem> courseTasks = taskItemRepository.findAssignedToStudent(user.getId(), null).stream()
                .filter(t -> Objects.equals(t.getCourseSlug(), e.getCourseSlug()))
                .sorted((a, b) -> Integer.compare(
                        a.getWeekNumber() != null ? a.getWeekNumber() : 99,
                        b.getWeekNumber() != null ? b.getWeekNumber() : 99))
                .toList();

        List<EnrollmentTaskSummaryDto> summaries = new ArrayList<>();
        int approved = 0;
        int submittedOrReview = 0;
        int inProgress = 0;

        for (TaskItem t : courseTasks) {
            List<TaskSubmission> subs = submissionRepository.findByTaskIdAndStudentIdOrderByVersionNumberDesc(t.getId(), user.getId());
            StudentTaskWorkspace ws = workspaceRepository.findByTaskIdAndStudentId(t.getId(), user.getId()).orElse(null);
            String status = progressRepository.findByTaskIdAndStudentId(t.getId(), user.getId())
                    .map(StudentTaskProgress::getStatus)
                    .orElse(subs.isEmpty() ? "NOT_STARTED" : subs.get(0).getStatus());
            if ("APPROVED".equals(status)) approved++;
            else if ("SUBMITTED".equals(status) || "UNDER_REVIEW".equals(status)) submittedOrReview++;
            else if ("IN_PROGRESS".equals(status) || "REVISION_REQUIRED".equals(status)) inProgress++;

            TaskSubmission latest = subs.isEmpty() ? null : subs.get(0);
            summaries.add(new EnrollmentTaskSummaryDto(
                    t.getId(),
                    t.getTaskCode(),
                    t.getTitle(),
                    t.getCategory(),
                    t.getTaskType() != null ? t.getTaskType() : "STANDARD",
                    t.getWeekNumber(),
                    t.getDueDate(),
                    status,
                    ws != null && ws.isVerificationPassed(),
                    subs.size(),
                    latest != null ? latest.getScore() : null,
                    latest != null ? latest.getId() : null,
                    latest != null ? latest.getFeedback() : null
            ));
        }

        int total = summaries.size();
        // Progress reflects verified approvals cleanly (plus partial credit for verified submissions awaiting trainer sign-off)
        double weighted = approved + (submittedOrReview * 0.5);
        int progressPct = total > 0 ? (int) Math.min(100, Math.round((weighted * 100.0) / total)) : 0;

        return new CourseEnrollmentStatusDto(
                e.getId(), e.getCourseSlug(), e.getCourseTitle(), e.getCourseCategory(),
                e.getStatus(), e.getDurationMonths(), e.getPlanLabel(), e.getTargetEndDate(),
                e.getEnrolledAt(), e.getCompletedAt(),
                total, approved, submittedOrReview, inProgress, progressPct, summaries
        );
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
    }

    private TaskItem getAuthorizedTask(User user, String taskId) {
        TaskItem t = taskItemRepository.findById(taskId)
                .filter(x -> !x.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found."));
        boolean assigned = t.getAssignedStudent() != null && Objects.equals(t.getAssignedStudent().getId(), user.getId());
        if (!assigned && t.getBatch() == null) {
            throw new ResourceNotFoundException("Task is not assigned to your account.");
        }
        return t;
    }

    private int countNonEmptyJsonAnswers(String json) {
        if (json == null || json.isBlank()) return 0;
        try {
            Map<String, String> map = MAPPER.readValue(json, new TypeReference<>() {});
            return (int) map.values().stream().filter(v -> v != null && v.trim().length() >= 8).count();
        } catch (Exception e) {
            return json.trim().length() >= 10 ? 1 : 0;
        }
    }

    private List<Map<String, Object>> parseCodespaceNodes(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return MAPPER.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private String writeJson(Object obj) {
        try {
            return MAPPER.writeValueAsString(obj);
        } catch (Exception e) {
            return "{}";
        }
    }

    private String trimToNull(String val) {
        return (val == null || val.isBlank()) ? null : val.trim();
    }
}
