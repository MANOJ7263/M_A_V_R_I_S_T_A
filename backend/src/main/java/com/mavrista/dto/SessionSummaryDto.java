package com.mavrista.dto;

import java.time.Instant;

public record SessionSummaryDto(
        String id,
        String ipAddress,
        String userAgent,
        boolean rememberMe,
        Instant createdAt,
        Instant lastUsedAt,
        Instant expiresAt,
        boolean current
) {}
