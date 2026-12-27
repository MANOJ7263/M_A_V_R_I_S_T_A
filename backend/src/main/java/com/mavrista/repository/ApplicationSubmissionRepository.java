package com.mavrista.repository;

import com.mavrista.model.ApplicationSubmission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationSubmissionRepository extends JpaRepository<ApplicationSubmission, String> {

    Optional<ApplicationSubmission> findByApplicationNumberAndApplicantUserId(String applicationNumber, String applicantUserId);

    List<ApplicationSubmission> findByApplicantUserIdOrderByCreatedAtDesc(String applicantUserId);

    boolean existsByApplicantUserIdAndPathwayAndPreferredDomainIgnoreCaseAndStatusIn(
            String applicantUserId, String pathway, String preferredDomain, List<String> statuses);

    boolean existsByApplicantUserIdAndPathwayAndPreferredDomainIgnoreCaseAndStatusInAndIdNot(
            String applicantUserId, String pathway, String preferredDomain, List<String> statuses, String id);

    @Query(value = """
        SELECT a FROM ApplicationSubmission a
        LEFT JOIN FETCH a.assignedReviewer r
        WHERE (:pathway IS NULL OR a.pathway = :pathway)
          AND (:status IS NULL OR a.status = :status)
          AND (:domain IS NULL OR LOWER(a.preferredDomain) = LOWER(:domain))
          AND (:search IS NULL
               OR LOWER(a.fullName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(a.email) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(a.applicationNumber) LIKE LOWER(CONCAT('%', :search, '%')))
        """,
        countQuery = """
        SELECT COUNT(a) FROM ApplicationSubmission a
        WHERE (:pathway IS NULL OR a.pathway = :pathway)
          AND (:status IS NULL OR a.status = :status)
          AND (:domain IS NULL OR LOWER(a.preferredDomain) = LOWER(:domain))
          AND (:search IS NULL
               OR LOWER(a.fullName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(a.email) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(a.applicationNumber) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<ApplicationSubmission> searchAdminApplications(
            @Param("pathway") String pathway,
            @Param("status") String status,
            @Param("domain") String domain,
            @Param("search") String search,
            Pageable pageable);

    @Query("""
        SELECT a FROM ApplicationSubmission a
        LEFT JOIN FETCH a.assignedReviewer r
        WHERE (:pathway IS NULL OR a.pathway = :pathway)
          AND (:status IS NULL OR a.status = :status)
          AND (:domain IS NULL OR LOWER(a.preferredDomain) = LOWER(:domain))
          AND (:search IS NULL
               OR LOWER(a.fullName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(a.email) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(a.applicationNumber) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY a.createdAt DESC
        """)
    List<ApplicationSubmission> findAllForExport(
            @Param("pathway") String pathway,
            @Param("status") String status,
            @Param("domain") String domain,
            @Param("search") String search);
}
