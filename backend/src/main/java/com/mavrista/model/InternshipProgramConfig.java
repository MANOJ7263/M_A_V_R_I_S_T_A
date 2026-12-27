package com.mavrista.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "internship_program_config")
public class InternshipProgramConfig {

    @Id
    @Column(length = 36)
    private String id = "default";

    @Column(name = "hero_title", nullable = false, length = 200)
    private String heroTitle;

    @Column(name = "hero_description", columnDefinition = "TEXT", nullable = false)
    private String heroDescription;

    @Column(name = "duration_summary", nullable = false, length = 200)
    private String durationSummary;

    @Column(name = "work_mode", nullable = false, length = 160)
    private String workMode;

    @Column(nullable = false, length = 240)
    private String eligibility;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String requirements;

    @Column(name = "fees_note", columnDefinition = "TEXT", nullable = false)
    private String feesNote;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String expectations;

    @Column(name = "completion_criteria", columnDefinition = "TEXT", nullable = false)
    private String completionCriteria;

    @Column(name = "what_students_receive", columnDefinition = "TEXT", nullable = false)
    private String whatStudentsReceive;

    @Column(columnDefinition = "TEXT")
    private String faqs;

    @Column(name = "applications_open", nullable = false)
    private boolean applicationsOpen = true;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PrePersist
    @PreUpdate
    protected void touch() {
        this.updatedAt = Instant.now();
    }

    public InternshipProgramConfig() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getHeroTitle() { return heroTitle; }
    public void setHeroTitle(String heroTitle) { this.heroTitle = heroTitle; }
    public String getHeroDescription() { return heroDescription; }
    public void setHeroDescription(String heroDescription) { this.heroDescription = heroDescription; }
    public String getDurationSummary() { return durationSummary; }
    public void setDurationSummary(String durationSummary) { this.durationSummary = durationSummary; }
    public String getWorkMode() { return workMode; }
    public void setWorkMode(String workMode) { this.workMode = workMode; }
    public String getEligibility() { return eligibility; }
    public void setEligibility(String eligibility) { this.eligibility = eligibility; }
    public String getRequirements() { return requirements; }
    public void setRequirements(String requirements) { this.requirements = requirements; }
    public String getFeesNote() { return feesNote; }
    public void setFeesNote(String feesNote) { this.feesNote = feesNote; }
    public String getExpectations() { return expectations; }
    public void setExpectations(String expectations) { this.expectations = expectations; }
    public String getCompletionCriteria() { return completionCriteria; }
    public void setCompletionCriteria(String completionCriteria) { this.completionCriteria = completionCriteria; }
    public String getWhatStudentsReceive() { return whatStudentsReceive; }
    public void setWhatStudentsReceive(String whatStudentsReceive) { this.whatStudentsReceive = whatStudentsReceive; }
    public String getFaqs() { return faqs; }
    public void setFaqs(String faqs) { this.faqs = faqs; }
    public boolean isApplicationsOpen() { return applicationsOpen; }
    public void setApplicationsOpen(boolean applicationsOpen) { this.applicationsOpen = applicationsOpen; }
    public Instant getUpdatedAt() { return updatedAt; }
}
