package com.mavrista.dto;

import com.mavrista.model.StudentProfile;
import com.mavrista.model.User;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class StudentProfileDetailDto {
    private String id;
    private String userId;
    private String studentCode;
    private String internshipCode;
    private String firstName;
    private String lastName;
    private String email;
    private boolean accountActive;
    private boolean emailVerified;

    private String mobileNumber;
    private String whatsappNumber;
    private String gender;
    private LocalDate dob;
    private String city;
    private String state;

    private String collegeName;
    private String university;
    private String degree;
    private String branchDepartment;
    private Integer expectedGraduationYear;
    private String currentYearOfStudy;

    private String areasOfInterest;
    private String languagesKnown;
    private String skillLevel;
    private Boolean hadPastInternship;
    private String pastInternshipDetails;
    private String internshipDomain;
    private String internshipDuration;
    private Boolean hasDomainProjects;
    private String projectDetails;

    private String githubUrl;
    private String linkedinUrl;
    private String portfolioUrl;
    private String expectations;
    private String preferredCommunication;

    private boolean hasResume;
    private boolean hasProfilePicture;
    private String applicationStatus;
    private String assignedBatchId;
    private String assignedBatchCode;
    private String assignedBatchName;
    private String coordinatorName;
    private String coordinatorEmail;
    private LocalDate startDate;
    private LocalDate endDate;

    private int profileCompletionPercent;
    private List<String> missingFields = List.of();
    private Instant createdAt;
    private Instant updatedAt;

    public static StudentProfileDetailDto from(User user, StudentProfile p) {
        StudentProfileDetailDto d = new StudentProfileDetailDto();
        d.userId = user.getId();
        d.firstName = user.getFirstName();
        d.lastName = user.getLastName();
        d.email = user.getEmail();
        d.accountActive = user.isActive();
        d.emailVerified = user.isEmailVerified();

        if (p != null) {
            d.id = p.getId();
            d.studentCode = p.getStudentCode();
            d.internshipCode = p.getInternshipCode();
            d.mobileNumber = p.getMobileNumber();
            d.whatsappNumber = p.getWhatsappNumber();
            d.gender = p.getGender();
            d.dob = p.getDob();
            d.city = p.getCity();
            d.state = p.getState();
            d.collegeName = p.getCollegeName();
            d.university = p.getUniversity();
            d.degree = p.getDegree();
            d.branchDepartment = p.getBranchDepartment();
            d.expectedGraduationYear = p.getExpectedGraduationYear();
            d.currentYearOfStudy = p.getCurrentYearOfStudy();
            d.areasOfInterest = p.getAreasOfInterest();
            d.languagesKnown = p.getLanguagesKnown();
            d.skillLevel = p.getSkillLevel();
            d.hadPastInternship = p.getHadPastInternship();
            d.pastInternshipDetails = p.getPastInternshipDetails();
            d.internshipDomain = p.getInternshipDomain();
            d.internshipDuration = p.getInternshipDuration();
            d.hasDomainProjects = p.getHasDomainProjects();
            d.projectDetails = p.getProjectDetails();
            d.githubUrl = p.getGithubUrl();
            d.linkedinUrl = p.getLinkedinUrl();
            d.portfolioUrl = p.getPortfolioUrl();
            d.expectations = p.getExpectations();
            d.preferredCommunication = p.getPreferredCommunication();
            d.hasResume = p.getResumePath() != null && !p.getResumePath().isBlank();
            d.hasProfilePicture = p.getProfilePicturePath() != null && !p.getProfilePicturePath().isBlank();
            d.applicationStatus = p.getApplicationStatus();
            d.startDate = p.getStartDate();
            d.endDate = p.getEndDate();
            d.createdAt = p.getCreatedAt();
            d.updatedAt = p.getUpdatedAt();

            if (p.getAssignedBatch() != null) {
                d.assignedBatchId = p.getAssignedBatch().getId();
                d.assignedBatchCode = p.getAssignedBatch().getBatchCode();
                d.assignedBatchName = p.getAssignedBatch().getName();
                if (d.startDate == null) d.startDate = p.getAssignedBatch().getStartDate();
                if (d.endDate == null) d.endDate = p.getAssignedBatch().getEndDate();
                if (p.getAssignedBatch().getCoordinator() != null && p.getAssignedCoordinator() == null) {
                    var c = p.getAssignedBatch().getCoordinator();
                    d.coordinatorName = (c.getFirstName() + " " + c.getLastName()).trim();
                    d.coordinatorEmail = c.getEmail();
                }
            }
            if (p.getAssignedCoordinator() != null) {
                var c = p.getAssignedCoordinator();
                d.coordinatorName = (c.getFirstName() + " " + c.getLastName()).trim();
                d.coordinatorEmail = c.getEmail();
            }
        } else {
            d.mobileNumber = user.getMobileNumber();
            d.applicationStatus = "NOT_SUBMITTED";
        }

        computeCompletion(d);
        return d;
    }

    private static void computeCompletion(StudentProfileDetailDto d) {
        List<String> missing = new ArrayList<>();
        int filled = 0;
        int total = 10;

        if (notBlank(d.firstName) && notBlank(d.lastName) && notBlank(d.gender) && d.dob != null) filled++;
        else missing.add("Personal information");

        if (notBlank(d.mobileNumber) && notBlank(d.city) && notBlank(d.state)) filled++;
        else missing.add("Contact & location details");

        if (notBlank(d.collegeName) && notBlank(d.university) && notBlank(d.degree) && notBlank(d.branchDepartment)) filled++;
        else missing.add("Academic details");

        if (notBlank(d.areasOfInterest) && notBlank(d.languagesKnown) && notBlank(d.skillLevel)) filled++;
        else missing.add("Technical skills");

        if (notBlank(d.internshipDomain) && notBlank(d.internshipDuration)) filled++;
        else missing.add("Internship preferences");

        if (notBlank(d.githubUrl)) filled++; else missing.add("GitHub profile");
        if (notBlank(d.linkedinUrl)) filled++; else missing.add("LinkedIn profile");
        if (notBlank(d.portfolioUrl)) filled++; else missing.add("Portfolio URL");
        if (d.hasResume) filled++; else missing.add("Resume PDF");
        if (d.hasProfilePicture) filled++; else missing.add("Profile picture");

        d.profileCompletionPercent = (int) Math.round((filled * 100.0) / total);
        d.missingFields = missing;
    }

    private static boolean notBlank(String v) {
        return v != null && !v.isBlank();
    }

    public String getId() { return id; }
    public String getUserId() { return userId; }
    public String getStudentCode() { return studentCode; }
    public String getInternshipCode() { return internshipCode; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public boolean isAccountActive() { return accountActive; }
    public boolean isEmailVerified() { return emailVerified; }
    public String getMobileNumber() { return mobileNumber; }
    public String getWhatsappNumber() { return whatsappNumber; }
    public String getGender() { return gender; }
    public LocalDate getDob() { return dob; }
    public String getCity() { return city; }
    public String getState() { return state; }
    public String getCollegeName() { return collegeName; }
    public String getUniversity() { return university; }
    public String getDegree() { return degree; }
    public String getBranchDepartment() { return branchDepartment; }
    public Integer getExpectedGraduationYear() { return expectedGraduationYear; }
    public String getCurrentYearOfStudy() { return currentYearOfStudy; }
    public String getAreasOfInterest() { return areasOfInterest; }
    public String getLanguagesKnown() { return languagesKnown; }
    public String getSkillLevel() { return skillLevel; }
    public Boolean getHadPastInternship() { return hadPastInternship; }
    public String getPastInternshipDetails() { return pastInternshipDetails; }
    public String getInternshipDomain() { return internshipDomain; }
    public String getInternshipDuration() { return internshipDuration; }
    public Boolean getHasDomainProjects() { return hasDomainProjects; }
    public String getProjectDetails() { return projectDetails; }
    public String getGithubUrl() { return githubUrl; }
    public String getLinkedinUrl() { return linkedinUrl; }
    public String getPortfolioUrl() { return portfolioUrl; }
    public String getExpectations() { return expectations; }
    public String getPreferredCommunication() { return preferredCommunication; }
    public boolean isHasResume() { return hasResume; }
    public boolean isHasProfilePicture() { return hasProfilePicture; }
    public String getApplicationStatus() { return applicationStatus; }
    public String getAssignedBatchId() { return assignedBatchId; }
    public String getAssignedBatchCode() { return assignedBatchCode; }
    public String getAssignedBatchName() { return assignedBatchName; }
    public String getCoordinatorName() { return coordinatorName; }
    public String getCoordinatorEmail() { return coordinatorEmail; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public int getProfileCompletionPercent() { return profileCompletionPercent; }
    public List<String> getMissingFields() { return missingFields; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
