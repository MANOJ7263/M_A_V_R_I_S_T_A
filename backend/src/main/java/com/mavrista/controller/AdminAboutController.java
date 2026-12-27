package com.mavrista.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mavrista.dto.CompanyProfileDto;
import com.mavrista.dto.MessageResponse;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.TeamMemberDto;
import com.mavrista.exception.BadRequestException;
import com.mavrista.security.UserDetailsImpl;
import com.mavrista.service.AboutCmsService;
import com.mavrista.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Valid;
import jakarta.validation.Validator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/cms")
@PreAuthorize("hasAuthority('PERM_SERVICE_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
public class AdminAboutController {

    @Autowired
    private AboutCmsService aboutCmsService;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private Validator validator;

    @GetMapping("/company-profile")
    public ResponseEntity<CompanyProfileDto> getCompanyProfile() {
        return ResponseEntity.ok(aboutCmsService.getAdminCompanyProfile());
    }

    @PutMapping("/company-profile")
    public ResponseEntity<CompanyProfileDto> updateCompanyProfile(
            @Valid @RequestBody CompanyProfileDto dto,
            @AuthenticationPrincipal UserDetailsImpl user,
            HttpServletRequest req) {
        return ResponseEntity.ok(aboutCmsService.updateCompanyProfile(
                dto, user.getEmail(), String.join(",", user.getRoleNames()), AuditService.extractIp(req)));
    }

    @GetMapping("/team")
    public ResponseEntity<PageResponse<TeamMemberDto>> listTeam(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(aboutCmsService.listAdminTeamMembers(page, size));
    }

    @PostMapping(value = "/team", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<TeamMemberDto> createTeamMember(
            @RequestParam("member") String memberJson,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @AuthenticationPrincipal UserDetailsImpl user,
            HttpServletRequest req) {
        TeamMemberDto dto = parseAndValidateMember(memberJson);
        return ResponseEntity.status(HttpStatus.CREATED).body(aboutCmsService.createTeamMember(
                dto, image, user.getId(), user.getEmail(), String.join(",", user.getRoleNames()), AuditService.extractIp(req)));
    }

    @PutMapping(value = "/team/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<TeamMemberDto> updateTeamMember(
            @PathVariable String id,
            @RequestParam("member") String memberJson,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @AuthenticationPrincipal UserDetailsImpl user,
            HttpServletRequest req) {
        TeamMemberDto dto = parseAndValidateMember(memberJson);
        return ResponseEntity.ok(aboutCmsService.updateTeamMember(
                id, dto, image, user.getId(), user.getEmail(), String.join(",", user.getRoleNames()), AuditService.extractIp(req)));
    }

    @DeleteMapping("/team/{id}")
    public ResponseEntity<MessageResponse> archiveTeamMember(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetailsImpl user,
            HttpServletRequest req) {
        aboutCmsService.archiveTeamMember(id, user.getEmail(), String.join(",", user.getRoleNames()), AuditService.extractIp(req));
        return ResponseEntity.ok(new MessageResponse("Team member removed."));
    }

    private TeamMemberDto parseAndValidateMember(String memberJson) {
        TeamMemberDto dto;
        try {
            dto = objectMapper.readValue(memberJson, TeamMemberDto.class);
        } catch (JsonProcessingException e) {
            throw new BadRequestException("Invalid team member JSON payload.");
        }
        Set<ConstraintViolation<TeamMemberDto>> violations = validator.validate(dto);
        if (!violations.isEmpty()) {
            throw new BadRequestException(violations.stream()
                    .map(ConstraintViolation::getMessage)
                    .collect(Collectors.joining("; ")));
        }
        return dto;
    }
}
