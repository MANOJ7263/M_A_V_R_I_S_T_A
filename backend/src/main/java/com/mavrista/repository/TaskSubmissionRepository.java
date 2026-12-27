package com.mavrista.repository;

import com.mavrista.model.TaskSubmission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TaskSubmissionRepository extends JpaRepository<TaskSubmission, String> {
    List<TaskSubmission> findByStudentIdOrderBySubmittedAtDesc(String studentId);
    List<TaskSubmission> findByTaskIdAndStudentIdOrderByVersionNumberDesc(String taskId, String studentId);
    Page<TaskSubmission> findByStatus(String status, Pageable pageable);
    long countByStatus(String status);

    @Query(value = """
        SELECT s FROM TaskSubmission s
        JOIN FETCH s.task t
        JOIN FETCH s.student st
        LEFT JOIN FETCH s.reviewer rev
        LEFT JOIN FETCH t.batch b
        WHERE (:status IS NULL OR s.status = :status)
          AND (:taskId IS NULL OR t.id = :taskId)
          AND (:batchId IS NULL OR b.id = :batchId)
          AND (:search IS NULL
               OR LOWER(st.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(st.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(st.email) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%')))
        """,
        countQuery = """
        SELECT COUNT(s) FROM TaskSubmission s
        JOIN s.task t
        JOIN s.student st
        LEFT JOIN t.batch b
        WHERE (:status IS NULL OR s.status = :status)
          AND (:taskId IS NULL OR t.id = :taskId)
          AND (:batchId IS NULL OR b.id = :batchId)
          AND (:search IS NULL
               OR LOWER(st.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(st.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(st.email) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<TaskSubmission> searchAdminSubmissions(
            @Param("status") String status,
            @Param("taskId") String taskId,
            @Param("batchId") String batchId,
            @Param("search") String search,
            Pageable pageable);
}
