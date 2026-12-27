package com.mavrista.repository;

import com.mavrista.model.WebsiteAnnouncement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Collection;
import java.util.List;

@Repository
public interface WebsiteAnnouncementRepository extends JpaRepository<WebsiteAnnouncement, String> {
    List<WebsiteAnnouncement> findAllByOrderByPinnedDescCreatedAtDesc();
    List<WebsiteAnnouncement> findByActiveTrueAndAudienceInOrderByPinnedDescCreatedAtDesc(Collection<String> audiences);
    long countByActiveTrue();
}
