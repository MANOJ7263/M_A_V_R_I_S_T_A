package com.mavrista.controller;

import com.mavrista.service.TrainerManagerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicAnnouncementsController {

    @Autowired
    private TrainerManagerService trainerService;

    @GetMapping("/announcements")
    public ResponseEntity<List<TrainerManagerService.AnnouncementDto>> getPublicAnnouncements(
            @RequestParam(required = false, defaultValue = "HOMEPAGE") String audience) {
        return ResponseEntity.ok(trainerService.listPublicAnnouncements(audience));
    }
}
