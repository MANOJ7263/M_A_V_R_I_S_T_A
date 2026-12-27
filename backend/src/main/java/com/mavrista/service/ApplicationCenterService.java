package com.mavrista.service;

import com.mavrista.dto.AdminApplicationResponse;
import com.mavrista.dto.ApplicationSubmissionRequest;
import com.mavrista.dto.ApplicationSubmissionResponse;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.StaffAssigneeDto;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.ApplicationSubmission;
import com.mavrista.model.User;
import com.mavrista.repository.ApplicationSubmissionRepository;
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
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class ApplicationCenterService {

    public static final Set<String> ALLOWED_PATHWAYS = Set.of(
            "STUDENT_INTERNSHIP", "EXPERIENCED_JOB", "INTERNATIONAL"
    );
    public static final Set<String> ALLOWED_STATUSES = Set.of(
            "DRAFT", "SUBMITTED", "UNDER_REVIEW", "SHORTLISTED", "APPROVED", "REJECTED", "ON_HOLD", "WITHDRAWN"
    );
    private static final List<String> ACTIVE_DUPLICATE_STATUSES = List.of(
            "SUBMITTED", "UNDER_REVIEW", "SHORTLISTED", "APPROVED", "ON_HOLD"
    );
    private static final Set<String> REVIEWER_ROLES = Set.of(
            "ROLE_SUPER_ADMIN", "ROLE_ADMIN", "ROLE_HR_MANAGER", "ROLE_INTERNSHIP_COORDINATOR"
    );

    @Autowired
    private ApplicationSubmissionRepository applicationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private AuditService auditService;

    // ── Applicant / Student Operations ──

    @Transactional
    public ApplicationSubmissionResponse createApplication(
            ApplicationSubmissionRequest req,
            MultipartFile resume,
            MultipartFile supportingDoc,
            String actorEmail,
            String actorRoles,
            String ip) {
        User user = userRepository.findByEmail(actorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user account not found."));
        return saveOrSubmit(new ApplicationSubmission(), req, resume, supportingDoc, user, actorRoles, ip, true);
    }

    @Transactional
    public ApplicationSubmissionResponse updateApplication(
            String id,
            ApplicationSubmissionRequest req,
            MultipartFile resume,
            MultipartFile supportingDoc,
            String actorEmail,
            String actorRoles,
            String ip) {
        User user = userRepository.findByEmail(actorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user account not found."));
        ApplicationSubmission entity = applicationRepository.findById(id)
                .filter(a -> a.getApplicantUser().getId().equals(user.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Application not found for your account."));
        if (!"DRAFT".equals(entity.getStatus())) {
            throw new BadRequestException("Only draft applications can be edited directly.");
        }
        return saveOrSubmit(entity, req, resume, supportingDoc, user, actorRoles, ip, false);
    }

    private ApplicationSubmissionResponse saveOrSubmit(
            ApplicationSubmission entity,
            ApplicationSubmissionRequest req,
            MultipartFile resume,
            MultipartFile supportingDoc,
            User user,
            String actorRoles,
            String ip,
            boolean isNew) {
        if (!user.getEmail().equalsIgnoreCase(req.getEmail().trim())) {
            throw new BadRequestException("Email ownership mismatch: submitted email must match your signed-in account (" + user.getEmail() + ").");
        }
        String pathway = normalizeEnum(req.getPathway(), ALLOWED_PATHWAYS, "pathway");
        String domain = req.getPreferredDomain().trim();

        if (isNew) {
            entity.setApplicantUser(user);
            entity.setApplicationNumber(generateApplicationNumber());
        }

        if (resume != null && !resume.isEmpty()) {
            String oldResume = entity.getResumePath();
            String storedResume = fileStorageService.storeFile(resume, "resumes", user.getId());
            entity.setResumePath(storedResume);
            if (oldResume != null && !oldResume.isBlank()) {
                fileStorageService.deleteStoredFile(oldResume);
            }
        }
        if (supportingDoc != null && !supportingDoc.isEmpty()) {
            String oldDoc = entity.getSupportingDocPath();
            String storedDoc = fileStorageService.storeFile(supportingDoc, "application-docs", user.getId());
            entity.setSupportingDocPath(storedDoc);
            if (oldDoc != null && !oldDoc.isBlank()) {
                fileStorageService.deleteStoredFile(oldDoc);
            }
        }

        boolean submitting = !req.isSaveAsDraft();
        if (submitting) {
            validateBeforeSubmit(entity, req, pathway, domain, user.getId());
        }

        entity.setPathway(pathway);
        entity.setStatus(submitting ? "SUBMITTED" : "DRAFT");
        entity.setFullName(req.getFullName().trim());
        entity.setEmail(user.getEmail());
        entity.setEmailVerified(true);
        entity.setMobileNumber(req.getMobileNumber().trim());
        entity.setDob(req.getDob());
        entity.setGender(trimToNull(req.getGender()));
        entity.setCurrentLocation(req.getCurrentLocation().trim());
        entity.setCountry(trimToNull(req.getCountry()));
        entity.setTimezone(trimToNull(req.getTimezone()));

        entity.setCollegeName(trimToNull(req.getCollegeName()));
        entity.setDegree(trimToNull(req.getDegree()));
        entity.setDepartment(trimToNull(req.getDepartment()));
        entity.setGraduationYear(req.getGraduationYear());
        entity.setAcademicStatus(trimToNull(req.getAcademicStatus()));
        entity.setTargetRole(trimToNull(req.getTargetRole()));
        entity.setYearsExperience(req.getYearsExperience());
        entity.setCurrentCompany(trimToNull(req.getCurrentCompany()));
        entity.setNoticePeriod(trimToNull(req.getNoticePeriod()));
        entity.setWorkAuthorizationNote(trimToNull(req.getWorkAuthorizationNote()));

        entity.setPreferredDomain(domain);
        entity.setPreferredTechnology(trimToNull(req.getPreferredTechnology()));
        entity.setExperienceLevel(trimToNull(req.getExperienceLevel()));
        entity.setInternshipDuration(trimToNull(req.getInternshipDuration()));
        entity.setAvailableStartDate(req.getAvailableStartDate());

        entity.setSkills(trimToNull(req.getSkills()));
        entity.setProgrammingLanguages(trimToNull(req.getProgrammingLanguages()));
        entity.setGithubUrl(trimToNull(req.getGithubUrl()));
        entity.setPortfolioUrl(trimToNull(req.getPortfolioUrl()));
        entity.setLinkedinUrl(trimToNull(req.getLinkedinUrl()));
        entity.setStatementOfPurpose(trimToNull(req.getStatementOfPurpose()));

        entity.setTermsAccepted(req.isTermsAccepted());
        entity.setPrivacyConsent(req.isPrivacyConsent());
        entity.setAccuracyConfirmed(req.isAccuracyConfirmed());

        if (submitting && entity.getSubmittedAt() == null) {
            entity.setSubmittedAt(Instant.now());
        }

        ApplicationSubmission saved = applicationRepository.save(entity);
        auditService.log(
                user.getEmail(),
                actorRoles,
                submitting ? "APPLICATION_SUBMITTED" : "APPLICATION_DRAFT_SAVED",
                "ApplicationSubmission",
                saved.getId(),
                saved.getApplicationNumber() + " (" + pathway + ")",
                ip
        );

        if (submitting) {
            notificationService.notifyAdmins(
                    "New Application (" + saved.getApplicationNumber() + ")",
                    saved.getFullName() + " submitted a " + saved.getPathway().replace('_', ' ').toLowerCase(Locale.ROOT)
                            + " application for " + saved.getPreferredDomain() + ".",
                    "APPLICATION",
                    "/portal/applications"
            );
            emailService.sendApplicationAcknowledgment(saved.getId());
        }

        return ApplicationSubmissionResponse.from(saved);
    }

    private void validateBeforeSubmit(
            ApplicationSubmission entity,
            ApplicationSubmissionRequest req,
            String pathway,
            String domain,
            String userId) {
        if (!req.isTermsAccepted() || !req.isPrivacyConsent() || !req.isAccuracyConfirmed()) {
            throw new BadRequestException("You must accept the terms, privacy consent, and accuracy confirmation before submitting.");
        }
        if (entity.getResumePath() == null || entity.getResumePath().isBlank()) {
            throw new BadRequestException("Resume upload is required before final submission.");
        }
        if ("STUDENT_INTERNSHIP".equals(pathway)) {
            if (isBlank(req.getCollegeName()) || isBlank(req.getDegree())
                    || isBlank(req.getDepartment()) || req.getGraduationYear() == null
                    || isBlank(req.getAcademicStatus())) {
                throw new BadRequestException("Complete all Academic Information fields for the Student Internship pathway.");
            }
        }
        if ("EXPERIENCED_JOB".equals(pathway) && isBlank(req.getTargetRole())) {
            throw new BadRequestException("Target role is required for Experienced Candidate / Jobs applications.");
        }
        if ("INTERNATIONAL".equals(pathway) && isBlank(req.getCountry())) {
            throw new BadRequestException("Country is required for International Applicant submissions.");
        }

        boolean duplicateExists = entity.getId() == null
                ? applicationRepository.existsByApplicantUserIdAndPathwayAndPreferredDomainIgnoreCaseAndStatusIn(
                        userId, pathway, domain, ACTIVE_DUPLICATE_STATUSES)
                : applicationRepository.existsByApplicantUserIdAndPathwayAndPreferredDomainIgnoreCaseAndStatusInAndIdNot(
                        userId, pathway, domain, ACTIVE_DUPLICATE_STATUSES, entity.getId());

        if (duplicateExists) {
            throw new BadRequestException(
                    "Duplicate application prevented: you already have an active application for " + domain + " under this pathway."
            );
        }
    }

    @Transactional(readOnly = true)
    public List<ApplicationSubmissionResponse> listMyApplications(String actorEmail) {
        User user = userRepository.findByEmail(actorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user account not found."));
        return applicationRepository.findByApplicantUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(ApplicationSubmissionResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ApplicationSubmissionResponse trackMyApplication(String applicationNumber, String actorEmail) {
        if (applicationNumber == null || applicationNumber.isBlank()) {
            throw new BadRequestException("Application ID is required.");
        }
        User user = userRepository.findByEmail(actorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user account not found."));
        ApplicationSubmission app = applicationRepository
                .findByApplicationNumberAndApplicantUserId(applicationNumber.trim().toUpperCase(Locale.ROOT), user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Application not found for your account."));
        return ApplicationSubmissionResponse.from(app);
    }

    @Transactional
    public ApplicationSubmissionResponse withdrawMyApplication(
            String id, String actorEmail, String actorRoles, String ip) {
        User user = userRepository.findByEmail(actorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user account not found."));
        ApplicationSubmission app = applicationRepository.findById(id)
                .filter(a -> a.getApplicantUser().getId().equals(user.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Application not found for your account."));
        if ("APPROVED".equals(app.getStatus()) || "REJECTED".equals(app.getStatus()) || "WITHDRAWN".equals(app.getStatus())) {
            throw new BadRequestException("Application in status " + app.getStatus() + " cannot be withdrawn.");
        }
        app.setStatus("WITHDRAWN");
        ApplicationSubmission saved = applicationRepository.save(app);
        auditService.log(user.getEmail(), actorRoles, "APPLICATION_WITHDRAWN", "ApplicationSubmission", saved.getId(), saved.getApplicationNumber(), ip);
        return ApplicationSubmissionResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public FileDownloadPayload loadApplicationFile(
            String id, String kind, String actorEmail, boolean isAdmin) {
        ApplicationSubmission app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));

        if (!isAdmin) {
            User user = userRepository.findByEmail(actorEmail)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found."));
            if (!app.getApplicantUser().getId().equals(user.getId())) {
                throw new ResourceNotFoundException("Application not found.");
            }
        }

        String path = "supporting".equalsIgnoreCase(kind) ? app.getSupportingDocPath() : app.getResumePath();
        if (path == null || path.isBlank()) {
            throw new ResourceNotFoundException("Requested file has not been uploaded.");
        }
        Resource resource = fileStorageService.loadStoredFile(path);
        String filename = path.contains("/") ? path.substring(path.lastIndexOf('/') + 1) : path;
        return new FileDownloadPayload(resource, filename);
    }

    // ── Admin / HR Management ──

    @Transactional(readOnly = true)
    public PageResponse<AdminApplicationResponse> listAdminApplications(
            String pathway, String status, String domain, String search, int page, int size) {
        return PageResponse.from(
                applicationRepository.searchAdminApplications(
                                trimToNull(pathway),
                                trimToNull(status),
                                trimToNull(domain),
                                trimToNull(search),
                                PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100),
                                        Sort.by(Sort.Direction.DESC, "createdAt")))
                        .map(AdminApplicationResponse::fromAdmin)
        );
    }

    @Transactional(readOnly = true)
    public AdminApplicationResponse getAdminApplication(String id) {
        ApplicationSubmission app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));
        return AdminApplicationResponse.fromAdmin(app);
    }

    @Transactional(readOnly = true)
    public List<StaffAssigneeDto> listHrReviewers() {
        return userRepository.findDistinctByRolesNameInAndActiveTrue(REVIEWER_ROLES).stream()
                .map(StaffAssigneeDto::from)
                .toList();
    }

    @Transactional
    public AdminApplicationResponse assignReviewer(
            String id, String reviewerId, String actorEmail, String actorRoles, String ip) {
        ApplicationSubmission app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));
        User reviewer = userRepository.findById(reviewerId)
                .filter(User::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("HR reviewer account not found."));
        app.setAssignedReviewer(reviewer);
        if ("SUBMITTED".equals(app.getStatus())) {
            app.setStatus("UNDER_REVIEW");
        }
        ApplicationSubmission saved = applicationRepository.save(app);
        notificationService.createNotification(
                reviewer,
                "Assigned Application " + saved.getApplicationNumber(),
                "You were assigned to review " + saved.getFullName() + " (" + saved.getPreferredDomain() + ").",
                "APPLICATION",
                "/portal/applications"
        );
        auditService.log(actorEmail, actorRoles, "APPLICATION_REVIEWER_ASSIGNED", "ApplicationSubmission", saved.getId(), reviewer.getEmail(), ip);
        return AdminApplicationResponse.fromAdmin(saved);
    }

    @Transactional
    public AdminApplicationResponse updateInternalNotes(
            String id, String internalNotes, String actorEmail, String actorRoles, String ip) {
        ApplicationSubmission app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));
        app.setInternalNotes(trimToNull(internalNotes));
        ApplicationSubmission saved = applicationRepository.save(app);
        auditService.log(actorEmail, actorRoles, "APPLICATION_NOTES_UPDATED", "ApplicationSubmission", saved.getId(), saved.getApplicationNumber(), ip);
        return AdminApplicationResponse.fromAdmin(saved);
    }

    @Transactional
    public AdminApplicationResponse updateApplicationStatus(
            String id, String rawStatus, String reviewerNote, boolean sendEmail, String actorEmail, String actorRoles, String ip) {
        ApplicationSubmission app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));
        String nextStatus = normalizeEnum(rawStatus, ALLOWED_STATUSES, "status");
        app.setStatus(nextStatus);
        if (reviewerNote != null && !reviewerNote.isBlank()) {
            String existing = app.getInternalNotes();
            String entry = "[" + nextStatus + "] " + reviewerNote.trim();
            app.setInternalNotes(existing == null || existing.isBlank() ? entry : existing + "\n" + entry);
        }
        ApplicationSubmission saved = applicationRepository.save(app);

        notificationService.createNotification(
                saved.getApplicantUser(),
                "Application " + saved.getApplicationNumber() + " Updated",
                "Your application status for " + saved.getPreferredDomain() + " is now " + nextStatus.replace('_', ' ') + ".",
                "APPLICATION_STATUS",
                "/applications/track"
        );

        if (sendEmail || "APPROVED".equals(nextStatus) || "REJECTED".equals(nextStatus)) {
            emailService.sendApplicationDecision(saved.getId(), nextStatus, reviewerNote);
        }

        auditService.log(actorEmail, actorRoles, "APPLICATION_STATUS_UPDATED", "ApplicationSubmission", saved.getId(), nextStatus, ip);
        return AdminApplicationResponse.fromAdmin(saved);
    }

    @Transactional(readOnly = true)
    public String exportAdminApplicationsCsv(String pathway, String status, String domain, String search) {
        List<ApplicationSubmission> rows = applicationRepository.findAllForExport(
                trimToNull(pathway), trimToNull(status), trimToNull(domain), trimToNull(search));
        StringBuilder sb = new StringBuilder();
        sb.append("Application ID,Pathway,Status,Full Name,Email,Mobile,Location,Country,College,Degree,Preferred Domain,Experience Level,Duration,Assigned Reviewer,Submitted At\n");
        for (ApplicationSubmission a : rows) {
            String reviewerName = a.getAssignedReviewer() != null
                    ? (a.getAssignedReviewer().getFirstName() + " " + a.getAssignedReviewer().getLastName()).trim()
                    : "";
            sb.append(csvCell(a.getApplicationNumber())).append(',')
              .append(csvCell(a.getPathway())).append(',')
              .append(csvCell(a.getStatus())).append(',')
              .append(csvCell(a.getFullName())).append(',')
              .append(csvCell(a.getEmail())).append(',')
              .append(csvCell(a.getMobileNumber())).append(',')
              .append(csvCell(a.getCurrentLocation())).append(',')
              .append(csvCell(a.getCountry())).append(',')
              .append(csvCell(a.getCollegeName())).append(',')
              .append(csvCell(a.getDegree())).append(',')
              .append(csvCell(a.getPreferredDomain())).append(',')
              .append(csvCell(a.getExperienceLevel())).append(',')
              .append(csvCell(a.getInternshipDuration())).append(',')
              .append(csvCell(reviewerName)).append(',')
              .append(csvCell(a.getSubmittedAt() != null ? a.getSubmittedAt().toString() : ""))
              .append('\n');
        }
        return sb.toString();
    }

    // ── Helpers ──

    private String generateApplicationNumber() {
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String randomPart = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase(Locale.ROOT);
        return "APP-" + datePart + "-" + randomPart;
    }

    private String normalizeEnum(String raw, Set<String> allowed, String field) {
        if (raw == null || raw.isBlank()) {
            throw new BadRequestException(field + " is required.");
        }
        String norm = raw.trim().toUpperCase(Locale.ROOT);
        if (!allowed.contains(norm)) {
            throw new BadRequestException("Invalid " + field + ": " + raw);
        }
        return norm;
    }

    private String csvCell(String raw) {
        String val = raw == null ? "" : raw;
        if (!val.isEmpty()) {
            char first = val.charAt(0);
            if (first == '=' || first == '+' || first == '-' || first == '@' || first == '\t' || first == '\r') {
                val = "'" + val;
            }
        }
        return "\"" + val.replace("\"", "\"\"") + "\"";
    }

    private boolean isBlank(String val) {
        return val == null || val.isBlank();
    }

    private String trimToNull(String val) {
        if (val == null || val.isBlank()) return null;
        return val.trim();
    }

    public record FileDownloadPayload(Resource resource, String filename) {}
}
