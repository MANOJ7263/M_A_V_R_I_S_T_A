package com.mavrista.dto;

import com.mavrista.model.Project;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Arrays;
import java.util.List;

public class ShowcaseProjectDetailDto {
    private String id;

    @NotBlank(message = "Project title is required")
    @Size(max = 180)
    private String title;

    @Size(max = 180)
    private String slug;

    @NotBlank(message = "Category is required")
    @Size(max = 80)
    private String category;

    @NotBlank(message = "Short description is required")
    private String description;

    private String overview;
    private String problemStatement;
    private String objectives;
    private String features;
    private String functionalModules;

    @Size(max = 400)
    private String techStack;

    private String architectureOverview;
    private String learningOutcomes;
    private String documentation;

    private String thumbnailPath;
    private String thumbnailUrl;
    private List<String> screenshotPaths = List.of();
    private List<String> screenshotUrls = List.of();

    @Size(max = 40)
    private String difficultyLevel = "INTERMEDIATE";

    @Size(max = 40)
    private String status = "COMPLETED";

    @Size(max = 30)
    private String visibility = "PUBLIC";

    private boolean featured = true;
    private boolean confidentialSource = false;

    public static ShowcaseProjectDetailDto fromPublic(Project entity) {
        return map(entity, false);
    }

    public static ShowcaseProjectDetailDto fromAdmin(Project entity) {
        return map(entity, true);
    }

    private static ShowcaseProjectDetailDto map(Project entity, boolean isAdmin) {
        ShowcaseProjectDetailDto dto = new ShowcaseProjectDetailDto();
        dto.id = entity.getId();
        dto.title = entity.getTitle();
        dto.slug = entity.getSlug() != null && !entity.getSlug().isBlank() ? entity.getSlug() : entity.getId();
        dto.category = entity.getCategory() != null ? entity.getCategory() : "Web Development";
        dto.description = entity.getDescription();
        dto.overview = entity.getOverview();
        dto.problemStatement = entity.getProblemStatement();
        dto.objectives = entity.getObjectives();
        dto.features = entity.getFeatures();
        dto.functionalModules = entity.getFunctionalModules();
        dto.techStack = entity.getTechStack();
        dto.architectureOverview = entity.getArchitectureOverview();
        dto.learningOutcomes = entity.getLearningOutcomes();
        dto.documentation = entity.getDocumentation();
        dto.thumbnailPath = isAdmin ? entity.getThumbnailPath() : null;
        dto.thumbnailUrl = ShowcaseProjectDto.toMediaUrl(entity.getThumbnailPath());

        List<String> paths = entity.getScreenshotPaths() == null || entity.getScreenshotPaths().isBlank()
                ? List.of()
                : Arrays.stream(entity.getScreenshotPaths().split("\\r?\\n"))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .toList();
        dto.screenshotPaths = isAdmin ? paths : List.of();
        dto.screenshotUrls = paths.stream().map(ShowcaseProjectDto::toMediaUrl).toList();
        dto.difficultyLevel = entity.getDifficultyLevel() != null ? entity.getDifficultyLevel() : "INTERMEDIATE";
        dto.status = entity.getStatus() != null ? entity.getStatus() : "COMPLETED";
        dto.visibility = entity.getVisibility() != null ? entity.getVisibility() : "PUBLIC";
        dto.featured = entity.isFeatured();
        dto.confidentialSource = isAdmin && entity.isConfidentialSource();
        return dto;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getOverview() { return overview; }
    public void setOverview(String overview) { this.overview = overview; }
    public String getProblemStatement() { return problemStatement; }
    public void setProblemStatement(String problemStatement) { this.problemStatement = problemStatement; }
    public String getObjectives() { return objectives; }
    public void setObjectives(String objectives) { this.objectives = objectives; }
    public String getFeatures() { return features; }
    public void setFeatures(String features) { this.features = features; }
    public String getFunctionalModules() { return functionalModules; }
    public void setFunctionalModules(String functionalModules) { this.functionalModules = functionalModules; }
    public String getTechStack() { return techStack; }
    public void setTechStack(String techStack) { this.techStack = techStack; }
    public String getArchitectureOverview() { return architectureOverview; }
    public void setArchitectureOverview(String architectureOverview) { this.architectureOverview = architectureOverview; }
    public String getLearningOutcomes() { return learningOutcomes; }
    public void setLearningOutcomes(String learningOutcomes) { this.learningOutcomes = learningOutcomes; }
    public String getDocumentation() { return documentation; }
    public void setDocumentation(String documentation) { this.documentation = documentation; }
    public String getThumbnailPath() { return thumbnailPath; }
    public void setThumbnailPath(String thumbnailPath) { this.thumbnailPath = thumbnailPath; }
    public String getThumbnailUrl() { return thumbnailUrl; }
    public void setThumbnailUrl(String thumbnailUrl) { this.thumbnailUrl = thumbnailUrl; }
    public List<String> getScreenshotPaths() { return screenshotPaths; }
    public void setScreenshotPaths(List<String> screenshotPaths) { this.screenshotPaths = screenshotPaths; }
    public List<String> getScreenshotUrls() { return screenshotUrls; }
    public void setScreenshotUrls(List<String> screenshotUrls) { this.screenshotUrls = screenshotUrls; }
    public String getDifficultyLevel() { return difficultyLevel; }
    public void setDifficultyLevel(String difficultyLevel) { this.difficultyLevel = difficultyLevel; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getVisibility() { return visibility; }
    public void setVisibility(String visibility) { this.visibility = visibility; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public boolean isConfidentialSource() { return confidentialSource; }
    public void setConfidentialSource(boolean confidentialSource) { this.confidentialSource = confidentialSource; }
}
