package com.mavrista.repository;

import com.mavrista.model.Project;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project, String> {
    Optional<Project> findBySlug(String slug);
    Optional<Project> findByTitleIgnoreCase(String title);
    Page<Project> findByArchivedFalse(Pageable pageable);
    List<Project> findByFeaturedTrueAndVisibilityAndConfidentialSourceFalseAndArchivedFalseOrderByCreatedAtDesc(String visibility);
    List<Project> findByVisibilityAndConfidentialSourceFalseAndArchivedFalseOrderByCreatedAtDesc(String visibility);
    List<Project> findByFeaturedTrueAndArchivedFalseOrderByCreatedAtDesc();
    List<Project> findByArchivedFalseOrderByCreatedAtDesc();
}
