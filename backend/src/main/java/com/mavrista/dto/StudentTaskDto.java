package com.mavrista.dto;

import com.mavrista.model.TaskItem;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record StudentTaskDto(
        String id,
        String taskCode,
        String title,
        String description,
        String category,
        String priority,
        String instructions,
        String requirements,
        String expectedOutput,
        String referenceMaterials,
        boolean hasAttachment,
        String submissionGuidelines,
        String evaluationCriteria,
        Integer weekNumber,
        LocalDate assignedDate,
        LocalDate dueDate,
        Integer maxScore,
        String projectId,
        String projectTitle,
        String batchId,
        String batchName,
        String status,
        boolean overdue,
        int submissionCount,
        TaskSubmissionDto latestSubmission,
        List<TaskSubmissionDto> submissionHistory,
        Instant createdAt
) {
    public static StudentTaskDto from(
            TaskItem t,
            String baseStatus,
            List<TaskSubmissionDto> versions) {
        boolean isTerminalApproved = "APPROVED".equals(baseStatus) || "REJECTED".equals(baseStatus);
        boolean isUnderReview = "SUBMITTED".equals(baseStatus) || "UNDER_REVIEW".equals(baseStatus);
        boolean isOverdue = t.getDueDate() != null
                && LocalDate.now().isAfter(t.getDueDate())
                && !isTerminalApproved
                && !isUnderReview;
        String effectiveStatus = isOverdue ? "OVERDUE" : baseStatus;

        return new StudentTaskDto(
                t.getId(),
                t.getTaskCode() != null ? t.getTaskCode() : t.getId().substring(0, 8).toUpperCase(),
                t.getTitle(),
                t.getDescription(),
                t.getCategory(),
                t.getPriority(),
                t.getInstructions(),
                t.getRequirements(),
                t.getExpectedOutput(),
                t.getReferenceMaterials(),
                t.getAttachmentPath() != null && !t.getAttachmentPath().isBlank(),
                t.getSubmissionGuidelines(),
                t.getEvaluationCriteria(),
                t.getWeekNumber(),
                t.getAssignedDate(),
                t.getDueDate(),
                t.getMaxScore(),
                t.getProject() != null ? t.getProject().getId() : null,
                t.getProject() != null ? t.getProject().getTitle() : null,
                t.getBatch() != null ? t.getBatch().getId() : null,
                t.getBatch() != null ? t.getBatch().getName() : null,
                effectiveStatus,
                isOverdue,
                versions.size(),
                versions.isEmpty() ? null : versions.get(0),
                versions,
                t.getCreatedAt()
        );
    }
}
