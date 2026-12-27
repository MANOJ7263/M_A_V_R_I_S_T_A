package com.mavrista.service;

import com.mavrista.dto.CompanyStatDto;
import com.mavrista.dto.HomepagePayloadDto;
import com.mavrista.dto.ItServiceResponse;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.ShowcaseProjectDto;
import com.mavrista.dto.TestimonialDto;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.CompanyStat;
import com.mavrista.model.Project;
import com.mavrista.model.Testimonial;
import com.mavrista.repository.CompanyStatRepository;
import com.mavrista.repository.InternshipDomainRepository;
import com.mavrista.repository.ItServiceOfferingRepository;
import com.mavrista.repository.ProjectRepository;
import com.mavrista.repository.TestimonialRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class HomepageCmsService {

    @Autowired
    private ItServiceOfferingRepository serviceRepository;

    @Autowired
    private InternshipDomainRepository domainRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private CompanyStatRepository statRepository;

    @Autowired
    private TestimonialRepository testimonialRepository;

    @Autowired
    private AuditService auditService;

    @Transactional(readOnly = true)
    public HomepagePayloadDto getPublicHomepageData() {
        List<ItServiceResponse> services = serviceRepository.findByActiveTrueAndArchivedFalseOrderByCreatedAtAsc()
                .stream().map(ItServiceResponse::from).toList();
        List<HomepagePayloadDto.DomainSummary> domains = domainRepository.findByActiveTrueAndArchivedFalseOrderByTitleAsc()
                .stream().map(HomepagePayloadDto.DomainSummary::from).toList();
        List<ShowcaseProjectDto> projects = projectRepository
                .findByFeaturedTrueAndVisibilityAndConfidentialSourceFalseAndArchivedFalseOrderByCreatedAtDesc("PUBLIC")
                .stream().map(ShowcaseProjectDto::fromPublic).toList();
        List<CompanyStatDto> stats = statRepository.findByPublishedTrueAndArchivedFalseOrderByDisplayOrderAscCreatedAtAsc()
                .stream().map(CompanyStatDto::from).toList();
        List<TestimonialDto> testimonials = testimonialRepository.findByConsentGivenTrueAndPublishedTrueAndArchivedFalseOrderByCreatedAtDesc()
                .stream().map(TestimonialDto::from).toList();

        return new HomepagePayloadDto(services, domains, projects, stats, testimonials);
    }

    @Transactional(readOnly = true)
    public List<ShowcaseProjectDto> listAllPublicProjects() {
        return projectRepository.findByVisibilityAndConfidentialSourceFalseAndArchivedFalseOrderByCreatedAtDesc("PUBLIC")
                .stream().map(ShowcaseProjectDto::fromPublic).toList();
    }

    // ── Stats CMS ──
    @Transactional(readOnly = true)
    public PageResponse<CompanyStatDto> listAdminStats(int page, int size) {
        return PageResponse.from(
                statRepository.findByArchivedFalseOrderByDisplayOrderAscCreatedAtAsc(PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100)))
                        .map(CompanyStatDto::from)
        );
    }

    @Transactional
    public CompanyStatDto createStat(CompanyStatDto dto, String actorEmail, String actorRoles, String ip) {
        CompanyStat entity = new CompanyStat();
        applyStat(entity, dto);
        CompanyStat saved = statRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "CMS_STAT_CREATED", "CompanyStat", saved.getId(), saved.getLabel(), ip);
        return CompanyStatDto.from(saved);
    }

    @Transactional
    public CompanyStatDto updateStat(String id, CompanyStatDto dto, String actorEmail, String actorRoles, String ip) {
        CompanyStat entity = statRepository.findById(id)
                .filter(s -> !s.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Company statistic not found."));
        applyStat(entity, dto);
        CompanyStat saved = statRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "CMS_STAT_UPDATED", "CompanyStat", saved.getId(), saved.getLabel(), ip);
        return CompanyStatDto.from(saved);
    }

    @Transactional
    public void archiveStat(String id, String actorEmail, String actorRoles, String ip) {
        CompanyStat entity = statRepository.findById(id)
                .filter(s -> !s.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Company statistic not found."));
        entity.setArchived(true);
        entity.setPublished(false);
        statRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "CMS_STAT_ARCHIVED", "CompanyStat", entity.getId(), entity.getLabel(), ip);
    }

    // ── Testimonials CMS ──
    @Transactional(readOnly = true)
    public PageResponse<TestimonialDto> listAdminTestimonials(int page, int size) {
        return PageResponse.from(
                testimonialRepository.findByArchivedFalseOrderByCreatedAtDesc(PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100)))
                        .map(TestimonialDto::from)
        );
    }

    @Transactional
    public TestimonialDto createTestimonial(TestimonialDto dto, String actorEmail, String actorRoles, String ip) {
        if (dto.isPublished() && !dto.isConsentGiven()) {
            throw new BadRequestException("Consent must be confirmed before publishing a testimonial.");
        }
        Testimonial entity = new Testimonial();
        applyTestimonial(entity, dto);
        Testimonial saved = testimonialRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "CMS_TESTIMONIAL_CREATED", "Testimonial", saved.getId(), saved.getAuthorName(), ip);
        return TestimonialDto.from(saved);
    }

    @Transactional
    public TestimonialDto updateTestimonial(String id, TestimonialDto dto, String actorEmail, String actorRoles, String ip) {
        if (dto.isPublished() && !dto.isConsentGiven()) {
            throw new BadRequestException("Consent must be confirmed before publishing a testimonial.");
        }
        Testimonial entity = testimonialRepository.findById(id)
                .filter(t -> !t.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Testimonial not found."));
        applyTestimonial(entity, dto);
        Testimonial saved = testimonialRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "CMS_TESTIMONIAL_UPDATED", "Testimonial", saved.getId(), saved.getAuthorName(), ip);
        return TestimonialDto.from(saved);
    }

    @Transactional
    public void archiveTestimonial(String id, String actorEmail, String actorRoles, String ip) {
        Testimonial entity = testimonialRepository.findById(id)
                .filter(t -> !t.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Testimonial not found."));
        entity.setArchived(true);
        entity.setPublished(false);
        testimonialRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "CMS_TESTIMONIAL_ARCHIVED", "Testimonial", entity.getId(), entity.getAuthorName(), ip);
    }

    // ── Projects CMS ──
    @Transactional(readOnly = true)
    public PageResponse<ShowcaseProjectDto> listAdminProjects(int page, int size) {
        return PageResponse.from(
                projectRepository.findByArchivedFalse(PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100), Sort.by(Sort.Direction.DESC, "createdAt")))
                        .map(ShowcaseProjectDto::from)
        );
    }

    @Transactional
    public ShowcaseProjectDto createProject(ShowcaseProjectDto dto, String actorEmail, String actorRoles, String ip) {
        Project entity = new Project();
        applyProject(entity, dto);
        Project saved = projectRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "CMS_PROJECT_CREATED", "Project", saved.getId(), saved.getTitle(), ip);
        return ShowcaseProjectDto.from(saved);
    }

    @Transactional
    public ShowcaseProjectDto updateProject(String id, ShowcaseProjectDto dto, String actorEmail, String actorRoles, String ip) {
        Project entity = projectRepository.findById(id)
                .filter(p -> !p.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found."));
        applyProject(entity, dto);
        Project saved = projectRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "CMS_PROJECT_UPDATED", "Project", saved.getId(), saved.getTitle(), ip);
        return ShowcaseProjectDto.from(saved);
    }

    @Transactional
    public void archiveProject(String id, String actorEmail, String actorRoles, String ip) {
        Project entity = projectRepository.findById(id)
                .filter(p -> !p.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found."));
        entity.setArchived(true);
        entity.setFeatured(false);
        projectRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "CMS_PROJECT_ARCHIVED", "Project", entity.getId(), entity.getTitle(), ip);
    }

    private void applyStat(CompanyStat entity, CompanyStatDto dto) {
        entity.setLabel(dto.getLabel().trim());
        entity.setValueText(dto.getValueText().trim());
        entity.setHelperText(dto.getHelperText() != null ? dto.getHelperText().trim() : null);
        entity.setDisplayOrder(dto.getDisplayOrder() != null ? dto.getDisplayOrder() : 0);
        entity.setPublished(dto.isPublished());
    }

    private void applyTestimonial(Testimonial entity, TestimonialDto dto) {
        entity.setAuthorName(dto.getAuthorName().trim());
        entity.setAuthorRole(dto.getAuthorRole().trim());
        entity.setOrganization(dto.getOrganization() != null ? dto.getOrganization().trim() : null);
        entity.setQuote(dto.getQuote().trim());
        entity.setRating(dto.getRating() != null ? dto.getRating() : 5);
        entity.setConsentGiven(dto.isConsentGiven());
        entity.setPublished(dto.isPublished());
    }

    private void applyProject(Project entity, ShowcaseProjectDto dto) {
        String title = dto.getTitle().trim();
        entity.setTitle(title);
        if (entity.getSlug() == null || entity.getSlug().isBlank()) {
            String baseSlug = title.toLowerCase(java.util.Locale.ROOT)
                    .replaceAll("[^a-z0-9]+", "-")
                    .replaceAll("(^-|-$)", "");
            if (baseSlug.isBlank()) baseSlug = "project";
            entity.setSlug(baseSlug + "-" + java.util.UUID.randomUUID().toString().substring(0, 6));
        }
        entity.setCategory(dto.getCategory().trim());
        entity.setDescription(dto.getDescription().trim());
        entity.setTechStack(dto.getTechStack() != null ? dto.getTechStack().trim() : null);
        entity.setRepoTemplateUrl(dto.getRepoTemplateUrl() != null ? dto.getRepoTemplateUrl().trim() : null);
        entity.setFeatured(dto.isFeatured());
        if (dto.getVisibility() != null && !dto.getVisibility().isBlank()) {
            entity.setVisibility(dto.getVisibility().trim().toUpperCase(java.util.Locale.ROOT));
        }
        if (dto.getDifficultyLevel() != null && !dto.getDifficultyLevel().isBlank()) {
            entity.setDifficultyLevel(dto.getDifficultyLevel().trim().toUpperCase(java.util.Locale.ROOT));
        }
        if (dto.getStatus() != null && !dto.getStatus().isBlank()) {
            entity.setStatus(dto.getStatus().trim().toUpperCase(java.util.Locale.ROOT));
        }
    }
}
