package com.mavrista.service;

import com.mavrista.dto.ApplicationSubmissionResponse;
import com.mavrista.dto.IssuedDocumentDto;
import com.mavrista.dto.NotificationDto;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.ProgramApplicationResponse;
import com.mavrista.dto.StudentDashboardSummaryDto;
import com.mavrista.dto.StudentInternshipOverviewDto;
import com.mavrista.dto.StudentProfileDetailDto;
import com.mavrista.dto.StudentProfileUpdateRequest;
import com.mavrista.dto.StudentProjectDto;
import com.mavrista.dto.StudentTaskDto;
import com.mavrista.dto.SupportTicketCreateRequest;
import com.mavrista.dto.TaskSubmissionDto;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.Notification;
import com.mavrista.model.Project;
import com.mavrista.model.StudentProfile;
import com.mavrista.model.StudentTaskProgress;
import com.mavrista.model.SupportTicket;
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
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

@Service
public class StudentDashboardService {

    @Autowired private UserRepository userRepository;
    @Autowired private StudentProfileRepository profileRepository;
    @Autowired private TaskItemRepository taskItemRepository;
    @Autowired private TaskSubmissionRepository submissionRepository;
    @Autowired private StudentTaskProgressRepository progressRepository;
    @Autowired private IssuedDocumentRepository documentRepository;
    @Autowired private NotificationRepository notificationRepository;
    @Autowired private SupportTicketRepository supportRepository;
    @Autowired private ApplicationSubmissionRepository applicationSubmissionRepository;
    @Autowired private ProgramApplicationRepository programApplicationRepository;
    @Autowired private FileStorageService fileStorageService;
    @Autowired private NotificationService notificationService;
    @Autowired private AuditService auditService;

    // ── Dashboard Overview (Live Stats) ──

