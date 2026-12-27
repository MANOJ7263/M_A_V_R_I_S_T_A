package com.mavrista.dto;

import com.mavrista.model.IssuedDocument;
import java.time.Instant;

public record IssuedDocumentDto(
        String id,
        String documentType,
        String documentNumber,
        String verificationCode,
        String title,
        String issuedByEmail,
        Instant issuedAt,
        boolean revoked,
        String batchName
) {
    public static IssuedDocumentDto from(IssuedDocument d) {
        return new IssuedDocumentDto(
                d.getId(),
                d.getDocumentType(),
                d.getDocumentNumber(),
                d.getVerificationCode(),
                d.getTitle(),
                d.getIssuedByEmail(),
                d.getIssuedAt(),
                d.isRevoked(),
                d.getBatch() != null ? d.getBatch().getName() : null
        );
    }
}
