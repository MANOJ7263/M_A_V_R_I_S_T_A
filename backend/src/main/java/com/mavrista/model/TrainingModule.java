package com.mavrista.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "training_modules")
public class TrainingModule {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "domain_id", nullable = false)
    private InternshipDomain domain;

    @Column(name = "module_order", nullable = false)
    private Integer moduleOrder = 1;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(name = "duration_label", length = 60)
    private String durationLabel;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String topics; // Newline or comma-separated syllabus topics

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

    public TrainingModule() {}

    public String getId() { return id; }
    public InternshipDomain getDomain() { return domain; }
    public void setDomain(InternshipDomain domain) { this.domain = domain; }
    public Integer getModuleOrder() { return moduleOrder; }
    public void setModuleOrder(Integer moduleOrder) { this.moduleOrder = moduleOrder; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDurationLabel() { return durationLabel; }
    public void setDurationLabel(String durationLabel) { this.durationLabel = durationLabel; }
    public String getTopics() { return topics; }
    public void setTopics(String topics) { this.topics = topics; }
    public boolean isArchived() { return archived; }
    public void setArchived(boolean archived) { this.archived = archived; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
