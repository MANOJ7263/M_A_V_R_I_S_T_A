package com.mavrista.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "internship_domains")
public class InternshipDomain {

    @Id
    @Column(length = 36)
    private String id;

    @Column(nullable = false)
    private String title;

    @Column(unique = true, nullable = false, length = 120)
    private String slug;

    @Column(nullable = false, length = 80)
    private String category;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(name = "short_description", length = 400)
    private String shortDescription;

    @Column(name = "skill_level", length = 80)
    private String skillLevel = "Beginner to Intermediate";

    @Column(name = "delivery_method", length = 120)
    private String deliveryMethod = "Online / Self-Paced + Mentor Reviews";

    @Column(length = 240)
    private String eligibility = "UG/PG Students & Freshers";

    @Column(columnDefinition = "TEXT")
    private String requirements;

    @Column(name = "learning_objectives", columnDefinition = "TEXT")
    private String learningObjectives;

    @Column(name = "syllabus_topics", columnDefinition = "TEXT")
    private String syllabusTopics;

    @Column(columnDefinition = "TEXT")
    private String skills; // Comma-separated technologies/skills

    @Column(name = "projects_summary", columnDefinition = "TEXT")
    private String projectsSummary;

    @Column(columnDefinition = "TEXT")
    private String faqs;

    @Column(name = "duration_options", nullable = false, length = 120)
    private String durationOptions = "1 Month,2 Months,3 Months";

    @Column(name = "fee_inr", nullable = false, precision = 10, scale = 2)
    private BigDecimal feeInr = BigDecimal.ZERO;

    @Column(name = "enrollment_open", nullable = false)
    private boolean enrollmentOpen = true;

    @Column(nullable = false)
    private boolean active = true;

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

    public InternshipDomain() {}

    public String getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getShortDescription() { return shortDescription; }
    public void setShortDescription(String shortDescription) { this.shortDescription = shortDescription; }
    public String getSkillLevel() { return skillLevel; }
    public void setSkillLevel(String skillLevel) { this.skillLevel = skillLevel; }
    public String getDeliveryMethod() { return deliveryMethod; }
    public void setDeliveryMethod(String deliveryMethod) { this.deliveryMethod = deliveryMethod; }
    public String getEligibility() { return eligibility; }
    public void setEligibility(String eligibility) { this.eligibility = eligibility; }
    public String getRequirements() { return requirements; }
    public void setRequirements(String requirements) { this.requirements = requirements; }
    public String getLearningObjectives() { return learningObjectives; }
    public void setLearningObjectives(String learningObjectives) { this.learningObjectives = learningObjectives; }
    public String getSyllabusTopics() { return syllabusTopics; }
    public void setSyllabusTopics(String syllabusTopics) { this.syllabusTopics = syllabusTopics; }
    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }
    public String getProjectsSummary() { return projectsSummary; }
    public void setProjectsSummary(String projectsSummary) { this.projectsSummary = projectsSummary; }
    public String getFaqs() { return faqs; }
    public void setFaqs(String faqs) { this.faqs = faqs; }
    public String getDurationOptions() { return durationOptions; }
    public void setDurationOptions(String durationOptions) { this.durationOptions = durationOptions; }
    public BigDecimal getFeeInr() { return feeInr; }
    public void setFeeInr(BigDecimal feeInr) { this.feeInr = feeInr; }
    public boolean isEnrollmentOpen() { return enrollmentOpen; }
    public void setEnrollmentOpen(boolean enrollmentOpen) { this.enrollmentOpen = enrollmentOpen; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public boolean isArchived() { return archived; }
    public void setArchived(boolean archived) { this.archived = archived; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
