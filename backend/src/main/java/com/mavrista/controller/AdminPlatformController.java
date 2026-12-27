package com.mavrista.controller;

import com.mavrista.dto.MessageResponse;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.TrainerDtos;
import com.mavrista.service.AdminPlatformService;
import com.mavrista.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/platform")
@PreAuthorize("hasRole('ROLE_SUPER_ADMIN')")
public class AdminPlatformController {

    @Autowired
    private AdminPlatformService platformService;

    @GetMapping("/health")
    public ResponseEntity<AdminPlatformService.SystemHealthDto> systemHealth() {
        return ResponseEntity.ok(platformService.getSystemHealth());
    }

    @GetMapping("/errors")
    public ResponseEntity<PageResponse<AdminPlatformService.AppErrorLogDto>> listErrors(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String severity,
            @RequestParam(required = false) String source,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {
        return ResponseEntity.ok(platformService.listErrors(status, severity, source, search, page, size));
    }

    @PatchMapping("/errors/{id}")
    public ResponseEntity<AdminPlatformService.AppErrorLogDto> updateErrorStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                platformService.updateErrorStatus(
                        id,
                        body.get("status"),
                        body.get("resolutionNote"),
                        actorEmail(auth),
                        actorRoles(auth),
                        AuditService.extractIp(httpReq))
        );
    }

    @DeleteMapping("/errors/resolved")
    public ResponseEntity<MessageResponse> clearResolved(Authentication auth, HttpServletRequest httpReq) {
        long count = platformService.clearResolvedErrors(actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq));
        return ResponseEntity.ok(new MessageResponse("Cleared " + count + " resolved error alerts."));
    }

    // ── Trainer Authorization Endpoints (Admin Only) ──

    @GetMapping("/trainers")
    public ResponseEntity<List<TrainerDtos.TrainerSummaryDto>> listTrainers() {
        return ResponseEntity.ok(platformService.listTrainersAndStaff());
    }

    @PostMapping("/trainers")
    public ResponseEntity<TrainerDtos.TrainerSummaryDto> createTrainer(
            @Valid @RequestBody TrainerDtos.CreateTrainerRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                platformService.createTrainer(req, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @PatchMapping("/trainers/{id}/status")
    public ResponseEntity<TrainerDtos.TrainerSummaryDto> toggleTrainerStatus(
            @PathVariable String id,
            @RequestBody Map<String, Boolean> body,
            Authentication auth,
            HttpServletRequest httpReq) {
        boolean active = Boolean.TRUE.equals(body.get("active"));
        return ResponseEntity.ok(
                platformService.toggleTrainerStatus(id, active, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @PatchMapping("/trainers/{id}/password")
    public ResponseEntity<TrainerDtos.TrainerSummaryDto> resetTrainerPassword(
            @PathVariable String id,
            @Valid @RequestBody TrainerDtos.ResetTrainerPasswordRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                platformService.resetTrainerPassword(id, req.getPassword(), actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @DeleteMapping("/trainers/{id}")
    public ResponseEntity<MessageResponse> removeTrainer(
            @PathVariable String id,
            Authentication auth,
            HttpServletRequest httpReq) {
        platformService.removeTrainer(id, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq));
        return ResponseEntity.ok(new MessageResponse("Trainer account removed."));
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
