package com.mavrista.dto;

import com.mavrista.model.User;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;

public class TrainerDtos {

    public record TrainerSummaryDto(
            String id,
            String staffUsername,
            String email,
            String firstName,
            String lastName,
            boolean active,
            boolean staticAccount,
            List<String> roles,
            LocalDateTime createdAt
    ) {
        public static TrainerSummaryDto from(User u) {
            return new TrainerSummaryDto(
                    u.getId(),
                    u.getStaffUsername(),
                    u.getEmail(),
                    u.getFirstName(),
                    u.getLastName(),
                    u.isActive(),
                    u.isStaticAccount(),
                    u.getRoles().stream().map(r -> r.getName()).sorted().toList(),
                    u.getCreatedAt()
            );
        }
    }

    public static class CreateTrainerRequest {
        @NotBlank(message = "Trainer username / ID is required")
        @Size(min = 3, max = 100)
        private String username;

        @NotBlank(message = "Display name is required")
        @Size(min = 2, max = 80)
        private String displayName;

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 120)
        private String password;

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getDisplayName() { return displayName; }
        public void setDisplayName(String displayName) { this.displayName = displayName; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class ResetTrainerPasswordRequest {
        @NotBlank(message = "New password is required")
        @Size(min = 8, max = 120)
        private String password;

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }
}
