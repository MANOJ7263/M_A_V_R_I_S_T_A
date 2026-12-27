package com.mavrista.repository;

import com.mavrista.model.AppErrorLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface AppErrorLogRepository extends JpaRepository<AppErrorLog, String> {

    Optional<AppErrorLog> findFirstByFingerprintAndStatusNotOrderByLastSeenAtDesc(String fingerprint, String status);

    long countByStatusNot(String status);

    long countBySeverityAndStatusNot(String severity, String status);

    long deleteByStatus(String status);

    @Query(value = """
        SELECT e FROM AppErrorLog e
        WHERE (:status IS NULL OR e.status = :status)
          AND (:severity IS NULL OR e.severity = :severity)
          AND (:source IS NULL OR e.source = :source)
          AND (:search IS NULL
               OR LOWER(e.endpoint) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(e.message) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(e.exceptionType, '')) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY e.lastSeenAt DESC
        """,
        countQuery = """
        SELECT COUNT(e) FROM AppErrorLog e
        WHERE (:status IS NULL OR e.status = :status)
          AND (:severity IS NULL OR e.severity = :severity)
          AND (:source IS NULL OR e.source = :source)
          AND (:search IS NULL
               OR LOWER(e.endpoint) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(e.message) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(e.exceptionType, '')) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<AppErrorLog> searchErrors(
            @Param("status") String status,
            @Param("severity") String severity,
            @Param("source") String source,
            @Param("search") String search,
            Pageable pageable);
}
