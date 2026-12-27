package com.mavrista.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class DeletionRequestDto {
    @NotBlank(message = "Current password is required to verify deletion request")
    private String currentPassword;

    @Size(max = 500)
    private String reason;

    public String getCurrentPassword() { return currentPassword; }
    public void setCurrentPassword(String currentPassword) { this.currentPassword = currentPassword; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
