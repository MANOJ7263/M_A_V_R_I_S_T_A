package com.mavrista.service;

import com.mavrista.dto.PageResponse;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.DirectMailLog;
import com.mavrista.model.InternshipBatch;
import com.mavrista.model.StudentProfile;
import com.mavrista.model.StudentTaskProgress;
import com.mavrista.model.TaskItem;
import com.mavrista.model.TaskSubmission;
import com.mavrista.model.User;
import com.mavrista.model.WebsiteAnnouncement;
import com.mavrista.repository.ApplicationSubmissionRepository;
import com.mavrista.repository.DirectMailLogRepository;
import com.mavrista.repository.InternshipBatchRepository;
import com.mavrista.repository.StudentProfileRepository;
import com.mavrista.repository.StudentTaskProgressRepository;
import com.mavrista.repository.TaskItemRepository;
import com.mavrista.repository.TaskSubmissionRepository;
import com.mavrista.repository.UserRepository;
import com.mavrista.repository.WebsiteAnnouncementRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
public class TrainerManagerService {

    public record TrainerOverviewDto(
            long totalStudents,
            long activeBatches,
            long pendingApplications,
            long totalTasks,
            long pendingSubmissions,
            long approvedSubmissions,
            int averageCompletionPercent,
            long publishedAnnouncements,
            long directMailsSent
    ) {}

    public record StudentPerformanceDto(
            String profileId,
            String userId,
            String studentCode,
            String fullName,
            String email,
            String internshipDomain,
            String batchId,
            String batchCode,
            String batchName,
            String applicationStatus,
            int totalTasks,
            int completedTasks,
            int overdueTasks,
            int completionPercent,
            int totalSubmissions,
            int approvedSubmissions,
            double averageScore
    ) {}

    public record AnnouncementDto(
            String id,
            String title,
            String summary,
            String content,
            String category,
            String audience,
            String ctaLabel,
            String ctaUrl,
            boolean pinned,
            boolean active,
            String publishedBy,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static AnnouncementDto from(WebsiteAnnouncement a) {
            return new AnnouncementDto(
                    a.getId(), a.getTitle(), a.getSummary(), a.getContent(), a.getCategory(),
                    a.getAudience(), a.getCtaLabel(), a.getCtaUrl(), a.isPinned(), a.isActive(),
                    a.getPublishedBy(), a.getCreatedAt(), a.getUpdatedAt()
            );
        }
    }

    public static class AnnouncementRequest {
        public String title;
        public String summary;
        public String content;
        public String category;
        public String audience;
        public String ctaLabel;
        public String ctaUrl;
        public Boolean pinned;
        public Boolean active;
    }

    public static class DirectMailRequest {
        public String targetType; // INDIVIDUAL, BATCH, ALL_STUDENTS
        public String recipientEmail;
        public String batchId;
        public String subject;
        public String body;
    }

    public record DirectMailSendResult(int recipientsTargeted, int deliveredCount, String deliveryStatus) {}

    @Autowired private StudentProfileRepository profileRepository;
    @Autowired private InternshipBatchRepository batchRepository;
    @Autowired private ApplicationSubmissionRepository applicationRepository;
    @Autowired private TaskItemRepository taskItemRepository;
    @Autowired private TaskSubmissionRepository submissionRepository;
    @Autowired private StudentTaskProgressRepository progressRepository;
    @Autowired private WebsiteAnnouncementRepository announcementRepository;
    @Autowired private DirectMailLogRepository directMailLogRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private EmailService emailService;
    @Autowired private NotificationService notificationService;
    @Autowired private AuditService auditService;

