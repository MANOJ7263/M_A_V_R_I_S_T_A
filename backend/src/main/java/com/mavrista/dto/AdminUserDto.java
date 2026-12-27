package com.mavrista.dto;

import com.mavrista.model.Permission;
import com.mavrista.model.Role;
import com.mavrista.model.User;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;

public record AdminUserDto(
        String id,
        String email,
        String firstName,
        String lastName,
        String mobileNumber,
        boolean active,
        boolean emailVerified,
        Instant lockedUntil,
        Instant deletionRequestedAt,
        String deletionReason,
        List<String> roles,
        List<String> permissions,
        LocalDateTime createdAt
) {
    public static AdminUserDto from(User u) {
        List<String> roleNames = u.getRoles().stream().map(Role::getName).sorted().toList();
        List<String> permNames = u.getRoles().stream()
                .flatMap(r -> r.getPermissions().stream())
                .map(Permission::getName)
                .distinct()
                .sorted()
                .toList();
        return new AdminUserDto(
                u.getId(),
                u.getEmail(),
                u.getFirstName(),
                u.getLastName(),
                u.getMobileNumber(),
                u.isActive(),
                u.isEmailVerified(),
                u.getLockedUntil(),
                u.getDeletionRequestedAt(),
                u.getDeletionReason(),
                roleNames,
                permNames,
                u.getCreatedAt()
        );
    }
}
