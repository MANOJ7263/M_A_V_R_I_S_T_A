package com.mavrista.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public record StudentDashboardSummaryDto(
        String studentCode,
        String internshipCode,
        String welcomeName,
        String email,
        String applicationStatus,
        String internshipDomain,
        String assignedBatchCode,
        String assignedBatchName,
        String coordinatorName,
        String coordinatorEmail,
        LocalDate startDate,
        LocalDate endDate,
        int profileCompletionPercent,
        int totalAssignedTasks,
        int completedTasks,
        int inProgressTasks,
        int pendingTasks,
        int underReviewTasks,
        int overdueTasks,
        int projectsTotal,
        int projectsCompleted,
        int totalSubmissions,
        int approvedSubmissions,
        int submissionApprovalRate,
        int completionPercentage,
        long unreadNotifications,
        Map<String, Integer> statusBreakdown,
        List<ActivityPoint> timeline,
        List<ActivityPoint> activityHistory
) {
    public record ActivityPoint(
            String title,
            String subtitle,
            String status,
            Instant timestamp
    ) {}
}
