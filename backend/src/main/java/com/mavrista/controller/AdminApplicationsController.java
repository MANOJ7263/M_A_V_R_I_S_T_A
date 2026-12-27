package com.mavrista.controller;

import com.mavrista.dto.AdminApplicationResponse;
import com.mavrista.dto.ApplicationAssignReviewerRequest;
import com.mavrista.dto.ApplicationNotesUpdateRequest;
import com.mavrista.dto.ApplicationStatusUpdateRequest;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.StaffAssigneeDto;
import com.mavrista.service.ApplicationCenterService;
import com.mavrista.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/applications")
@PreAuthorize("hasAuthority('PERM_APPLICATION_REVIEW') or hasRole('ROLE_SUPER_ADMIN')")
public class AdminApplicationsController {

    @Autowired
    private ApplicationCenterService applicationService;

    @GetMapping
    public ResponseEntity<PageResponse<AdminApplicationResponse>> listApplications(
            @RequestParam(required = false) String pathway,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String domain,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(applicationService.listAdminApplications(pathway, status, domain, search, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AdminApplicationResponse> getApplication(@PathVariable String id) {
        return ResponseEntity.ok(applicationService.getAdminApplication(id));
    }

    @GetMapping("/reviewers")
    public ResponseEntity<List<StaffAssigneeDto>> listReviewers() {
        return ResponseEntity.ok(applicationService.listHrReviewers());
    }

    @PatchMapping("/{id}/assign")
    public ResponseEntity<AdminApplicationResponse> assignReviewer(
            @PathVariable String id,
            @Valid @RequestBody ApplicationAssignReviewerRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                applicationService.assignReviewer(id, req.getReviewerId(), actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @PatchMapping("/{id}/notes")
    public ResponseEntity<AdminApplicationResponse> updateNotes(
            @PathVariable String id,
            @Valid @RequestBody ApplicationNotesUpdateRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                applicationService.updateInternalNotes(id, req.getInternalNotes(), actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<AdminApplicationResponse> updateStatus(
            @PathVariable String id,
            @Valid @RequestBody ApplicationStatusUpdateRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                applicationService.updateApplicationStatus(
                        id, req.getStatus(), req.getReviewerNote(), req.isSendEmail(), actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @GetMapping("/{id}/files/{kind}")
    public ResponseEntity<Resource> downloadApplicantFile(
            @PathVariable String id,
            @PathVariable String kind,
            Authentication auth) {
        var payload = applicationService.loadApplicationFile(id, kind, actorEmail(auth), true);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + payload.filename() + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(payload.resource());
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportCsv(
            @RequestParam(required = false) String pathway,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String domain,
            @RequestParam(required = false) String search) {
        String csv = applicationService.exportAdminApplicationsCsv(pathway, status, domain, search);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"mavrista-applications.csv\"")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(csv.getBytes(StandardCharsets.UTF_8));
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