    @Transactional(readOnly = true)
    public StudentDashboardSummaryDto getDashboardSummary(String email) {
        User user = getUserOrThrow(email);
        StudentProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        StudentProfileDetailDto profileDto = StudentProfileDetailDto.from(user, profile);

        List<StudentTaskDto> tasks = loadAssignedTaskDtos(user, profile);
        List<TaskSubmission> allSubs = submissionRepository.findByStudentIdOrderBySubmittedAtDesc(user.getId());
        List<StudentProjectDto> projects = buildProjectDtos(tasks);

        int totalTasks = tasks.size();
        int completed = (int) tasks.stream().filter(t -> "APPROVED".equals(t.status())).count();
        int inProgress = (int) tasks.stream().filter(t -> "IN_PROGRESS".equals(t.status())).count();
        int underReview = (int) tasks.stream().filter(t -> "SUBMITTED".equals(t.status()) || "UNDER_REVIEW".equals(t.status())).count();
        int overdue = (int) tasks.stream().filter(StudentTaskDto::overdue).count();
        int pending = (int) tasks.stream().filter(t ->
                "NOT_STARTED".equals(t.status()) || "IN_PROGRESS".equals(t.status())
                        || "REVISION_REQUIRED".equals(t.status()) || "OVERDUE".equals(t.status())).count();

        int completionPct = totalTasks > 0 ? (int) Math.round((completed * 100.0) / totalTasks) : 0;

        int totalSubs = allSubs.size();
        int approvedSubs = (int) allSubs.stream().filter(s -> "APPROVED".equals(s.getStatus())).count();
        int approvalRate = totalSubs > 0 ? (int) Math.round((approvedSubs * 100.0) / totalSubs) : 0;

        int projectsTotal = projects.size();
        int projectsCompleted = (int) projects.stream().filter(p -> "COMPLETED".equals(p.status())).count();

        Map<String, Integer> breakdown = new LinkedHashMap<>();
        for (String key : List.of("NOT_STARTED", "IN_PROGRESS", "SUBMITTED", "UNDER_REVIEW", "REVISION_REQUIRED", "APPROVED", "REJECTED", "OVERDUE")) {
            breakdown.put(key, (int) tasks.stream().filter(t -> key.equals(t.status())).count());
        }

        List<StudentDashboardSummaryDto.ActivityPoint> timeline = new ArrayList<>();
        if (profile != null && profile.getCreatedAt() != null) {
            timeline.add(new StudentDashboardSummaryDto.ActivityPoint(
                    "Profile & Onboarding Created",
                    "Domain: " + profile.getInternshipDomain(),
                    profile.getApplicationStatus(),
                    profile.getCreatedAt()
            ));
        }
        if (profile != null && profile.getAssignedBatch() != null) {
            timeline.add(new StudentDashboardSummaryDto.ActivityPoint(
                    "Assigned Cohort: " + profile.getAssignedBatch().getName(),
                    "Batch Code: " + profile.getAssignedBatch().getBatchCode(),
                    profile.getAssignedBatch().getStatus(),
                    profile.getUpdatedAt() != null ? profile.getUpdatedAt() : profile.getCreatedAt()
            ));
        }
        for (TaskSubmission s : allSubs.stream().limit(8).toList()) {
            timeline.add(new StudentDashboardSummaryDto.ActivityPoint(
                    "Submitted v" + s.getVersionNumber() + " — " + s.getTask().getTitle(),
                    s.getScore() != null ? "Score: " + s.getScore() + "/" + s.getTask().getMaxScore() : "Submission recorded",
                    s.getStatus(),
                    s.getSubmittedAt()
            ));
            if (s.getReviewedAt() != null) {
                timeline.add(new StudentDashboardSummaryDto.ActivityPoint(
                        "Evaluation: " + s.getTask().getTitle(),
                        s.getFeedback() != null ? s.getFeedback() : "Reviewed by mentor",
                        s.getStatus(),
                        s.getReviewedAt()
                ));
            }
        }
        timeline.sort(Comparator.comparing(StudentDashboardSummaryDto.ActivityPoint::timestamp, Comparator.nullsLast(Comparator.reverseOrder())));

        List<StudentDashboardSummaryDto.ActivityPoint> activity = new ArrayList<>(timeline);
        for (var doc : documentRepository.findByStudentIdOrderByIssuedAtDesc(user.getId())) {
            activity.add(new StudentDashboardSummaryDto.ActivityPoint(
                    "Document Issued: " + doc.getTitle(),
                    doc.getDocumentNumber(),
                    doc.isRevoked() ? "REVOKED" : "ISSUED",
                    doc.getIssuedAt()
            ));
        }
        activity.sort(Comparator.comparing(StudentDashboardSummaryDto.ActivityPoint::timestamp, Comparator.nullsLast(Comparator.reverseOrder())));

        long unread = notificationRepository.countByRecipientIdAndReadFalse(user.getId());

        return new StudentDashboardSummaryDto(
                profileDto.getStudentCode(),
                profileDto.getInternshipCode(),
                (user.getFirstName() + " " + user.getLastName()).trim(),
                user.getEmail(),
                profileDto.getApplicationStatus(),
                profileDto.getInternshipDomain(),
                profileDto.getAssignedBatchCode(),
                profileDto.getAssignedBatchName(),
                profileDto.getCoordinatorName(),
                profileDto.getCoordinatorEmail(),
                profileDto.getStartDate(),
                profileDto.getEndDate(),
                profileDto.getProfileCompletionPercent(),
                totalTasks,
                completed,
                inProgress,
                pending,
                underReview,
                overdue,
                projectsTotal,
                projectsCompleted,
                totalSubs,
                approvedSubs,
                approvalRate,
                completionPct,
                unread,
                breakdown,
                timeline.stream().limit(10).toList(),
                activity.stream().limit(15).toList()
        );
    }

    // ── Module 10: Student Profile Management ──

    @Transactional
    public StudentProfileDetailDto getMyProfile(String email) {
        User user = getUserOrThrow(email);
        StudentProfile p = profileRepository.findByUserId(user.getId()).orElse(null);
        if (p != null && (p.getStudentCode() == null || p.getStudentCode().isBlank())) {
            p.setStudentCode(generateStudentCode());
            p = profileRepository.save(p);
        }
        return StudentProfileDetailDto.from(user, p);
    }

