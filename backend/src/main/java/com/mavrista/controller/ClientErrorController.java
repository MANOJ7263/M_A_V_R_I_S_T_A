package com.mavrista.controller;

import com.mavrista.dto.MessageResponse;
import com.mavrista.service.AppErrorMonitorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public")
public class ClientErrorController {

    public record ClientErrorReport(String route, String errorType, String message, String stack) {}

    @Autowired
    private AppErrorMonitorService errorMonitorService;

    @PostMapping("/client-errors")
    public ResponseEntity<MessageResponse> reportClientError(
            @RequestBody ClientErrorReport report,
            Authentication auth) {
        String userEmail = auth != null ? auth.getName() : "anonymous";
        errorMonitorService.recordFrontendError(
                report.route(),
                report.errorType(),
                report.message(),
                report.stack(),
                userEmail
        );
        return ResponseEntity.accepted().body(new MessageResponse("Error recorded."));
    }
}
