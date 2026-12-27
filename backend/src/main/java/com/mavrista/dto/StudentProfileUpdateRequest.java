package com.mavrista.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public class StudentProfileUpdateRequest {
    @NotBlank(message = "First name is required")
    @Size(max = 80)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 80)
    private String lastName;

    @NotBlank(message = "Mobile number is required")
    @Size(max = 30)
    private String mobileNumber;

    @Size(max = 30)
    private String whatsappNumber;

    @Size(max = 30)
    private String gender;

    private LocalDate dob;

    @NotBlank(message = "City is required")
    @Size(max = 80)
    private String city;

    @NotBlank(message = "State is required")
    @Size(max = 80)
    private String state;

    @NotBlank(message = "College name is required")
    @Size(max = 180)
    private String collegeName;

    @Size(max = 180)
    private String university;

    @NotBlank(message = "Degree is required")
    @Size(max = 120)
    private String degree;

    @NotBlank(message = "Department is required")
    @Size(max = 120)
    private String branchDepartment;

    private Integer expectedGraduationYear;

    @Size(max = 60)
    private String currentYearOfStudy;

    @Size(max = 1000)
    private String areasOfInterest;

    @Size(max = 1000)
    private String languagesKnown;

    @Size(max = 60)
    private String skillLevel;

    private Boolean hadPastInternship;

    @Size(max = 2000)
    private String pastInternshipDetails;

    @Size(max = 120)
    private String internshipDomain;

    @Size(max = 60)
    private String internshipDuration;

    private Boolean hasDomainProjects;

    @Size(max = 2000)
    private String projectDetails;

    @Size(max = 300)
    private String githubUrl;

    @Size(max = 300)
    private String linkedinUrl;

    @Size(max = 300)
    private String portfolioUrl;

    @Size(max = 2000)
    private String expectations;

    @Size(max = 40)
    private String preferredCommunication;

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getMobileNumber() { return mobileNumber; }
    public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }
    public String getWhatsappNumber() { return whatsappNumber; }
    public void setWhatsappNumber(String whatsappNumber) { this.whatsappNumber = whatsappNumber; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public LocalDate getDob() { return dob; }
    public void setDob(LocalDate dob) { this.dob = dob; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }
    public String getUniversity() { return university; }
    public void setUniversity(String university) { this.university = university; }
    public String getDegree() { return degree; }
    public void setDegree(String degree) { this.degree = degree; }
    public String getBranchDepartment() { return branchDepartment; }
    public void setBranchDepartment(String branchDepartment) { this.branchDepartment = branchDepartment; }
    public Integer getExpectedGraduationYear() { return expectedGraduationYear; }
    public void setExpectedGraduationYear(Integer expectedGraduationYear) { this.expectedGraduationYear = expectedGraduationYear; }
    public String getCurrentYearOfStudy() { return currentYearOfStudy; }
    public void setCurrentYearOfStudy(String currentYearOfStudy) { this.currentYearOfStudy = currentYearOfStudy; }
    public String getAreasOfInterest() { return areasOfInterest; }
    public void setAreasOfInterest(String areasOfInterest) { this.areasOfInterest = areasOfInterest; }
    public String getLanguagesKnown() { return languagesKnown; }
    public void setLanguagesKnown(String languagesKnown) { this.languagesKnown = languagesKnown; }
    public String getSkillLevel() { return skillLevel; }
    public void setSkillLevel(String skillLevel) { this.skillLevel = skillLevel; }
    public Boolean getHadPastInternship() { return hadPastInternship; }
    public void setHadPastInternship(Boolean hadPastInternship) { this.hadPastInternship = hadPastInternship; }
    public String getPastInternshipDetails() { return pastInternshipDetails; }
    public void setPastInternshipDetails(String pastInternshipDetails) { this.pastInternshipDetails = pastInternshipDetails; }
    public String getInternshipDomain() { return internshipDomain; }
    public void setInternshipDomain(String internshipDomain) { this.internshipDomain = internshipDomain; }
    public String getInternshipDuration() { return internshipDuration; }
    public void setInternshipDuration(String internshipDuration) { this.internshipDuration = internshipDuration; }
    public Boolean getHasDomainProjects() { return hasDomainProjects; }
    public void setHasDomainProjects(Boolean hasDomainProjects) { this.hasDomainProjects = hasDomainProjects; }
    public String getProjectDetails() { return projectDetails; }
    public void setProjectDetails(String projectDetails) { this.projectDetails = projectDetails; }
    public String getGithubUrl() { return githubUrl; }
    public void setGithubUrl(String githubUrl) { this.githubUrl = githubUrl; }
    public String getLinkedinUrl() { return linkedinUrl; }
    public void setLinkedinUrl(String linkedinUrl) { this.linkedinUrl = linkedinUrl; }
    public String getPortfolioUrl() { return portfolioUrl; }
    public void setPortfolioUrl(String portfolioUrl) { this.portfolioUrl = portfolioUrl; }
    public String getExpectations() { return expectations; }
    public void setExpectations(String expectations) { this.expectations = expectations; }
    public String getPreferredCommunication() { return preferredCommunication; }
    public void setPreferredCommunication(String preferredCommunication) { this.preferredCommunication = preferredCommunication; }
}
