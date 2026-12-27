package com.mavrista.dto;

import com.mavrista.model.ItServiceOffering;
import java.math.BigDecimal;
import java.time.Instant;

public class ItServiceResponse {
    private String id;
    private String title;
    private String slug;
    private String category;
    private String summary;
    private String description;
    private String deliverables;
    private String iconName;
    private String imageUrl;
    private String technologies;
    private String problemStatement;
    private String benefits;
    private String features;
    private String processSteps;
    private String faqs;
    private BigDecimal startingPriceInr;
    private boolean active;
    private Instant createdAt;
    private Instant updatedAt;

    public static ItServiceResponse from(ItServiceOffering entity) {
        ItServiceResponse dto = new ItServiceResponse();
        dto.id = entity.getId();
        dto.title = entity.getTitle();
        dto.slug = entity.getSlug();
        dto.category = entity.getCategory();
        dto.summary = entity.getSummary();
        dto.description = entity.getDescription();
        dto.deliverables = entity.getDeliverables();
        dto.iconName = entity.getIconName();
        dto.imageUrl = entity.getImageUrl();
        dto.technologies = entity.getTechnologies();
        dto.problemStatement = entity.getProblemStatement();
        dto.benefits = entity.getBenefits();
        dto.features = entity.getFeatures();
        dto.processSteps = entity.getProcessSteps();
        dto.faqs = entity.getFaqs();
        dto.startingPriceInr = entity.getStartingPriceInr();
        dto.active = entity.isActive();
        dto.createdAt = entity.getCreatedAt();
        dto.updatedAt = entity.getUpdatedAt();
        return dto;
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getSlug() { return slug; }
    public String getCategory() { return category; }
    public String getSummary() { return summary; }
    public String getDescription() { return description; }
    public String getDeliverables() { return deliverables; }
    public String getIconName() { return iconName; }
    public String getImageUrl() { return imageUrl; }
    public String getTechnologies() { return technologies; }
    public String getProblemStatement() { return problemStatement; }
    public String getBenefits() { return benefits; }
    public String getFeatures() { return features; }
    public String getProcessSteps() { return processSteps; }
    public String getFaqs() { return faqs; }
    public BigDecimal getStartingPriceInr() { return startingPriceInr; }
    public boolean isActive() { return active; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
