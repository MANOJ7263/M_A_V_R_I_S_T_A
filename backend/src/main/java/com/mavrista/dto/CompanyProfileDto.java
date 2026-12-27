package com.mavrista.dto;

import com.mavrista.model.CompanyProfile;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.time.Instant;

public class CompanyProfileDto {
    @NotBlank(message = "Company name is required")
    private String companyName;

    @NotBlank(message = "Hero title is required")
    private String heroTitle;

    @NotBlank(message = "Hero subtitle is required")
    private String heroSubtitle;

    @NotBlank(message = "Company overview is required")
    private String overview;

    @NotBlank(message = "Mission is required")
    private String mission;

    @NotBlank(message = "Vision is required")
    private String vision;

    private String coreValues;
    private String whatWeDo;
    private String itServicesSummary;
    private String softwareTrainingSummary;
    private String methodologySummary;
    private String whyChooseUsSummary;
    private String udyamNumber;
    private String dpiitNumber;
    private String location;

    @Email(message = "Provide a valid contact email")
    private String contactEmail;

    private Instant updatedAt;

    public static CompanyProfileDto from(CompanyProfile entity) {
        CompanyProfileDto dto = new CompanyProfileDto();
        dto.companyName = entity.getCompanyName();
        dto.heroTitle = entity.getHeroTitle();
        dto.heroSubtitle = entity.getHeroSubtitle();
        dto.overview = entity.getOverview();
        dto.mission = entity.getMission();
        dto.vision = entity.getVision();
        dto.coreValues = entity.getCoreValues();
        dto.whatWeDo = entity.getWhatWeDo();
        dto.itServicesSummary = entity.getItServicesSummary();
        dto.softwareTrainingSummary = entity.getSoftwareTrainingSummary();
        dto.methodologySummary = entity.getMethodologySummary();
        dto.whyChooseUsSummary = entity.getWhyChooseUsSummary();
        dto.udyamNumber = entity.getUdyamNumber();
        dto.dpiitNumber = entity.getDpiitNumber();
        dto.location = entity.getLocation();
        dto.contactEmail = entity.getContactEmail();
        dto.updatedAt = entity.getUpdatedAt();
        return dto;
    }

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
