package com.mavrista.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public class TrainingProgramRequest {
    @NotBlank(message = "Program title is required")
    @Size(max = 160)
    private String title;

    @Size(max = 120)
    private String slug;

    @NotBlank(message = "Category is required")
    @Size(max = 80)
    private String category;

    @Size(max = 400)
    private String shortDescription;

    @NotBlank(message = "Program introduction is required")
    private String description;

    private String skillLevel = "Beginner to Intermediate";
    private String deliveryMethod = "Online / Self-Paced + Mentor Reviews";
    private String eligibility = "UG/PG Students & Freshers";
    private String requirements;
    private String learningObjectives;
    private String syllabusTopics;
    private String skills;
    private String projectsSummary;
    private String faqs;
    private String durationOptions = "1 Month,2 Months,3 Months";

    @DecimalMin(value = "0.0", inclusive = true, message = "Fee cannot be negative")
    private BigDecimal feeInr = BigDecimal.ZERO;

    private boolean enrollmentOpen = true;
    private boolean active = true;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getShortDescription() { return shortDescription; }
    public void setShortDescription(String shortDescription) { this.shortDescription = shortDescription; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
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
}
