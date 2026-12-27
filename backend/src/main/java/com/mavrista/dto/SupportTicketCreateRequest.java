package com.mavrista.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class SupportTicketCreateRequest {
    @NotBlank(message = "Subject is required")
    @Size(max = 180)
    private String subject;

    @NotBlank(message = "Category is required")
    @Size(max = 60)
    private String category = "INTERNSHIP";

    @NotBlank(message = "Message is required")
    @Size(max = 3000)
    private String message;

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
