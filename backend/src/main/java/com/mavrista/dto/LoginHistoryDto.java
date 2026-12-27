package com.mavrista.dto;

import com.mavrista.model.LoginHistory;
import java.time.Instant;

public record LoginHistoryDto(
        String id,
        String userId,
        String emailAttempted,
        boolean success,
        String failureReason,
        String ipAddress,
        String userAgent,
        Instant createdAt
) {
    public static LoginHistoryDto from(LoginHistory h) {
        return new LoginHistoryDto(
                h.getId(),
                h.getUserId(),
                h.getEmailAttempted(),
                h.isSuccess(),
                h.getFailureReason(),
                h.getIpAddress(),
                h.getUserAgent(),
                h.getCreatedAt()
        );
    }
}
