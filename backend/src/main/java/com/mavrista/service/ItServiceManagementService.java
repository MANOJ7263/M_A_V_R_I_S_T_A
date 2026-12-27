package com.mavrista.service;

import com.mavrista.dto.ItServiceRequest;
import com.mavrista.dto.ItServiceResponse;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.ServiceDetailResponse;
import com.mavrista.dto.ServiceInquiryRequest;
import com.mavrista.dto.ServiceInquiryResponse;
import com.mavrista.dto.StaffAssigneeDto;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.ItServiceOffering;
import com.mavrista.model.ServiceInquiry;
import com.mavrista.model.User;
import com.mavrista.repository.ItServiceOfferingRepository;
import com.mavrista.repository.ServiceInquiryRepository;
import com.mavrista.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class ItServiceManagementService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    @Autowired
    private ItServiceOfferingRepository serviceRepository;

    @Autowired
    private ServiceInquiryRepository inquiryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private AuditService auditService;

    @Transactional(readOnly = true)
    public List<ItServiceResponse> listPublicActiveServices() {
        return serviceRepository.findByActiveTrueAndArchivedFalseOrderByCreatedAtAsc()
                .stream()
                .map(ItServiceResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ServiceDetailResponse getPublicServiceBySlug(String slug) {
        ItServiceOffering service = serviceRepository.findBySlug(slug)
                .filter(s -> s.isActive() && !s.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("IT service not found."));

        List<ItServiceResponse> related = serviceRepository.findByActiveTrueAndArchivedFalseOrderByCreatedAtAsc()
                .stream()
                .filter(s -> !s.getId().equals(service.getId()))
                .limit(3)
                .map(ItServiceResponse::from)
                .toList();

        return new ServiceDetailResponse(ItServiceResponse.from(service), related);
    }

    @Transactional
    public ServiceInquiryResponse submitPublicInquiry(ServiceInquiryRequest req, String ipAddress) {
        ItServiceOffering offering = null;
        if (req.getServiceId() != null && !req.getServiceId().isBlank()) {
            offering = serviceRepository.findById(req.getServiceId())
                    .filter(s -> !s.isArchived() && s.isActive())
                    .orElseThrow(() -> new BadRequestException("Selected IT service offering was not found."));
        }

        ServiceInquiry inquiry = new ServiceInquiry();
        inquiry.setInquiryNumber(generateInquiryNumber());
        inquiry.setServiceOffering(offering);
        inquiry.setClientName(req.getClientName().trim());
        inquiry.setClientEmail(req.getClientEmail().trim().toLowerCase(Locale.ROOT));
        inquiry.setClientPhone(req.getClientPhone() != null ? req.getClientPhone().trim() : null);
        inquiry.setCompanyName(req.getCompanyName() != null ? req.getCompanyName().trim() : null);
        inquiry.setRequirements(req.getRequirements().trim());
        inquiry.setStatus("NEW");
        inquiry.setAcknowledgmentStatus("PENDING");

        ServiceInquiry saved = inquiryRepository.save(inquiry);

        String serviceLabel = offering != null ? offering.getTitle() : "General IT Consultation";
        notificationService.notifyAdmins(
                "New Service Inquiry: " + saved.getInquiryNumber(),
                saved.getClientName() + " inquired about " + serviceLabel,
                "ACTION",
                "/portal/services"
        );

        emailService.sendInquiryAcknowledgment(saved.getId());

        auditService.log(
                saved.getClientEmail(),
                "PUBLIC",
                "SERVICE_INQUIRY_CREATED",
                "ServiceInquiry",
                saved.getId(),
                saved.getInquiryNumber() + " · Service: " + serviceLabel,
                ipAddress
        );

        return ServiceInquiryResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<ItServiceResponse> listAdminServices(
            String q, String category, int page, int size, String sortBy, String sortDir) {
        Sort sort = buildSort(sortBy, sortDir, "createdAt", Set.of("createdAt", "title", "category", "startingPriceInr"));
        Pageable pageable = PageRequest.of(Math.max(0, page), clampSize(size), sort);
        Page<ItServiceResponse> result = serviceRepository.search(q, category, pageable)
                .map(ItServiceResponse::from);
        return PageResponse.from(result);
    }

    @Transactional
    public ItServiceResponse createService(ItServiceRequest req, String actorEmail, String actorRoles, String ip) {
        String slug = normalizeSlug(req.getSlug() != null && !req.getSlug().isBlank() ? req.getSlug() : req.getTitle());
        if (serviceRepository.findBySlug(slug).isPresent()) {
            throw new BadRequestException("An IT service with slug '" + slug + "' already exists.");
        }

        ItServiceOffering entity = new ItServiceOffering();
        applyServiceRequest(entity, req, slug);
        ItServiceOffering saved = serviceRepository.save(entity);

        auditService.log(actorEmail, actorRoles, "IT_SERVICE_CREATED", "ItServiceOffering", saved.getId(), saved.getTitle(), ip);
        return ItServiceResponse.from(saved);
    }

    @Transactional
    public ItServiceResponse updateService(String id, ItServiceRequest req, String actorEmail, String actorRoles, String ip) {
        ItServiceOffering entity = serviceRepository.findById(id)
                .filter(s -> !s.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("IT service not found."));

        String slug = normalizeSlug(req.getSlug() != null && !req.getSlug().isBlank() ? req.getSlug() : req.getTitle());
        serviceRepository.findBySlug(slug).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new BadRequestException("Another IT service already uses slug '" + slug + "'.");
            }
        });

        applyServiceRequest(entity, req, slug);
        ItServiceOffering saved = serviceRepository.save(entity);

        auditService.log(actorEmail, actorRoles, "IT_SERVICE_UPDATED", "ItServiceOffering", saved.getId(), saved.getTitle(), ip);
        return ItServiceResponse.from(saved);
    }

    @Transactional
    public void archiveService(String id, String actorEmail, String actorRoles, String ip) {
        ItServiceOffering entity = serviceRepository.findById(id)
                .filter(s -> !s.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("IT service not found."));

        entity.setArchived(true);
        entity.setActive(false);
        serviceRepository.save(entity);

        auditService.log(actorEmail, actorRoles, "IT_SERVICE_ARCHIVED", "ItServiceOffering", entity.getId(), entity.getTitle(), ip);
    }

    @Transactional(readOnly = true)
    public PageResponse<ServiceInquiryResponse> listAdminInquiries(
            String q, String status, int page, int size, String sortBy, String sortDir) {
        Sort sort = buildSort(sortBy, sortDir, "createdAt", Set.of("createdAt", "clientName", "status", "inquiryNumber"));
        Pageable pageable = PageRequest.of(Math.max(0, page), clampSize(size), sort);
        Page<ServiceInquiryResponse> result = inquiryRepository.search(q, status, pageable)
                .map(ServiceInquiryResponse::from);
        return PageResponse.from(result);
    }

    @Transactional(readOnly = true)
    public List<StaffAssigneeDto> listStaffAssignees() {
        return userRepository.findActiveStaffUsers().stream()
                .map(StaffAssigneeDto::from)
                .toList();
    }

    @Transactional
    public ServiceInquiryResponse assignInquiry(
            String id, String assigneeId, String actorEmail, String actorRoles, String ip) {
        ServiceInquiry inquiry = inquiryRepository.findById(id)
                .filter(i -> !i.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Service inquiry not found."));

        User assignee = null;
        if (assigneeId != null && !assigneeId.isBlank()) {
            assignee = userRepository.findById(assigneeId)
                    .filter(User::isActive)
                    .orElseThrow(() -> new BadRequestException("Selected employee was not found or is inactive."));
        }

        inquiry.setAssignedTo(assignee);
        ServiceInquiry saved = inquiryRepository.save(inquiry);

        if (assignee != null) {
            notificationService.createNotification(
                    assignee,
                    "Inquiry Assigned: " + saved.getInquiryNumber(),
                    "You were assigned client inquiry from " + saved.getClientName(),
                    "ACTION",
                    "/portal/services"
            );
        }

        auditService.log(
                actorEmail,
                actorRoles,
                "SERVICE_INQUIRY_ASSIGNED",
                "ServiceInquiry",
                saved.getId(),
                "Assigned to: " + (assignee != null ? assignee.getEmail() : "Unassigned"),
                ip
        );

        return ServiceInquiryResponse.from(saved);
    }

    @Transactional
    public ServiceInquiryResponse updateInquiryStatus(
            String id, String status, String actorEmail, String actorRoles, String ip) {
        ServiceInquiry inquiry = inquiryRepository.findById(id)
                .filter(i -> !i.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Service inquiry not found."));

        inquiry.setStatus(status);
        ServiceInquiry saved = inquiryRepository.save(inquiry);

        auditService.log(actorEmail, actorRoles, "SERVICE_INQUIRY_STATUS_UPDATED", "ServiceInquiry", saved.getId(), "Status -> " + status, ip);
        return ServiceInquiryResponse.from(saved);
    }

    @Transactional
    public void archiveInquiry(String id, String actorEmail, String actorRoles, String ip) {
        ServiceInquiry inquiry = inquiryRepository.findById(id)
                .filter(i -> !i.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Service inquiry not found."));

        inquiry.setArchived(true);
        inquiryRepository.save(inquiry);

        auditService.log(actorEmail, actorRoles, "SERVICE_INQUIRY_ARCHIVED", "ServiceInquiry", inquiry.getId(), inquiry.getClientEmail(), ip);
    }

    private void applyServiceRequest(ItServiceOffering entity, ItServiceRequest req, String slug) {
        entity.setTitle(req.getTitle().trim());
        entity.setSlug(slug);
        entity.setCategory(req.getCategory().trim());
        entity.setSummary(req.getSummary().trim());
        entity.setDescription(req.getDescription().trim());
        entity.setDeliverables(trimOrNull(req.getDeliverables()));
        entity.setIconName(trimOrNull(req.getIconName()) != null ? req.getIconName().trim() : "Briefcase");
        entity.setImageUrl(trimOrNull(req.getImageUrl()));
        entity.setTechnologies(trimOrNull(req.getTechnologies()));
        entity.setProblemStatement(trimOrNull(req.getProblemStatement()));
        entity.setBenefits(trimOrNull(req.getBenefits()));
        entity.setFeatures(trimOrNull(req.getFeatures()));
        entity.setProcessSteps(trimOrNull(req.getProcessSteps()));
        entity.setFaqs(trimOrNull(req.getFaqs()));
        entity.setStartingPriceInr(req.getStartingPriceInr());
        entity.setActive(req.isActive());
    }

    private String trimOrNull(String v) {
        return v != null && !v.isBlank() ? v.trim() : null;
    }

    private String generateInquiryNumber() {
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        StringBuilder suffix = new StringBuilder(4);
        for (int i = 0; i < 4; i++) {
            suffix.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
        }
        return "INQ-" + datePart + "-" + suffix;
    }

    private String normalizeSlug(String raw) {
        String slug = raw.trim().toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        if (slug.isEmpty()) {
            throw new BadRequestException("Could not derive a valid slug from service title.");
        }
        return slug;
    }

    private int clampSize(int size) {
        return Math.min(Math.max(size, 1), 100);
    }

    private Sort buildSort(String sortBy, String sortDir, String defaultField, Set<String> allowed) {
        String field = (sortBy != null && allowed.contains(sortBy)) ? sortBy : defaultField;
        Sort.Direction dir = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        return Sort.by(dir, field);
    }
}
