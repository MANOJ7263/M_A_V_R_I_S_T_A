package com.mavrista.dto;

import java.util.Map;

public record TaskAnalyticsDto(
        long totalTasks,
        long totalSubmissions,
        long pendingReviews,
        long approvedSubmissions,
        long revisionRequests,
        int approvalRatePercent,
        double averageScore,
        Map<String, Long> tasksByPriority,
        Map<String, Long> submissionsByStatus
) {}
