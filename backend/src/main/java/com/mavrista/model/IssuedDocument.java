package com.mavrista.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "issued_documents", indexes = {
    @Index(name = "idx_doc_verification_code", columnList = "verification_code")
})
public class IssuedDocument {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "batch_id")
    private InternshipBatch batch;

    @Column(name = "document_type", nullable = false, length = 40)
    private String documentType; // OFFER_LETTER, ID_CARD, CERTIFICATE

    @Column(name = "document_number", unique = true, nullable = false, length = 80)
    private String documentNumber;

    @Column(name = "verification_code", unique = true, nullable = false, length = 80)
    private String verificationCode;

    @Column(nullable = false)
    private String title;

    @Column(name = "issued_by_email", nullable = false, length = 180)
    private String issuedByEmail;

    @Column(name = "issued_at", nullable = false, updatable = false)
    private Instant issuedAt;

    @Column(nullable = false)
    private boolean revoked = false;

    @PrePersist
    protected void onCreate() {
        if (this.id == null) {
            this.id = UUID.randomUUID().toString();
        }
        this.issuedAt = Instant.now();
    }

    public IssuedDocument() {}

    public String getId() { return id; }
    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public InternshipBatch getBatch() { return batch; }
    public void setBatch(InternshipBatch batch) { this.batch = batch; }
    public String getDocumentType() { return documentType; }
    public void setDocumentType(String documentType) { this.documentType = documentType; }
    public String getDocumentNumber() { return documentNumber; }
    public void setDocumentNumber(String documentNumber) { this.documentNumber = documentNumber; }
    public String getVerificationCode() { return verificationCode; }
    public void setVerificationCode(String verificationCode) { this.verificationCode = verificationCode; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getIssuedByEmail() { return issuedByEmail; }
    public void setIssuedByEmail(String issuedByEmail) { this.issuedByEmail = issuedByEmail; }
    public Instant getIssuedAt() { return issuedAt; }
    public boolean isRevoked() { return revoked; }
    public void setRevoked(boolean revoked) { this.revoked = revoked; }
}
