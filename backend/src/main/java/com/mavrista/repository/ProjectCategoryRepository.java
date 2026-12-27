package com.mavrista.repository;

import com.mavrista.model.ProjectCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectCategoryRepository extends JpaRepository<ProjectCategory, String> {
    Optional<ProjectCategory> findBySlug(String slug);
    Optional<ProjectCategory> findByNameIgnoreCase(String name);
    List<ProjectCategory> findByActiveTrueAndArchivedFalseOrderByDisplayOrderAscNameAsc();
    List<ProjectCategory> findByArchivedFalseOrderByDisplayOrderAscNameAsc();
}
