package com.mavrista.repository;

import com.mavrista.model.StudentTaskWorkspace;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface StudentTaskWorkspaceRepository extends JpaRepository<StudentTaskWorkspace, String> {
    Optional<StudentTaskWorkspace> findByTaskIdAndStudentId(String taskId, String studentId);
}
