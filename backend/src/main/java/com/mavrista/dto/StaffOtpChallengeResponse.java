package com.mavrista.dto;

public record StaffOtpChallengeResponse(
        boolean otpRequired,
        String challengeId,
        String maskedRecipient,
        String staffUsername,
        int expiresInSeconds,
        String deliveryStatus,
        String message
) {}
