package com.mavrista.repository;

import com.mavrista.model.TrainingModule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TrainingModuleRepository extends JpaRepository<TrainingModule, String> {
    List<TrainingModule> findByDomainIdAndArchivedFalseOrderByModuleOrderAscCreatedAtAsc(String domainId);
}
