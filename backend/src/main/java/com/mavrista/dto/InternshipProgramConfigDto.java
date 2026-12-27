package com.mavrista.dto;

import com.mavrista.model.InternshipProgramConfig;
import jakarta.validation.constraints.NotBlank;

public class InternshipProgramConfigDto {
    @NotBlank(message = "Hero title is required")
    private String heroTitle;

    @NotBlank(message = "Hero description is required")
    private String heroDescription;

    @NotBlank(message = "Duration summary is required")
    private String durationSummary;

    @NotBlank(message = "Work mode is required")
    private String workMode;

    @NotBlank(message = "Eligibility is required")
    private String eligibility;

    @NotBlank(message = "Requirements are required")
    private String requirements;

    @NotBlank(message = "Fees note is required")
    private String feesNote;

    @NotBlank(message = "Program expectations are required")
    private String expectations;

    @NotBlank(message = "Completion criteria are required")
    private String completionCriteria;

    @NotBlank(message = "Deliverables list is required")
    private String whatStudentsReceive;

    private String faqs;
    private boolean applicationsOpen = true;

    public static InternshipProgramConfigDto from(InternshipProgramConfig c) {
        InternshipProgramConfigDto dto = new InternshipProgramConfigDto();
        dto.heroTitle = c.getHeroTitle();
        dto.heroDescription = c.getHeroDescription();
        dto.durationSummary = c.getDurationSummary();
        dto.workMode = c.getWorkMode();
        dto.eligibility = c.getEligibility();
        dto.requirements = c.getRequirements();
        dto.feesNote = c.getFeesNote();
        dto.expectations = c.getExpectations();
        dto.completionCriteria = c.getCompletionCriteria();
        dto.whatStudentsReceive = c.getWhatStudentsReceive();
        dto.faqs = c.getFaqs();
        dto.applicationsOpen = c.isApplicationsOpen();
        return dto;
    }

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
}
