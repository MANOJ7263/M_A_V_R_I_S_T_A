package com.mavrista.dto;

import com.mavrista.model.TaskItem;
import java.time.Instant;
import java.time.LocalDate;

public record AdminTaskResponse(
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
        String assignedStudentId,
        String assignedStudentName,
        Instant createdAt
) {
    public static AdminTaskResponse from(TaskItem t) {
        String stuName = t.getAssignedStudent() != null
                ? (t.getAssignedStudent().getFirstName() + " " + t.getAssignedStudent().getLastName()).trim()
                : null;
        return new AdminTaskResponse(
                t.getId(),
                t.getTaskCode(),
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
                t.getAssignedStudent() != null ? t.getAssignedStudent().getId() : null,
                stuName,
                t.getCreatedAt()
        );
    }
}
