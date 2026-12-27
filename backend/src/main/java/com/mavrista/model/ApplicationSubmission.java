package com.mavrista.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "applications", indexes = {
        @Index(name = "idx_app_number", columnList = "application_number"),
        @Index(name = "idx_app_status", columnList = "status"),
        @Index(name = "idx_app_pathway", columnList = "pathway"),
        @Index(name = "idx_app_user", columnList = "applicant_user_id")
})
public class ApplicationSubmission {

    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "application_number", unique = true, nullable = false, length = 40)
    private String applicationNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "applicant_user_id", nullable = false)
    private User applicantUser;

    @Column(nullable = false, length = 40)
    private String pathway = "STUDENT_INTERNSHIP"; // STUDENT_INTERNSHIP, EXPERIENCED_JOB, INTERNATIONAL

    @Column(nullable = false, length = 40)
    private String status = "DRAFT"; // DRAFT, SUBMITTED, UNDER_REVIEW, SHORTLISTED, APPROVED, REJECTED, ON_HOLD, WITHDRAWN

    // Step 1: Personal Information
    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(nullable = false, length = 160)
    private String email;

    @Column(name = "email_verified", nullable = false)
    private boolean emailVerified = false;

    @Column(name = "mobile_number", nullable = false, length = 30)
    private String mobileNumber;

    private LocalDate dob;

    @Column(length = 30)
    private String gender;

    @Column(name = "current_location", nullable = false, length = 160)
    private String currentLocation;

    @Column(length = 100)
    private String country;

    @Column(length = 80)
    private String timezone;

    // Step 2: Academic Information (or Job / Experience Info)
    @Column(name = "college_name", length = 200)
    private String collegeName;

    @Column(length = 120)
    private String degree;

    @Column(length = 120)
    private String department;

    @Column(name = "graduation_year")
    private Integer graduationYear;

    @Column(name = "academic_status", length = 80)
    private String academicStatus;

    @Column(name = "target_role", length = 150)
    private String targetRole;

    @Column(name = "years_experience")
    private Integer yearsExperience;

    @Column(name = "current_company", length = 150)
    private String currentCompany;

    @Column(name = "notice_period", length = 80)
    private String noticePeriod;

    @Column(name = "work_authorization_note", length = 250)
    private String workAuthorizationNote;

    // Step 3: Internship / Role Preferences
    @Column(name = "preferred_domain", nullable = false, length = 120)
    private String preferredDomain;

    @Column(name = "preferred_technology", length = 200)
    private String preferredTechnology;

    @Column(name = "experience_level", length = 60)
    private String experienceLevel;

    @Column(name = "internship_duration", length = 60)
    private String internshipDuration;

    @Column(name = "available_start_date")
    private LocalDate availableStartDate;

    // Step 4: Technical Information
    @Column(columnDefinition = "TEXT")
    private String skills;

    @Column(name = "programming_languages", columnDefinition = "TEXT")
    private String programmingLanguages;

    @Column(name = "github_url", length = 300)
    private String githubUrl;

    @Column(name = "portfolio_url", length = 300)
    private String portfolioUrl;

    @Column(name = "linkedin_url", length = 300)
    private String linkedinUrl;

    @Column(name = "statement_of_purpose", columnDefinition = "TEXT")
    private String statementOfPurpose;

    // Step 5: Documents
    @Column(name = "resume_path", length = 300)
    private String resumePath;

    @Column(name = "supporting_doc_path", length = 300)
    private String supportingDocPath;

    // Step 6: Declaration
    @Column(name = "terms_accepted", nullable = false)
    private boolean termsAccepted = false;

    @Column(name = "privacy_consent", nullable = false)
    private boolean privacyConsent = false;

    @Column(name = "accuracy_confirmed", nullable = false)
    private boolean accuracyConfirmed = false;

    // Admin / HR Review Metadata
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_reviewer_id")
    private User assignedReviewer;

    @Column(name = "internal_notes", columnDefinition = "TEXT")
    private String internalNotes;

    @Column(name = "acknowledgment_status", length = 40)
    private String acknowledgmentStatus = "PENDING";

    @Column(name = "decision_email_status", length = 40)
    private String decisionEmailStatus = "NONE";

    @Column(name = "submitted_at")
    private Instant submittedAt;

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

    public ApplicationSubmission() {}

    public String getId() { return id; }
    public String getApplicationNumber() { return applicationNumber; }
    public void setApplicationNumber(String applicationNumber) { this.applicationNumber = applicationNumber; }
    public User getApplicantUser() { return applicantUser; }
    public void setApplicantUser(User applicantUser) { this.applicantUser = applicantUser; }
    public String getPathway() { return pathway; }
    public void setPathway(String pathway) { this.pathway = pathway; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public boolean isEmailVerified() { return emailVerified; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }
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
    public String getResumePath() { return resumePath; }
    public void setResumePath(String resumePath) { this.resumePath = resumePath; }
    public String getSupportingDocPath() { return supportingDocPath; }
    public void setSupportingDocPath(String supportingDocPath) { this.supportingDocPath = supportingDocPath; }
    public boolean isTermsAccepted() { return termsAccepted; }
    public void setTermsAccepted(boolean termsAccepted) { this.termsAccepted = termsAccepted; }
    public boolean isPrivacyConsent() { return privacyConsent; }
    public void setPrivacyConsent(boolean privacyConsent) { this.privacyConsent = privacyConsent; }
    public boolean isAccuracyConfirmed() { return accuracyConfirmed; }
    public void setAccuracyConfirmed(boolean accuracyConfirmed) { this.accuracyConfirmed = accuracyConfirmed; }
    public User getAssignedReviewer() { return assignedReviewer; }
    public void setAssignedReviewer(User assignedReviewer) { this.assignedReviewer = assignedReviewer; }
    public String getInternalNotes() { return internalNotes; }
    public void setInternalNotes(String internalNotes) { this.internalNotes = internalNotes; }
    public String getAcknowledgmentStatus() { return acknowledgmentStatus; }
    public void setAcknowledgmentStatus(String acknowledgmentStatus) { this.acknowledgmentStatus = acknowledgmentStatus; }
    public String getDecisionEmailStatus() { return decisionEmailStatus; }
    public void setDecisionEmailStatus(String decisionEmailStatus) { this.decisionEmailStatus = decisionEmailStatus; }
    public Instant getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
