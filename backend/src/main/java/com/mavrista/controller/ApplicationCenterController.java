package com.mavrista.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mavrista.dto.ApplicationSubmissionRequest;
import com.mavrista.dto.ApplicationSubmissionResponse;
import com.mavrista.exception.BadRequestException;
import com.mavrista.service.ApplicationCenterService;
import com.mavrista.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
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
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/applications")
@PreAuthorize("isAuthenticated()")
public class ApplicationCenterController {

    @Autowired
    private ApplicationCenterService applicationService;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private Validator validator;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApplicationSubmissionResponse> submitApplication(
            @RequestPart("application") String applicationJson,
            @RequestPart(value = "resume", required = false) MultipartFile resume,
            @RequestPart(value = "supportingDoc", required = false) MultipartFile supportingDoc,
            Authentication auth,
            HttpServletRequest req) {
        ApplicationSubmissionRequest dto = parseAndValidate(applicationJson);
        return ResponseEntity.status(HttpStatus.CREATED).body(
                applicationService.createApplication(
                        dto, resume, supportingDoc, actorEmail(auth), actorRoles(auth), AuditService.extractIp(req))
        );
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApplicationSubmissionResponse> updateDraftApplication(
            @PathVariable String id,
            @RequestPart("application") String applicationJson,
            @RequestPart(value = "resume", required = false) MultipartFile resume,
            @RequestPart(value = "supportingDoc", required = false) MultipartFile supportingDoc,
            Authentication auth,
            HttpServletRequest req) {
        ApplicationSubmissionRequest dto = parseAndValidate(applicationJson);
        return ResponseEntity.ok(
                applicationService.updateApplication(
                        id, dto, resume, supportingDoc, actorEmail(auth), actorRoles(auth), AuditService.extractIp(req))
        );
    }

    @GetMapping("/my")
    public ResponseEntity<List<ApplicationSubmissionResponse>> listMyApplications(Authentication auth) {
        return ResponseEntity.ok(applicationService.listMyApplications(actorEmail(auth)));
    }

    @GetMapping("/track")
    public ResponseEntity<ApplicationSubmissionResponse> trackMyApplication(
            @RequestParam("applicationNumber") String applicationNumber,
            Authentication auth) {
        return ResponseEntity.ok(applicationService.trackMyApplication(applicationNumber, actorEmail(auth)));
    }

    @PatchMapping("/{id}/withdraw")
    public ResponseEntity<ApplicationSubmissionResponse> withdrawApplication(
            @PathVariable String id,
            Authentication auth,
            HttpServletRequest req) {
        return ResponseEntity.ok(
                applicationService.withdrawMyApplication(id, actorEmail(auth), actorRoles(auth), AuditService.extractIp(req))
        );
    }

    @GetMapping("/{id}/files/{kind}")
    public ResponseEntity<Resource> downloadOwnFile(
            @PathVariable String id,
            @PathVariable String kind,
            Authentication auth) {
        var payload = applicationService.loadApplicationFile(id, kind, actorEmail(auth), false);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + payload.filename() + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(payload.resource());
    }

    private ApplicationSubmissionRequest parseAndValidate(String json) {
        try {
            ApplicationSubmissionRequest dto = objectMapper.readValue(json, ApplicationSubmissionRequest.class);
            Set<ConstraintViolation<ApplicationSubmissionRequest>> violations = validator.validate(dto);
            if (!violations.isEmpty()) {
                throw new BadRequestException(violations.stream().map(ConstraintViolation::getMessage).collect(Collectors.joining("; ")));
            }
            return dto;
        } catch (JsonProcessingException e) {
            throw new BadRequestException("Invalid application payload.");
        }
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
