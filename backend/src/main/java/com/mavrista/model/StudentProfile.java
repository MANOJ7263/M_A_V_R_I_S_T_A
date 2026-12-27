package com.mavrista.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "student_profiles")
public class StudentProfile {

    @Id
    @Column(length = 36)
    private String id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", unique = true, nullable = false)
    @JsonIgnore
    private User user;

    @Column(name = "mobile_number", nullable = false)
    private String mobileNumber;

    @Column(name = "whatsapp_number", nullable = false)
    private String whatsappNumber;

    @Column(nullable = false)
    private String gender; // MALE, FEMALE, PREFER_NOT_TO_SAY

    @Column(nullable = false)
    private LocalDate dob;

    @Column(nullable = false)
    private String city;

    @Column(nullable = false)
    private String state;

    // Academic Details
    @Column(name = "college_name", nullable = false)
    private String collegeName;

    @Column(nullable = false)
    private String university;

    @Column(nullable = false)
    private String degree;

    @Column(name = "branch_department", nullable = false)
    private String branchDepartment;

    @Column(name = "expected_graduation_year", nullable = false)
    private Integer expectedGraduationYear;

    @Column(name = "current_year_of_study", nullable = false)
    private String currentYearOfStudy; // 1st, 2nd, Pre-Final Year, Final Year

    // Internship Domain
    @Column(name = "areas_of_interest", columnDefinition = "TEXT", nullable = false)
    private String areasOfInterest;

    @Column(name = "languages_known", columnDefinition = "TEXT", nullable = false)
    private String languagesKnown;

    @Column(name = "skill_level", nullable = false)
    private String skillLevel; // Beginner, Intermediate, Advanced

    @Column(name = "had_past_internship", nullable = false)
    private Boolean hadPastInternship;

    @Column(name = "past_internship_details", columnDefinition = "TEXT")
    private String pastInternshipDetails;

    @Column(name = "internship_domain", nullable = false)
    private String internshipDomain;

    @Column(name = "internship_duration", nullable = false)
    private String internshipDuration; // 1 Month, 2 Month, 3 Month

    @Column(name = "has_domain_projects", nullable = false)
    private Boolean hasDomainProjects;

    @Column(name = "project_details", columnDefinition = "TEXT")
    private String projectDetails;

    // Professional Profiles
    @Column(name = "linkedin_url")
    private String linkedinUrl;

    @Column(name = "github_url")
    private String githubUrl;

    @Column(name = "portfolio_url")
    private String portfolioUrl;

    @Column(name = "resume_path")
    private String resumePath;

    @Column(name = "profile_picture_path", length = 300)
    private String profilePicturePath;

    @Column(name = "student_code", unique = true, length = 40)
    private String studentCode;

    @Column(name = "internship_code", length = 40)
    private String internshipCode;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_coordinator_id")
    @JsonIgnore
    private User assignedCoordinator;

    // Community Verification
    @Column(name = "linkedin_screenshot_path")
    private String linkedinScreenshotPath;

    @Column(name = "instagram_screenshot_path")
    private String instagramScreenshotPath;

    @Column(name = "whatsapp_screenshot_path")
    private String whatsappScreenshotPath;

    @Column(columnDefinition = "TEXT")
    private String expectations;

    @Column(name = "preferred_communication")
    private String preferredCommunication; // Email, WhatsApp

    @Column(name = "referral_source")
    private String referralSource;

    @Column(name = "declaration_accepted", nullable = false)
    private Boolean declarationAccepted = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "college_id")
    @JsonIgnore
    private College college;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_batch_id")
    @JsonIgnore
    private InternshipBatch assignedBatch;

    @Column(name = "application_status", nullable = false, length = 40)
    private String applicationStatus = "UNDER_REVIEW"; // UNDER_REVIEW, APPROVED, REJECTED, ONBOARDED, COMPLETED

    @Column(name = "reviewer_notes", columnDefinition = "TEXT")
    private String reviewerNotes;

    @Column(name = "internal_notes", columnDefinition = "TEXT")
    private String internalNotes;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    @Column(name = "sheet_synced", nullable = false)
    private Boolean sheetSynced = false;

    @Column(name = "sheet_sync_error", length = 500)
    private String sheetSyncError;

    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        if (this.id == null) {
            this.id = UUID.randomUUID().toString();
        }
        if (this.studentCode == null || this.studentCode.isBlank()) {
            this.studentCode = "MV-STU-" + UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        }
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public StudentProfile() {}

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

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

    public LocalDate getDob() {
        return dob;
    }

    public void setDob(LocalDate dob) {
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

    public String getResumePath() {
        return resumePath;
    }

    public void setResumePath(String resumePath) {
        this.resumePath = resumePath;
    }

    public String getLinkedinScreenshotPath() {
        return linkedinScreenshotPath;
    }

    public void setLinkedinScreenshotPath(String linkedinScreenshotPath) {
        this.linkedinScreenshotPath = linkedinScreenshotPath;
    }

    public String getInstagramScreenshotPath() {
        return instagramScreenshotPath;
    }

    public void setInstagramScreenshotPath(String instagramScreenshotPath) {
        this.instagramScreenshotPath = instagramScreenshotPath;
    }

    public String getWhatsappScreenshotPath() {
        return whatsappScreenshotPath;
    }

    public void setWhatsappScreenshotPath(String whatsappScreenshotPath) {
        this.whatsappScreenshotPath = whatsappScreenshotPath;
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

    public College getCollege() { return college; }
    public void setCollege(College college) { this.college = college; }
    public InternshipBatch getAssignedBatch() { return assignedBatch; }
    public void setAssignedBatch(InternshipBatch assignedBatch) { this.assignedBatch = assignedBatch; }
    public String getApplicationStatus() { return applicationStatus; }
    public void setApplicationStatus(String applicationStatus) { this.applicationStatus = applicationStatus; }
    public String getReviewerNotes() { return reviewerNotes; }
    public void setReviewerNotes(String reviewerNotes) { this.reviewerNotes = reviewerNotes; }
    public String getInternalNotes() { return internalNotes; }
    public void setInternalNotes(String internalNotes) { this.internalNotes = internalNotes; }
    public String getProfilePicturePath() { return profilePicturePath; }
    public void setProfilePicturePath(String profilePicturePath) { this.profilePicturePath = profilePicturePath; }
    public String getStudentCode() { return studentCode; }
    public void setStudentCode(String studentCode) { this.studentCode = studentCode; }
    public String getInternshipCode() { return internshipCode; }
    public void setInternshipCode(String internshipCode) { this.internshipCode = internshipCode; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    public User getAssignedCoordinator() { return assignedCoordinator; }
    public void setAssignedCoordinator(User assignedCoordinator) { this.assignedCoordinator = assignedCoordinator; }
    public Instant getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(Instant reviewedAt) { this.reviewedAt = reviewedAt; }
    public Boolean getSheetSynced() { return sheetSynced; }
    public void setSheetSynced(Boolean sheetSynced) { this.sheetSynced = sheetSynced; }
    public String getSheetSyncError() { return sheetSyncError; }
    public void setSheetSyncError(String sheetSyncError) { this.sheetSyncError = sheetSyncError; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
