package com.mavrista.service;

import com.mavrista.model.ApplicationSubmission;
import com.mavrista.model.ServiceInquiry;
import com.mavrista.repository.ApplicationSubmissionRepository;
import com.mavrista.repository.ServiceInquiryRepository;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@Service
public class EmailService {
    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Value("${app.mail.resend-api-key:}")
    private String resendApiKey;

    @Value("${app.mail.gas-webhook-url:}")
    private String gasWebhookUrl;

    @Value("${app.mail.gas-webhook-secret:}")
    private String gasWebhookSecret;

    @Value("${app.mail.from-email:Mavrista Technologies <no-reply@mavrista.com>}")
    private String fromEmail;

    @Value("${spring.mail.username:}")
    private String smtpUsername;

    @Value("${spring.mail.password:}")
    private String smtpPassword;

    @Value("${app.frontend.base-url:http://localhost:5173}")
    private String frontendBaseUrl;

    @Value("${app.staff.otp-recipient:manojraj7263@gmail.com}")
    private String staffOtpRecipient = "manojraj7263@gmail.com";

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Autowired(required = false)
    private AppErrorMonitorService errorMonitorService;

    @Autowired
    private ServiceInquiryRepository inquiryRepository;

    @Autowired
    private ApplicationSubmissionRepository applicationRepository;

    public String getStaffOtpRecipient() {
        return staffOtpRecipient != null && !staffOtpRecipient.isBlank()
                ? staffOtpRecipient.trim()
                : "manojraj7263@gmail.com";
    }

    public String sendStaffOtpEmail(String otpCode, String staffUsername, String roleLabel, String ipAddress) {
        String recipient = getStaffOtpRecipient();
        String subject = "Mavrista Security OTP: " + otpCode + " (" + roleLabel + " Login)";
        String html = "<div style=\"font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;\">"
                + "<h2 style=\"margin:0 0 12px;color:#0f172a;\">Mavrista Staff Login Verification</h2>"
                + "<p style=\"color:#475569;margin:0 0 16px;\">A login attempt was initiated for <strong>"
                + escapeHtml(roleLabel) + "</strong> (<code>" + escapeHtml(staffUsername) + "</code>) from IP <code>"
                + escapeHtml(ipAddress != null ? ipAddress : "unknown") + "</code>.</p>"
                + "<div style=\"background:#f0fdfa;border:1px solid #99f6e4;border-radius:10px;padding:16px;text-align:center;margin:16px 0;\">"
                + "<div style=\"font-size:12px;color:#0f766e;text-transform:uppercase;letter-spacing:1px;\">One-Time Verification Code</div>"
                + "<div style=\"font-size:32px;font-weight:700;letter-spacing:8px;color:#0f172a;margin-top:6px;\">"
                + escapeHtml(otpCode) + "</div>"
                + "</div>"
                + "<p style=\"color:#64748b;font-size:13px;\">This code expires in <strong>5 minutes</strong> and can only be used once. Do not share this code.</p>"
                + "</div>";

        String status = dispatchEmail(recipient, subject, html, "STAFF_OTP");
        if ("LOGGED_DEV".equals(status)) {
            logger.info("[DEV OTP] Target={} | Account={} ({}) | OTP={}", recipient, staffUsername, roleLabel, otpCode);
        }
        return status;
    }

    public String sendDirectStudentMail(String toEmail, String studentName, String subject, String messageBody, String senderLabel) {
        String safeBody = escapeHtml(messageBody).replace("\n", "<br/>");
        String html = "<div style=\"font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;\">"
                + "<p style=\"color:#0f172a;\">Hi " + escapeHtml(studentName) + ",</p>"
                + "<div style=\"color:#334155;line-height:1.6;\">" + safeBody + "</div>"
                + "<hr style=\"border:none;border-top:1px solid #e2e8f0;margin:20px 0;\"/>"
                + "<p style=\"font-size:12px;color:#64748b;\">Sent by " + escapeHtml(senderLabel) + " · Mavrista Technologies Training &amp; Internship Portal</p>"
                + "</div>";
        String status = dispatchEmail(toEmail, subject, html, "DIRECT_STUDENT_MAIL");
        if ("LOGGED_DEV".equals(status)) {
            logger.info("[DEV DIRECT MAIL] To={} | Subject={} | By={}", toEmail, subject, senderLabel);
        }
        return status;
    }

