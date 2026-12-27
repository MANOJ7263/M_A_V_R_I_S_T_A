package com.mavrista.dto;

import jakarta.validation.constraints.NotBlank;

public class ApplicationAssignReviewerRequest {

    @NotBlank(message = "Reviewer ID is required")
    private String reviewerId;

    public String getReviewerId() { return reviewerId; }
    public void setReviewerId(String reviewerId) { this.reviewerId = reviewerId; }
}
