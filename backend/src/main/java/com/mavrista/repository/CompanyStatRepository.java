package com.mavrista.repository;

import com.mavrista.model.CompanyStat;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CompanyStatRepository extends JpaRepository<CompanyStat, String> {
    List<CompanyStat> findByPublishedTrueAndArchivedFalseOrderByDisplayOrderAscCreatedAtAsc();
    Page<CompanyStat> findByArchivedFalseOrderByDisplayOrderAscCreatedAtAsc(Pageable pageable);
}