    @Async
    public void sendInquiryAcknowledgment(String inquiryId) {
        ServiceInquiry inquiry = inquiryRepository.findById(inquiryId).orElse(null);
        if (inquiry == null) return;

        String subject = "Inquiry Received (" + inquiry.getInquiryNumber() + ") — Mavrista Technologies";
        String html = "<p>Hi " + escapeHtml(inquiry.getClientName()) + ",</p>"
                + "<p>Thank you for contacting <strong>Mavrista Technologies</strong>. "
                + "We have recorded your inquiry under reference <strong>" + escapeHtml(inquiry.getInquiryNumber()) + "</strong>.</p>"
                + "<p>Our engineering team will review your requirements and get back to you shortly.</p>"
                + "<p>Regards,<br/>Mavrista Technologies</p>";

        inquiry.setAcknowledgmentStatus(dispatchEmail(inquiry.getClientEmail(), subject, html, inquiry.getInquiryNumber()));
        inquiryRepository.save(inquiry);
    }

    @Async
    public void sendApplicationAcknowledgment(String applicationId) {
        ApplicationSubmission app = applicationRepository.findById(applicationId).orElse(null);
        if (app == null) return;

        String subject = "Application Received (" + app.getApplicationNumber() + ") — Mavrista Technologies";
        String html = "<p>Hi " + escapeHtml(app.getFullName()) + ",</p>"
                + "<p>Your application for <strong>" + escapeHtml(app.getPreferredDomain()) + "</strong> "
                + "has been received under Application ID <strong>" + escapeHtml(app.getApplicationNumber()) + "</strong>.</p>"
                + "<p>You can track your application status anytime from your authenticated Mavrista account.</p>"
                + "<p>Regards,<br/>Mavrista Talent &amp; Internship Team</p>";

        app.setAcknowledgmentStatus(dispatchEmail(app.getEmail(), subject, html, app.getApplicationNumber()));
        applicationRepository.save(app);
    }

    @Async
    public void sendApplicationDecision(String applicationId, String status, String reviewerNote) {
        ApplicationSubmission app = applicationRepository.findById(applicationId).orElse(null);
        if (app == null) return;

        String subject = "Application Update (" + app.getApplicationNumber() + ": " + status + ") — Mavrista Technologies";
        String noteHtml = (reviewerNote != null && !reviewerNote.isBlank())
                ? "<p><strong>Note from our team:</strong> " + escapeHtml(reviewerNote) + "</p>"
                : "";
        String html = "<p>Hi " + escapeHtml(app.getFullName()) + ",</p>"
                + "<p>Your application <strong>" + escapeHtml(app.getApplicationNumber()) + "</strong> "
                + "for <strong>" + escapeHtml(app.getPreferredDomain()) + "</strong> has been updated to status: "
                + "<strong>" + escapeHtml(status) + "</strong>.</p>"
                + noteHtml
                + "<p>Sign in to your Mavrista account to view full tracking details.</p>"
                + "<p>Regards,<br/>Mavrista Talent &amp; Internship Team</p>";

        app.setDecisionEmailStatus(dispatchEmail(app.getEmail(), subject, html, app.getApplicationNumber()));
        applicationRepository.save(app);
    }

    @Async
    public void sendVerificationEmail(String toEmail, String fullName, String rawToken) {
        String link = frontendBaseUrl + "/verify-email?token=" + rawToken;
        String html = "<p>Hi " + escapeHtml(fullName) + ",</p>"
                + "<p>Welcome to <strong>Mavrista Technologies</strong>. Please verify your email address to activate your account:</p>"
                + "<p><a href=\"" + escapeHtml(link) + "\">Verify My Account</a></p>"
                + "<p>This single-use link expires in 24 hours.</p>";
        String status = dispatchEmail(toEmail, "Verify Your Account — Mavrista Technologies", html, "VERIFY_EMAIL");
        if ("LOGGED_DEV".equals(status)) {
            logger.info("[DEV MAIL] Verification link for {}: {}", toEmail, link);
        }
    }

