package com.mavrista.repository;

import com.mavrista.model.ServiceInquiry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ServiceInquiryRepository extends JpaRepository<ServiceInquiry, String> {
    @Query(
        value = """
            SELECT i FROM ServiceInquiry i
            LEFT JOIN FETCH i.serviceOffering s
            LEFT JOIN FETCH i.assignedTo a
            WHERE i.archived = false
              AND (:status IS NULL OR :status = '' OR i.status = :status)
              AND (:q IS NULL OR :q = '' OR LOWER(i.clientName) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(i.clientEmail) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(i.inquiryNumber) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(COALESCE(i.companyName, '')) LIKE LOWER(CONCAT('%', :q, '%')))
            """,
        countQuery = """
            SELECT COUNT(i) FROM ServiceInquiry i
            WHERE i.archived = false
              AND (:status IS NULL OR :status = '' OR i.status = :status)
              AND (:q IS NULL OR :q = '' OR LOWER(i.clientName) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(i.clientEmail) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(i.inquiryNumber) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(COALESCE(i.companyName, '')) LIKE LOWER(CONCAT('%', :q, '%')))
            """
    )
    Page<ServiceInquiry> search(@Param("q") String q, @Param("status") String status, Pageable pageable);
}
