package com.mavrista.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public class ApplicationSubmissionRequest {

    @NotBlank(message = "Pathway is required")
    @Size(max = 40)
    private String pathway = "STUDENT_INTERNSHIP";

    private boolean saveAsDraft = false;

    @NotBlank(message = "Full name is required")
    @Size(max = 150)
    private String fullName;

    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email address")
    @Size(max = 160)
    private String email;

    @NotBlank(message = "Mobile number is required")
    @Size(max = 30)
    private String mobileNumber;

    private LocalDate dob;

    @Size(max = 30)
    private String gender;

    @NotBlank(message = "Current location is required")
    @Size(max = 160)
    private String currentLocation;

    @Size(max = 100)
    private String country;

    @Size(max = 80)
    private String timezone;

    // Step 2: Academic / Role Info
    @Size(max = 200)
    private String collegeName;

    @Size(max = 120)
    private String degree;

    @Size(max = 120)
    private String department;

    private Integer graduationYear;

    @Size(max = 80)
    private String academicStatus;

    @Size(max = 150)
    private String targetRole;

    private Integer yearsExperience;

    @Size(max = 150)
    private String currentCompany;

    @Size(max = 80)
    private String noticePeriod;

    @Size(max = 250)
    private String workAuthorizationNote;

    // Step 3: Preferences
    @NotBlank(message = "Preferred domain is required")
    @Size(max = 120)
    private String preferredDomain;

    @Size(max = 200)
    private String preferredTechnology;

    @Size(max = 60)
    private String experienceLevel;

    @Size(max = 60)
    private String internshipDuration;

    private LocalDate availableStartDate;

    // Step 4: Technical Information
    private String skills;
    private String programmingLanguages;

    @Size(max = 300)
    private String githubUrl;

    @Size(max = 300)
    private String portfolioUrl;

    @Size(max = 300)
    private String linkedinUrl;

    private String statementOfPurpose;

    // Step 6: Declaration
    private boolean termsAccepted;
    private boolean privacyConsent;
    private boolean accuracyConfirmed;

    public String getPathway() { return pathway; }
    public void setPathway(String pathway) { this.pathway = pathway; }
    public boolean isSaveAsDraft() { return saveAsDraft; }
    public void setSaveAsDraft(boolean saveAsDraft) { this.saveAsDraft = saveAsDraft; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getMobileNumber() { return mobileNumber; }
    public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }
    public LocalDate getDob() { return dob; }
    public void setDob(LocalDate dob) { this.dob = dob; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public String getCurrentLocation() { return currentLocation; }
    public void setCurrentLocation(String currentLocation) { this.currentLocation = currentLocation; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public String getTimezone() { return timezone; }
    public void setTimezone(String timezone) { this.timezone = timezone; }
    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }
    public String getDegree() { return degree; }
    public void setDegree(String degree) { this.degree = degree; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public Integer getGraduationYear() { return graduationYear; }
    public void setGraduationYear(Integer graduationYear) { this.graduationYear = graduationYear; }
    public String getAcademicStatus() { return academicStatus; }
    public void setAcademicStatus(String academicStatus) { this.academicStatus = academicStatus; }
    public String getTargetRole() { return targetRole; }
    public void setTargetRole(String targetRole) { this.targetRole = targetRole; }
    public Integer getYearsExperience() { return yearsExperience; }
    public void setYearsExperience(Integer yearsExperience) { this.yearsExperience = yearsExperience; }
    public String getCurrentCompany() { return currentCompany; }
    public void setCurrentCompany(String currentCompany) { this.currentCompany = currentCompany; }
    public String getNoticePeriod() { return noticePeriod; }
    public void setNoticePeriod(String noticePeriod) { this.noticePeriod = noticePeriod; }
    public String getWorkAuthorizationNote() { return workAuthorizationNote; }
    public void setWorkAuthorizationNote(String workAuthorizationNote) { this.workAuthorizationNote = workAuthorizationNote; }
    public String getPreferredDomain() { return preferredDomain; }
    public void setPreferredDomain(String preferredDomain) { this.preferredDomain = preferredDomain; }
    public String getPreferredTechnology() { return preferredTechnology; }
    public void setPreferredTechnology(String preferredTechnology) { this.preferredTechnology = preferredTechnology; }
    public String getExperienceLevel() { return experienceLevel; }
    public void setExperienceLevel(String experienceLevel) { this.experienceLevel = experienceLevel; }
    public String getInternshipDuration() { return internshipDuration; }
    public void setInternshipDuration(String internshipDuration) { this.internshipDuration = internshipDuration; }
    public LocalDate getAvailableStartDate() { return availableStartDate; }
    public void setAvailableStartDate(LocalDate availableStartDate) { this.availableStartDate = availableStartDate; }
    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }
    public String getProgrammingLanguages() { return programmingLanguages; }
    public void setProgrammingLanguages(String programmingLanguages) { this.programmingLanguages = programmingLanguages; }
    public String getGithubUrl() { return githubUrl; }
    public void setGithubUrl(String githubUrl) { this.githubUrl = githubUrl; }
    public String getPortfolioUrl() { return portfolioUrl; }
    public void setPortfolioUrl(String portfolioUrl) { this.portfolioUrl = portfolioUrl; }
    public String getLinkedinUrl() { return linkedinUrl; }
    public void setLinkedinUrl(String linkedinUrl) { this.linkedinUrl = linkedinUrl; }
    public String getStatementOfPurpose() { return statementOfPurpose; }
    public void setStatementOfPurpose(String statementOfPurpose) { this.statementOfPurpose = statementOfPurpose; }
    public boolean isTermsAccepted() { return termsAccepted; }
    public void setTermsAccepted(boolean termsAccepted) { this.termsAccepted = termsAccepted; }
    public boolean isPrivacyConsent() { return privacyConsent; }
    public void setPrivacyConsent(boolean privacyConsent) { this.privacyConsent = privacyConsent; }
    public boolean isAccuracyConfirmed() { return accuracyConfirmed; }
    public void setAccuracyConfirmed(boolean accuracyConfirmed) { this.accuracyConfirmed = accuracyConfirmed; }
}
