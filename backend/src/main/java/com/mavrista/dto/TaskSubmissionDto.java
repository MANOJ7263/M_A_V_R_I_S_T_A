package com.mavrista.dto;

import com.mavrista.model.TaskSubmission;
import java.time.Instant;

public record TaskSubmissionDto(
        String id,
        String taskId,
        String taskCode,
        String taskTitle,
        String studentId,
        String studentName,
        String studentEmail,
        int versionNumber,
        String submissionUrl,
        String githubUrl,
        String liveDemoUrl,
        boolean hasZipFile,
        boolean hasDocPdf,
        String notes,
        String studentComments,
        String status,
        String evaluationStatus,
        Integer score,
        Integer maxScore,
        String feedback,
        String reviewerName,
        Instant submittedAt,
        Instant reviewedAt
) {
    public static TaskSubmissionDto from(TaskSubmission s) {
        String revName = s.getReviewer() != null
                ? (s.getReviewer().getFirstName() + " " + s.getReviewer().getLastName()).trim()
                : null;
        return new TaskSubmissionDto(
                s.getId(),
                s.getTask().getId(),
                s.getTask().getTaskCode(),
                s.getTask().getTitle(),
                s.getStudent().getId(),
                (s.getStudent().getFirstName() + " " + s.getStudent().getLastName()).trim(),
                s.getStudent().getEmail(),
                s.getVersionNumber(),
                s.getSubmissionUrl(),
                s.getGithubUrl(),
                s.getLiveDemoUrl(),
                s.getZipFilePath() != null && !s.getZipFilePath().isBlank(),
                s.getDocPdfPath() != null && !s.getDocPdfPath().isBlank(),
                s.getNotes(),
                s.getStudentComments(),
                s.getStatus(),
                s.getEvaluationStatus(),
                s.getScore(),
                s.getTask().getMaxScore(),
                s.getFeedback(),
                revName,
                s.getSubmittedAt(),
                s.getReviewedAt()
        );
    }
}
