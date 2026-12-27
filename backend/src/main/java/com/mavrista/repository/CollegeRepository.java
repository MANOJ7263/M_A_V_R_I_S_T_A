package com.mavrista.repository;

import com.mavrista.model.College;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface CollegeRepository extends JpaRepository<College, String> {
    Optional<College> findByCode(String code);
    Page<College> findByArchivedFalseAndNameContainingIgnoreCase(String name, Pageable pageable);
    Page<College> findByArchivedFalse(Pageable pageable);
}
