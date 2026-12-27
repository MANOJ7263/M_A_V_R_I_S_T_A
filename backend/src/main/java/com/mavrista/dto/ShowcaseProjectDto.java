package com.mavrista.dto;

import com.mavrista.model.Project;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Arrays;
import java.util.List;

public class ShowcaseProjectDto {
    private String id;

    @NotBlank(message = "Project title is required")
    @Size(max = 180)
    private String title;

    @Size(max = 180)
    private String slug;

    @NotBlank(message = "Category is required")
    @Size(max = 80)
    private String category;

    @NotBlank(message = "Description is required")
    private String description;

    @Size(max = 400)
    private String techStack;

    @Size(max = 300)
    private String thumbnailPath;

    private String thumbnailUrl;

    @Size(max = 40)
    private String difficultyLevel = "INTERMEDIATE";

    @Size(max = 40)
    private String status = "COMPLETED";

    @Size(max = 30)
    private String visibility = "PUBLIC";

    private List<String> screenshotUrls = List.of();

    @Size(max = 400)
    private String repoTemplateUrl;

    private boolean featured = true;

    public static ShowcaseProjectDto from(Project entity) {
        return mapBase(entity, true);
    }

    public static ShowcaseProjectDto fromPublic(Project entity) {
        return mapBase(entity, false);
    }

    private static ShowcaseProjectDto mapBase(Project entity, boolean includeInternal) {
        ShowcaseProjectDto dto = new ShowcaseProjectDto();
        dto.id = entity.getId();
        dto.title = entity.getTitle();
        dto.slug = entity.getSlug() != null && !entity.getSlug().isBlank() ? entity.getSlug() : entity.getId();
        dto.category = entity.getCategory() != null ? entity.getCategory() : "Web Development";
        dto.description = entity.getDescription();
        dto.techStack = entity.getTechStack();
        dto.thumbnailPath = entity.getThumbnailPath();
        dto.thumbnailUrl = toMediaUrl(entity.getThumbnailPath());
        dto.difficultyLevel = entity.getDifficultyLevel() != null ? entity.getDifficultyLevel() : "INTERMEDIATE";
        dto.status = entity.getStatus() != null ? entity.getStatus() : "COMPLETED";
        dto.visibility = entity.getVisibility() != null ? entity.getVisibility() : "PUBLIC";
        dto.screenshotUrls = parseScreenshotUrls(entity.getScreenshotPaths());
        // Never expose confidential/internal repo URLs in public DTOs
        dto.repoTemplateUrl = includeInternal ? entity.getRepoTemplateUrl() : null;
        dto.featured = entity.isFeatured();
        return dto;
    }

    public static String toMediaUrl(String storedPath) {
        if (storedPath == null || storedPath.isBlank()) {
            return null;
        }
        String fileName = storedPath.contains("/")
                ? storedPath.substring(storedPath.lastIndexOf('/') + 1)
                : storedPath;
        return "/public/media/projects/" + fileName;
    }

    public static List<String> parseScreenshotUrls(String screenshotPaths) {
        if (screenshotPaths == null || screenshotPaths.isBlank()) {
            return List.of();
        }
        return Arrays.stream(screenshotPaths.split("\\r?\\n"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(ShowcaseProjectDto::toMediaUrl)
                .toList();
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
    public String getTechStack() { return techStack; }
    public void setTechStack(String techStack) { this.techStack = techStack; }
    public String getThumbnailPath() { return thumbnailPath; }
    public void setThumbnailPath(String thumbnailPath) { this.thumbnailPath = thumbnailPath; }
    public String getThumbnailUrl() { return thumbnailUrl; }
    public void setThumbnailUrl(String thumbnailUrl) { this.thumbnailUrl = thumbnailUrl; }
    public String getDifficultyLevel() { return difficultyLevel; }
    public void setDifficultyLevel(String difficultyLevel) { this.difficultyLevel = difficultyLevel; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getVisibility() { return visibility; }
    public void setVisibility(String visibility) { this.visibility = visibility; }
    public List<String> getScreenshotUrls() { return screenshotUrls; }
    public void setScreenshotUrls(List<String> screenshotUrls) { this.screenshotUrls = screenshotUrls; }
    public String getRepoTemplateUrl() { return repoTemplateUrl; }
    public void setRepoTemplateUrl(String repoTemplateUrl) { this.repoTemplateUrl = repoTemplateUrl; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
}
