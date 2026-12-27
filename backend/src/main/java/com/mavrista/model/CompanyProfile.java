package com.mavrista.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "company_profile")
public class CompanyProfile {

    @Id
    @Column(length = 36)
    private String id = "default";

    @Column(name = "company_name", nullable = false, length = 140)
    private String companyName;

    @Column(name = "hero_title", nullable = false, length = 240)
    private String heroTitle;

    @Column(name = "hero_subtitle", columnDefinition = "TEXT", nullable = false)
    private String heroSubtitle;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String overview;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String mission;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String vision;

    @Column(name = "core_values", columnDefinition = "TEXT")
    private String coreValues; // Pipe-separated lines: Title|Description

    @Column(name = "what_we_do", columnDefinition = "TEXT")
    private String whatWeDo;

    @Column(name = "it_services_summary", columnDefinition = "TEXT")
    private String itServicesSummary;

    @Column(name = "software_training_summary", columnDefinition = "TEXT")
    private String softwareTrainingSummary;

    @Column(name = "methodology_summary", columnDefinition = "TEXT")
    private String methodologySummary;

    @Column(name = "why_choose_us_summary", columnDefinition = "TEXT")
    private String whyChooseUsSummary;

    @Column(name = "udyam_number", length = 80)
    private String udyamNumber;

    @Column(name = "dpiit_number", length = 80)
    private String dpiitNumber;

    @Column(length = 140)
    private String location;

    @Column(name = "contact_email", length = 180)
    private String contactEmail;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PrePersist
    @PreUpdate
    protected void touch() {
        this.updatedAt = Instant.now();
    }

    public CompanyProfile() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public String getHeroTitle() { return heroTitle; }
    public void setHeroTitle(String heroTitle) { this.heroTitle = heroTitle; }
    public String getHeroSubtitle() { return heroSubtitle; }
    public void setHeroSubtitle(String heroSubtitle) { this.heroSubtitle = heroSubtitle; }
    public String getOverview() { return overview; }
    public void setOverview(String overview) { this.overview = overview; }
    public String getMission() { return mission; }
    public void setMission(String mission) { this.mission = mission; }
    public String getVision() { return vision; }
    public void setVision(String vision) { this.vision = vision; }
    public String getCoreValues() { return coreValues; }
    public void setCoreValues(String coreValues) { this.coreValues = coreValues; }
    public String getWhatWeDo() { return whatWeDo; }
    public void setWhatWeDo(String whatWeDo) { this.whatWeDo = whatWeDo; }
    public String getItServicesSummary() { return itServicesSummary; }
    public void setItServicesSummary(String itServicesSummary) { this.itServicesSummary = itServicesSummary; }
    public String getSoftwareTrainingSummary() { return softwareTrainingSummary; }
    public void setSoftwareTrainingSummary(String softwareTrainingSummary) { this.softwareTrainingSummary = softwareTrainingSummary; }
    public String getMethodologySummary() { return methodologySummary; }
    public void setMethodologySummary(String methodologySummary) { this.methodologySummary = methodologySummary; }
    public String getWhyChooseUsSummary() { return whyChooseUsSummary; }
    public void setWhyChooseUsSummary(String whyChooseUsSummary) { this.whyChooseUsSummary = whyChooseUsSummary; }
    public String getUdyamNumber() { return udyamNumber; }
    public void setUdyamNumber(String udyamNumber) { this.udyamNumber = udyamNumber; }
    public String getDpiitNumber() { return dpiitNumber; }
    public void setDpiitNumber(String dpiitNumber) { this.dpiitNumber = dpiitNumber; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
    public Instant getUpdatedAt() { return updatedAt; }
}
