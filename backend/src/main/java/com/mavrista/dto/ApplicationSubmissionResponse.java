package com.mavrista.dto;

import com.mavrista.model.ApplicationSubmission;
import java.time.Instant;
import java.time.LocalDate;

public class ApplicationSubmissionResponse {
    private String id;
    private String applicationNumber;
    private String pathway;
    private String status;
    private String fullName;
    private String email;
    private boolean emailVerified;
    private String mobileNumber;
    private LocalDate dob;
    private String gender;
    private String currentLocation;
    private String country;
    private String timezone;
    private String collegeName;
    private String degree;
    private String department;
    private Integer graduationYear;
    private String academicStatus;
    private String targetRole;
    private Integer yearsExperience;
    private String currentCompany;
    private String noticePeriod;
    private String workAuthorizationNote;
    private String preferredDomain;
    private String preferredTechnology;
    private String experienceLevel;
    private String internshipDuration;
    private LocalDate availableStartDate;
    private String skills;
    private String programmingLanguages;
    private String githubUrl;
    private String portfolioUrl;
    private String linkedinUrl;
    private String statementOfPurpose;
    private boolean hasResume;
    private boolean hasSupportingDoc;
    private boolean termsAccepted;
    private boolean privacyConsent;
    private boolean accuracyConfirmed;
    private String acknowledgmentStatus;
    private Instant submittedAt;
    private Instant createdAt;
    private Instant updatedAt;

    public static ApplicationSubmissionResponse from(ApplicationSubmission e) {
        ApplicationSubmissionResponse r = new ApplicationSubmissionResponse();
        populateCommon(e, r);
        return r;
    }

    protected static void populateCommon(ApplicationSubmission e, ApplicationSubmissionResponse r) {
        r.id = e.getId();
        r.applicationNumber = e.getApplicationNumber();
        r.pathway = e.getPathway();
        r.status = e.getStatus();
        r.fullName = e.getFullName();
        r.email = e.getEmail();
        r.emailVerified = e.isEmailVerified();
        r.mobileNumber = e.getMobileNumber();
        r.dob = e.getDob();
        r.gender = e.getGender();
        r.currentLocation = e.getCurrentLocation();
        r.country = e.getCountry();
        r.timezone = e.getTimezone();
        r.collegeName = e.getCollegeName();
        r.degree = e.getDegree();
        r.department = e.getDepartment();
        r.graduationYear = e.getGraduationYear();
        r.academicStatus = e.getAcademicStatus();
        r.targetRole = e.getTargetRole();
        r.yearsExperience = e.getYearsExperience();
        r.currentCompany = e.getCurrentCompany();
        r.noticePeriod = e.getNoticePeriod();
        r.workAuthorizationNote = e.getWorkAuthorizationNote();
        r.preferredDomain = e.getPreferredDomain();
        r.preferredTechnology = e.getPreferredTechnology();
        r.experienceLevel = e.getExperienceLevel();
        r.internshipDuration = e.getInternshipDuration();
        r.availableStartDate = e.getAvailableStartDate();
        r.skills = e.getSkills();
        r.programmingLanguages = e.getProgrammingLanguages();
        r.githubUrl = e.getGithubUrl();
        r.portfolioUrl = e.getPortfolioUrl();
        r.linkedinUrl = e.getLinkedinUrl();
        r.statementOfPurpose = e.getStatementOfPurpose();
        r.hasResume = e.getResumePath() != null && !e.getResumePath().isBlank();
        r.hasSupportingDoc = e.getSupportingDocPath() != null && !e.getSupportingDocPath().isBlank();
        r.termsAccepted = e.isTermsAccepted();
        r.privacyConsent = e.isPrivacyConsent();
        r.accuracyConfirmed = e.isAccuracyConfirmed();
        r.acknowledgmentStatus = e.getAcknowledgmentStatus();
        r.submittedAt = e.getSubmittedAt();
        r.createdAt = e.getCreatedAt();
        r.updatedAt = e.getUpdatedAt();
    }

    public String getId() { return id; }
    public String getApplicationNumber() { return applicationNumber; }
    public String getPathway() { return pathway; }
    public String getStatus() { return status; }
    public String getFullName() { return fullName; }
    public String getEmail() { return email; }
    public boolean isEmailVerified() { return emailVerified; }
    public String getMobileNumber() { return mobileNumber; }
    public LocalDate getDob() { return dob; }
    public String getGender() { return gender; }
    public String getCurrentLocation() { return currentLocation; }
    public String getCountry() { return country; }
    public String getTimezone() { return timezone; }
    public String getCollegeName() { return collegeName; }
    public String getDegree() { return degree; }
    public String getDepartment() { return department; }
    public Integer getGraduationYear() { return graduationYear; }
    public String getAcademicStatus() { return academicStatus; }
    public String getTargetRole() { return targetRole; }
    public Integer getYearsExperience() { return yearsExperience; }
    public String getCurrentCompany() { return currentCompany; }
    public String getNoticePeriod() { return noticePeriod; }
    public String getWorkAuthorizationNote() { return workAuthorizationNote; }
    public String getPreferredDomain() { return preferredDomain; }
    public String getPreferredTechnology() { return preferredTechnology; }
    public String getExperienceLevel() { return experienceLevel; }
    public String getInternshipDuration() { return internshipDuration; }
    public LocalDate getAvailableStartDate() { return availableStartDate; }
    public String getSkills() { return skills; }
    public String getProgrammingLanguages() { return programmingLanguages; }
    public String getGithubUrl() { return githubUrl; }
    public String getPortfolioUrl() { return portfolioUrl; }
    public String getLinkedinUrl() { return linkedinUrl; }
    public String getStatementOfPurpose() { return statementOfPurpose; }
    public boolean isHasResume() { return hasResume; }
    public boolean isHasSupportingDoc() { return hasSupportingDoc; }
    public boolean isTermsAccepted() { return termsAccepted; }
    public boolean isPrivacyConsent() { return privacyConsent; }
    public boolean isAccuracyConfirmed() { return accuracyConfirmed; }
    public String getAcknowledgmentStatus() { return acknowledgmentStatus; }
    public Instant getSubmittedAt() { return submittedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
