package com.mavrista.repository;

import com.mavrista.model.TaskItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TaskItemRepository extends JpaRepository<TaskItem, String> {
    List<TaskItem> findByProjectIdAndArchivedFalseOrderByWeekNumberAsc(String projectId);
    Page<TaskItem> findByArchivedFalse(Pageable pageable);
    boolean existsByProjectId(String projectId);

    @Query("""
        SELECT t FROM TaskItem t
        LEFT JOIN FETCH t.project p
        LEFT JOIN FETCH t.batch b
        LEFT JOIN FETCH t.assignedStudent s
        WHERE t.archived = false
          AND (t.assignedStudent.id = :studentId OR (:batchId IS NOT NULL AND t.batch.id = :batchId))
        ORDER BY t.dueDate ASC, t.createdAt DESC
        """)
    List<TaskItem> findAssignedToStudent(@Param("studentId") String studentId, @Param("batchId") String batchId);

    @Query(value = """
        SELECT t FROM TaskItem t
        LEFT JOIN FETCH t.project p
        LEFT JOIN FETCH t.batch b
        LEFT JOIN FETCH t.assignedStudent s
        WHERE t.archived = false
          AND (:batchId IS NULL OR b.id = :batchId)
          AND (:priority IS NULL OR t.priority = :priority)
          AND (:category IS NULL OR LOWER(t.category) = LOWER(:category))
          AND (:search IS NULL
               OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(t.taskCode, '')) LIKE LOWER(CONCAT('%', :search, '%')))
        """,
        countQuery = """
        SELECT COUNT(t) FROM TaskItem t
        LEFT JOIN t.batch b
        WHERE t.archived = false
          AND (:batchId IS NULL OR b.id = :batchId)
          AND (:priority IS NULL OR t.priority = :priority)
          AND (:category IS NULL OR LOWER(t.category) = LOWER(:category))
          AND (:search IS NULL
               OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(t.taskCode, '')) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<TaskItem> searchAdminTasks(
            @Param("batchId") String batchId,
            @Param("priority") String priority,
            @Param("category") String category,
            @Param("search") String search,
            Pageable pageable);
}
