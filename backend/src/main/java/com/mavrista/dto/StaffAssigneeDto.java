package com.mavrista.dto;

import com.mavrista.model.Role;
import com.mavrista.model.User;

public record StaffAssigneeDto(
        String id,
        String fullName,
        String email,
        String roles
) {
    public static StaffAssigneeDto from(User u) {
        String roleText = u.getRoles().stream()
                .map(Role::getName)
                .map(r -> r.replace("ROLE_", "").replace("_", " "))
                .sorted()
                .reduce((a, b) -> a + ", " + b)
                .orElse("Staff");
        return new StaffAssigneeDto(u.getId(), u.getFirstName() + " " + u.getLastName(), u.getEmail(), roleText);
    }
}
