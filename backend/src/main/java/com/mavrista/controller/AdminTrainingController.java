package com.mavrista.controller;

import com.mavrista.dto.*;
import com.mavrista.service.AuditService;
import com.mavrista.service.TrainingProgramService;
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
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/programs")
@PreAuthorize("hasAuthority('PERM_DOMAIN_MANAGE') or hasAuthority('PERM_BATCH_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
public class AdminTrainingController {

    @Autowired
    private TrainingProgramService programService;

    @GetMapping
    public ResponseEntity<PageResponse<TrainingProgramResponse>> listPrograms(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(programService.listAdminPrograms(q, category, page, size));
    }

    @PostMapping
    public ResponseEntity<TrainingProgramResponse> createProgram(
            @Valid @RequestBody TrainingProgramRequest request,
            Authentication auth,
            HttpServletRequest httpRequest) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                programService.createProgram(request, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpRequest)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TrainingProgramResponse> updateProgram(
            @PathVariable String id,
            @Valid @RequestBody TrainingProgramRequest request,
            Authentication auth,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(
                programService.updateProgram(id, request, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpRequest)));
    }

    @PatchMapping("/{id}/enrollment")
    public ResponseEntity<TrainingProgramResponse> toggleEnrollment(
            @PathVariable String id,
            @RequestBody EnrollmentToggleRequest request,
            Authentication auth,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(
                programService.toggleEnrollment(id, request.enrollmentOpen(), actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpRequest)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<MessageResponse> archiveProgram(
            @PathVariable String id,
            Authentication auth,
            HttpServletRequest httpRequest) {
        programService.archiveProgram(id, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpRequest));
        return ResponseEntity.ok(new MessageResponse("Training program archived."));
    }

    // ── Modules ──
    @GetMapping("/{programId}/modules")
    public ResponseEntity<List<TrainingModuleDto>> listModules(@PathVariable String programId) {
        return ResponseEntity.ok(programService.listProgramModules(programId));
    }

    @PostMapping("/{programId}/modules")
    public ResponseEntity<TrainingModuleDto> createModule(
            @PathVariable String programId,
            @Valid @RequestBody TrainingModuleDto dto,
            Authentication auth,
            HttpServletRequest httpRequest) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                programService.createModule(programId, dto, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpRequest)));
    }

    @PutMapping("/modules/{moduleId}")
    public ResponseEntity<TrainingModuleDto> updateModule(
            @PathVariable String moduleId,
            @Valid @RequestBody TrainingModuleDto dto,
            Authentication auth,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(
                programService.updateModule(moduleId, dto, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpRequest)));
    }

    @DeleteMapping("/modules/{moduleId}")
    public ResponseEntity<MessageResponse> archiveModule(
            @PathVariable String moduleId,
            Authentication auth,
            HttpServletRequest httpRequest) {
        programService.archiveModule(moduleId, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpRequest));
        return ResponseEntity.ok(new MessageResponse("Learning module archived."));
    }

    // ── Batches ──
    @GetMapping("/{programId}/batches")
    public ResponseEntity<List<InternshipBatchDto>> listBatches(@PathVariable String programId) {
        return ResponseEntity.ok(programService.listProgramBatches(programId));
    }

    @PostMapping("/{programId}/batches")
    public ResponseEntity<InternshipBatchDto> createBatch(
            @PathVariable String programId,
            @Valid @RequestBody InternshipBatchDto dto,
            Authentication auth,
            HttpServletRequest httpRequest) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                programService.createBatch(programId, dto, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpRequest)));
    }

    @PutMapping("/batches/{batchId}")
    public ResponseEntity<InternshipBatchDto> updateBatch(
            @PathVariable String batchId,
            @Valid @RequestBody InternshipBatchDto dto,
            Authentication auth,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(
                programService.updateBatch(batchId, dto, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpRequest)));
    }

    @DeleteMapping("/batches/{batchId}")
    public ResponseEntity<MessageResponse> archiveBatch(
            @PathVariable String batchId,
            Authentication auth,
            HttpServletRequest httpRequest) {
        programService.archiveBatch(batchId, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpRequest));
        return ResponseEntity.ok(new MessageResponse("Batch archived."));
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
