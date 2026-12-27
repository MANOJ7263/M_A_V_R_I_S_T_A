package com.mavrista.repository;

import com.mavrista.model.CourseEnrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CourseEnrollmentRepository extends JpaRepository<CourseEnrollment, String> {
    Optional<CourseEnrollment> findFirstByStudentIdAndStatusOrderByEnrolledAtDesc(String studentId, String status);
    List<CourseEnrollment> findByStudentIdOrderByEnrolledAtDesc(String studentId);
    List<CourseEnrollment> findByStatusOrderByEnrolledAtDesc(String status);
}
