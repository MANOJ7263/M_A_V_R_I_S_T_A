package com.mavrista.repository;

import com.mavrista.model.InternshipBatch;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface InternshipBatchRepository extends JpaRepository<InternshipBatch, String> {
    Optional<InternshipBatch> findByBatchCode(String batchCode);
    Page<InternshipBatch> findByArchivedFalse(Pageable pageable);
    List<InternshipBatch> findByArchivedFalseOrderByStartDateDesc();
    List<InternshipBatch> findByDomainIdAndArchivedFalseOrderByStartDateAsc(String domainId);
    List<InternshipBatch> findByDomainIdAndStatusInAndArchivedFalseOrderByStartDateAsc(String domainId, List<String> statuses);
}
