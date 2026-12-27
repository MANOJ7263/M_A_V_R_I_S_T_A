package com.mavrista.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class UpdateInquiryStatusRequest {
    @NotBlank(message = "Status is required")
    @Pattern(
        regexp = "NEW|CONTACTED|DISCUSSION|QUOTATION_SENT|APPROVED|REJECTED|COMPLETED",
        message = "Status must be NEW, CONTACTED, DISCUSSION, QUOTATION_SENT, APPROVED, REJECTED, or COMPLETED"
    )
    private String status;

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