    @Transactional
    public StudentProfileDetailDto updateMyProfile(String email, StudentProfileUpdateRequest req, String ip) {
        validateHttpUrl(req.getGithubUrl(), "GitHub URL");
        validateHttpUrl(req.getLinkedinUrl(), "LinkedIn URL");
        validateHttpUrl(req.getPortfolioUrl(), "Portfolio URL");

        User user = getUserOrThrow(email);
        user.setFirstName(req.getFirstName().trim());
        user.setLastName(req.getLastName().trim());
        user.setMobileNumber(req.getMobileNumber().trim());
        userRepository.save(user);

        StudentProfile p = profileRepository.findByUserId(user.getId()).orElseGet(() -> {
            StudentProfile np = new StudentProfile();
            np.setUser(user);
            np.setApplicationStatus("PROFILE_DRAFT");
            np.setDeclarationAccepted(true);
            np.setHadPastInternship(false);
            np.setHasDomainProjects(false);
            return np;
        });

        if (p.getStudentCode() == null || p.getStudentCode().isBlank()) {
            p.setStudentCode(generateStudentCode());
        }
        p.setMobileNumber(req.getMobileNumber().trim());
        p.setWhatsappNumber(notBlankOr(req.getWhatsappNumber(), req.getMobileNumber().trim()));
        p.setGender(notBlankOr(req.getGender(), "PREFER_NOT_TO_SAY"));
        p.setDob(req.getDob() != null ? req.getDob() : (p.getDob() != null ? p.getDob() : LocalDate.of(2003, 1, 1)));
        p.setCity(req.getCity().trim());
        p.setState(req.getState().trim());
        p.setCollegeName(req.getCollegeName().trim());
        p.setUniversity(notBlankOr(req.getUniversity(), req.getCollegeName().trim()));
        p.setDegree(req.getDegree().trim());
        p.setBranchDepartment(req.getBranchDepartment().trim());
        p.setExpectedGraduationYear(req.getExpectedGraduationYear() != null ? req.getExpectedGraduationYear() : LocalDate.now().getYear() + 1);
        p.setCurrentYearOfStudy(notBlankOr(req.getCurrentYearOfStudy(), "Final Year"));
        p.setAreasOfInterest(notBlankOr(req.getAreasOfInterest(), "Software Development"));
        p.setLanguagesKnown(notBlankOr(req.getLanguagesKnown(), "Java, JavaScript"));
        p.setSkillLevel(notBlankOr(req.getSkillLevel(), "Beginner"));
        p.setHadPastInternship(Boolean.TRUE.equals(req.getHadPastInternship()));
        p.setPastInternshipDetails(trimToNull(req.getPastInternshipDetails()));
        p.setInternshipDomain(notBlankOr(req.getInternshipDomain(), notBlankOr(p.getInternshipDomain(), "Full Stack Java")));
        p.setInternshipDuration(notBlankOr(req.getInternshipDuration(), notBlankOr(p.getInternshipDuration(), "1 Month")));
        p.setHasDomainProjects(Boolean.TRUE.equals(req.getHasDomainProjects()));
        p.setProjectDetails(trimToNull(req.getProjectDetails()));
        p.setGithubUrl(trimToNull(req.getGithubUrl()));
        p.setLinkedinUrl(trimToNull(req.getLinkedinUrl()));
        p.setPortfolioUrl(trimToNull(req.getPortfolioUrl()));
        p.setExpectations(notBlankOr(req.getExpectations(), "Practical engineering skills"));
        p.setPreferredCommunication(notBlankOr(req.getPreferredCommunication(), "Email"));
        if (p.getReferralSource() == null) p.setReferralSource("Portal");

        StudentProfile saved = profileRepository.save(p);
        auditService.log(user.getEmail(), "ROLE_STUDENT", "STUDENT_PROFILE_UPDATED", "StudentProfile", saved.getId(),
                "Updated profile details", ip);
        return StudentProfileDetailDto.from(user, saved);
    }

