package com.mavrista.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "task_submissions", indexes = {
        @Index(name = "idx_sub_task_student", columnList = "task_id,student_id,version_number")
})
public class TaskSubmission {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "task_id", nullable = false)
    private TaskItem task;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewer_id")
    private User reviewer;

    @Column(name = "version_number", nullable = false, columnDefinition = "INT NOT NULL DEFAULT 1")
    private int versionNumber = 1;

    @Column(name = "submission_url", length = 500)
    private String submissionUrl;

    @Column(name = "github_url", length = 500)
    private String githubUrl;

    @Column(name = "live_demo_url", length = 500)
    private String liveDemoUrl;

    @Column(name = "zip_file_path", length = 300)
    private String zipFilePath;

    @Column(name = "doc_pdf_path", length = 300)
    private String docPdfPath;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "student_comments", columnDefinition = "TEXT")
    private String studentComments;

    @Column(name = "quiz_answers_json", columnDefinition = "TEXT")
    private String quizAnswersJson;

    @Column(name = "code_completion", columnDefinition = "TEXT")
    private String codeCompletion;

    @Column(name = "codespace_json", columnDefinition = "LONGTEXT")
    private String codespaceJson;

    @Column(name = "verification_proof_json", columnDefinition = "TEXT")
    private String verificationProofJson;

    @Column(nullable = false, length = 40)
    private String status = "SUBMITTED"; // SUBMITTED, UNDER_REVIEW, REVISION_REQUIRED, APPROVED, REJECTED

    private Integer score;

    @Column(name = "evaluation_status", length = 40)
    private String evaluationStatus = "PENDING";

    @Column(columnDefinition = "TEXT")
    private String feedback;

    @Column(name = "submitted_at", nullable = false, updatable = false)
    private Instant submittedAt;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    @PrePersist
    protected void onCreate() {
        if (this.id == null) {
            this.id = UUID.randomUUID().toString();
        }
        this.submittedAt = Instant.now();
    }

    public TaskSubmission() {}

    public String getId() { return id; }
    public TaskItem getTask() { return task; }
    public void setTask(TaskItem task) { this.task = task; }
    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public User getReviewer() { return reviewer; }
    public void setReviewer(User reviewer) { this.reviewer = reviewer; }
    public int getVersionNumber() { return versionNumber; }
    public void setVersionNumber(int versionNumber) { this.versionNumber = versionNumber; }
    public String getSubmissionUrl() { return submissionUrl; }
    public void setSubmissionUrl(String submissionUrl) { this.submissionUrl = submissionUrl; }
    public String getGithubUrl() { return githubUrl; }
    public void setGithubUrl(String githubUrl) { this.githubUrl = githubUrl; }
    public String getLiveDemoUrl() { return liveDemoUrl; }
    public void setLiveDemoUrl(String liveDemoUrl) { this.liveDemoUrl = liveDemoUrl; }
    public String getZipFilePath() { return zipFilePath; }
    public void setZipFilePath(String zipFilePath) { this.zipFilePath = zipFilePath; }
    public String getDocPdfPath() { return docPdfPath; }
    public void setDocPdfPath(String docPdfPath) { this.docPdfPath = docPdfPath; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getStudentComments() { return studentComments; }
    public void setStudentComments(String studentComments) { this.studentComments = studentComments; }
    public String getQuizAnswersJson() { return quizAnswersJson; }
    public void setQuizAnswersJson(String quizAnswersJson) { this.quizAnswersJson = quizAnswersJson; }
    public String getCodeCompletion() { return codeCompletion; }
    public void setCodeCompletion(String codeCompletion) { this.codeCompletion = codeCompletion; }
    public String getCodespaceJson() { return codespaceJson; }
    public void setCodespaceJson(String codespaceJson) { this.codespaceJson = codespaceJson; }
    public String getVerificationProofJson() { return verificationProofJson; }
    public void setVerificationProofJson(String verificationProofJson) { this.verificationProofJson = verificationProofJson; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }
    public String getEvaluationStatus() { return evaluationStatus; }
    public void setEvaluationStatus(String evaluationStatus) { this.evaluationStatus = evaluationStatus; }
    public String getFeedback() { return feedback; }
    public void setFeedback(String feedback) { this.feedback = feedback; }
    public Instant getSubmittedAt() { return submittedAt; }
    public Instant getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(Instant reviewedAt) { this.reviewedAt = reviewedAt; }
}
