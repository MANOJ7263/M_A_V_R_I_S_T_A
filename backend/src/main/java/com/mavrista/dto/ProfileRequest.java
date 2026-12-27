package com.mavrista.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ProfileRequest {
    @NotBlank(message = "Mobile number is required")
    private String mobileNumber;

    @NotBlank(message = "WhatsApp number is required")
    private String whatsappNumber;

    @NotBlank(message = "Gender is required")
    private String gender;

    @NotBlank(message = "Date of birth is required")
    private String dob;

    @NotBlank(message = "City is required")
    private String city;

    @NotBlank(message = "State is required")
    private String state;

    // Academic Details
    @NotBlank(message = "College name is required")
    private String collegeName;

    @NotBlank(message = "University is required")
    private String university;

    @NotBlank(message = "Degree is required")
    private String degree;

    @NotBlank(message = "Branch or department is required")
    private String branchDepartment;

    @NotNull(message = "Expected graduation year is required")
    private Integer expectedGraduationYear;

    @NotBlank(message = "Current year of study is required")
    private String currentYearOfStudy;

    // Internship Domain
    @NotBlank(message = "Areas of interest are required")
    private String areasOfInterest;

    @NotBlank(message = "Languages known are required")
    private String languagesKnown;

    @NotBlank(message = "Skill level is required")
    private String skillLevel;

    @NotNull(message = "Past internship flag is required")
    private Boolean hadPastInternship;

    private String pastInternshipDetails;

    @NotBlank(message = "Internship domain is required")
    private String internshipDomain;

    @NotBlank(message = "Internship duration is required")
    private String internshipDuration;

    @NotNull(message = "Domain projects flag is required")
    private Boolean hasDomainProjects;

    private String projectDetails;

    // Professional Profiles
    @NotBlank(message = "LinkedIn URL is required")
    private String linkedinUrl;

    private String githubUrl;
    private String portfolioUrl;

    // Verification / Expectations
    @NotBlank(message = "Expectations are required")
    private String expectations;

    @NotBlank(message = "Preferred communication method is required")
    private String preferredCommunication;

    @NotBlank(message = "Referral source is required")
    private String referralSource;

    @AssertTrue(message = "All declarations must be accepted")
    private Boolean declarationAccepted;

    public ProfileRequest() {}

    public String getMobileNumber() {
        return mobileNumber;
    }

    public void setMobileNumber(String mobileNumber) {
        this.mobileNumber = mobileNumber;
    }

    public String getWhatsappNumber() {
        return whatsappNumber;
    }

    public void setWhatsappNumber(String whatsappNumber) {
        this.whatsappNumber = whatsappNumber;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getDob() {
        return dob;
    }

    public void setDob(String dob) {
        this.dob = dob;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getCollegeName() {
        return collegeName;
    }

    public void setCollegeName(String collegeName) {
        this.collegeName = collegeName;
    }

    public String getUniversity() {
        return university;
    }

    public void setUniversity(String university) {
        this.university = university;
    }

    public String getDegree() {
        return degree;
    }

    public void setDegree(String degree) {
        this.degree = degree;
    }

    public String getBranchDepartment() {
        return branchDepartment;
    }

    public void setBranchDepartment(String branchDepartment) {
        this.branchDepartment = branchDepartment;
    }

    public Integer getExpectedGraduationYear() {
        return expectedGraduationYear;
    }

    public void setExpectedGraduationYear(Integer expectedGraduationYear) {
        this.expectedGraduationYear = expectedGraduationYear;
    }

    public String getCurrentYearOfStudy() {
        return currentYearOfStudy;
    }

    public void setCurrentYearOfStudy(String currentYearOfStudy) {
        this.currentYearOfStudy = currentYearOfStudy;
    }

    public String getAreasOfInterest() {
        return areasOfInterest;
    }

    public void setAreasOfInterest(String areasOfInterest) {
        this.areasOfInterest = areasOfInterest;
    }

    public String getLanguagesKnown() {
        return languagesKnown;
    }

    public void setLanguagesKnown(String languagesKnown) {
        this.languagesKnown = languagesKnown;
    }

    public String getSkillLevel() {
        return skillLevel;
    }

    public void setSkillLevel(String skillLevel) {
        this.skillLevel = skillLevel;
    }

    public Boolean getHadPastInternship() {
        return hadPastInternship;
    }

    public void setHadPastInternship(Boolean hadPastInternship) {
        this.hadPastInternship = hadPastInternship;
    }

    public String getPastInternshipDetails() {
        return pastInternshipDetails;
    }

    public void setPastInternshipDetails(String pastInternshipDetails) {
        this.pastInternshipDetails = pastInternshipDetails;
    }

    public String getInternshipDomain() {
        return internshipDomain;
    }

    public void setInternshipDomain(String internshipDomain) {
        this.internshipDomain = internshipDomain;
    }

    public String getInternshipDuration() {
        return internshipDuration;
    }

    public void setInternshipDuration(String internshipDuration) {
        this.internshipDuration = internshipDuration;
    }

    public Boolean getHasDomainProjects() {
        return hasDomainProjects;
    }

    public void setHasDomainProjects(Boolean hasDomainProjects) {
        this.hasDomainProjects = hasDomainProjects;
    }

    public String getProjectDetails() {
        return projectDetails;
    }

    public void setProjectDetails(String projectDetails) {
        this.projectDetails = projectDetails;
    }

    public String getLinkedinUrl() {
        return linkedinUrl;
    }

    public void setLinkedinUrl(String linkedinUrl) {
        this.linkedinUrl = linkedinUrl;
    }

    public String getGithubUrl() {
        return githubUrl;
    }

    public void setGithubUrl(String githubUrl) {
        this.githubUrl = githubUrl;
    }

    public String getPortfolioUrl() {
        return portfolioUrl;
    }

    public void setPortfolioUrl(String portfolioUrl) {
        this.portfolioUrl = portfolioUrl;
    }

    public String getExpectations() {
        return expectations;
    }

    public void setExpectations(String expectations) {
        this.expectations = expectations;
    }

    public String getPreferredCommunication() {
        return preferredCommunication;
    }

    public void setPreferredCommunication(String preferredCommunication) {
        this.preferredCommunication = preferredCommunication;
    }

    public String getReferralSource() {
        return referralSource;
    }

    public void setReferralSource(String referralSource) {
        this.referralSource = referralSource;
    }

    public Boolean getDeclarationAccepted() {
        return declarationAccepted;
    }

    public void setDeclarationAccepted(Boolean declarationAccepted) {
        this.declarationAccepted = declarationAccepted;
    }
}
