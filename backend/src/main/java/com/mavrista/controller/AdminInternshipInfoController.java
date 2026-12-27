package com.mavrista.controller;

import com.mavrista.dto.InternshipProgramConfigDto;
import com.mavrista.service.AuditService;
import com.mavrista.service.InternshipInfoService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/internship-info")
@PreAuthorize("hasAuthority('PERM_DOMAIN_MANAGE') or hasAuthority('PERM_BATCH_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
public class AdminInternshipInfoController {

    @Autowired
    private InternshipInfoService internshipInfoService;

    @GetMapping
    public ResponseEntity<InternshipProgramConfigDto> getAdminConfig() {
        return ResponseEntity.ok(internshipInfoService.getAdminConfig());
    }

    @PutMapping
    public ResponseEntity<InternshipProgramConfigDto> updateAdminConfig(
            @Valid @RequestBody InternshipProgramConfigDto dto,
            Authentication auth,
            HttpServletRequest req) {
        String email = auth != null ? auth.getName() : "unknown";
        String roles = auth == null || auth.getAuthorities() == null ? "" : auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(a -> a.startsWith("ROLE_"))
                .collect(Collectors.joining(","));
        return ResponseEntity.ok(internshipInfoService.updateConfig(dto, email, roles, AuditService.extractIp(req)));
    }
}
