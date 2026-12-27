package com.mavrista.dto;

import java.util.List;

public record ProgramDetailResponse(
        TrainingProgramResponse program,
        List<TrainingModuleDto> modules,
        List<InternshipBatchDto> batches,
        List<TrainingProgramResponse> relatedPrograms
) {}