    @Transactional(readOnly = true)
    public TrainerOverviewDto getOverview() {
        List<StudentPerformanceDto> perfs = computeStudentPerformances(null, null);
        int avgCompletion = perfs.isEmpty() ? 0 :
                (int) Math.round(perfs.stream().mapToInt(StudentPerformanceDto::completionPercent).average().orElse(0));

        long pendingApps = applicationRepository.searchAdminApplications(null, "SUBMITTED", null, null, PageRequest.of(0, 1)).getTotalElements()
                + applicationRepository.searchAdminApplications(null, "UNDER_REVIEW", null, null, PageRequest.of(0, 1)).getTotalElements();
        long pendingSubs = submissionRepository.countByStatus("SUBMITTED") + submissionRepository.countByStatus("UNDER_REVIEW");
        long approvedSubs = submissionRepository.countByStatus("APPROVED");

        return new TrainerOverviewDto(
                profileRepository.count(),
                batchRepository.findByArchivedFalseOrderByStartDateDesc().size(),
                pendingApps,
                taskItemRepository.findByArchivedFalse(PageRequest.of(0, 1)).getTotalElements(),
                pendingSubs,
                approvedSubs,
                avgCompletion,
                announcementRepository.countByActiveTrue(),
                directMailLogRepository.count()
        );
    }

    @Transactional(readOnly = true)
    public List<StudentPerformanceDto> getStudentPerformances(String search, String batchId) {
        return computeStudentPerformances(search, batchId);
    }

    private List<StudentPerformanceDto> computeStudentPerformances(String search, String batchId) {
        String s = search != null && !search.isBlank() ? search.trim() : null;
        String b = batchId != null && !batchId.isBlank() && !"ALL".equalsIgnoreCase(batchId) ? batchId.trim() : null;

        List<StudentProfile> profiles = profileRepository.searchAdminProfiles(s, b, null, PageRequest.of(0, 200)).getContent();
        LocalDate today = LocalDate.now();
        List<StudentPerformanceDto> out = new ArrayList<>();

        for (StudentProfile sp : profiles) {
            User stu = sp.getUser();
            String stuBatchId = sp.getAssignedBatch() != null ? sp.getAssignedBatch().getId() : null;
            List<TaskItem> assigned = taskItemRepository.findAssignedToStudent(stu.getId(), stuBatchId);
            List<StudentTaskProgress> progressList = progressRepository.findByStudentId(stu.getId());
            Map<String, String> statusMap = new LinkedHashMap<>();
            for (StudentTaskProgress p : progressList) {
                statusMap.put(p.getTask().getId(), p.getStatus());
            }
            List<TaskSubmission> subs = submissionRepository.findByStudentIdOrderBySubmittedAtDesc(stu.getId());
            Map<String, String> latestSubStatus = new LinkedHashMap<>();
            for (TaskSubmission sub : subs) {
                latestSubStatus.putIfAbsent(sub.getTask().getId(), sub.getStatus());
            }

            int totalTasks = assigned.size();
            int completed = 0;
            int overdue = 0;
            for (TaskItem t : assigned) {
                String st = statusMap.getOrDefault(t.getId(), latestSubStatus.getOrDefault(t.getId(), "NOT_STARTED"));
                if ("APPROVED".equals(st)) {
                    completed++;
                } else if (t.getDueDate() != null && t.getDueDate().isBefore(today)) {
                    overdue++;
                }
            }
            int completionPct = totalTasks > 0 ? (int) Math.round((completed * 100.0) / totalTasks) : 0;
            int approvedSubs = (int) subs.stream().filter(x -> "APPROVED".equals(x.getStatus())).count();
            double avgScore = subs.stream()
                    .filter(x -> x.getScore() != null)
                    .mapToInt(TaskSubmission::getScore)
                    .average()
                    .orElse(0.0);

            out.add(new StudentPerformanceDto(
                    sp.getId(),
                    stu.getId(),
                    sp.getStudentCode(),
                    (stu.getFirstName() + " " + stu.getLastName()).trim(),
                    stu.getEmail(),
                    sp.getInternshipDomain(),
                    stuBatchId,
                    sp.getAssignedBatch() != null ? sp.getAssignedBatch().getBatchCode() : null,
                    sp.getAssignedBatch() != null ? sp.getAssignedBatch().getName() : null,
                    sp.getApplicationStatus(),
                    totalTasks,
                    completed,
                    overdue,
                    completionPct,
                    subs.size(),
                    approvedSubs,
                    Math.round(avgScore * 10.0) / 10.0
            ));
        }
        return out;
    }

    // ── Website Updates & Announcements ──

