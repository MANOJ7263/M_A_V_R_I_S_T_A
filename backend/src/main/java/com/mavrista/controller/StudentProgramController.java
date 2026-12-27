package com.mavrista.controller;

import com.mavrista.dto.ProgramApplicationRequest;
import com.mavrista.dto.ProgramApplicationResponse;
import com.mavrista.service.AuditService;
import com.mavrista.service.TrainingProgramService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/programs")
public class StudentProgramController {

    @Autowired
    private TrainingProgramService programService;

    @PostMapping("/{slug}/apply")
    public ResponseEntity<ProgramApplicationResponse> applyToProgram(
            @PathVariable String slug,
            @Valid @RequestBody ProgramApplicationRequest request,
            Authentication auth,
            HttpServletRequest httpRequest) {
        ProgramApplicationResponse created = programService.submitApplication(
                slug, request, auth.getName(), AuditService.extractIp(httpRequest));
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/my-applications")
    public ResponseEntity<List<ProgramApplicationResponse>> listMyApplications(Authentication auth) {
        return ResponseEntity.ok(programService.listMyApplications(auth.getName()));
    }
}
