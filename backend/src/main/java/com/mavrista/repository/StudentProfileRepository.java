package com.mavrista.repository;

import com.mavrista.model.StudentProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentProfileRepository extends JpaRepository<StudentProfile, String> {
    Optional<StudentProfile> findByUserId(String userId);
    List<StudentProfile> findByAssignedBatchId(String batchId);

    @Query(value = """
        SELECT p FROM StudentProfile p
        JOIN FETCH p.user u
        LEFT JOIN FETCH p.assignedBatch b
        LEFT JOIN FETCH p.assignedCoordinator c
        WHERE (:batchId IS NULL OR b.id = :batchId)
          AND (:status IS NULL OR p.applicationStatus = :status)
          AND (:search IS NULL
               OR LOWER(u.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(u.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(p.studentCode, '')) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(p.collegeName, '')) LIKE LOWER(CONCAT('%', :search, '%')))
        """,
        countQuery = """
        SELECT COUNT(p) FROM StudentProfile p
        JOIN p.user u
        LEFT JOIN p.assignedBatch b
        WHERE (:batchId IS NULL OR b.id = :batchId)
          AND (:status IS NULL OR p.applicationStatus = :status)
          AND (:search IS NULL
               OR LOWER(u.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(u.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(p.studentCode, '')) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(p.collegeName, '')) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<StudentProfile> searchAdminProfiles(
            @Param("search") String search,
            @Param("batchId") String batchId,
            @Param("status") String status,
            Pageable pageable);
}
