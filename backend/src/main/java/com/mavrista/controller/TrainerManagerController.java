package com.mavrista.controller;

import com.mavrista.dto.MessageResponse;
import com.mavrista.dto.PageResponse;
import com.mavrista.model.DirectMailLog;
import com.mavrista.service.AuditService;
import com.mavrista.service.TrainerManagerService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/trainer")
@PreAuthorize("hasRole('ROLE_TRAINER') or hasRole('ROLE_SUPER_ADMIN') or hasRole('ROLE_ADMIN')")
public class TrainerManagerController {

    @Autowired
    private TrainerManagerService trainerService;

    @GetMapping("/overview")
    public ResponseEntity<TrainerManagerService.TrainerOverviewDto> getOverview() {
        return ResponseEntity.ok(trainerService.getOverview());
    }

    @GetMapping("/students-performance")
    public ResponseEntity<List<TrainerManagerService.StudentPerformanceDto>> getStudentPerformance(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String batchId) {
        return ResponseEntity.ok(trainerService.getStudentPerformances(search, batchId));
    }

    @GetMapping("/announcements")
    public ResponseEntity<List<TrainerManagerService.AnnouncementDto>> listAnnouncements() {
        return ResponseEntity.ok(trainerService.listAllAnnouncements());
    }

    @PostMapping("/announcements")
    public ResponseEntity<TrainerManagerService.AnnouncementDto> createAnnouncement(
            @RequestBody TrainerManagerService.AnnouncementRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                trainerService.createAnnouncement(req, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @PutMapping("/announcements/{id}")
    public ResponseEntity<TrainerManagerService.AnnouncementDto> updateAnnouncement(
            @PathVariable String id,
            @RequestBody TrainerManagerService.AnnouncementRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                trainerService.updateAnnouncement(id, req, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @DeleteMapping("/announcements/{id}")
    public ResponseEntity<MessageResponse> deleteAnnouncement(
            @PathVariable String id,
            Authentication auth,
            HttpServletRequest httpReq) {
        trainerService.deleteAnnouncement(id, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq));
        return ResponseEntity.ok(new MessageResponse("Announcement deleted."));
    }

    @GetMapping("/mail/logs")
    public ResponseEntity<PageResponse<DirectMailLog>> listMailLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size) {
        return ResponseEntity.ok(trainerService.listDirectMailLogs(page, size));
    }

    @PostMapping("/mail/send")
    public ResponseEntity<TrainerManagerService.DirectMailSendResult> sendMail(
            @RequestBody TrainerManagerService.DirectMailRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                trainerService.sendDirectMail(req, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    private String actorEmail(Authentication auth) {
        return auth != null ? auth.getName() : "unknown";
    }

    private String actorRoles(Authentication auth) {
        if (auth == null || auth.getAuthorities() == null) return "";
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(a -> a.startsWith("ROLE_"))
                .collect(Collectors.joining(","));
    }
}
