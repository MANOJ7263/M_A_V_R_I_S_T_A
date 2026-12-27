package com.mavrista.repository;

import com.mavrista.model.InternshipDomain;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface InternshipDomainRepository extends JpaRepository<InternshipDomain, String> {
    Optional<InternshipDomain> findBySlug(String slug);
    List<InternshipDomain> findByActiveTrueAndArchivedFalseOrderByTitleAsc();
    Page<InternshipDomain> findByArchivedFalse(Pageable pageable);

    @Query("""
        SELECT d FROM InternshipDomain d
        WHERE d.archived = false
          AND (:category IS NULL OR :category = '' OR LOWER(d.category) = LOWER(:category))
          AND (:q IS NULL OR :q = '' OR LOWER(d.title) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(COALESCE(d.shortDescription, d.description)) LIKE LOWER(CONCAT('%', :q, '%')))
        """)
    Page<InternshipDomain> search(@Param("q") String q, @Param("category") String category, Pageable pageable);
}
