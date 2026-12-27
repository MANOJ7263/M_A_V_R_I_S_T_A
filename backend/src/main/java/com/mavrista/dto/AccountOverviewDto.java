package com.mavrista.dto;

import java.util.List;

public record AccountOverviewDto(
        UserSessionDto profile,
        List<SessionSummaryDto> activeSessions,
        List<LoginHistoryDto> loginHistory
) {}
