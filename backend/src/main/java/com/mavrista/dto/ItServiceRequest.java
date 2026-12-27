package com.mavrista.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public class ItServiceRequest {
    @NotBlank(message = "Title is required")
    @Size(max = 160, message = "Title must be at most 160 characters")
    private String title;

    @Size(max = 120, message = "Slug must be at most 120 characters")
    private String slug;

    @NotBlank(message = "Category is required")
    @Size(max = 80, message = "Category must be at most 80 characters")
    private String category;

    @NotBlank(message = "Summary is required")
    @Size(max = 400, message = "Summary must be at most 400 characters")
    private String summary;

    @NotBlank(message = "Description is required")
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

    @DecimalMin(value = "0.0", inclusive = true, message = "Starting price cannot be negative")
    private BigDecimal startingPriceInr;

    private boolean active = true;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getDeliverables() { return deliverables; }
    public void setDeliverables(String deliverables) { this.deliverables = deliverables; }
    public String getIconName() { return iconName; }
    public void setIconName(String iconName) { this.iconName = iconName; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public String getTechnologies() { return technologies; }
    public void setTechnologies(String technologies) { this.technologies = technologies; }
    public String getProblemStatement() { return problemStatement; }
    public void setProblemStatement(String problemStatement) { this.problemStatement = problemStatement; }
    public String getBenefits() { return benefits; }
    public void setBenefits(String benefits) { this.benefits = benefits; }
    public String getFeatures() { return features; }
    public void setFeatures(String features) { this.features = features; }
    public String getProcessSteps() { return processSteps; }
    public void setProcessSteps(String processSteps) { this.processSteps = processSteps; }
    public String getFaqs() { return faqs; }
    public void setFaqs(String faqs) { this.faqs = faqs; }
    public BigDecimal getStartingPriceInr() { return startingPriceInr; }
    public void setStartingPriceInr(BigDecimal startingPriceInr) { this.startingPriceInr = startingPriceInr; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