    @Transactional
    public StudentProfileDetailDto uploadProfilePicture(String email, MultipartFile file, String ip) {
        User user = getUserOrThrow(email);
        StudentProfile p = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new BadRequestException("Save your basic profile details before uploading a profile picture."));
        String oldPath = p.getProfilePicturePath();
        String stored = fileStorageService.storeFile(file, "profile-pictures", user.getId());
        p.setProfilePicturePath(stored);
        StudentProfile saved = profileRepository.save(p);
        if (oldPath != null && !oldPath.isBlank()) fileStorageService.deleteStoredFile(oldPath);
        auditService.log(user.getEmail(), "ROLE_STUDENT", "PROFILE_PICTURE_UPDATED", "StudentProfile", saved.getId(),
                "Uploaded avatar", ip);
        return StudentProfileDetailDto.from(user, saved);
    }

    @Transactional
    public StudentProfileDetailDto uploadResume(String email, MultipartFile file, String ip) {
        User user = getUserOrThrow(email);
        StudentProfile p = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new BadRequestException("Save your basic profile details before uploading a resume."));
        String oldPath = p.getResumePath();
        String stored = fileStorageService.storeFile(file, "resumes", user.getId());
        p.setResumePath(stored);
        StudentProfile saved = profileRepository.save(p);
        if (oldPath != null && !oldPath.isBlank()) fileStorageService.deleteStoredFile(oldPath);
        auditService.log(user.getEmail(), "ROLE_STUDENT", "PROFILE_RESUME_UPDATED", "StudentProfile", saved.getId(),
                "Updated resume", ip);
        return StudentProfileDetailDto.from(user, saved);
    }

    @Transactional(readOnly = true)
    public Resource loadMyProfileFile(String email, String kind) {
        User user = getUserOrThrow(email);
        StudentProfile p = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        String path = "picture".equalsIgnoreCase(kind) ? p.getProfilePicturePath() : p.getResumePath();
        return fileStorageService.loadStoredFile(path);
    }

    // ── My Internship & History ──

    @Transactional(readOnly = true)
    public StudentInternshipOverviewDto getMyInternship(String email) {
        User user = getUserOrThrow(email);
        StudentProfile p = profileRepository.findByUserId(user.getId()).orElse(null);
        StudentProfileDetailDto d = StudentProfileDetailDto.from(user, p);

        List<ApplicationSubmissionResponse> central = applicationSubmissionRepository
                .findByApplicantUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(ApplicationSubmissionResponse::from).toList();
        List<ProgramApplicationResponse> programApps = programApplicationRepository
                .findByStudentIdWithDetails(user.getId())
                .stream().map(ProgramApplicationResponse::from).toList();

        return new StudentInternshipOverviewDto(
                d.getInternshipCode(),
                d.getStudentCode(),
                d.getInternshipDomain(),
                d.getInternshipDuration(),
                d.getApplicationStatus(),
                d.getAssignedBatchId(),
                d.getAssignedBatchCode(),
                d.getAssignedBatchName(),
                p != null && p.getAssignedBatch() != null ? p.getAssignedBatch().getStatus() : null,
                d.getStartDate(),
                d.getEndDate(),
                d.getCoordinatorName(),
                d.getCoordinatorEmail(),
                central,
                programApps
        );
    }

    // ── My Projects ──

    @Transactional(readOnly = true)
    public List<StudentProjectDto> getMyProjects(String email) {
        User user = getUserOrThrow(email);
        StudentProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        List<StudentTaskDto> tasks = loadAssignedTaskDtos(user, profile);
        return buildProjectDtos(tasks);
    }

    private List<StudentProjectDto> buildProjectDtos(List<StudentTaskDto> tasks) {
        Map<String, List<StudentTaskDto>> byProject = new LinkedHashMap<>();
        Map<String, Project> projectEntities = new LinkedHashMap<>();

        List<String> taskIds = tasks.stream().map(StudentTaskDto::id).toList();
        if (!taskIds.isEmpty()) {
            for (TaskItem ti : taskItemRepository.findAllById(taskIds)) {
                if (ti.getProject() != null) {
                    projectEntities.put(ti.getProject().getId(), ti.getProject());
                }
            }
        }

        for (StudentTaskDto t : tasks) {
            if (t.projectId() != null && projectEntities.containsKey(t.projectId())) {
                byProject.computeIfAbsent(t.projectId(), k -> new ArrayList<>()).add(t);
            }
        }

        List<StudentProjectDto> result = new ArrayList<>();
        for (Map.Entry<String, List<StudentTaskDto>> entry : byProject.entrySet()) {
            Project proj = projectEntities.get(entry.getKey());
            List<StudentTaskDto> projTasks = entry.getValue();
            int total = projTasks.size();
            int done = (int) projTasks.stream().filter(t -> "APPROVED".equals(t.status())).count();
            int pct = total > 0 ? (int) Math.round((done * 100.0) / total) : 0;
            String projStatus = total > 0 && done == total ? "COMPLETED" : done > 0 ? "IN_PROGRESS" : "ASSIGNED";
            result.add(new StudentProjectDto(
                    proj.getId(),
                    proj.getTitle(),
                    proj.getSlug(),
                    proj.getCategory(),
                    proj.getDescription(),
                    proj.getOverview(),
                    proj.getFunctionalModules(),
                    proj.getDocumentation(),
                    proj.getTechStack(),
                    total,
                    done,
                    pct,
                    projStatus,
                    projTasks
            ));
        }
        return result;
    }

    // ── Module 11: Student Tasks & Versioned Submissions ──

    @Transactional(readOnly = true)
    public PageResponse<StudentTaskDto> listMyTasks(
            String email, String search, String status, String priority, String category, String sortBy, int page, int size) {
        User user = getUserOrThrow(email);
        StudentProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        List<StudentTaskDto> all = loadAssignedTaskDtos(user, profile);

        String q = search != null ? search.trim().toLowerCase(Locale.ROOT) : "";
        String stFilter = status != null && !"ALL".equalsIgnoreCase(status) ? status.trim().toUpperCase(Locale.ROOT) : null;
        String prioFilter = priority != null && !"ALL".equalsIgnoreCase(priority) ? priority.trim().toUpperCase(Locale.ROOT) : null;
        String catFilter = category != null && !"ALL".equalsIgnoreCase(category) ? category.trim().toLowerCase(Locale.ROOT) : null;

        List<StudentTaskDto> filtered = all.stream()
                .filter(t -> q.isEmpty() || t.title().toLowerCase(Locale.ROOT).contains(q)
                        || t.taskCode().toLowerCase(Locale.ROOT).contains(q)
                        || (t.description() != null && t.description().toLowerCase(Locale.ROOT).contains(q)))
                .filter(t -> stFilter == null || stFilter.equals(t.status()))
                .filter(t -> prioFilter == null || prioFilter.equalsIgnoreCase(t.priority()))
                .filter(t -> catFilter == null || (t.category() != null && t.category().toLowerCase(Locale.ROOT).equals(catFilter)))
                .sorted(resolveTaskComparator(sortBy))
                .toList();

        int pSize = Math.min(Math.max(size, 1), 100);
        int pIdx = Math.max(0, page);
        int from = Math.min(pIdx * pSize, filtered.size());
        int to = Math.min(from + pSize, filtered.size());
        List<StudentTaskDto> slice = filtered.subList(from, to);
        int totalPages = (int) Math.ceil(filtered.size() / (double) pSize);
        return new PageResponse<>(slice, pIdx, pSize, filtered.size(), totalPages, pIdx + 1 >= totalPages);
    }

    @Transactional(readOnly = true)
    public StudentTaskDto getMyTaskDetail(String email, String taskId) {
        User user = getUserOrThrow(email);
        StudentProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        TaskItem task = getAssignedTaskOrThrow(user, profile, taskId);
        List<TaskSubmissionDto> versions = submissionRepository
                .findByTaskIdAndStudentIdOrderByVersionNumberDesc(task.getId(), user.getId())
                .stream().map(TaskSubmissionDto::from).toList();
        String baseStatus = progressRepository.findByTaskIdAndStudentId(task.getId(), user.getId())
                .map(StudentTaskProgress::getStatus)
                .orElse(versions.isEmpty() ? "NOT_STARTED" : versions.get(0).status());
        return StudentTaskDto.from(task, baseStatus, versions);
    }

    @Transactional
    public StudentTaskDto updateTaskProgressStatus(String email, String taskId, String rawStatus) {
        String nextStatus = rawStatus != null ? rawStatus.trim().toUpperCase(Locale.ROOT) : "";
        if (!Set.of("NOT_STARTED", "IN_PROGRESS").contains(nextStatus)) {
            throw new BadRequestException("Students can only switch status between NOT_STARTED and IN_PROGRESS prior to submission.");
        }
        User user = getUserOrThrow(email);
        StudentProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        TaskItem task = getAssignedTaskOrThrow(user, profile, taskId);

        StudentTaskProgress progress = progressRepository.findByTaskIdAndStudentId(task.getId(), user.getId())
                .orElseGet(() -> new StudentTaskProgress(task, user));
        if (Set.of("SUBMITTED", "UNDER_REVIEW", "APPROVED").contains(progress.getStatus())) {
            throw new BadRequestException("Task status is already " + progress.getStatus() + ".");
        }
        progress.setStatus(nextStatus);
        if ("IN_PROGRESS".equals(nextStatus) && progress.getStartedAt() == null) {
            progress.setStartedAt(Instant.now());
        }
        progressRepository.save(progress);
        return getMyTaskDetail(email, taskId);
    }

    @Transactional
    public TaskSubmissionDto submitTaskWork(
            String email,
            String taskId,
            String githubUrl,
            String liveDemoUrl,
            String notes,
            String comments,
            MultipartFile zipFile,
            MultipartFile docPdf,
            String ip) {
        validateHttpUrl(githubUrl, "GitHub repository URL");
        validateHttpUrl(liveDemoUrl, "Live deployment URL");

        boolean hasLink = (githubUrl != null && !githubUrl.isBlank()) || (liveDemoUrl != null && !liveDemoUrl.isBlank());
        boolean hasZip = zipFile != null && !zipFile.isEmpty();
        boolean hasPdf = docPdf != null && !docPdf.isEmpty();
        if (!hasLink && !hasZip && !hasPdf) {
            throw new BadRequestException("Provide at least a GitHub/Live URL, ZIP archive, or PDF documentation.");
        }

        User user = getUserOrThrow(email);
        StudentProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        TaskItem task = getAssignedTaskOrThrow(user, profile, taskId);

        List<TaskSubmission> existingVersions = submissionRepository
                .findByTaskIdAndStudentIdOrderByVersionNumberDesc(task.getId(), user.getId());
        int nextVersion = existingVersions.isEmpty() ? 1 : existingVersions.get(0).getVersionNumber() + 1;

        TaskSubmission sub = new TaskSubmission();
        sub.setTask(task);
        sub.setStudent(user);
        sub.setVersionNumber(nextVersion);
        sub.setGithubUrl(trimToNull(githubUrl));
        sub.setLiveDemoUrl(trimToNull(liveDemoUrl));
        sub.setSubmissionUrl(notBlankOr(githubUrl, notBlankOr(liveDemoUrl, "uploaded-artifact")));
        sub.setNotes(trimToNull(notes));
        sub.setStudentComments(trimToNull(comments));
        sub.setStatus("SUBMITTED");
        sub.setEvaluationStatus("PENDING");

        if (hasZip) {
            sub.setZipFilePath(fileStorageService.storeFile(zipFile, "task-zips", user.getId()));
        }
        if (hasPdf) {
            sub.setDocPdfPath(fileStorageService.storeFile(docPdf, "task-docs", user.getId()));
        }

        TaskSubmission saved = submissionRepository.save(sub);

        StudentTaskProgress progress = progressRepository.findByTaskIdAndStudentId(task.getId(), user.getId())
                .orElseGet(() -> new StudentTaskProgress(task, user));
        progress.setStatus("SUBMITTED");
        if (progress.getStartedAt() == null) progress.setStartedAt(Instant.now());
        progressRepository.save(progress);

        notificationService.notifyAdmins(
                "Task Submission v" + nextVersion + ": " + task.getTitle(),
                user.getFirstName() + " " + user.getLastName() + " submitted work for evaluation.",
                "SUBMISSION",
                "/portal/projects"
        );
        if (task.getProject() != null && task.getProject().getProjectManager() != null) {
            notificationService.createNotification(
                    task.getProject().getProjectManager(),
                    "New Submission: " + task.getTitle(),
                    user.getEmail() + " uploaded v" + nextVersion + ".",
                    "SUBMISSION",
                    "/portal/projects"
            );
        }
        auditService.log(user.getEmail(), "ROLE_STUDENT", "TASK_SUBMITTED", "TaskSubmission", saved.getId(),
                task.getTitle() + " v" + nextVersion, ip);
        return TaskSubmissionDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<TaskSubmissionDto> listMySubmissions(String email) {
        User user = getUserOrThrow(email);
        return submissionRepository.findByStudentIdOrderBySubmittedAtDesc(user.getId())
                .stream().map(TaskSubmissionDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<TaskSubmissionDto> listMyFeedback(String email) {
        return listMySubmissions(email).stream()
                .filter(s -> s.reviewedAt() != null || (s.feedback() != null && !s.feedback().isBlank()))
                .toList();
    }

    @Transactional(readOnly = true)
    public ApplicationCenterService.FileDownloadPayload loadMySubmissionFile(String email, String submissionId, String kind) {
        User user = getUserOrThrow(email);
        TaskSubmission sub = submissionRepository.findById(submissionId)
                .filter(s -> s.getStudent().getId().equals(user.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found for your account."));
        String path = "doc".equalsIgnoreCase(kind) ? sub.getDocPdfPath() : sub.getZipFilePath();
        Resource res = fileStorageService.loadStoredFile(path);
        String name = path.contains("/") ? path.substring(path.lastIndexOf('/') + 1) : path;
        return new ApplicationCenterService.FileDownloadPayload(res, name);
    }

    @Transactional(readOnly = true)
    public ApplicationCenterService.FileDownloadPayload loadTaskAttachment(String email, String taskId) {
        User user = getUserOrThrow(email);
        StudentProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        TaskItem task = getAssignedTaskOrThrow(user, profile, taskId);
        if (task.getAttachmentPath() == null || task.getAttachmentPath().isBlank()) {
            throw new ResourceNotFoundException("Task attachment not found.");
        }
        Resource res = fileStorageService.loadStoredFile(task.getAttachmentPath());
        String name = task.getAttachmentPath().contains("/")
                ? task.getAttachmentPath().substring(task.getAttachmentPath().lastIndexOf('/') + 1)
                : task.getAttachmentPath();
        return new ApplicationCenterService.FileDownloadPayload(res, name);
    }

    // ── Documents, Notifications, Support ──

    @Transactional(readOnly = true)
    public List<IssuedDocumentDto> listMyDocuments(String email) {
        User user = getUserOrThrow(email);
        return documentRepository.findByStudentIdOrderByIssuedAtDesc(user.getId())
                .stream()
                .filter(d -> !d.isRevoked())
                .map(IssuedDocumentDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> listMyNotifications(String email) {
        User user = getUserOrThrow(email);
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(user.getId(), PageRequest.of(0, 50))
                .getContent()
                .stream()
                .map(NotificationDto::from)
                .toList();
    }

    @Transactional
    public NotificationDto markNotificationRead(String email, String notificationId) {
        User user = getUserOrThrow(email);
        Notification n = notificationRepository.findById(notificationId)
                .filter(item -> item.getRecipient().getId().equals(user.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        n.setRead(true);
        return NotificationDto.from(notificationRepository.save(n));
    }

    @Transactional
    public void markAllNotificationsRead(String email) {
        User user = getUserOrThrow(email);
        List<Notification> list = notificationRepository.findByRecipientIdOrderByCreatedAtDesc(user.getId(), PageRequest.of(0, 100)).getContent();
        for (Notification n : list) {
            if (!n.isRead()) {
                n.setRead(true);
                notificationRepository.save(n);
            }
        }
    }

    @Transactional(readOnly = true)
    public List<NotificationDto.SupportTicketDto> listMySupportTickets(String email) {
        User user = getUserOrThrow(email);
        return supportRepository.findByStudentIdOrderByCreatedAtDesc(user.getId())
                .stream().map(NotificationDto.SupportTicketDto::from).toList();
    }

    @Transactional
    public NotificationDto.SupportTicketDto createSupportTicket(String email, SupportTicketCreateRequest req, String ip) {
        User user = getUserOrThrow(email);
        SupportTicket ticket = new SupportTicket();
        ticket.setStudent(user);
        ticket.setTicketNumber("SUP-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-"
                + UUID.randomUUID().toString().replace("-", "").substring(0, 5).toUpperCase(Locale.ROOT));
        ticket.setSubject(req.getSubject().trim());
        ticket.setCategory(req.getCategory().trim().toUpperCase(Locale.ROOT));
        ticket.setMessage(req.getMessage().trim());
        ticket.setStatus("OPEN");
        SupportTicket saved = supportRepository.save(ticket);

        notificationService.notifyAdmins(
                "Support Request " + saved.getTicketNumber(),
                user.getEmail() + ": " + saved.getSubject(),
                "SUPPORT",
                "/portal/applications"
        );
        auditService.log(user.getEmail(), "ROLE_STUDENT", "SUPPORT_TICKET_CREATED", "SupportTicket", saved.getId(),
                saved.getTicketNumber(), ip);
        return NotificationDto.SupportTicketDto.from(saved);
    }

    // ── Helpers ──

    private List<StudentTaskDto> loadAssignedTaskDtos(User user, StudentProfile profile) {
        String batchId = profile != null && profile.getAssignedBatch() != null ? profile.getAssignedBatch().getId() : null;
        List<TaskItem> items = taskItemRepository.findAssignedToStudent(user.getId(), batchId);
        List<StudentTaskProgress> progressList = progressRepository.findByStudentId(user.getId());
        Map<String, String> statusMap = new LinkedHashMap<>();
        for (StudentTaskProgress p : progressList) {
            statusMap.put(p.getTask().getId(), p.getStatus());
        }

        List<TaskSubmission> allSubs = submissionRepository.findByStudentIdOrderBySubmittedAtDesc(user.getId());
        Map<String, List<TaskSubmissionDto>> subsByTask = new LinkedHashMap<>();
        for (TaskSubmission s : allSubs) {
            subsByTask.computeIfAbsent(s.getTask().getId(), k -> new ArrayList<>()).add(TaskSubmissionDto.from(s));
        }

        List<StudentTaskDto> result = new ArrayList<>();
        for (TaskItem t : items) {
            List<TaskSubmissionDto> versions = subsByTask.getOrDefault(t.getId(), List.of());
            String baseStatus = statusMap.getOrDefault(t.getId(),
                    versions.isEmpty() ? "NOT_STARTED" : versions.get(0).status());
            result.add(StudentTaskDto.from(t, baseStatus, versions));
        }
        return result;
    }

    private TaskItem getAssignedTaskOrThrow(User user, StudentProfile profile, String taskId) {
        TaskItem task = taskItemRepository.findById(taskId)
                .filter(t -> !t.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found."));
        String batchId = profile != null && profile.getAssignedBatch() != null ? profile.getAssignedBatch().getId() : null;
        boolean directMatch = task.getAssignedStudent() != null && Objects.equals(task.getAssignedStudent().getId(), user.getId());
        boolean batchMatch = task.getBatch() != null && Objects.equals(task.getBatch().getId(), batchId);
        if (!directMatch && !batchMatch) {
            throw new ResourceNotFoundException("Task is not assigned to your account.");
        }
        return task;
    }

    private Comparator<StudentTaskDto> resolveTaskComparator(String sortBy) {
        if ("priority".equalsIgnoreCase(sortBy)) {
            Map<String, Integer> rank = Map.of("CRITICAL", 0, "HIGH", 1, "MEDIUM", 2, "LOW", 3);
            return Comparator.comparingInt(t -> rank.getOrDefault(t.priority(), 4));
        }
        if ("title".equalsIgnoreCase(sortBy)) {
            return Comparator.comparing(StudentTaskDto::title, String.CASE_INSENSITIVE_ORDER);
        }
        return Comparator.comparing(StudentTaskDto::dueDate, Comparator.nullsLast(Comparator.naturalOrder()));
    }

    private void validateHttpUrl(String url, String label) {
        if (url == null || url.isBlank()) return;
        String trimmed = url.trim().toLowerCase(Locale.ROOT);
        if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
            throw new BadRequestException(label + " must start with http:// or https://.");
        }
    }

    private User getUserOrThrow(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated student account not found."));
    }

    private String generateStudentCode() {
        return "MV-STU-" + UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase(Locale.ROOT);
    }

    private String trimToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }

    private String notBlankOr(String val, String fallback) {
        return (val == null || val.isBlank()) ? fallback : val.trim();
    }
}
