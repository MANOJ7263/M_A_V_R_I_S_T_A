package com.mavrista.dto;

import java.time.LocalDate;
import java.util.List;

public record StudentInternshipOverviewDto(
        String internshipCode,
        String studentCode,
        String internshipDomain,
        String internshipDuration,
        String applicationStatus,
        String batchId,
        String batchCode,
        String batchName,
        String batchStatus,
        LocalDate startDate,
        LocalDate endDate,
        String coordinatorName,
        String coordinatorEmail,
        List<ApplicationSubmissionResponse> centralApplications,
        List<ProgramApplicationResponse> programApplications
) {}
