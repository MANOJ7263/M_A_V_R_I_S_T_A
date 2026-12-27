package com.mavrista.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public class AdminTaskRequest {
    @NotBlank(message = "Task title is required")
    @Size(max = 200)
    private String title;

    private String description;

    @Size(max = 80)
    private String category = "Engineering";

    @Size(max = 30)
    private String priority = "MEDIUM";

    @NotBlank(message = "Task instructions are required")
    private String instructions;

    private String requirements;
    private String expectedOutput;
    private String referenceMaterials;
    private String submissionGuidelines;
    private String evaluationCriteria;
    private Integer weekNumber = 1;
    private LocalDate assignedDate;
    private LocalDate dueDate;
    private Integer maxScore = 100;
    private String projectId;
    private String batchId;
    private String assignedStudentId;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public String getInstructions() { return instructions; }
    public void setInstructions(String instructions) { this.instructions = instructions; }
    public String getRequirements() { return requirements; }
    public void setRequirements(String requirements) { this.requirements = requirements; }
    public String getExpectedOutput() { return expectedOutput; }
    public void setExpectedOutput(String expectedOutput) { this.expectedOutput = expectedOutput; }
    public String getReferenceMaterials() { return referenceMaterials; }
    public void setReferenceMaterials(String referenceMaterials) { this.referenceMaterials = referenceMaterials; }
    public String getSubmissionGuidelines() { return submissionGuidelines; }
    public void setSubmissionGuidelines(String submissionGuidelines) { this.submissionGuidelines = submissionGuidelines; }
    public String getEvaluationCriteria() { return evaluationCriteria; }
    public void setEvaluationCriteria(String evaluationCriteria) { this.evaluationCriteria = evaluationCriteria; }
    public Integer getWeekNumber() { return weekNumber; }
    public void setWeekNumber(Integer weekNumber) { this.weekNumber = weekNumber; }
    public LocalDate getAssignedDate() { return assignedDate; }
    public void setAssignedDate(LocalDate assignedDate) { this.assignedDate = assignedDate; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public Integer getMaxScore() { return maxScore; }
    public void setMaxScore(Integer maxScore) { this.maxScore = maxScore; }
    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }
    public String getBatchId() { return batchId; }
    public void setBatchId(String batchId) { this.batchId = batchId; }
    public String getAssignedStudentId() { return assignedStudentId; }
    public void setAssignedStudentId(String assignedStudentId) { this.assignedStudentId = assignedStudentId; }
}
