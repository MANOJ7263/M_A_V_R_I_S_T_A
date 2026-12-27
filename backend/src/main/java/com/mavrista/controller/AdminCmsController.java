package com.mavrista.controller;

import com.mavrista.dto.CompanyStatDto;
import com.mavrista.dto.MessageResponse;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.ShowcaseProjectDto;
import com.mavrista.dto.TestimonialDto;
import com.mavrista.security.UserDetailsImpl;
import com.mavrista.service.AuditService;
import com.mavrista.service.HomepageCmsService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/cms")
@PreAuthorize("hasAuthority('PERM_SERVICE_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
public class AdminCmsController {

    @Autowired
    private HomepageCmsService cmsService;

    // ── Stats ──
    @GetMapping("/stats")
    public ResponseEntity<PageResponse<CompanyStatDto>> listStats(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(cmsService.listAdminStats(page, size));
    }

    @PostMapping("/stats")
    public ResponseEntity<CompanyStatDto> createStat(
            @Valid @RequestBody CompanyStatDto dto,
            @AuthenticationPrincipal UserDetailsImpl user,
            HttpServletRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                cmsService.createStat(dto, user.getEmail(), String.join(",", user.getRoleNames()), AuditService.extractIp(req)));
    }

    @PutMapping("/stats/{id}")
    public ResponseEntity<CompanyStatDto> updateStat(
            @PathVariable String id,
            @Valid @RequestBody CompanyStatDto dto,
            @AuthenticationPrincipal UserDetailsImpl user,
            HttpServletRequest req) {
        return ResponseEntity.ok(
                cmsService.updateStat(id, dto, user.getEmail(), String.join(",", user.getRoleNames()), AuditService.extractIp(req)));
    }

    @DeleteMapping("/stats/{id}")
    public ResponseEntity<MessageResponse> archiveStat(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetailsImpl user,
            HttpServletRequest req) {
        cmsService.archiveStat(id, user.getEmail(), String.join(",", user.getRoleNames()), AuditService.extractIp(req));
        return ResponseEntity.ok(new MessageResponse("Company statistic archived."));
    }

    // ── Testimonials ──
    @GetMapping("/testimonials")
    public ResponseEntity<PageResponse<TestimonialDto>> listTestimonials(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(cmsService.listAdminTestimonials(page, size));
    }

    @PostMapping("/testimonials")
    public ResponseEntity<TestimonialDto> createTestimonial(
            @Valid @RequestBody TestimonialDto dto,
            @AuthenticationPrincipal UserDetailsImpl user,
            HttpServletRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                cmsService.createTestimonial(dto, user.getEmail(), String.join(",", user.getRoleNames()), AuditService.extractIp(req)));
    }

    @PutMapping("/testimonials/{id}")
    public ResponseEntity<TestimonialDto> updateTestimonial(
            @PathVariable String id,
            @Valid @RequestBody TestimonialDto dto,
            @AuthenticationPrincipal UserDetailsImpl user,
            HttpServletRequest req) {
        return ResponseEntity.ok(
                cmsService.updateTestimonial(id, dto, user.getEmail(), String.join(",", user.getRoleNames()), AuditService.extractIp(req)));
    }

    @DeleteMapping("/testimonials/{id}")
    public ResponseEntity<MessageResponse> archiveTestimonial(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetailsImpl user,
            HttpServletRequest req) {
        cmsService.archiveTestimonial(id, user.getEmail(), String.join(",", user.getRoleNames()), AuditService.extractIp(req));
        return ResponseEntity.ok(new MessageResponse("Testimonial archived."));
    }

    // ── Showcase Projects ──
    @GetMapping("/projects")
    public ResponseEntity<PageResponse<ShowcaseProjectDto>> listProjects(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(cmsService.listAdminProjects(page, size));
    }

    @PostMapping("/projects")
    public ResponseEntity<ShowcaseProjectDto> createProject(
            @Valid @RequestBody ShowcaseProjectDto dto,
            @AuthenticationPrincipal UserDetailsImpl user,
            HttpServletRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                cmsService.createProject(dto, user.getEmail(), String.join(",", user.getRoleNames()), AuditService.extractIp(req)));
    }

    @PutMapping("/projects/{id}")
    public ResponseEntity<ShowcaseProjectDto> updateProject(
            @PathVariable String id,
            @Valid @RequestBody ShowcaseProjectDto dto,
            @AuthenticationPrincipal UserDetailsImpl user,
            HttpServletRequest req) {
        return ResponseEntity.ok(
                cmsService.updateProject(id, dto, user.getEmail(), String.join(",", user.getRoleNames()), AuditService.extractIp(req)));
    }

    @DeleteMapping("/projects/{id}")
    public ResponseEntity<MessageResponse> archiveProject(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetailsImpl user,
            HttpServletRequest req) {
        cmsService.archiveProject(id, user.getEmail(), String.join(",", user.getRoleNames()), AuditService.extractIp(req));
        return ResponseEntity.ok(new MessageResponse("Project archived."));
    }
}
