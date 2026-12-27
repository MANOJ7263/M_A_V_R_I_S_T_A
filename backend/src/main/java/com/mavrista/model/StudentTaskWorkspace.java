package com.mavrista.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "student_task_workspaces", uniqueConstraints = {
        @UniqueConstraint(name = "uk_workspace_task_student", columnNames = {"task_id", "student_id"})
})
public class StudentTaskWorkspace {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "task_id", nullable = false)
    private TaskItem task;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @Column(name = "quiz_answers_json", columnDefinition = "TEXT")
    private String quizAnswersJson;

    @Column(name = "code_completion", columnDefinition = "TEXT")
    private String codeCompletion;

    @Column(name = "codespace_json", columnDefinition = "LONGTEXT")
    private String codespaceJson;

    @Column(name = "verification_result_json", columnDefinition = "TEXT")
    private String verificationResultJson;

    @Column(name = "verification_passed", nullable = false, columnDefinition = "BOOLEAN NOT NULL DEFAULT FALSE")
    private boolean verificationPassed = false;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        if (this.id == null) {
            this.id = UUID.randomUUID().toString();
        }
        this.updatedAt = Instant.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public StudentTaskWorkspace() {}

    public StudentTaskWorkspace(TaskItem task, User student) {
        this.task = task;
        this.student = student;
    }

    public String getId() { return id; }
    public TaskItem getTask() { return task; }
    public void setTask(TaskItem task) { this.task = task; }
    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public String getQuizAnswersJson() { return quizAnswersJson; }
    public void setQuizAnswersJson(String quizAnswersJson) { this.quizAnswersJson = quizAnswersJson; }
    public String getCodeCompletion() { return codeCompletion; }
    public void setCodeCompletion(String codeCompletion) { this.codeCompletion = codeCompletion; }
    public String getCodespaceJson() { return codespaceJson; }
    public void setCodespaceJson(String codespaceJson) { this.codespaceJson = codespaceJson; }
    public String getVerificationResultJson() { return verificationResultJson; }
    public void setVerificationResultJson(String verificationResultJson) { this.verificationResultJson = verificationResultJson; }
    public boolean isVerificationPassed() { return verificationPassed; }
    public void setVerificationPassed(boolean verificationPassed) { this.verificationPassed = verificationPassed; }
    public Instant getUpdatedAt() { return updatedAt; }
}
