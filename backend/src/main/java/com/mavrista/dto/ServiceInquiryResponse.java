package com.mavrista.dto;

import com.mavrista.model.ServiceInquiry;
import java.time.Instant;

public class ServiceInquiryResponse {
    private String id;
    private String inquiryNumber;
    private String serviceId;
    private String serviceTitle;
    private String assignedToId;
    private String assignedToName;
    private String clientName;
    private String clientEmail;
    private String clientPhone;
    private String companyName;
    private String requirements;
    private String status;
    private String acknowledgmentStatus;
    private Instant createdAt;
    private Instant updatedAt;

    public static ServiceInquiryResponse from(ServiceInquiry entity) {
        ServiceInquiryResponse dto = new ServiceInquiryResponse();
        dto.id = entity.getId();
        dto.inquiryNumber = entity.getInquiryNumber();
        dto.serviceId = entity.getServiceOffering() != null ? entity.getServiceOffering().getId() : null;
        dto.serviceTitle = entity.getServiceOffering() != null ? entity.getServiceOffering().getTitle() : "General IT Consultation";
        if (entity.getAssignedTo() != null) {
            dto.assignedToId = entity.getAssignedTo().getId();
            dto.assignedToName = entity.getAssignedTo().getFirstName() + " " + entity.getAssignedTo().getLastName();
        }
        dto.clientName = entity.getClientName();
        dto.clientEmail = entity.getClientEmail();
        dto.clientPhone = entity.getClientPhone();
        dto.companyName = entity.getCompanyName();
        dto.requirements = entity.getRequirements();
        dto.status = entity.getStatus();
        dto.acknowledgmentStatus = entity.getAcknowledgmentStatus();
        dto.createdAt = entity.getCreatedAt();
        dto.updatedAt = entity.getUpdatedAt();
        return dto;
    }

    public String getId() { return id; }
    public String getInquiryNumber() { return inquiryNumber; }
    public String getServiceId() { return serviceId; }
    public String getServiceTitle() { return serviceTitle; }
    public String getAssignedToId() { return assignedToId; }
    public String getAssignedToName() { return assignedToName; }
    public String getClientName() { return clientName; }
    public String getClientEmail() { return clientEmail; }
    public String getClientPhone() { return clientPhone; }
    public String getCompanyName() { return companyName; }
    public String getRequirements() { return requirements; }
    public String getStatus() { return status; }
    public String getAcknowledgmentStatus() { return acknowledgmentStatus; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
