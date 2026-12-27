package com.mavrista.controller;

import com.mavrista.dto.IssuedDocumentDto;
import com.mavrista.dto.MessageResponse;
import com.mavrista.dto.NotificationDto;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.StudentDashboardSummaryDto;
import com.mavrista.dto.StudentInternshipOverviewDto;
import com.mavrista.dto.StudentProfileDetailDto;
import com.mavrista.dto.StudentProfileUpdateRequest;
import com.mavrista.dto.StudentProjectDto;
import com.mavrista.dto.StudentTaskDto;
import com.mavrista.dto.SupportTicketCreateRequest;
import com.mavrista.dto.TaskSubmissionDto;
import com.mavrista.service.AuditService;
import com.mavrista.service.StudentDashboardService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/student")
@PreAuthorize("isAuthenticated()")
public class StudentPortalController {

    @Autowired
    private StudentDashboardService studentService;

    @GetMapping("/dashboard")
    public ResponseEntity<StudentDashboardSummaryDto> getDashboard(Authentication auth) {
        return ResponseEntity.ok(studentService.getDashboardSummary(auth.getName()));
    }

    // ── Profile Management (Module 10) ──

    @GetMapping("/profile")
    public ResponseEntity<StudentProfileDetailDto> getProfile(Authentication auth) {
        return ResponseEntity.ok(studentService.getMyProfile(auth.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<StudentProfileDetailDto> updateProfile(
            @Valid @RequestBody StudentProfileUpdateRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(studentService.updateMyProfile(auth.getName(), req, AuditService.extractIp(httpReq)));
    }

    @PostMapping(value = "/profile/picture", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<StudentProfileDetailDto> uploadPicture(
            @RequestPart("file") MultipartFile file,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(studentService.uploadProfilePicture(auth.getName(), file, AuditService.extractIp(httpReq)));
    }

    @GetMapping("/profile/picture")
    public ResponseEntity<Resource> getOwnPicture(Authentication auth) {
        Resource res = studentService.loadMyProfileFile(auth.getName(), "picture");
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_JPEG)
                .cacheControl(CacheControl.noCache())
                .body(res);
    }

    @PostMapping(value = "/profile/resume", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<StudentProfileDetailDto> uploadResume(
            @RequestPart("file") MultipartFile file,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(studentService.uploadResume(auth.getName(), file, AuditService.extractIp(httpReq)));
    }

    @GetMapping("/profile/resume")
    public ResponseEntity<Resource> downloadOwnResume(Authentication auth) {
        Resource res = studentService.loadMyProfileFile(auth.getName(), "resume");
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"student-resume.pdf\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(res);
    }

    // ── Internship & Projects ──

    @GetMapping("/internship")
    public ResponseEntity<StudentInternshipOverviewDto> getMyInternship(Authentication auth) {
        return ResponseEntity.ok(studentService.getMyInternship(auth.getName()));
    }

    @GetMapping("/projects")
    public ResponseEntity<List<StudentProjectDto>> getMyProjects(Authentication auth) {
        return ResponseEntity.ok(studentService.getMyProjects(auth.getName()));
    }

    // ── Tasks & Submissions (Module 11) ──

    @GetMapping("/tasks")
    public ResponseEntity<PageResponse<StudentTaskDto>> listMyTasks(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "dueDate") String sortBy,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication auth) {
        return ResponseEntity.ok(studentService.listMyTasks(auth.getName(), search, status, priority, category, sortBy, page, size));
    }

    @GetMapping("/tasks/{taskId}")
    public ResponseEntity<StudentTaskDto> getTaskDetail(@PathVariable String taskId, Authentication auth) {
        return ResponseEntity.ok(studentService.getMyTaskDetail(auth.getName(), taskId));
    }

    @PatchMapping("/tasks/{taskId}/status")
    public ResponseEntity<StudentTaskDto> updateTaskStatus(
            @PathVariable String taskId,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        return ResponseEntity.ok(studentService.updateTaskProgressStatus(auth.getName(), taskId, body.get("status")));
    }

    @GetMapping("/tasks/{taskId}/attachment")
    public ResponseEntity<Resource> downloadTaskAttachment(@PathVariable String taskId, Authentication auth) {
        var payload = studentService.loadTaskAttachment(auth.getName(), taskId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + payload.filename() + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(payload.resource());
    }

    @PostMapping(value = "/tasks/{taskId}/submissions", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<TaskSubmissionDto> submitTaskWork(
            @PathVariable String taskId,
            @RequestParam(required = false) String githubUrl,
            @RequestParam(required = false) String liveDemoUrl,
            @RequestParam(required = false) String notes,
            @RequestParam(required = false) String comments,
            @RequestPart(value = "zipFile", required = false) MultipartFile zipFile,
            @RequestPart(value = "docPdf", required = false) MultipartFile docPdf,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                studentService.submitTaskWork(
                        auth.getName(), taskId, githubUrl, liveDemoUrl, notes, comments,
                        zipFile, docPdf, AuditService.extractIp(httpReq))
        );
    }

    @GetMapping("/submissions")
    public ResponseEntity<List<TaskSubmissionDto>> listMySubmissions(Authentication auth) {
        return ResponseEntity.ok(studentService.listMySubmissions(auth.getName()));
    }

    @GetMapping("/submissions/{submissionId}/files/{kind}")
    public ResponseEntity<Resource> downloadSubmissionFile(
            @PathVariable String submissionId,
            @PathVariable String kind,
            Authentication auth) {
        var payload = studentService.loadMySubmissionFile(auth.getName(), submissionId, kind);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + payload.filename() + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(payload.resource());
    }

    @GetMapping("/feedback")
    public ResponseEntity<List<TaskSubmissionDto>> listMyFeedback(Authentication auth) {
        return ResponseEntity.ok(studentService.listMyFeedback(auth.getName()));
    }

    // ── Documents, Notifications, Support ──

    @GetMapping("/documents")
    public ResponseEntity<List<IssuedDocumentDto>> listMyDocuments(Authentication auth) {
        return ResponseEntity.ok(studentService.listMyDocuments(auth.getName()));
    }

    @GetMapping("/notifications")
    public ResponseEntity<List<NotificationDto>> listMyNotifications(Authentication auth) {
        return ResponseEntity.ok(studentService.listMyNotifications(auth.getName()));
    }

    @PatchMapping("/notifications/{id}/read")
    public ResponseEntity<NotificationDto> markRead(@PathVariable String id, Authentication auth) {
        return ResponseEntity.ok(studentService.markNotificationRead(auth.getName(), id));
    }

    @PatchMapping("/notifications/read-all")
    public ResponseEntity<MessageResponse> markAllRead(Authentication auth) {
        studentService.markAllNotificationsRead(auth.getName());
        return ResponseEntity.ok(new MessageResponse("All notifications marked as read."));
    }

    @GetMapping("/support")
    public ResponseEntity<List<NotificationDto.SupportTicketDto>> listSupport(Authentication auth) {
        return ResponseEntity.ok(studentService.listMySupportTickets(auth.getName()));
    }

    @PostMapping("/support")
    public ResponseEntity<NotificationDto.SupportTicketDto> createSupport(
            @Valid @RequestBody SupportTicketCreateRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                studentService.createSupportTicket(auth.getName(), req, AuditService.extractIp(httpReq))
        );
    }
}
