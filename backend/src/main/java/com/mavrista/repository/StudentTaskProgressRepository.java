package com.mavrista.repository;

import com.mavrista.model.StudentTaskProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentTaskProgressRepository extends JpaRepository<StudentTaskProgress, String> {
    Optional<StudentTaskProgress> findByTaskIdAndStudentId(String taskId, String studentId);
    List<StudentTaskProgress> findByStudentId(String studentId);
    List<StudentTaskProgress> findByTaskId(String taskId);
}
