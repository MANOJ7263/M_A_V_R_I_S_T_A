package com.mavrista.dto;

import com.mavrista.model.TeamMember;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class TeamMemberDto {
    private String id;

    @NotBlank(message = "Full name is required")
    @Size(max = 120)
    private String fullName;

    @NotBlank(message = "Role title is required")
    @Size(max = 120)
    private String roleTitle;

    @Size(max = 100)
    private String department;

    @NotBlank(message = "Bio is required")
    @Size(max = 2000)
    private String bio;

    private boolean leadership = false;
    private String profileImagePath;
    private String profileImageUrl;
    private String linkedinUrl;
    private Integer displayOrder = 0;
    private boolean active = true;

    public static TeamMemberDto from(TeamMember entity) {
        TeamMemberDto dto = new TeamMemberDto();
        dto.id = entity.getId();
        dto.fullName = entity.getFullName();
        dto.roleTitle = entity.getRoleTitle();
        dto.department = entity.getDepartment();
        dto.bio = entity.getBio();
        dto.leadership = entity.isLeadership();
        dto.profileImagePath = entity.getProfileImagePath();
        if (entity.getProfileImagePath() != null && entity.getProfileImagePath().startsWith("team/")) {
            dto.profileImageUrl = "/public/media/" + entity.getProfileImagePath();
        }
        dto.linkedinUrl = entity.getLinkedinUrl();
        dto.displayOrder = entity.getDisplayOrder();
        dto.active = entity.isActive();
        return dto;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getRoleTitle() { return roleTitle; }
    public void setRoleTitle(String roleTitle) { this.roleTitle = roleTitle; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
    public boolean isLeadership() { return leadership; }
    public void setLeadership(boolean leadership) { this.leadership = leadership; }
    public String getProfileImagePath() { return profileImagePath; }
    public void setProfileImagePath(String profileImagePath) { this.profileImagePath = profileImagePath; }
    public String getProfileImageUrl() { return profileImageUrl; }
    public void setProfileImageUrl(String profileImageUrl) { this.profileImageUrl = profileImageUrl; }
    public String getLinkedinUrl() { return linkedinUrl; }
    public void setLinkedinUrl(String linkedinUrl) { this.linkedinUrl = linkedinUrl; }
    public Integer getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