    @Transactional(readOnly = true)
    public List<AnnouncementDto> listAllAnnouncements() {
        return announcementRepository.findAllByOrderByPinnedDescCreatedAtDesc().stream()
                .map(AnnouncementDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AnnouncementDto> listPublicAnnouncements(String audience) {
        List<String> targets = "STUDENTS".equalsIgnoreCase(audience)
                ? List.of("ALL", "STUDENTS")
                : List.of("ALL", "HOMEPAGE");
        return announcementRepository.findByActiveTrueAndAudienceInOrderByPinnedDescCreatedAtDesc(targets).stream()
                .map(AnnouncementDto::from)
                .toList();
    }

    @Transactional
    public AnnouncementDto createAnnouncement(AnnouncementRequest req, String actorEmail, String actorRoles, String ip) {
        if (req.title == null || req.title.isBlank() || req.summary == null || req.summary.isBlank()) {
            throw new BadRequestException("Title and summary are required.");
        }
        WebsiteAnnouncement entity = new WebsiteAnnouncement();
        applyAnnouncement(entity, req, actorEmail);
        WebsiteAnnouncement saved = announcementRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "ANNOUNCEMENT_CREATED", "WebsiteAnnouncement", saved.getId(), saved.getTitle(), ip);
        return AnnouncementDto.from(saved);
    }

    @Transactional
    public AnnouncementDto updateAnnouncement(String id, AnnouncementRequest req, String actorEmail, String actorRoles, String ip) {
        WebsiteAnnouncement entity = announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement not found."));
        applyAnnouncement(entity, req, actorEmail);
        WebsiteAnnouncement saved = announcementRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "ANNOUNCEMENT_UPDATED", "WebsiteAnnouncement", saved.getId(), saved.getTitle(), ip);
        return AnnouncementDto.from(saved);
    }

    @Transactional
    public void deleteAnnouncement(String id, String actorEmail, String actorRoles, String ip) {
        WebsiteAnnouncement entity = announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement not found."));
        announcementRepository.delete(entity);
        auditService.log(actorEmail, actorRoles, "ANNOUNCEMENT_DELETED", "WebsiteAnnouncement", id, entity.getTitle(), ip);
    }

    private void applyAnnouncement(WebsiteAnnouncement entity, AnnouncementRequest req, String actorEmail) {
        if (req.title != null && !req.title.isBlank()) entity.setTitle(req.title.trim());
        if (req.summary != null && !req.summary.isBlank()) entity.setSummary(req.summary.trim());
        if (req.content != null) entity.setContent(req.content.trim());
        if (req.category != null && !req.category.isBlank()) {
            String cat = req.category.trim().toUpperCase(Locale.ROOT);
            entity.setCategory(Set.of("UPDATE", "ALERT", "EVENT", "OFFER", "BATCH").contains(cat) ? cat : "UPDATE");
        }
        if (req.audience != null && !req.audience.isBlank()) {
            String aud = req.audience.trim().toUpperCase(Locale.ROOT);
            entity.setAudience(Set.of("ALL", "HOMEPAGE", "STUDENTS").contains(aud) ? aud : "ALL");
        }
        if (req.ctaLabel != null) entity.setCtaLabel(req.ctaLabel.trim().isEmpty() ? null : req.ctaLabel.trim());
        if (req.ctaUrl != null) {
            String url = req.ctaUrl.trim();
            if (!url.isEmpty() && !(url.startsWith("/") || url.startsWith("http://") || url.startsWith("https://"))) {
                throw new BadRequestException("CTA URL must start with /, http://, or https://");
            }
            entity.setCtaUrl(url.isEmpty() ? null : url);
        }
        if (req.pinned != null) entity.setPinned(req.pinned);
        if (req.active != null) entity.setActive(req.active);
        entity.setPublishedBy(actorEmail);
    }

    // ── Direct Mail to Students ──

