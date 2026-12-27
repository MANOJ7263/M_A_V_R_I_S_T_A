package com.mavrista.controller;

import com.mavrista.dto.ItServiceResponse;
import com.mavrista.dto.ServiceDetailResponse;
import com.mavrista.dto.ServiceInquiryRequest;
import com.mavrista.dto.ServiceInquiryResponse;
import com.mavrista.service.AuditService;
import com.mavrista.service.ItServiceManagementService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/public/services")
public class PublicServicesController {

    @Autowired
    private ItServiceManagementService serviceManagement;

    @GetMapping
    public ResponseEntity<List<ItServiceResponse>> listServices() {
        return ResponseEntity.ok(serviceManagement.listPublicActiveServices());
    }

    @GetMapping("/{slug}")
    public ResponseEntity<ServiceDetailResponse> getServiceDetail(@PathVariable String slug) {
        return ResponseEntity.ok(serviceManagement.getPublicServiceBySlug(slug));
    }

    @PostMapping("/inquiries")
    public ResponseEntity<ServiceInquiryResponse> submitInquiry(
            @Valid @RequestBody ServiceInquiryRequest request,
            HttpServletRequest httpRequest) {
        ServiceInquiryResponse created = serviceManagement.submitPublicInquiry(
                request,
                AuditService.extractIp(httpRequest)
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