    @Async
    public void sendPasswordResetEmail(String toEmail, String fullName, String rawToken) {
        String link = frontendBaseUrl + "/reset-password?token=" + rawToken;
        String html = "<p>Hi " + escapeHtml(fullName) + ",</p>"
                + "<p>We received a request to reset your Mavrista account password.</p>"
                + "<p><a href=\"" + escapeHtml(link) + "\">Reset Password</a></p>"
                + "<p>This single-use link expires in 30 minutes. If you did not request this, you can safely ignore this email.</p>";
        String status = dispatchEmail(toEmail, "Password Reset Request — Mavrista Technologies", html, "PASSWORD_RESET");
        if ("LOGGED_DEV".equals(status)) {
            logger.info("[DEV MAIL] Password reset link for {}: {}", toEmail, link);
        }
    }

    private String dispatchEmail(String toEmail, String subject, String html, String refCode) {
        if (mailSender != null && smtpUsername != null && !smtpUsername.isBlank()
                && smtpPassword != null && !smtpPassword.isBlank()) {
            try {
                MimeMessage message = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
                helper.setFrom(smtpUsername.trim());
                helper.setTo(toEmail);
                helper.setSubject(subject);
                helper.setText(html, true);
                mailSender.send(message);
                return "SENT_SMTP";
            } catch (Exception e) {
                logger.error("SMTP email delivery failed for {} ({}): {}", refCode, toEmail, e.getMessage());
                if (errorMonitorService != null) {
                    errorMonitorService.recordSystemError("MAIL", "ERROR", "SMTP / " + refCode,
                            e.getClass().getSimpleName(), e.getMessage(), e, toEmail);
                }
                return "FAILED";
            }
        }

        if (gasWebhookUrl != null && !gasWebhookUrl.isBlank()) {
            try {
                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);

                Map<String, Object> body = Map.of(
                        "to", toEmail,
                        "subject", subject,
                        "html", html,
                        "refCode", refCode != null ? refCode : "",
                        "secret", gasWebhookSecret != null ? gasWebhookSecret.trim() : ""
                );

                RestTemplate restTemplate = new RestTemplate();
                var response = restTemplate.postForEntity(gasWebhookUrl.trim(), new HttpEntity<>(body, headers), String.class);
                if (response.getStatusCode().is2xxSuccessful() || response.getStatusCode().is3xxRedirection()) {
                    return "SENT_GAS";
                }
                logger.error("Google Apps Script mail webhook returned HTTP {} for {}", response.getStatusCode(), refCode);
                return "FAILED";
            } catch (Exception e) {
                logger.error("Google Apps Script mail webhook failed for {}: {}", refCode, e.getMessage());
                if (errorMonitorService != null) {
                    errorMonitorService.recordSystemError("MAIL", "ERROR", "GAS_WEBHOOK / " + refCode,
                            e.getClass().getSimpleName(), e.getMessage(), e, toEmail);
                }
                return "FAILED";
            }
        }

        if (resendApiKey != null && !resendApiKey.isBlank()) {
            try {
                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                headers.setBearerAuth(resendApiKey.trim());

                Map<String, Object> body = Map.of(
                        "from", fromEmail,
                        "to", List.of(toEmail),
                        "subject", subject,
                        "html", html
                );

                RestTemplate restTemplate = new RestTemplate();
                restTemplate.postForEntity("https://api.resend.com/emails", new HttpEntity<>(body, headers), String.class);
                return "SENT_RESEND";
            } catch (Exception e) {
                logger.error("Resend email failed for {}: {}", refCode, e.getMessage());
                if (errorMonitorService != null) {
                    errorMonitorService.recordSystemError("MAIL", "ERROR", "Resend / " + refCode,
                            e.getClass().getSimpleName(), e.getMessage(), e, toEmail);
                }
                return "FAILED";
            }
        }

        logger.info("No SMTP, Google Apps Script mail webhook, or Resend credentials configured. Logged email dispatch for {} ({})", refCode, toEmail);
        return "LOGGED_DEV";
    }

    private String escapeHtml(String raw) {
        if (raw == null) return "";
        return raw.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
