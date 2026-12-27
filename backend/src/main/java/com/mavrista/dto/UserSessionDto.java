package com.mavrista.dto;

import com.mavrista.security.UserDetailsImpl;
import java.time.Instant;
import java.util.List;

public class UserSessionDto {
    private String id;
    private String email;
    private String staffUsername;
    private String firstName;
    private String lastName;
    private String mobileNumber;
    private boolean emailVerified;
    private boolean active;
    private Instant deletionRequestedAt;
    private List<String> roles;
    private List<String> permissions;
    private boolean profileCompleted;
    private String collegeId;

    public UserSessionDto(
            String id,
            String email,
            String firstName,
            String lastName,
            List<String> roles,
            List<String> permissions,
            boolean profileCompleted,
            String collegeId) {
        this(id, email, firstName, lastName, null, true, true, null, roles, permissions, profileCompleted, collegeId);
    }

    public UserSessionDto(
            String id,
            String email,
            String firstName,
            String lastName,
            String mobileNumber,
            boolean emailVerified,
            boolean active,
            Instant deletionRequestedAt,
            List<String> roles,
            List<String> permissions,
            boolean profileCompleted,
            String collegeId) {
        this(id, email, null, firstName, lastName, mobileNumber, emailVerified, active,
                deletionRequestedAt, roles, permissions, profileCompleted, collegeId);
    }

    public UserSessionDto(
            String id,
            String email,
            String staffUsername,
            String firstName,
            String lastName,
            String mobileNumber,
            boolean emailVerified,
            boolean active,
            Instant deletionRequestedAt,
            List<String> roles,
            List<String> permissions,
            boolean profileCompleted,
            String collegeId) {
        this.id = id;
        this.email = email;
        this.staffUsername = staffUsername;
        this.firstName = firstName;
        this.lastName = lastName;
        this.mobileNumber = mobileNumber;
        this.emailVerified = emailVerified;
        this.active = active;
        this.deletionRequestedAt = deletionRequestedAt;
        this.roles = roles;
        this.permissions = permissions;
        this.profileCompleted = profileCompleted;
        this.collegeId = collegeId;
    }

    public static UserSessionDto from(UserDetailsImpl ud, boolean profileCompleted) {
        return new UserSessionDto(
                ud.getId(),
                ud.getEmail(),
                ud.getStaffUsername(),
                ud.getFirstName(),
                ud.getLastName(),
                ud.getMobileNumber(),
                ud.isEmailVerified(),
                ud.isEnabled(),
                ud.getDeletionRequestedAt(),
                ud.getRoleNames(),
                ud.getPermissionNames(),
                profileCompleted,
                ud.getCollegeId()
        );
    }

    public String getId() { return id; }
    public String getEmail() { return email; }
    public String getStaffUsername() { return staffUsername; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getMobileNumber() { return mobileNumber; }
    public boolean isEmailVerified() { return emailVerified; }
    public boolean isActive() { return active; }
    public Instant getDeletionRequestedAt() { return deletionRequestedAt; }
    public List<String> getRoles() { return roles; }
    public List<String> getPermissions() { return permissions; }
    public boolean isProfileCompleted() { return profileCompleted; }
    public String getCollegeId() { return collegeId; }
}
