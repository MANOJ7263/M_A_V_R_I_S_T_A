package com.mavrista.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "service_inquiries")
public class ServiceInquiry {

    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "inquiry_number", unique = true, nullable = false, length = 40)
    private String inquiryNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id")
    private ItServiceOffering serviceOffering;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to_id")
    private User assignedTo;

    @Column(name = "client_name", nullable = false)
    private String clientName;

    @Column(name = "client_email", nullable = false)
    private String clientEmail;

    @Column(name = "client_phone", length = 30)
    private String clientPhone;

    @Column(name = "company_name")
    private String companyName;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String requirements;

    @Column(nullable = false, length = 40)
    private String status = "NEW"; // NEW, CONTACTED, DISCUSSION, QUOTATION_SENT, APPROVED, REJECTED, COMPLETED

    @Column(name = "acknowledgment_status", nullable = false, length = 40)
    private String acknowledgmentStatus = "PENDING"; // PENDING, SENT, SKIPPED_NO_API_KEY, FAILED

    @Column(nullable = false)
    private boolean archived = false;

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

    public ServiceInquiry() {}

    public String getId() { return id; }
    public String getInquiryNumber() { return inquiryNumber; }
    public void setInquiryNumber(String inquiryNumber) { this.inquiryNumber = inquiryNumber; }
    public ItServiceOffering getServiceOffering() { return serviceOffering; }
    public void setServiceOffering(ItServiceOffering serviceOffering) { this.serviceOffering = serviceOffering; }
    public User getAssignedTo() { return assignedTo; }
    public void setAssignedTo(User assignedTo) { this.assignedTo = assignedTo; }
    public String getClientName() { return clientName; }
    public void setClientName(String clientName) { this.clientName = clientName; }
    public String getClientEmail() { return clientEmail; }
    public void setClientEmail(String clientEmail) { this.clientEmail = clientEmail; }
    public String getClientPhone() { return clientPhone; }
    public void setClientPhone(String clientPhone) { this.clientPhone = clientPhone; }
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public String getRequirements() { return requirements; }
    public void setRequirements(String requirements) { this.requirements = requirements; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getAcknowledgmentStatus() { return acknowledgmentStatus; }
    public void setAcknowledgmentStatus(String acknowledgmentStatus) { this.acknowledgmentStatus = acknowledgmentStatus; }
    public boolean isArchived() { return archived; }
    public void setArchived(boolean archived) { this.archived = archived; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
