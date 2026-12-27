package com.mavrista.dto;

import com.mavrista.model.ProgramApplication;
import java.time.Instant;

public record ProgramApplicationResponse(
        String id,
        String applicationNumber,
        String programTitle,
        String programSlug,
        String batchCode,
        String batchName,
        String selectedDuration,
        String status,
        Instant createdAt
) {
    public static ProgramApplicationResponse from(ProgramApplication app) {
        return new ProgramApplicationResponse(
                app.getId(),
                app.getApplicationNumber(),
                app.getDomain().getTitle(),
                app.getDomain().getSlug(),
                app.getBatch() != null ? app.getBatch().getBatchCode() : null,
                app.getBatch() != null ? app.getBatch().getName() : null,
                app.getSelectedDuration(),
                app.getStatus(),
                app.getCreatedAt()
        );
    }
}
