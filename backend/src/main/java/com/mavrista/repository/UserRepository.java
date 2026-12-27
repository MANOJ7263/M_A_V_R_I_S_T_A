package com.mavrista.repository;

import com.mavrista.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, String> {
    Optional<User> findByEmail(String email);
    Boolean existsByEmail(String email);

    @Query("SELECT u FROM User u WHERE u.staffUsername IS NOT NULL")
    List<User> findAllWithStaffUsername();

    @Query("SELECT DISTINCT u FROM User u JOIN u.roles r WHERE r.name <> 'ROLE_STUDENT' ORDER BY u.createdAt ASC")
    List<User> findAllNonStudentUsers();

    @Query("SELECT DISTINCT u FROM User u JOIN u.roles r WHERE r.name IN :roleNames AND u.active = true")
    List<User> findDistinctByRolesNameInAndActiveTrue(@Param("roleNames") Collection<String> roleNames);

    @Query("SELECT DISTINCT u FROM User u JOIN u.roles r WHERE r.name <> 'ROLE_STUDENT' AND u.active = true ORDER BY u.firstName ASC")
    List<User> findActiveStaffUsers();

    @Query(value = """
        SELECT DISTINCT u FROM User u
        LEFT JOIN u.roles r
        WHERE (:roleName IS NULL OR r.name = :roleName)
          AND (:search IS NULL
               OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(u.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(u.lastName) LIKE LOWER(CONCAT('%', :search, '%')))
        """,
        countQuery = """
        SELECT COUNT(DISTINCT u) FROM User u
        LEFT JOIN u.roles r
        WHERE (:roleName IS NULL OR r.name = :roleName)
          AND (:search IS NULL
               OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(u.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(u.lastName) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<User> searchAdminUsers(@Param("search") String search, @Param("roleName") String roleName, Pageable pageable);
}
