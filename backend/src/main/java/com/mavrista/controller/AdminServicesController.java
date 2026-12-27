package com.mavrista.controller;

import com.mavrista.dto.AssignInquiryRequest;
import com.mavrista.dto.ItServiceRequest;
import com.mavrista.dto.ItServiceResponse;
import com.mavrista.dto.MessageResponse;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.ServiceInquiryResponse;
import com.mavrista.dto.StaffAssigneeDto;
import com.mavrista.dto.UpdateInquiryStatusRequest;
import com.mavrista.service.AuditService;
import com.mavrista.service.ItServiceManagementService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('PERM_SERVICE_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
public class AdminServicesController {

    @Autowired
    private ItServiceManagementService serviceManagement;

    @GetMapping("/services")
    public ResponseEntity<PageResponse<ItServiceResponse>> listServices(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        return ResponseEntity.ok(serviceManagement.listAdminServices(q, category, page, size, sortBy, sortDir));
    }

    @PostMapping("/services")
    public ResponseEntity<ItServiceResponse> createService(
            @Valid @RequestBody ItServiceRequest request,
            Authentication auth,
            HttpServletRequest httpRequest) {
        ItServiceResponse created = serviceManagement.createService(
                request,
                actorEmail(auth),
                actorRoles(auth),
                AuditService.extractIp(httpRequest)
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/services/{id}")
    public ResponseEntity<ItServiceResponse> updateService(
            @PathVariable String id,
            @Valid @RequestBody ItServiceRequest request,
            Authentication auth,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(serviceManagement.updateService(
                id,
                request,
                actorEmail(auth),
                actorRoles(auth),
                AuditService.extractIp(httpRequest)
        ));
    }

    @DeleteMapping("/services/{id}")
    public ResponseEntity<MessageResponse> archiveService(
            @PathVariable String id,
            Authentication auth,
            HttpServletRequest httpRequest) {
        serviceManagement.archiveService(
                id,
                actorEmail(auth),
                actorRoles(auth),
                AuditService.extractIp(httpRequest)
        );
        return ResponseEntity.ok(new MessageResponse("IT service archived."));
    }

    @GetMapping("/inquiries")
    public ResponseEntity<PageResponse<ServiceInquiryResponse>> listInquiries(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        return ResponseEntity.ok(serviceManagement.listAdminInquiries(q, status, page, size, sortBy, sortDir));
    }

    @GetMapping("/inquiries/assignees")
    public ResponseEntity<List<StaffAssigneeDto>> listAssignees() {
        return ResponseEntity.ok(serviceManagement.listStaffAssignees());
    }

    @PatchMapping("/inquiries/{id}/assign")
    public ResponseEntity<ServiceInquiryResponse> assignInquiry(
            @PathVariable String id,
            @RequestBody AssignInquiryRequest request,
            Authentication auth,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(serviceManagement.assignInquiry(
                id,
                request.assigneeId(),
                actorEmail(auth),
                actorRoles(auth),
                AuditService.extractIp(httpRequest)
        ));
    }

    @PatchMapping("/inquiries/{id}/status")
    public ResponseEntity<ServiceInquiryResponse> updateInquiryStatus(
            @PathVariable String id,
            @Valid @RequestBody UpdateInquiryStatusRequest request,
            Authentication auth,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(serviceManagement.updateInquiryStatus(
                id,
                request.getStatus(),
                actorEmail(auth),
                actorRoles(auth),
                AuditService.extractIp(httpRequest)
        ));
    }

    @DeleteMapping("/inquiries/{id}")
    public ResponseEntity<MessageResponse> archiveInquiry(
            @PathVariable String id,
            Authentication auth,
            HttpServletRequest httpRequest) {
        serviceManagement.archiveInquiry(
                id,
                actorEmail(auth),
                actorRoles(auth),
                AuditService.extractIp(httpRequest)
        );
        return ResponseEntity.ok(new MessageResponse("Service inquiry archived."));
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
