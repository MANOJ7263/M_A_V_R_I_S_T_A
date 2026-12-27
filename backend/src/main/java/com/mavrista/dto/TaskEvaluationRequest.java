package com.mavrista.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class TaskEvaluationRequest {
    @NotBlank(message = "Evaluation status is required")
    @Size(max = 40)
    private String status; // UNDER_REVIEW, REVISION_REQUIRED, APPROVED, REJECTED

    private Integer score;

    @Size(max = 4000)
    private String feedback;

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }
    public String getFeedback() { return feedback; }
    public void setFeedback(String feedback) { this.feedback = feedback; }
}
