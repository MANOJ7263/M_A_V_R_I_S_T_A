package com.mavrista.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "login_history", indexes = {
        @Index(name = "idx_login_hist_user", columnList = "user_id,created_at"),
        @Index(name = "idx_login_hist_time", columnList = "created_at")
})
public class LoginHistory {

    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "user_id", length = 36)
    private String userId;

    @Column(name = "email_attempted", nullable = false, length = 160)
    private String emailAttempted;

    @Column(nullable = false)
    private boolean success;

    @Column(name = "failure_reason", length = 160)
    private String failureReason;

    @Column(name = "ip_address", length = 64)
    private String ipAddress;

    @Column(name = "user_agent", length = 255)
    private String userAgent;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.id == null) {
            this.id = UUID.randomUUID().toString();
        }
        this.createdAt = Instant.now();
    }

    public LoginHistory() {}

    public LoginHistory(String userId, String emailAttempted, boolean success, String failureReason, String ipAddress, String userAgent) {
        this.userId = userId;
        this.emailAttempted = emailAttempted;
        this.success = success;
        this.failureReason = failureReason;
        this.ipAddress = ipAddress;
        this.userAgent = userAgent;
    }

    public String getId() { return id; }
    public String getUserId() { return userId; }
    public String getEmailAttempted() { return emailAttempted; }
    public boolean isSuccess() { return success; }
    public String getFailureReason() { return failureReason; }
    public String getIpAddress() { return ipAddress; }
    public String getUserAgent() { return userAgent; }
    public Instant getCreatedAt() { return createdAt; }
}
