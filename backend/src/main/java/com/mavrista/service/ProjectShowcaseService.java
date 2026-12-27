package com.mavrista.service;

import com.mavrista.dto.PageResponse;
import com.mavrista.dto.ProjectCategoryDto;
import com.mavrista.dto.ProjectPortfolioPayloadDto;
import com.mavrista.dto.ShowcaseProjectDetailDto;
import com.mavrista.dto.ShowcaseProjectDto;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.Project;
import com.mavrista.model.ProjectCategory;
import com.mavrista.repository.ProjectCategoryRepository;
import com.mavrista.repository.ProjectRepository;
import com.mavrista.repository.TaskItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class ProjectShowcaseService {

    private static final Set<String> ALLOWED_DIFFICULTIES = Set.of("BEGINNER", "INTERMEDIATE", "ADVANCED");
    private static final Set<String> ALLOWED_STATUSES = Set.of("COMPLETED", "ACTIVE", "IN_DEVELOPMENT");
    private static final Set<String> ALLOWED_VISIBILITIES = Set.of("PUBLIC", "PRIVATE");

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private ProjectCategoryRepository categoryRepository;

    @Autowired
    private TaskItemRepository taskItemRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private AuditService auditService;

    // ── Public Endpoints ──

    @Transactional(readOnly = true)
    public ProjectPortfolioPayloadDto getPublicPortfolio() {
        List<ProjectCategoryDto> categories = categoryRepository.findByActiveTrueAndArchivedFalseOrderByDisplayOrderAscNameAsc()
                .stream().map(ProjectCategoryDto::from).toList();
        List<ShowcaseProjectDto> projects = projectRepository
                .findByVisibilityAndConfidentialSourceFalseAndArchivedFalseOrderByCreatedAtDesc("PUBLIC")
                .stream().map(ShowcaseProjectDto::fromPublic).toList();
        return new ProjectPortfolioPayloadDto(categories, projects);
    }

    @Transactional(readOnly = true)
    public ShowcaseProjectDetailDto getPublicProjectBySlug(String slug) {
        Project project = projectRepository.findBySlug(slug)
                .or(() -> projectRepository.findById(slug))
                .filter(p -> !p.isArchived()
                        && !p.isConfidentialSource()
                        && "PUBLIC".equalsIgnoreCase(p.getVisibility()))
                .orElseThrow(() -> new ResourceNotFoundException("Showcase project not found."));
        return ShowcaseProjectDetailDto.fromPublic(project);
    }

    @Transactional(readOnly = true)
    public List<ProjectCategoryDto> listPublicCategories() {
        return categoryRepository.findByActiveTrueAndArchivedFalseOrderByDisplayOrderAscNameAsc()
                .stream().map(ProjectCategoryDto::from).toList();
    }

    // ── Admin Showcase Projects CRUD ──

    @Transactional(readOnly = true)
    public PageResponse<ShowcaseProjectDetailDto> listAdminProjects(int page, int size) {
        return PageResponse.from(
                projectRepository.findByArchivedFalse(
                                PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100),
                                        Sort.by(Sort.Direction.DESC, "createdAt")))
                        .map(ShowcaseProjectDetailDto::fromAdmin)
        );
    }

    @Transactional(readOnly = true)
    public ShowcaseProjectDetailDto getAdminProject(String id) {
        Project project = findActiveProjectOrThrow(id);
        return ShowcaseProjectDetailDto.fromAdmin(project);
    }

    @Transactional
    public ShowcaseProjectDetailDto createProject(
            ShowcaseProjectDetailDto dto, String actorEmail, String actorRoles, String ip) {
        Project entity = new Project();
        applyDetails(entity, dto, true);
        Project saved = projectRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "SHOWCASE_PROJECT_CREATED", "Project", saved.getId(), saved.getTitle(), ip);
        return ShowcaseProjectDetailDto.fromAdmin(saved);
    }

    @Transactional
    public ShowcaseProjectDetailDto updateProject(
            String id, ShowcaseProjectDetailDto dto, String actorEmail, String actorRoles, String ip) {
        Project entity = findActiveProjectOrThrow(id);
        applyDetails(entity, dto, false);
        Project saved = projectRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "SHOWCASE_PROJECT_UPDATED", "Project", saved.getId(), saved.getTitle(), ip);
        return ShowcaseProjectDetailDto.fromAdmin(saved);
    }

    @Transactional
    public ShowcaseProjectDetailDto uploadThumbnail(
            String id, MultipartFile file, String actorEmail, String actorRoles, String ip) {
        Project entity = findActiveProjectOrThrow(id);
        String oldPath = entity.getThumbnailPath();
        String storedPath = fileStorageService.storeFile(file, "projects", "thumb_" + entity.getId());
        entity.setThumbnailPath(storedPath);
        Project saved = projectRepository.save(entity);
        if (oldPath != null && !oldPath.isBlank()) {
            fileStorageService.deleteStoredFile(oldPath);
        }
        auditService.log(actorEmail, actorRoles, "SHOWCASE_PROJECT_THUMBNAIL_UPDATED", "Project", saved.getId(), saved.getTitle(), ip);
        return ShowcaseProjectDetailDto.fromAdmin(saved);
    }

    @Transactional
    public ShowcaseProjectDetailDto uploadScreenshots(
            String id, List<MultipartFile> files, String actorEmail, String actorRoles, String ip) {
        if (files == null || files.isEmpty()) {
            throw new BadRequestException("At least one screenshot file is required.");
        }
        Project entity = findActiveProjectOrThrow(id);
        List<String> paths = new ArrayList<>(parsePaths(entity.getScreenshotPaths()));
        for (MultipartFile file : files) {
            if (file != null && !file.isEmpty()) {
                paths.add(fileStorageService.storeFile(file, "projects", "shot_" + entity.getId()));
            }
        }
        entity.setScreenshotPaths(String.join("\n", paths));
        Project saved = projectRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "SHOWCASE_PROJECT_SCREENSHOTS_UPLOADED", "Project", saved.getId(), saved.getTitle(), ip);
        return ShowcaseProjectDetailDto.fromAdmin(saved);
    }

    @Transactional
    public ShowcaseProjectDetailDto removeScreenshot(
            String id, String relativePath, String actorEmail, String actorRoles, String ip) {
        Project entity = findActiveProjectOrThrow(id);
        List<String> updated = parsePaths(entity.getScreenshotPaths()).stream()
                .filter(p -> !p.equals(relativePath))
                .toList();
        entity.setScreenshotPaths(updated.isEmpty() ? null : String.join("\n", updated));
        Project saved = projectRepository.save(entity);
        fileStorageService.deleteStoredFile(relativePath);
        auditService.log(actorEmail, actorRoles, "SHOWCASE_PROJECT_SCREENSHOT_REMOVED", "Project", saved.getId(), relativePath, ip);
        return ShowcaseProjectDetailDto.fromAdmin(saved);
    }

    @Transactional
    public void archiveProject(String id, String actorEmail, String actorRoles, String ip) {
        Project entity = findActiveProjectOrThrow(id);
        entity.setArchived(true);
        entity.setFeatured(false);
        entity.setVisibility("PRIVATE");
        projectRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "SHOWCASE_PROJECT_ARCHIVED", "Project", entity.getId(), entity.getTitle(), ip);
    }

    @Transactional
    public void deleteProjectPermanently(String id, String actorEmail, String actorRoles, String ip) {
        Project entity = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Showcase project not found."));
        if (taskItemRepository.existsByProjectId(id)) {
            throw new BadRequestException("Cannot permanently delete a project linked to internship tasks; archive it instead.");
        }
        if (entity.getThumbnailPath() != null) {
            fileStorageService.deleteStoredFile(entity.getThumbnailPath());
        }
        for (String shot : parsePaths(entity.getScreenshotPaths())) {
            fileStorageService.deleteStoredFile(shot);
        }
        projectRepository.delete(entity);
        auditService.log(actorEmail, actorRoles, "SHOWCASE_PROJECT_DELETED", "Project", id, entity.getTitle(), ip);
    }

    // ── Admin Project Categories CRUD ──

    @Transactional(readOnly = true)
    public List<ProjectCategoryDto> listAdminCategories() {
        return categoryRepository.findByArchivedFalseOrderByDisplayOrderAscNameAsc()
                .stream().map(ProjectCategoryDto::from).toList();
    }

    @Transactional
    public ProjectCategoryDto createCategory(
            ProjectCategoryDto dto, String actorEmail, String actorRoles, String ip) {
        String name = dto.getName().trim();
        categoryRepository.findByNameIgnoreCase(name)
                .filter(c -> !c.isArchived())
                .ifPresent(c -> {
                    throw new BadRequestException("Project category '" + name + "' already exists.");
                });

        ProjectCategory entity = new ProjectCategory();
        entity.setName(name);
        entity.setSlug(buildUniqueCategorySlug(dto.getSlug() != null && !dto.getSlug().isBlank() ? dto.getSlug() : name, null));
        entity.setDescription(trimToNull(dto.getDescription()));
        entity.setDisplayOrder(dto.getDisplayOrder());
        entity.setActive(dto.isActive());

        ProjectCategory saved = categoryRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "PROJECT_CATEGORY_CREATED", "ProjectCategory", saved.getId(), saved.getName(), ip);
        return ProjectCategoryDto.from(saved);
    }

    @Transactional
    public ProjectCategoryDto updateCategory(
            String id, ProjectCategoryDto dto, String actorEmail, String actorRoles, String ip) {
        ProjectCategory entity = categoryRepository.findById(id)
                .filter(c -> !c.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Project category not found."));
        String name = dto.getName().trim();
        categoryRepository.findByNameIgnoreCase(name)
                .filter(c -> !c.isArchived() && !c.getId().equals(id))
                .ifPresent(c -> {
                    throw new BadRequestException("Another category named '" + name + "' already exists.");
                });
        entity.setName(name);
        if (dto.getSlug() != null && !dto.getSlug().isBlank()) {
            entity.setSlug(buildUniqueCategorySlug(dto.getSlug(), id));
        }
        entity.setDescription(trimToNull(dto.getDescription()));
        entity.setDisplayOrder(dto.getDisplayOrder());
        entity.setActive(dto.isActive());

        ProjectCategory saved = categoryRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "PROJECT_CATEGORY_UPDATED", "ProjectCategory", saved.getId(), saved.getName(), ip);
        return ProjectCategoryDto.from(saved);
    }

    @Transactional
    public void archiveCategory(String id, String actorEmail, String actorRoles, String ip) {
        ProjectCategory entity = categoryRepository.findById(id)
                .filter(c -> !c.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Project category not found."));
        entity.setArchived(true);
        entity.setActive(false);
        categoryRepository.save(entity);
        auditService.log(actorEmail, actorRoles, "PROJECT_CATEGORY_ARCHIVED", "ProjectCategory", entity.getId(), entity.getName(), ip);
    }

    // ── Helpers ──

    private Project findActiveProjectOrThrow(String id) {
        return projectRepository.findById(id)
                .filter(p -> !p.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Showcase project not found."));
    }

    private void applyDetails(Project entity, ShowcaseProjectDetailDto dto, boolean isCreate) {
        String visibility = normalizeChoice(dto.getVisibility(), "PUBLIC", ALLOWED_VISIBILITIES, "visibility");
        if (dto.isConfidentialSource() && "PUBLIC".equals(visibility)) {
            throw new BadRequestException("Confidential student submissions or client source code cannot be made PUBLIC.");
        }

        String title = dto.getTitle().trim();
        entity.setTitle(title);

        String requestedSlug = dto.getSlug() != null && !dto.getSlug().isBlank() ? dto.getSlug() : title;
        if (isCreate || entity.getSlug() == null || entity.getSlug().isBlank()
                || (dto.getSlug() != null && !dto.getSlug().isBlank())) {
            entity.setSlug(buildUniqueProjectSlug(requestedSlug, entity.getId()));
        }

        entity.setCategory(dto.getCategory().trim());
        entity.setDescription(dto.getDescription().trim());
        entity.setOverview(trimToNull(dto.getOverview()));
        entity.setProblemStatement(trimToNull(dto.getProblemStatement()));
        entity.setObjectives(trimToNull(dto.getObjectives()));
        entity.setFeatures(trimToNull(dto.getFeatures()));
        entity.setFunctionalModules(trimToNull(dto.getFunctionalModules()));
        entity.setTechStack(trimToNull(dto.getTechStack()));
        entity.setArchitectureOverview(trimToNull(dto.getArchitectureOverview()));
        entity.setLearningOutcomes(trimToNull(dto.getLearningOutcomes()));
        entity.setDocumentation(trimToNull(dto.getDocumentation()));
        entity.setDifficultyLevel(normalizeChoice(dto.getDifficultyLevel(), "INTERMEDIATE", ALLOWED_DIFFICULTIES, "difficultyLevel"));
        entity.setStatus(normalizeChoice(dto.getStatus(), "COMPLETED", ALLOWED_STATUSES, "status"));
        entity.setVisibility(visibility);
        entity.setConfidentialSource(dto.isConfidentialSource());
        entity.setFeatured(!dto.isConfidentialSource() && "PUBLIC".equals(visibility) && dto.isFeatured());
    }

    private String normalizeChoice(String raw, String defaultValue, Set<String> allowed, String field) {
        String normalized = (raw == null || raw.isBlank()) ? defaultValue : raw.trim().toUpperCase(Locale.ROOT);
        if (!allowed.contains(normalized)) {
            throw new BadRequestException("Invalid " + field + ": " + raw);
        }
        return normalized;
    }

    private String buildUniqueProjectSlug(String input, String selfId) {
        String base = slugify(input, "project");
        String candidate = base;
        int suffix = 2;
        while (true) {
            var existing = projectRepository.findBySlug(candidate);
            if (existing.isEmpty() || (selfId != null && existing.get().getId().equals(selfId))) {
                return candidate;
            }
            candidate = base + "-" + suffix++;
            if (suffix > 50) {
                return base + "-" + UUID.randomUUID().toString().substring(0, 6);
            }
        }
    }

    private String buildUniqueCategorySlug(String input, String selfId) {
        String base = slugify(input, "category");
        String candidate = base;
        int suffix = 2;
        while (true) {
            var existing = categoryRepository.findBySlug(candidate);
            if (existing.isEmpty() || (selfId != null && existing.get().getId().equals(selfId))) {
                return candidate;
            }
            candidate = base + "-" + suffix++;
        }
    }

    private String slugify(String raw, String fallback) {
        String s = raw.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        return s.isBlank() ? fallback : s;
    }

    private String trimToNull(String val) {
        if (val == null || val.isBlank()) return null;
        return val.trim();
    }

    private List<String> parsePaths(String raw) {
        if (raw == null || raw.isBlank()) return List.of();
        return Arrays.stream(raw.split("\\r?\\n"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }
}
