package com.mavrista.controller;

import com.mavrista.dto.AdminStudentDetailDto;
import com.mavrista.dto.AdminStudentEditRequest;
import com.mavrista.dto.InternshipBatchDto;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.StaffAssigneeDto;
import com.mavrista.dto.StudentProfileDetailDto;
import com.mavrista.repository.InternshipBatchRepository;
import com.mavrista.service.AdminStudentsService;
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
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/students")
@PreAuthorize("hasAuthority('PERM_APPLICATION_REVIEW') or hasAuthority('PERM_USER_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
public class AdminStudentsController {

    @Autowired
    private AdminStudentsService studentsService;

    @Autowired
    private InternshipBatchRepository batchRepository;

    @GetMapping
    public ResponseEntity<PageResponse<StudentProfileDetailDto>> listStudents(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String batchId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {
        return ResponseEntity.ok(studentsService.listStudents(search, batchId, status, page, size));
    }

    @GetMapping("/coordinators")
    public ResponseEntity<List<StaffAssigneeDto>> listCoordinators() {
        return ResponseEntity.ok(studentsService.listCoordinators());
    }

    @GetMapping("/batches")
    public ResponseEntity<List<InternshipBatchDto>> listBatches() {
        return ResponseEntity.ok(batchRepository.findByArchivedFalseOrderByStartDateDesc().stream().map(InternshipBatchDto::from).toList());
    }

    @GetMapping("/{profileId}")
    public ResponseEntity<AdminStudentDetailDto> getStudentDetail(@PathVariable String profileId) {
        return ResponseEntity.ok(studentsService.getStudentDetail(profileId));
    }

    @PutMapping("/{profileId}")
    public ResponseEntity<AdminStudentDetailDto> updateStudent(
            @PathVariable String profileId,
            @Valid @RequestBody AdminStudentEditRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                studentsService.updateStudent(profileId, req, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @PatchMapping("/{profileId}/batch")
    public ResponseEntity<AdminStudentDetailDto> assignBatch(
            @PathVariable String profileId,
            @RequestBody Map<String, String> body,
            Authentication auth,
            HttpServletRequest httpReq) {
        LocalDate start = body.get("startDate") != null && !body.get("startDate").isBlank()
                ? LocalDate.parse(body.get("startDate")) : null;
        LocalDate end = body.get("endDate") != null && !body.get("endDate").isBlank()
                ? LocalDate.parse(body.get("endDate")) : null;
        return ResponseEntity.ok(
                studentsService.assignBatch(profileId, body.get("batchId"), start, end,
                        actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @PatchMapping("/{profileId}/coordinator")
    public ResponseEntity<AdminStudentDetailDto> assignCoordinator(
            @PathVariable String profileId,
            @RequestBody Map<String, String> body,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                studentsService.assignCoordinator(profileId, body.get("coordinatorId"),
                        actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @PatchMapping("/{profileId}/deactivate")
    public ResponseEntity<AdminStudentDetailDto> setActiveStatus(
            @PathVariable String profileId,
            @RequestBody(required = false) Map<String, Boolean> body,
            Authentication auth,
            HttpServletRequest httpReq) {
        boolean active = body != null && Boolean.TRUE.equals(body.get("active"));
        return ResponseEntity.ok(
                studentsService.setAccountActiveStatus(profileId, active,
                        actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @GetMapping("/{profileId}/files/{kind}")
    public ResponseEntity<Resource> downloadStudentFile(@PathVariable String profileId, @PathVariable String kind) {
        var payload = studentsService.loadStudentFile(profileId, kind);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + payload.filename() + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(payload.resource());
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
