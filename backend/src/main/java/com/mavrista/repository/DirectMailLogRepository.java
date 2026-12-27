package com.mavrista.repository;

import com.mavrista.model.DirectMailLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DirectMailLogRepository extends JpaRepository<DirectMailLog, String> {
    Page<DirectMailLog> findAllByOrderBySentAtDesc(Pageable pageable);
}
