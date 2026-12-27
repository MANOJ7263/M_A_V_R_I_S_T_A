package com.mavrista.service;

import com.mavrista.dto.*;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.*;
import com.mavrista.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class TrainingProgramService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    @Autowired
    private InternshipDomainRepository domainRepository;

    @Autowired
    private TrainingModuleRepository moduleRepository;

    @Autowired
    private InternshipBatchRepository batchRepository;

    @Autowired
    private ProgramApplicationRepository applicationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private AuditService auditService;

    @Transactional(readOnly = true)
    public List<TrainingProgramResponse> listPublicPrograms() {
        return domainRepository.findByActiveTrueAndArchivedFalseOrderByTitleAsc().stream()
                .map(d -> TrainingProgramResponse.from(
                        d,
                        batchRepository.findByDomainIdAndStatusInAndArchivedFalseOrderByStartDateAsc(
                                d.getId(), List.of("OPEN", "UPCOMING"))
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public ProgramDetailResponse getPublicProgramBySlug(String slug) {
        InternshipDomain domain = domainRepository.findBySlug(slug)
                .filter(d -> d.isActive() && !d.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Training program not found."));

        List<TrainingModuleDto> modules = moduleRepository
                .findByDomainIdAndArchivedFalseOrderByModuleOrderAscCreatedAtAsc(domain.getId())
                .stream().map(TrainingModuleDto::from).toList();

        List<InternshipBatch> openBatches = batchRepository
                .findByDomainIdAndStatusInAndArchivedFalseOrderByStartDateAsc(domain.getId(), List.of("OPEN", "UPCOMING"));
        List<InternshipBatchDto> batchDtos = openBatches.stream().map(InternshipBatchDto::from).toList();

        List<TrainingProgramResponse> related = domainRepository.findByActiveTrueAndArchivedFalseOrderByTitleAsc().stream()
                .filter(d -> !d.getId().equals(domain.getId()))
                .limit(3)
                .map(d -> TrainingProgramResponse.from(d, List.of()))
                .toList();

        return new ProgramDetailResponse(
                TrainingProgramResponse.from(domain, openBatches),
                modules,
                batchDtos,
                related
        );
    }

    @Transactional
    public ProgramApplicationResponse submitApplication(
            String slug, ProgramApplicationRequest req, String studentEmail, String ip) {
        InternshipDomain domain = domainRepository.findBySlug(slug)
                .filter(d -> d.isActive() && !d.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Training program not found."));

        if (!domain.isEnrollmentOpen()) {
            throw new BadRequestException("Enrollment for this program is currently closed.");
        }

        User student = userRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Student user not found."));

        if (applicationRepository.existsByStudentIdAndDomainIdAndStatusIn(
                student.getId(), domain.getId(), List.of("SUBMITTED", "UNDER_REVIEW", "APPROVED"))) {
            throw new BadRequestException("You already have an active application for this program.");
        }

        InternshipBatch batch = null;
        if (req.getBatchId() != null && !req.getBatchId().isBlank()) {
            batch = batchRepository.findById(req.getBatchId())
                    .filter(b -> !b.isArchived() && b.getDomain().getId().equals(domain.getId()))
                    .orElseThrow(() -> new BadRequestException("Selected batch was not found for this program."));
            if (!"OPEN".equals(batch.getStatus()) && !"UPCOMING".equals(batch.getStatus())) {
                throw new BadRequestException("Selected batch is not open for enrollment.");
            }
            if (batch.getEnrolledSeats() >= batch.getMaxSeats()) {
                throw new BadRequestException("Selected batch has reached maximum seat capacity.");
            }
            batch.setEnrolledSeats(batch.getEnrolledSeats() + 1);
            batchRepository.save(batch);
        }

        ProgramApplication app = new ProgramApplication();
        app.setApplicationNumber(generateAppNumber());
        app.setStudent(student);
        app.setDomain(domain);
        app.setBatch(batch);
        app.setSelectedDuration(req.getSelectedDuration().trim());
        app.setCollegeName(trimOrNull(req.getCollegeName()));
        app.setPhoneNumber(trimOrNull(req.getPhoneNumber()));
        app.setStatementOfPurpose(trimOrNull(req.getStatementOfPurpose()));
        app.setStatus("SUBMITTED");

        ProgramApplication saved = applicationRepository.save(app);

        notificationService.notifyAdmins(
                "New Program Application: " + saved.getApplicationNumber(),
                student.getFirstName() + " " + student.getLastName() + " applied to " + domain.getTitle(),
                "ACTION",
                "/portal/internships"
        );
        notificationService.createNotification(
                student,
                "Application Submitted: " + saved.getApplicationNumber(),
                "Your application for " + domain.getTitle() + " (" + saved.getSelectedDuration() + ") has been received.",
                "SUCCESS",
                "/programs/" + domain.getSlug()
        );

        auditService.log(student.getEmail(), "ROLE_STUDENT", "PROGRAM_APPLIED", "ProgramApplication", saved.getId(), domain.getTitle(), ip);
        return ProgramApplicationResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ProgramApplicationResponse> listMyApplications(String studentEmail) {
        User student = userRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return applicationRepository.findByStudentIdWithDetails(student.getId())
                .stream().map(ProgramApplicationResponse::from).toList();
    }

    // ── Admin Program CRUD ──
    @Transactional(readOnly = true)
    public PageResponse<TrainingProgramResponse> listAdminPrograms(String q, String category, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), clampSize(size), Sort.by(Sort.Direction.ASC, "title"));
        Page<TrainingProgramResponse> result = domainRepository.search(q, category, pageable)
                .map(d -> TrainingProgramResponse.from(
                        d,
                        batchRepository.findByDomainIdAndStatusInAndArchivedFalseOrderByStartDateAsc(
                                d.getId(), List.of("OPEN", "UPCOMING"))
                ));
        return PageResponse.from(result);
    }

    @Transactional
    public TrainingProgramResponse createProgram(TrainingProgramRequest req, String actorEmail, String actorRoles, String ip) {
        String slug = normalizeSlug(req.getSlug() != null && !req.getSlug().isBlank() ? req.getSlug() : req.getTitle());
        if (domainRepository.findBySlug(slug).isPresent()) {
            throw new BadRequestException("A training program with slug '" + slug + "' already exists.");
        }
        InternshipDomain domain = new InternshipDomain();
        applyProgramRequest(domain, req, slug);
        InternshipDomain saved = domainRepository.save(domain);
        auditService.log(actorEmail, actorRoles, "TRAINING_PROGRAM_CREATED", "InternshipDomain", saved.getId(), saved.getTitle(), ip);
        return TrainingProgramResponse.from(saved, List.of());
    }

    @Transactional
    public TrainingProgramResponse updateProgram(String id, TrainingProgramRequest req, String actorEmail, String actorRoles, String ip) {
        InternshipDomain domain = domainRepository.findById(id)
                .filter(d -> !d.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Training program not found."));
        String slug = normalizeSlug(req.getSlug() != null && !req.getSlug().isBlank() ? req.getSlug() : req.getTitle());
        domainRepository.findBySlug(slug).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new BadRequestException("Another program already uses slug '" + slug + "'.");
            }
        });
        applyProgramRequest(domain, req, slug);
        InternshipDomain saved = domainRepository.save(domain);
        auditService.log(actorEmail, actorRoles, "TRAINING_PROGRAM_UPDATED", "InternshipDomain", saved.getId(), saved.getTitle(), ip);
        return TrainingProgramResponse.from(saved, batchRepository.findByDomainIdAndArchivedFalseOrderByStartDateAsc(saved.getId()));
    }

    @Transactional
    public TrainingProgramResponse toggleEnrollment(String id, boolean enrollmentOpen, String actorEmail, String actorRoles, String ip) {
        InternshipDomain domain = domainRepository.findById(id)
                .filter(d -> !d.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Training program not found."));
        domain.setEnrollmentOpen(enrollmentOpen);
        InternshipDomain saved = domainRepository.save(domain);
        auditService.log(actorEmail, actorRoles, "TRAINING_PROGRAM_ENROLLMENT_TOGGLED", "InternshipDomain", saved.getId(),
                "enrollmentOpen -> " + enrollmentOpen, ip);
        return TrainingProgramResponse.from(saved, batchRepository.findByDomainIdAndArchivedFalseOrderByStartDateAsc(saved.getId()));
    }

    @Transactional
    public void archiveProgram(String id, String actorEmail, String actorRoles, String ip) {
        InternshipDomain domain = domainRepository.findById(id)
                .filter(d -> !d.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Training program not found."));
        domain.setArchived(true);
        domain.setActive(false);
        domain.setEnrollmentOpen(false);
        domainRepository.save(domain);
        auditService.log(actorEmail, actorRoles, "TRAINING_PROGRAM_ARCHIVED", "InternshipDomain", domain.getId(), domain.getTitle(), ip);
    }

    // ── Admin Modules CRUD ──
    @Transactional(readOnly = true)
    public List<TrainingModuleDto> listProgramModules(String programId) {
        return moduleRepository.findByDomainIdAndArchivedFalseOrderByModuleOrderAscCreatedAtAsc(programId)
                .stream().map(TrainingModuleDto::from).toList();
    }

    @Transactional
    public TrainingModuleDto createModule(String programId, TrainingModuleDto dto, String actorEmail, String actorRoles, String ip) {
        InternshipDomain domain = domainRepository.findById(programId)
                .filter(d -> !d.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Training program not found."));
        TrainingModule m = new TrainingModule();
        m.setDomain(domain);
        m.setModuleOrder(dto.getModuleOrder() != null ? dto.getModuleOrder() : 1);
        m.setTitle(dto.getTitle().trim());
        m.setDurationLabel(trimOrNull(dto.getDurationLabel()));
        m.setTopics(dto.getTopics().trim());
        TrainingModule saved = moduleRepository.save(m);
        auditService.log(actorEmail, actorRoles, "TRAINING_MODULE_CREATED", "TrainingModule", saved.getId(), saved.getTitle(), ip);
        return TrainingModuleDto.from(saved);
    }

    @Transactional
    public TrainingModuleDto updateModule(String moduleId, TrainingModuleDto dto, String actorEmail, String actorRoles, String ip) {
        TrainingModule m = moduleRepository.findById(moduleId)
                .filter(x -> !x.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Learning module not found."));
        m.setModuleOrder(dto.getModuleOrder() != null ? dto.getModuleOrder() : 1);
        m.setTitle(dto.getTitle().trim());
        m.setDurationLabel(trimOrNull(dto.getDurationLabel()));
        m.setTopics(dto.getTopics().trim());
        TrainingModule saved = moduleRepository.save(m);
        auditService.log(actorEmail, actorRoles, "TRAINING_MODULE_UPDATED", "TrainingModule", saved.getId(), saved.getTitle(), ip);
        return TrainingModuleDto.from(saved);
    }

    @Transactional
    public void archiveModule(String moduleId, String actorEmail, String actorRoles, String ip) {
        TrainingModule m = moduleRepository.findById(moduleId)
                .filter(x -> !x.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Learning module not found."));
        m.setArchived(true);
        moduleRepository.save(m);
        auditService.log(actorEmail, actorRoles, "TRAINING_MODULE_ARCHIVED", "TrainingModule", m.getId(), m.getTitle(), ip);
    }

    // ── Admin Batches CRUD ──
    @Transactional(readOnly = true)
    public List<InternshipBatchDto> listProgramBatches(String programId) {
        return batchRepository.findByDomainIdAndArchivedFalseOrderByStartDateAsc(programId)
                .stream().map(InternshipBatchDto::from).toList();
    }

    @Transactional
    public InternshipBatchDto createBatch(String programId, InternshipBatchDto dto, String actorEmail, String actorRoles, String ip) {
        InternshipDomain domain = domainRepository.findById(programId)
                .filter(d -> !d.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Training program not found."));
        if (batchRepository.findByBatchCode(dto.getBatchCode().trim()).isPresent()) {
            throw new BadRequestException("Batch code '" + dto.getBatchCode().trim() + "' already exists.");
        }
        if (dto.getEndDate().isBefore(dto.getStartDate())) {
            throw new BadRequestException("Batch end date cannot be before start date.");
        }
        InternshipBatch b = new InternshipBatch();
        b.setDomain(domain);
        applyBatchDto(b, dto);
        InternshipBatch saved = batchRepository.save(b);
        auditService.log(actorEmail, actorRoles, "INTERNSHIP_BATCH_CREATED", "InternshipBatch", saved.getId(), saved.getBatchCode(), ip);
        return InternshipBatchDto.from(saved);
    }

    @Transactional
    public InternshipBatchDto updateBatch(String batchId, InternshipBatchDto dto, String actorEmail, String actorRoles, String ip) {
        InternshipBatch b = batchRepository.findById(batchId)
                .filter(x -> !x.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Batch not found."));
        batchRepository.findByBatchCode(dto.getBatchCode().trim()).ifPresent(existing -> {
            if (!existing.getId().equals(batchId)) {
                throw new BadRequestException("Another batch uses code '" + dto.getBatchCode().trim() + "'.");
            }
        });
        if (dto.getEndDate().isBefore(dto.getStartDate())) {
            throw new BadRequestException("Batch end date cannot be before start date.");
        }
        applyBatchDto(b, dto);
        InternshipBatch saved = batchRepository.save(b);
        auditService.log(actorEmail, actorRoles, "INTERNSHIP_BATCH_UPDATED", "InternshipBatch", saved.getId(), saved.getBatchCode(), ip);
        return InternshipBatchDto.from(saved);
    }

    @Transactional
    public void archiveBatch(String batchId, String actorEmail, String actorRoles, String ip) {
        InternshipBatch b = batchRepository.findById(batchId)
                .filter(x -> !x.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Batch not found."));
        b.setArchived(true);
        b.setStatus("CLOSED");
        batchRepository.save(b);
        auditService.log(actorEmail, actorRoles, "INTERNSHIP_BATCH_ARCHIVED", "InternshipBatch", b.getId(), b.getBatchCode(), ip);
    }

    private void applyProgramRequest(InternshipDomain d, TrainingProgramRequest req, String slug) {
        d.setTitle(req.getTitle().trim());
        d.setSlug(slug);
        d.setCategory(req.getCategory().trim());
        d.setShortDescription(trimOrNull(req.getShortDescription()));
        d.setDescription(req.getDescription().trim());
        d.setSkillLevel(trimOrNull(req.getSkillLevel()) != null ? req.getSkillLevel().trim() : "Beginner to Intermediate");
        d.setDeliveryMethod(trimOrNull(req.getDeliveryMethod()) != null ? req.getDeliveryMethod().trim() : "Online / Self-Paced + Mentor Reviews");
        d.setEligibility(trimOrNull(req.getEligibility()) != null ? req.getEligibility().trim() : "UG/PG Students & Freshers");
        d.setRequirements(trimOrNull(req.getRequirements()));
        d.setLearningObjectives(trimOrNull(req.getLearningObjectives()));
        d.setSyllabusTopics(trimOrNull(req.getSyllabusTopics()));
        d.setSkills(trimOrNull(req.getSkills()));
        d.setProjectsSummary(trimOrNull(req.getProjectsSummary()));
        d.setFaqs(trimOrNull(req.getFaqs()));
        d.setDurationOptions(trimOrNull(req.getDurationOptions()) != null ? req.getDurationOptions().trim() : "1 Month,2 Months,3 Months");
        d.setFeeInr(req.getFeeInr() != null ? req.getFeeInr() : BigDecimal.ZERO);
        d.setEnrollmentOpen(req.isEnrollmentOpen());
        d.setActive(req.isActive());
    }

    private void applyBatchDto(InternshipBatch b, InternshipBatchDto dto) {
        b.setBatchCode(dto.getBatchCode().trim().toUpperCase(Locale.ROOT));
        b.setName(dto.getName().trim());
        b.setStartDate(dto.getStartDate());
        b.setEndDate(dto.getEndDate());
        b.setMaxSeats(dto.getMaxSeats() != null ? dto.getMaxSeats() : 50);
        b.setStatus(dto.getStatus() != null ? dto.getStatus() : "OPEN");
        if (dto.getCoordinatorId() != null && !dto.getCoordinatorId().isBlank()) {
            User coordinator = userRepository.findById(dto.getCoordinatorId())
                    .orElseThrow(() -> new BadRequestException("Coordinator user not found."));
            b.setCoordinator(coordinator);
        } else {
            b.setCoordinator(null);
        }
    }

    private String trimOrNull(String v) {
        return v != null && !v.isBlank() ? v.trim() : null;
    }

    private String normalizeSlug(String raw) {
        String slug = raw.trim().toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        if (slug.isEmpty()) {
            throw new BadRequestException("Could not derive a valid slug from program title.");
        }
        return slug;
    }

    private String generateAppNumber() {
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        StringBuilder suffix = new StringBuilder(4);
        for (int i = 0; i < 4; i++) {
            suffix.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
        }
        return "APP-" + datePart + "-" + suffix;
    }

    private int clampSize(int size) {
        return Math.min(Math.max(size, 1), 100);
    }
}
