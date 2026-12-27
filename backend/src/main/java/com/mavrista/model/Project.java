package com.mavrista.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "projects")
public class Project {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "domain_id")
    private InternshipDomain domain;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "batch_id")
    private InternshipBatch batch;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_manager_id")
    private User projectManager;

    @Column(nullable = false)
    private String title;

    @Column(unique = true, length = 180)
    private String slug;

    @Column(length = 80)
    private String category = "Web Development";

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(name = "tech_stack", length = 400)
    private String techStack;

    @Column(name = "thumbnail_path", length = 300)
    private String thumbnailPath;

    @Column(name = "difficulty_level", length = 40)
    private String difficultyLevel = "INTERMEDIATE";

    @Column(length = 30)
    private String visibility = "PUBLIC"; // PUBLIC, PRIVATE

    @Column(name = "confidential_source", nullable = false)
    private boolean confidentialSource = false;

    @Column(columnDefinition = "TEXT")
    private String overview;

    @Column(name = "problem_statement", columnDefinition = "TEXT")
    private String problemStatement;

    @Column(columnDefinition = "TEXT")
    private String objectives;

    @Column(columnDefinition = "TEXT")
    private String features;

    @Column(name = "functional_modules", columnDefinition = "TEXT")
    private String functionalModules;

    @Column(name = "architecture_overview", columnDefinition = "TEXT")
    private String architectureOverview;

    @Column(name = "learning_outcomes", columnDefinition = "TEXT")
    private String learningOutcomes;

    @Column(columnDefinition = "TEXT")
    private String documentation;

    @Column(name = "screenshot_paths", columnDefinition = "TEXT")
    private String screenshotPaths;

    @Column(name = "repo_template_url", length = 400)
    private String repoTemplateUrl;

    @Column(nullable = false)
    private boolean featured = true;

    @Column(nullable = false, length = 40)
    private String status = "COMPLETED"; // COMPLETED, ACTIVE, IN_DEVELOPMENT, ARCHIVED

    @Column(nullable = false)
    private boolean archived = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        if (this.id == null) {
            this.id = UUID.randomUUID().toString();
        }
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Project() {}

    public String getId() { return id; }
    public InternshipDomain getDomain() { return domain; }
    public void setDomain(InternshipDomain domain) { this.domain = domain; }
    public InternshipBatch getBatch() { return batch; }
    public void setBatch(InternshipBatch batch) { this.batch = batch; }
    public User getProjectManager() { return projectManager; }
    public void setProjectManager(User projectManager) { this.projectManager = projectManager; }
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
    public String getDifficultyLevel() { return difficultyLevel; }
    public void setDifficultyLevel(String difficultyLevel) { this.difficultyLevel = difficultyLevel; }
    public String getVisibility() { return visibility; }
    public void setVisibility(String visibility) { this.visibility = visibility; }
    public boolean isConfidentialSource() { return confidentialSource; }
    public void setConfidentialSource(boolean confidentialSource) { this.confidentialSource = confidentialSource; }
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
    public String getArchitectureOverview() { return architectureOverview; }
    public void setArchitectureOverview(String architectureOverview) { this.architectureOverview = architectureOverview; }
    public String getLearningOutcomes() { return learningOutcomes; }
    public void setLearningOutcomes(String learningOutcomes) { this.learningOutcomes = learningOutcomes; }
    public String getDocumentation() { return documentation; }
    public void setDocumentation(String documentation) { this.documentation = documentation; }
    public String getScreenshotPaths() { return screenshotPaths; }
    public void setScreenshotPaths(String screenshotPaths) { this.screenshotPaths = screenshotPaths; }
    public String getRepoTemplateUrl() { return repoTemplateUrl; }
    public void setRepoTemplateUrl(String repoTemplateUrl) { this.repoTemplateUrl = repoTemplateUrl; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public boolean isArchived() { return archived; }
    public void setArchived(boolean archived) { this.archived = archived; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
