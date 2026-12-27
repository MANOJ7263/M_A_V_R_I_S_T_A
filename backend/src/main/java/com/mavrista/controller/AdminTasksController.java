package com.mavrista.controller;

import com.mavrista.dto.AdminTaskRequest;
import com.mavrista.dto.AdminTaskResponse;
import com.mavrista.dto.InternshipBatchDto;
import com.mavrista.dto.MessageResponse;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.ShowcaseProjectDto;
import com.mavrista.dto.StaffAssigneeDto;
import com.mavrista.dto.TaskAnalyticsDto;
import com.mavrista.dto.TaskEvaluationRequest;
import com.mavrista.dto.TaskSubmissionDto;
import com.mavrista.repository.InternshipBatchRepository;
import com.mavrista.repository.ProjectRepository;
import com.mavrista.service.AdminTasksService;
import com.mavrista.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/tasks")
@PreAuthorize("hasAuthority('PERM_PROJECT_MANAGE') or hasAuthority('PERM_TASK_REVIEW') or hasRole('ROLE_SUPER_ADMIN')")
public class AdminTasksController {

    @Autowired private AdminTasksService tasksService;
    @Autowired private InternshipBatchRepository batchRepository;
    @Autowired private ProjectRepository projectRepository;

    @GetMapping
    public ResponseEntity<PageResponse<AdminTaskResponse>> listTasks(
            @RequestParam(required = false) String batchId,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {
        return ResponseEntity.ok(tasksService.listTasks(batchId, priority, category, search, page, size));
    }

    @PostMapping
    public ResponseEntity<AdminTaskResponse> createTask(
            @Valid @RequestBody AdminTaskRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                tasksService.createTask(req, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<AdminTaskResponse> updateTask(
            @PathVariable String id,
            @Valid @RequestBody AdminTaskRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                tasksService.updateTask(id, req, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @PostMapping(value = "/{id}/attachment", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AdminTaskResponse> uploadAttachment(
            @PathVariable String id,
            @RequestPart("file") MultipartFile file,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                tasksService.uploadAttachment(id, file, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @PostMapping("/{id}/assign")
    public ResponseEntity<AdminTaskResponse> assignTask(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                tasksService.assignTask(id, body.get("batchId"), body.get("studentUserId"),
                        actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<MessageResponse> archiveTask(
            @PathVariable String id,
            Authentication auth,
            HttpServletRequest httpReq) {
        tasksService.archiveTask(id, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq));
        return ResponseEntity.ok(new MessageResponse("Task archived."));
    }

    @GetMapping("/submissions")
    public ResponseEntity<PageResponse<TaskSubmissionDto>> listSubmissions(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String taskId,
            @RequestParam(required = false) String batchId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {
        return ResponseEntity.ok(tasksService.listSubmissions(status, taskId, batchId, search, page, size));
    }

    @PatchMapping("/submissions/{submissionId}/evaluate")
    public ResponseEntity<TaskSubmissionDto> evaluateSubmission(
            @PathVariable String submissionId,
            @Valid @RequestBody TaskEvaluationRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                tasksService.evaluateSubmission(submissionId, req, actorEmail(auth), actorRoles(auth), AuditService.extractIp(httpReq))
        );
    }

    @GetMapping("/submissions/{submissionId}/files/{kind}")
    public ResponseEntity<Resource> downloadSubmissionFile(@PathVariable String submissionId, @PathVariable String kind) {
        var payload = tasksService.loadSubmissionFile(submissionId, kind);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + payload.filename() + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(payload.resource());
    }

    @GetMapping("/analytics")
    public ResponseEntity<TaskAnalyticsDto> analytics() {
        return ResponseEntity.ok(tasksService.getAnalytics());
    }

    @GetMapping("/batches")
    public ResponseEntity<List<InternshipBatchDto>> listBatches() {
        return ResponseEntity.ok(
                batchRepository.findByArchivedFalseOrderByStartDateDesc().stream()
                        .map(InternshipBatchDto::from)
                        .toList()
        );
    }

    @GetMapping("/projects")
    public ResponseEntity<List<ShowcaseProjectDto>> listProjects() {
        return ResponseEntity.ok(
                projectRepository.findByArchivedFalseOrderByCreatedAtDesc().stream()
                        .map(ShowcaseProjectDto::from)
                        .toList()
        );
    }

    @GetMapping("/students")
    public ResponseEntity<List<StaffAssigneeDto>> listStudents() {
        return ResponseEntity.ok(tasksService.listAssignableStudents());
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
