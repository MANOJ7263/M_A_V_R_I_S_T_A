package com.mavrista.controller;

import com.mavrista.dto.MessageResponse;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.ProjectCategoryDto;
import com.mavrista.dto.ShowcaseProjectDetailDto;
import com.mavrista.service.AuditService;
import com.mavrista.service.ProjectShowcaseService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/showcase-projects")
@PreAuthorize("hasAuthority('PERM_SERVICE_MANAGE') or hasAuthority('PERM_PROJECT_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
public class AdminShowcaseProjectsController {

    @Autowired
    private ProjectShowcaseService showcaseService;

    @GetMapping
    public ResponseEntity<PageResponse<ShowcaseProjectDetailDto>> listProjects(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(showcaseService.listAdminProjects(page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ShowcaseProjectDetailDto> getProject(@PathVariable String id) {
        return ResponseEntity.ok(showcaseService.getAdminProject(id));
    }

    @PostMapping
    public ResponseEntity<ShowcaseProjectDetailDto> createProject(
            @Valid @RequestBody ShowcaseProjectDetailDto dto,
            Authentication auth,
            HttpServletRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                showcaseService.createProject(dto, actorEmail(auth), actorRoles(auth), AuditService.extractIp(req))
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<ShowcaseProjectDetailDto> updateProject(
            @PathVariable String id,
            @Valid @RequestBody ShowcaseProjectDetailDto dto,
            Authentication auth,
            HttpServletRequest req) {
        return ResponseEntity.ok(
                showcaseService.updateProject(id, dto, actorEmail(auth), actorRoles(auth), AuditService.extractIp(req))
        );
    }

    @PostMapping(value = "/{id}/thumbnail", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ShowcaseProjectDetailDto> uploadThumbnail(
            @PathVariable String id,
            @RequestPart("file") MultipartFile file,
            Authentication auth,
            HttpServletRequest req) {
        return ResponseEntity.ok(
                showcaseService.uploadThumbnail(id, file, actorEmail(auth), actorRoles(auth), AuditService.extractIp(req))
        );
    }

    @PostMapping(value = "/{id}/screenshots", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ShowcaseProjectDetailDto> uploadScreenshots(
            @PathVariable String id,
            @RequestPart("files") List<MultipartFile> files,
            Authentication auth,
            HttpServletRequest req) {
        return ResponseEntity.ok(
                showcaseService.uploadScreenshots(id, files, actorEmail(auth), actorRoles(auth), AuditService.extractIp(req))
        );
    }

    @DeleteMapping("/{id}/screenshots")
    public ResponseEntity<ShowcaseProjectDetailDto> removeScreenshot(
            @PathVariable String id,
            @RequestParam("path") String relativePath,
            Authentication auth,
            HttpServletRequest req) {
        return ResponseEntity.ok(
                showcaseService.removeScreenshot(id, relativePath, actorEmail(auth), actorRoles(auth), AuditService.extractIp(req))
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<MessageResponse> archiveProject(
            @PathVariable String id,
            Authentication auth,
            HttpServletRequest req) {
        showcaseService.archiveProject(id, actorEmail(auth), actorRoles(auth), AuditService.extractIp(req));
        return ResponseEntity.ok(new MessageResponse("Showcase project archived."));
    }

    @DeleteMapping("/{id}/permanent")
    public ResponseEntity<MessageResponse> deleteProjectPermanently(
            @PathVariable String id,
            Authentication auth,
            HttpServletRequest req) {
        showcaseService.deleteProjectPermanently(id, actorEmail(auth), actorRoles(auth), AuditService.extractIp(req));
        return ResponseEntity.ok(new MessageResponse("Showcase project permanently deleted."));
    }

    // ── Project Categories ──

    @GetMapping("/categories")
    public ResponseEntity<List<ProjectCategoryDto>> listCategories() {
        return ResponseEntity.ok(showcaseService.listAdminCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<ProjectCategoryDto> createCategory(
            @Valid @RequestBody ProjectCategoryDto dto,
            Authentication auth,
            HttpServletRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                showcaseService.createCategory(dto, actorEmail(auth), actorRoles(auth), AuditService.extractIp(req))
        );
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<ProjectCategoryDto> updateCategory(
            @PathVariable String id,
            @Valid @RequestBody ProjectCategoryDto dto,
            Authentication auth,
            HttpServletRequest req) {
        return ResponseEntity.ok(
                showcaseService.updateCategory(id, dto, actorEmail(auth), actorRoles(auth), AuditService.extractIp(req))
        );
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<MessageResponse> archiveCategory(
            @PathVariable String id,
            Authentication auth,
            HttpServletRequest req) {
        showcaseService.archiveCategory(id, actorEmail(auth), actorRoles(auth), AuditService.extractIp(req));
        return ResponseEntity.ok(new MessageResponse("Project category archived."));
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
