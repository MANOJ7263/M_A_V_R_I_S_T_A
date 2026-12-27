package com.mavrista.repository;

import com.mavrista.model.ProgramApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProgramApplicationRepository extends JpaRepository<ProgramApplication, String> {
    boolean existsByStudentIdAndDomainIdAndStatusIn(String studentId, String domainId, List<String> statuses);

    @Query("""
        SELECT a FROM ProgramApplication a
        JOIN FETCH a.domain d
        LEFT JOIN FETCH a.batch b
        WHERE a.student.id = :studentId
        ORDER BY a.createdAt DESC
        """)
    List<ProgramApplication> findByStudentIdWithDetails(@Param("studentId") String studentId);
}
