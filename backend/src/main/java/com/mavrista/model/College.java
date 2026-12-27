package com.mavrista.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "colleges")
public class College {

    @Id
    @Column(length = 36)
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(unique = true, nullable = false, length = 40)
    private String code;

    @Column(nullable = false)
    private String city;

    @Column(nullable = false)
    private String state;

    @Column(name = "tpo_name")
    private String tpoName;

    @Column(name = "tpo_email")
    private String tpoEmail;

    @Column(name = "tpo_phone", length = 30)
    private String tpoPhone;

    @Column(name = "mou_status", nullable = false, length = 40)
    private String mouStatus = "PENDING"; // PENDING, ACTIVE, EXPIRED

    @Column(nullable = false)
    private boolean archived = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        if (this.id == null) {
            this.id = UUID.randomUUID().toString();
        }
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public College() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getTpoName() { return tpoName; }
    public void setTpoName(String tpoName) { this.tpoName = tpoName; }
    public String getTpoEmail() { return tpoEmail; }
    public void setTpoEmail(String tpoEmail) { this.tpoEmail = tpoEmail; }
    public String getTpoPhone() { return tpoPhone; }
    public void setTpoPhone(String tpoPhone) { this.tpoPhone = tpoPhone; }
    public String getMouStatus() { return mouStatus; }
    public void setMouStatus(String mouStatus) { this.mouStatus = mouStatus; }
    public boolean isArchived() { return archived; }
    public void setArchived(boolean archived) { this.archived = archived; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