    @Transactional
    public DirectMailSendResult sendDirectMail(DirectMailRequest req, String actorEmail, String actorRoles, String ip) {
        if (req.subject == null || req.subject.isBlank() || req.body == null || req.body.isBlank()) {
            throw new BadRequestException("Subject and message body are required.");
        }
        String target = req.targetType != null ? req.targetType.trim().toUpperCase(Locale.ROOT) : "INDIVIDUAL";

        record RecipientTarget(String email, String name, User user, String batchCode) {}
        List<RecipientTarget> recipients = new ArrayList<>();
        Set<String> seenEmails = new HashSet<>();

        if ("INDIVIDUAL".equals(target)) {
            if (req.recipientEmail == null || req.recipientEmail.isBlank()) {
                throw new BadRequestException("Recipient email address is required.");
            }
            String email = req.recipientEmail.trim().toLowerCase(Locale.ROOT);
            User stu = userRepository.findByEmail(email).orElse(null);
            String name = stu != null ? (stu.getFirstName() + " " + stu.getLastName()).trim() : email;
            recipients.add(new RecipientTarget(email, name, stu, null));
        } else if ("BATCH".equals(target)) {
            if (req.batchId == null || req.batchId.isBlank()) {
                throw new BadRequestException("Batch selection is required.");
            }
            InternshipBatch batch = batchRepository.findById(req.batchId.trim())
                    .orElseThrow(() -> new ResourceNotFoundException("Batch not found."));
            List<StudentProfile> batchStudents = profileRepository.searchAdminProfiles(null, batch.getId(), null, PageRequest.of(0, 200)).getContent();
            for (StudentProfile sp : batchStudents) {
                User stu = sp.getUser();
                if (stu.isActive() && seenEmails.add(stu.getEmail())) {
                    recipients.add(new RecipientTarget(stu.getEmail(), (stu.getFirstName() + " " + stu.getLastName()).trim(), stu, batch.getBatchCode()));
                }
            }
        } else if ("ALL_STUDENTS".equals(target)) {
            List<StudentProfile> allProfiles = profileRepository.searchAdminProfiles(null, null, null, PageRequest.of(0, 200)).getContent();
            for (StudentProfile sp : allProfiles) {
                User stu = sp.getUser();
                if (stu.isActive() && seenEmails.add(stu.getEmail())) {
                    String bc = sp.getAssignedBatch() != null ? sp.getAssignedBatch().getBatchCode() : null;
                    recipients.add(new RecipientTarget(stu.getEmail(), (stu.getFirstName() + " " + stu.getLastName()).trim(), stu, bc));
                }
            }
        } else {
            throw new BadRequestException("Unsupported targetType. Use INDIVIDUAL, BATCH, or ALL_STUDENTS.");
        }

        if (recipients.isEmpty()) {
            throw new BadRequestException("No matching active student recipients were found for this selection.");
        }

        int delivered = 0;
        String lastStatus = "LOGGED_DEV";
        for (RecipientTarget r : recipients) {
            String status = emailService.sendDirectStudentMail(r.email(), r.name(), req.subject.trim(), req.body.trim(), "Mavrista Trainer Manager");
            lastStatus = status;
            if (!"FAILED".equals(status)) {
                delivered++;
            }
            DirectMailLog log = new DirectMailLog();
            log.setTargetType(target);
            log.setBatchCode(r.batchCode());
            log.setRecipientEmail(r.email());
            log.setRecipientName(r.name());
            log.setSubject(req.subject.trim());
            log.setBody(req.body.trim());
            log.setDeliveryStatus(status);
            log.setSentBy(actorEmail);
            directMailLogRepository.save(log);

            if (r.user() != null) {
                notificationService.createNotification(
                        r.user(),
                        "Message from Trainer: " + req.subject.trim(),
                        req.body.trim().length() > 240 ? req.body.trim().substring(0, 240) + "..." : req.body.trim(),
                        "MAIL",
                        "/student/notifications"
                );
            }
        }

        auditService.log(actorEmail, actorRoles, "TRAINER_DIRECT_MAIL", "DirectMailLog", null,
                target + " -> " + recipients.size() + " recipients (" + lastStatus + ")", ip);
        return new DirectMailSendResult(recipients.size(), delivered, lastStatus);
    }

    @Transactional(readOnly = true)
    public PageResponse<DirectMailLog> listDirectMailLogs(int page, int size) {
        var p = directMailLogRepository.findAllByOrderBySentAtDesc(PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100)));
        return PageResponse.from(p);
    }
}
