package com.mavrista.controller;

import com.mavrista.dto.MessageResponse;
import com.mavrista.service.AuditService;
import com.mavrista.service.CodeExecutionService;
import com.mavrista.service.CourseEnrollmentService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
public class CourseEnrollmentController {

    @Autowired
    private CourseEnrollmentService enrollmentService;

    @Autowired
    private CodeExecutionService codeExecutionService;

    @PostMapping("/student/code/run")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CodeExecutionService.RunCodeResponse> runCode(
            @RequestBody CodeExecutionService.RunCodeRequest req) {
        return ResponseEntity.ok(codeExecutionService.run(req));
    }

    // ── Student Course Enrollment & 5-Task Workspace ──

    @GetMapping("/student/enrollment")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CourseEnrollmentService.CourseEnrollmentStatusDto> getActiveEnrollment(Authentication auth) {
        return ResponseEntity.ok(enrollmentService.getMyActiveEnrollment(auth.getName()));
    }

    @GetMapping("/student/enrollment/history")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<CourseEnrollmentService.CourseEnrollmentStatusDto>> getEnrollmentHistory(Authentication auth) {
        return ResponseEntity.ok(enrollmentService.getMyEnrollmentHistory(auth.getName()));
    }

    @PostMapping("/student/enrollment")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CourseEnrollmentService.CourseEnrollmentStatusDto> enroll(
            @RequestBody CourseEnrollmentService.EnrollRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                enrollmentService.enrollInCourse(auth.getName(), req, AuditService.extractIp(httpReq))
        );
    }

    @PostMapping("/student/enrollment/withdraw")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<MessageResponse> withdraw(Authentication auth, HttpServletRequest httpReq) {
        enrollmentService.withdrawActiveEnrollment(auth.getName(), AuditService.extractIp(httpReq));
        return ResponseEntity.ok(new MessageResponse("Enrollment withdrawn. You may now enroll in another course."));
    }

    @GetMapping("/student/tasks/{taskId}/workspace")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CourseEnrollmentService.WorkspaceViewDto> getWorkspace(
            @PathVariable String taskId, Authentication auth) {
        return ResponseEntity.ok(enrollmentService.getTaskWorkspace(auth.getName(), taskId));
    }

    @PutMapping("/student/tasks/{taskId}/workspace")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CourseEnrollmentService.WorkspaceViewDto> saveWorkspace(
            @PathVariable String taskId,
            @RequestBody CourseEnrollmentService.WorkspaceSaveRequest req,
            Authentication auth) {
        return ResponseEntity.ok(enrollmentService.saveTaskWorkspace(auth.getName(), taskId, req));
    }

    @PostMapping("/student/tasks/{taskId}/workspace/submit")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CourseEnrollmentService.VerificationReport> submitWorkspace(
            @PathVariable String taskId,
            @RequestBody CourseEnrollmentService.WorkspaceSubmitRequest req,
            Authentication auth,
            HttpServletRequest httpReq) {
        return ResponseEntity.ok(
                enrollmentService.submitTaskFromWorkspace(auth.getName(), taskId, req, AuditService.extractIp(httpReq))
        );
    }

    // ── Trainer / Admin Course Progress & Verification Proof Inspection ──

    @GetMapping("/trainer/enrollments")
    @PreAuthorize("hasRole('ROLE_TRAINER') or hasRole('ROLE_SUPER_ADMIN') or hasRole('ROLE_ADMIN')")
    public ResponseEntity<List<CourseEnrollmentService.TrainerEnrollmentTrackDto>> listEnrollments() {
        return ResponseEntity.ok(enrollmentService.listAllEnrollmentsForTrainer());
    }

    @GetMapping("/trainer/submissions/{submissionId}/snapshot")
    @PreAuthorize("hasRole('ROLE_TRAINER') or hasRole('ROLE_SUPER_ADMIN') or hasRole('ROLE_ADMIN') or hasAuthority('PERM_TASK_REVIEW')")
    public ResponseEntity<CourseEnrollmentService.SubmissionSnapshotDto> getSubmissionSnapshot(@PathVariable String submissionId) {
        return ResponseEntity.ok(enrollmentService.getSubmissionSnapshot(submissionId));
    }
}
