package com.mavrista.dto;

import java.util.List;

public record InternshipInfoPayloadDto(
        InternshipProgramConfigDto config,
        List<TrainingProgramResponse> domains,
        List<BatchOverviewItem> openBatches
) {
    public record BatchOverviewItem(
            String id,
            String domainTitle,
            String domainSlug,
            String batchCode,
            String name,
            String startDate,
            String endDate,
            int availableSeats,
            int maxSeats,
            String status
    ) {}
}
