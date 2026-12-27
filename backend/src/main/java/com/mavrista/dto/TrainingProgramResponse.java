package com.mavrista.dto;

import com.mavrista.model.InternshipBatch;
import com.mavrista.model.InternshipDomain;
import java.math.BigDecimal;
import java.util.List;

public class TrainingProgramResponse {
    private String id;
    private String title;
    private String slug;
    private String category;
    private String shortDescription;
    private String description;
    private String skillLevel;
    private String deliveryMethod;
    private String eligibility;
    private String requirements;
    private String learningObjectives;
    private String syllabusTopics;
    private String skills;
    private String projectsSummary;
    private String faqs;
    private String durationOptions;
    private BigDecimal feeInr;
    private boolean enrollmentOpen;
    private boolean active;
    private int availableBatchCount;
    private int totalAvailableSeats;

    public static TrainingProgramResponse from(InternshipDomain d, List<InternshipBatch> openBatches) {
        TrainingProgramResponse dto = new TrainingProgramResponse();
        dto.id = d.getId();
        dto.title = d.getTitle();
        dto.slug = d.getSlug();
        dto.category = d.getCategory();
        dto.shortDescription = d.getShortDescription() != null ? d.getShortDescription() : d.getDescription();
        dto.description = d.getDescription();
        dto.skillLevel = d.getSkillLevel();
        dto.deliveryMethod = d.getDeliveryMethod();
        dto.eligibility = d.getEligibility();
        dto.requirements = d.getRequirements();
        dto.learningObjectives = d.getLearningObjectives();
        dto.syllabusTopics = d.getSyllabusTopics();
        dto.skills = d.getSkills();
        dto.projectsSummary = d.getProjectsSummary();
        dto.faqs = d.getFaqs();
        dto.durationOptions = d.getDurationOptions();
        dto.feeInr = d.getFeeInr();
        dto.enrollmentOpen = d.isEnrollmentOpen();
        dto.active = d.isActive();
        dto.availableBatchCount = openBatches != null ? openBatches.size() : 0;
        dto.totalAvailableSeats = openBatches == null ? 0 : openBatches.stream()
                .mapToInt(b -> Math.max(0, b.getMaxSeats() - b.getEnrolledSeats()))
                .sum();
        return dto;
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getSlug() { return slug; }
    public String getCategory() { return category; }
    public String getShortDescription() { return shortDescription; }
    public String getDescription() { return description; }
    public String getSkillLevel() { return skillLevel; }
    public String getDeliveryMethod() { return deliveryMethod; }
    public String getEligibility() { return eligibility; }
    public String getRequirements() { return requirements; }
    public String getLearningObjectives() { return learningObjectives; }
    public String getSyllabusTopics() { return syllabusTopics; }
    public String getSkills() { return skills; }
    public String getProjectsSummary() { return projectsSummary; }
    public String getFaqs() { return faqs; }
    public String getDurationOptions() { return durationOptions; }
    public BigDecimal getFeeInr() { return feeInr; }
    public boolean isEnrollmentOpen() { return enrollmentOpen; }
    public boolean isActive() { return active; }
    public int getAvailableBatchCount() { return availableBatchCount; }
    public int getTotalAvailableSeats() { return totalAvailableSeats; }
}
