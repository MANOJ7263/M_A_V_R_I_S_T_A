package com.mavrista.dto;

import com.mavrista.model.Notification;
import com.mavrista.model.SupportTicket;
import java.time.Instant;

public record NotificationDto(
        String id,
        String title,
        String message,
        String type,
        boolean read,
        String link,
        Instant createdAt
) {
    public static NotificationDto from(Notification n) {
        return new NotificationDto(n.getId(), n.getTitle(), n.getMessage(), n.getType(), n.isRead(), n.getLink(), n.getCreatedAt());
    }

    public record SupportTicketDto(
            String id,
            String ticketNumber,
            String subject,
            String category,
            String message,
            String status,
            String adminReply,
            Instant createdAt
    ) {
        public static SupportTicketDto from(SupportTicket t) {
            return new SupportTicketDto(t.getId(), t.getTicketNumber(), t.getSubject(), t.getCategory(), t.getMessage(), t.getStatus(), t.getAdminReply(), t.getCreatedAt());
        }
    }
}
