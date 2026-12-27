package com.mavrista.service;

import com.mavrista.model.AppErrorLog;
import com.mavrista.model.User;
import com.mavrista.repository.AppErrorLogRepository;
import com.mavrista.repository.UserRepository;
import com.mavrista.security.TokenHashUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.time.Instant;
import java.util.List;

@Service
public class AppErrorMonitorService {

    private static final Logger logger = LoggerFactory.getLogger(AppErrorMonitorService.class);

    @Autowired
    private AppErrorLogRepository errorLogRepository;

    @Autowired(required = false)
    private NotificationService notificationService;

    @Autowired(required = false)
    private UserRepository userRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordHttpException(String method, String endpoint, int status, Exception ex, String userEmail) {
        String severity = status >= 500 ? "CRITICAL" : "ERROR";
        String exType = ex != null ? ex.getClass().getName() : "HttpException";
        String msg = ex != null && ex.getMessage() != null ? ex.getMessage() : "Unhandled HTTP failure";
        recordSystemErrorWithHttp("BACKEND", severity, endpoint, method, status, exType, msg, ex, userEmail);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordSystemError(String source, String severity, String endpoint,
                                  String exceptionType, String message, Throwable ex, String userEmail) {
        recordSystemErrorWithHttp(source, severity, endpoint, null, null, exceptionType, message, ex, userEmail);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordFrontendError(String route, String errorType, String message, String stack, String userEmail) {
        String safeEndpoint = truncate(route != null && !route.isBlank() ? route : "/", 250);
        String safeType = truncate(errorType != null && !errorType.isBlank() ? errorType : "ClientRuntimeError", 175);
        String safeMsg = message != null && !message.isBlank() ? message : "Frontend runtime error";
        String fp = TokenHashUtil.sha256("FRONTEND|" + safeEndpoint + "|" + safeType + "|" + truncate(safeMsg, 120));

        AppErrorLog log = errorLogRepository.findFirstByFingerprintAndStatusNotOrderByLastSeenAtDesc(fp, "RESOLVED")
                .orElse(null);
        Instant now = Instant.now();
        boolean isNew = (log == null);
        if (isNew) {
            log = new AppErrorLog();
            log.setSource("FRONTEND");
            log.setSeverity("ERROR");
            log.setStatus("OPEN");
            log.setEndpoint(safeEndpoint);
            log.setExceptionType(safeType);
            log.setMessage(truncate(safeMsg, 2000));
            log.setStackTrace(truncate(stack, 4000));
            log.setUserEmail(truncate(userEmail, 150));
            log.setFingerprint(fp);
        } else {
            log.setOccurrenceCount(log.getOccurrenceCount() + 1);
            log.setLastSeenAt(now);
        }
        errorLogRepository.save(log);
        if (isNew) {
            alertSuperAdminOnly("Frontend Bug Alert: " + safeEndpoint, safeMsg);
        }
    }

    private void recordSystemErrorWithHttp(
            String source, String severity, String endpoint, String method, Integer status,
            String exceptionType, String message, Throwable ex, String userEmail) {
        try {
            String safeEndpoint = truncate(endpoint != null ? endpoint : "unknown", 250);
            String safeType = truncate(exceptionType != null ? exceptionType : "Exception", 175);
            String safeMsg = truncate(message != null ? message : "Unexpected error", 2000);
            String fp = TokenHashUtil.sha256(source + "|" + safeEndpoint + "|" + safeType + "|" + truncate(safeMsg, 120));

            AppErrorLog log = errorLogRepository.findFirstByFingerprintAndStatusNotOrderByLastSeenAtDesc(fp, "RESOLVED")
                    .orElse(null);
            boolean isNew = (log == null);
            Instant now = Instant.now();
            if (isNew) {
                log = new AppErrorLog();
                log.setSource(truncate(source, 28));
                log.setSeverity(truncate(severity, 18));
                log.setStatus("OPEN");
                log.setEndpoint(safeEndpoint);
                log.setHttpMethod(truncate(method, 14));
                log.setHttpStatus(status);
                log.setExceptionType(safeType);
                log.setMessage(safeMsg);
                log.setStackTrace(ex != null ? truncate(extractStack(ex), 4000) : null);
                log.setUserEmail(truncate(userEmail, 150));
                log.setFingerprint(fp);
            } else {
                log.setOccurrenceCount(log.getOccurrenceCount() + 1);
                log.setLastSeenAt(now);
            }
            errorLogRepository.save(log);
            if (isNew && ("CRITICAL".equals(severity) || "ERROR".equals(severity))) {
                alertSuperAdminOnly(severity + " in " + safeEndpoint, safeMsg);
            }
        } catch (Exception nested) {
            logger.warn("Unable to persist AppErrorLog: {}", nested.getMessage());
        }
    }

    private void alertSuperAdminOnly(String title, String message) {
        if (notificationService == null || userRepository == null) return;
        List<User> superAdmins = userRepository.findDistinctByRolesNameInAndActiveTrue(List.of("ROLE_SUPER_ADMIN"));
        for (User admin : superAdmins) {
            notificationService.createNotification(admin, truncate(title, 180), truncate(message, 400), "ERROR_ALERT", "/portal/admin");
        }
    }

    private String extractStack(Throwable ex) {
        StringWriter sw = new StringWriter();
        ex.printStackTrace(new PrintWriter(sw));
        return sw.toString();
    }

    private String truncate(String val, int max) {
        if (val == null) return null;
        return val.length() <= max ? val : val.substring(0, max);
    }
}
