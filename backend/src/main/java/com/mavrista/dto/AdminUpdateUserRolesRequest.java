package com.mavrista.dto;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public class AdminUpdateUserRolesRequest {
    @NotEmpty(message = "Select at least one role")
    private List<String> roleNames;

    public List<String> getRoleNames() { return roleNames; }
    public void setRoleNames(List<String> roleNames) { this.roleNames = roleNames; }
}
