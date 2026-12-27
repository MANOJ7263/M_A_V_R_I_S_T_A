package com.mavrista.repository;

import com.mavrista.model.Testimonial;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TestimonialRepository extends JpaRepository<Testimonial, String> {
    List<Testimonial> findByConsentGivenTrueAndPublishedTrueAndArchivedFalseOrderByCreatedAtDesc();
    Page<Testimonial> findByArchivedFalseOrderByCreatedAtDesc(Pageable pageable);
}
