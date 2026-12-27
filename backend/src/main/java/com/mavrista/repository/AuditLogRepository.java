package com.mavrista.repository;

import com.mavrista.model.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, String> {
    Page<AuditLog> findByActorEmailContainingIgnoreCaseOrActionContainingIgnoreCaseOrEntityTypeContainingIgnoreCase(
            String actorEmail, String action, String entityType, Pageable pageable);
}
