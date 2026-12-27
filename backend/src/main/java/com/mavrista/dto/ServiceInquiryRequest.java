package com.mavrista.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ServiceInquiryRequest {
    private String serviceId;

    @NotBlank(message = "Your name is required")
    @Size(max = 120, message = "Name must be at most 120 characters")
    private String clientName;

    @NotBlank(message = "Email address is required")
    @Email(message = "Provide a valid email address")
    private String clientEmail;

    @Size(max = 30, message = "Phone number must be at most 30 characters")
    private String clientPhone;

    @Size(max = 140, message = "Company name must be at most 140 characters")
    private String companyName;

    @NotBlank(message = "Project requirements are required")
    @Size(min = 10, max = 3000, message = "Requirements must be between 10 and 3000 characters")
    private String requirements;

    public String getServiceId() { return serviceId; }
    public void setServiceId(String serviceId) { this.serviceId = serviceId; }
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
}
