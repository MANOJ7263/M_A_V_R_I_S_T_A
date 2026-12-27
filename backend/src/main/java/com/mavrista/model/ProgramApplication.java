package com.mavrista.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "program_applications")
public class ProgramApplication {

    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "application_number", unique = true, nullable = false, length = 40)
    private String applicationNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "domain_id", nullable = false)
    private InternshipDomain domain;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "batch_id")
    private InternshipBatch batch;

    @Column(name = "selected_duration", nullable = false, length = 60)
    private String selectedDuration;

    @Column(name = "college_name", length = 200)
    private String collegeName;

    @Column(name = "phone_number", length = 30)
    private String phoneNumber;

    @Column(name = "statement_of_purpose", columnDefinition = "TEXT")
    private String statementOfPurpose;

    @Column(nullable = false, length = 40)
    private String status = "SUBMITTED"; // SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED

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

    public ProgramApplication() {}

    public String getId() { return id; }
    public String getApplicationNumber() { return applicationNumber; }
    public void setApplicationNumber(String applicationNumber) { this.applicationNumber = applicationNumber; }
    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public InternshipDomain getDomain() { return domain; }
    public void setDomain(InternshipDomain domain) { this.domain = domain; }
    public InternshipBatch getBatch() { return batch; }
    public void setBatch(InternshipBatch batch) { this.batch = batch; }
    public String getSelectedDuration() { return selectedDuration; }
    public void setSelectedDuration(String selectedDuration) { this.selectedDuration = selectedDuration; }
    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }
    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
    public String getStatementOfPurpose() { return statementOfPurpose; }
    public void setStatementOfPurpose(String statementOfPurpose) { this.statementOfPurpose = statementOfPurpose; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
