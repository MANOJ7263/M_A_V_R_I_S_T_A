package com.mavrista.dto;

import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public class AdminStudentEditRequest {
    @Size(max = 120)
    private String internshipDomain;

    @Size(max = 60)
    private String internshipDuration;

    @Size(max = 40)
    private String applicationStatus;

    @Size(max = 180)
    private String collegeName;

    @Size(max = 120)
    private String degree;

    @Size(max = 120)
    private String branchDepartment;

    private LocalDate startDate;
    private LocalDate endDate;

    @Size(max = 4000)
    private String internalNotes;

    @Size(max = 4000)
    private String reviewerNotes;

    public String getInternshipDomain() { return internshipDomain; }
    public void setInternshipDomain(String internshipDomain) { this.internshipDomain = internshipDomain; }
    public String getInternshipDuration() { return internshipDuration; }
    public void setInternshipDuration(String internshipDuration) { this.internshipDuration = internshipDuration; }
    public String getApplicationStatus() { return applicationStatus; }
    public void setApplicationStatus(String applicationStatus) { this.applicationStatus = applicationStatus; }
    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }
    public String getDegree() { return degree; }
    public void setDegree(String degree) { this.degree = degree; }
    public String getBranchDepartment() { return branchDepartment; }
    public void setBranchDepartment(String branchDepartment) { this.branchDepartment = branchDepartment; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    public String getInternalNotes() { return internalNotes; }
    public void setInternalNotes(String internalNotes) { this.internalNotes = internalNotes; }
    public String getReviewerNotes() { return reviewerNotes; }
    public void setReviewerNotes(String reviewerNotes) { this.reviewerNotes = reviewerNotes; }
}
