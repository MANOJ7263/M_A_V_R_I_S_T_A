package com.mavrista.repository;

import com.mavrista.model.TeamMember;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TeamMemberRepository extends JpaRepository<TeamMember, String> {
    List<TeamMember> findByActiveTrueAndArchivedFalseOrderByDisplayOrderAscCreatedAtAsc();
    Page<TeamMember> findByArchivedFalseOrderByDisplayOrderAscCreatedAtAsc(Pageable pageable);
}
