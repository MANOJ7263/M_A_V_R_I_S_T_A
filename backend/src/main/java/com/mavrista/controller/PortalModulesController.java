package com.mavrista.controller;

import com.mavrista.dto.MessageResponse;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.College;
import com.mavrista.model.InternshipBatch;
import com.mavrista.model.IssuedDocument;
import com.mavrista.model.PaymentTransaction;
import com.mavrista.model.User;
import com.mavrista.repository.CollegeRepository;
import com.mavrista.repository.InternshipBatchRepository;
import com.mavrista.repository.IssuedDocumentRepository;
import com.mavrista.repository.PaymentTransactionRepository;
import com.mavrista.repository.UserRepository;
import com.mavrista.service.AuditService;
import com.mavrista.service.NotificationService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/portal")
@PreAuthorize("isAuthenticated()")
public class PortalModulesController {

    public record DocumentRowDto(
            String id,
            String studentEmail,
            String studentName,
            String batchName,
            String documentType,
            String documentNumber,
            String verificationCode,
            String title,
            String issuedByEmail,
            Instant issuedAt,
            boolean revoked
    ) {
        static DocumentRowDto from(IssuedDocument d) {
            return new DocumentRowDto(
                    d.getId(),
                    d.getStudent() != null ? d.getStudent().getEmail() : "",
                    d.getStudent() != null ? (d.getStudent().getFirstName() + " " + d.getStudent().getLastName()).trim() : "",
                    d.getBatch() != null ? d.getBatch().getName() : null,
                    d.getDocumentType(),
                    d.getDocumentNumber(),
                    d.getVerificationCode(),
                    d.getTitle(),
                    d.getIssuedByEmail(),
                    d.getIssuedAt(),
                    d.isRevoked()
            );
        }
    }

    public record CollegeRowDto(
            String id, String name, String code, String city, String state,
            String tpoName, String tpoEmail, String tpoPhone, String mouStatus, Instant createdAt
    ) {
        static CollegeRowDto from(College c) {
            return new CollegeRowDto(
                    c.getId(), c.getName(), c.getCode(), c.getCity(), c.getState(),
                    c.getTpoName(), c.getTpoEmail(), c.getTpoPhone(), c.getMouStatus(), c.getCreatedAt()
            );
        }
    }

    public record PaymentRowDto(
            String id, String studentEmail, String studentName, String batchName,
            BigDecimal amountInr, String currency, String gateway, String razorpayOrderId,
            String status, String purpose, Instant createdAt
    ) {
        static PaymentRowDto from(PaymentTransaction p) {
            return new PaymentRowDto(
                    p.getId(),
                    p.getStudent() != null ? p.getStudent().getEmail() : "",
                    p.getStudent() != null ? (p.getStudent().getFirstName() + " " + p.getStudent().getLastName()).trim() : "",
                    p.getBatch() != null ? p.getBatch().getName() : null,
                    p.getAmountInr(), p.getCurrency(), p.getGateway(), p.getRazorpayOrderId(),
                    p.getStatus(), p.getPurpose(), p.getCreatedAt()
            );
        }
    }

    @Autowired private IssuedDocumentRepository documentRepository;
    @Autowired private CollegeRepository collegeRepository;
    @Autowired private PaymentTransactionRepository paymentRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private InternshipBatchRepository batchRepository;
    @Autowired private NotificationService notificationService;
    @Autowired private AuditService auditService;

    // ── Documents & Certificates ──

    @GetMapping("/documents")
    public ResponseEntity<List<DocumentRowDto>> listDocuments(Authentication auth) {
        boolean canIssue = hasAny(auth, "PERM_DOCUMENT_ISSUE", "ROLE_SUPER_ADMIN", "ROLE_TRAINER", "ROLE_ADMIN");
        if (canIssue) {
            return ResponseEntity.ok(documentRepository.findAll().stream()
                    .sorted((a, b) -> b.getIssuedAt().compareTo(a.getIssuedAt()))
                    .map(DocumentRowDto::from)
                    .toList());
        }
        User me = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return ResponseEntity.ok(documentRepository.findByStudentIdOrderByIssuedAtDesc(me.getId()).stream()
                .map(DocumentRowDto::from)
                .toList());
    }

    @PostMapping("/documents")
    @PreAuthorize("hasAuthority('PERM_DOCUMENT_ISSUE') or hasRole('ROLE_SUPER_ADMIN') or hasRole('ROLE_TRAINER')")
    public ResponseEntity<DocumentRowDto> issueDocument(
            @RequestBody Map<String, String> body,
            Authentication auth,
            HttpServletRequest httpReq) {
        String studentEmail = trimToNull(body.get("studentEmail"));
        String docType = trimToNull(body.get("documentType"));
        String title = trimToNull(body.get("title"));
        String batchId = trimToNull(body.get("batchId"));

        if (studentEmail == null || docType == null || title == null) {
            throw new BadRequestException("Student email, document type, and title are required.");
        }
        User student = userRepository.findByEmail(studentEmail.toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ResourceNotFoundException("No user found with email: " + studentEmail));
        InternshipBatch batch = batchId != null ? batchRepository.findById(batchId).orElse(null) : null;

        String upperType = docType.toUpperCase(Locale.ROOT);
        if (!Set.of("OFFER_LETTER", "ID_CARD", "CERTIFICATE").contains(upperType)) {
            throw new BadRequestException("documentType must be OFFER_LETTER, ID_CARD, or CERTIFICATE.");
        }
        String prefix = switch (upperType) {
            case "OFFER_LETTER" -> "MV-OFR-";
            case "ID_CARD" -> "MV-IDC-";
            default -> "MV-CERT-";
        };
        String suffix = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-"
                + UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase(Locale.ROOT);

        IssuedDocument doc = new IssuedDocument();
        doc.setStudent(student);
        doc.setBatch(batch);
        doc.setDocumentType(upperType);
        doc.setDocumentNumber(prefix + suffix);
        doc.setVerificationCode("VER-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase(Locale.ROOT));
        doc.setTitle(title);
        doc.setIssuedByEmail(auth.getName());
        IssuedDocument saved = documentRepository.save(doc);

        notificationService.createNotification(student, "Document Issued: " + title,
                "Document " + saved.getDocumentNumber() + " is now available in your portal.", "DOCUMENT", "/student/documents");
        auditService.log(auth.getName(), actorRoles(auth), "DOCUMENT_ISSUED", "IssuedDocument", saved.getId(),
                saved.getDocumentNumber() + " -> " + student.getEmail(), AuditService.extractIp(httpReq));
        return ResponseEntity.status(HttpStatus.CREATED).body(DocumentRowDto.from(saved));
    }

    @PatchMapping("/documents/{id}/revoke")
    @PreAuthorize("hasAuthority('PERM_DOCUMENT_ISSUE') or hasRole('ROLE_SUPER_ADMIN') or hasRole('ROLE_TRAINER')")
    public ResponseEntity<DocumentRowDto> toggleRevoke(
            @PathVariable String id,
            @RequestBody Map<String, Boolean> body,
            Authentication auth,
            HttpServletRequest httpReq) {
        IssuedDocument doc = documentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found."));
        doc.setRevoked(Boolean.TRUE.equals(body.get("revoked")));
        IssuedDocument saved = documentRepository.save(doc);
        auditService.log(auth.getName(), actorRoles(auth), "DOCUMENT_REVOKE_TOGGLED", "IssuedDocument", saved.getId(),
                "revoked=" + saved.isRevoked(), AuditService.extractIp(httpReq));
        return ResponseEntity.ok(DocumentRowDto.from(saved));
    }

    // ── Partner Colleges ──

    @GetMapping("/colleges")
    @PreAuthorize("hasAuthority('PERM_COLLEGE_MANAGE') or hasRole('ROLE_SUPER_ADMIN') or hasRole('ROLE_TRAINER') or hasRole('ROLE_COLLEGE_ADMIN')")
    public ResponseEntity<List<CollegeRowDto>> listColleges() {
        return ResponseEntity.ok(collegeRepository.findAll().stream()
                .filter(c -> !c.isArchived())
                .map(CollegeRowDto::from)
                .toList());
    }

    @PostMapping("/colleges")
    @PreAuthorize("hasAuthority('PERM_COLLEGE_MANAGE') or hasRole('ROLE_SUPER_ADMIN') or hasRole('ROLE_TRAINER')")
    public ResponseEntity<CollegeRowDto> createCollege(
            @RequestBody Map<String, String> body,
            Authentication auth,
            HttpServletRequest httpReq) {
        String name = trimToNull(body.get("name"));
        String code = trimToNull(body.get("code"));
        String city = trimToNull(body.get("city"));
        String state = trimToNull(body.get("state"));
        if (name == null || code == null || city == null || state == null) {
            throw new BadRequestException("College name, code, city, and state are required.");
        }
        College c = new College();
        c.setName(name);
        c.setCode(code.toUpperCase(Locale.ROOT));
        c.setCity(city);
        c.setState(state);
        c.setTpoName(trimToNull(body.get("tpoName")));
        c.setTpoEmail(trimToNull(body.get("tpoEmail")));
        c.setTpoPhone(trimToNull(body.get("tpoPhone")));
        String mou = trimToNull(body.get("mouStatus"));
        c.setMouStatus(mou != null && Set.of("PENDING", "ACTIVE", "EXPIRED").contains(mou.toUpperCase(Locale.ROOT))
                ? mou.toUpperCase(Locale.ROOT) : "PENDING");
        College saved = collegeRepository.save(c);
        auditService.log(auth.getName(), actorRoles(auth), "COLLEGE_CREATED", "College", saved.getId(), saved.getName(), AuditService.extractIp(httpReq));
        return ResponseEntity.status(HttpStatus.CREATED).body(CollegeRowDto.from(saved));
    }

    @PatchMapping("/colleges/{id}/mou-status")
    @PreAuthorize("hasAuthority('PERM_COLLEGE_MANAGE') or hasRole('ROLE_SUPER_ADMIN') or hasRole('ROLE_TRAINER')")
    public ResponseEntity<CollegeRowDto> updateMouStatus(@PathVariable String id, @RequestBody Map<String, String> body) {
        College c = collegeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("College not found."));
        String st = trimToNull(body.get("mouStatus"));
        if (st == null || !Set.of("PENDING", "ACTIVE", "EXPIRED").contains(st.toUpperCase(Locale.ROOT))) {
            throw new BadRequestException("mouStatus must be PENDING, ACTIVE, or EXPIRED.");
        }
        c.setMouStatus(st.toUpperCase(Locale.ROOT));
        return ResponseEntity.ok(CollegeRowDto.from(collegeRepository.save(c)));
    }

    @DeleteMapping("/colleges/{id}")
    @PreAuthorize("hasAuthority('PERM_COLLEGE_MANAGE') or hasRole('ROLE_SUPER_ADMIN') or hasRole('ROLE_TRAINER')")
    public ResponseEntity<MessageResponse> archiveCollege(@PathVariable String id) {
        College c = collegeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("College not found."));
        c.setArchived(true);
        collegeRepository.save(c);
        return ResponseEntity.ok(new MessageResponse("College archived."));
    }

    // ── Payments & Invoices ──

    @GetMapping("/payments")
    public ResponseEntity<List<PaymentRowDto>> listPayments(Authentication auth) {
        boolean canManage = hasAny(auth, "PERM_PAYMENT_MANAGE", "ROLE_SUPER_ADMIN", "ROLE_ADMIN");
        if (canManage) {
            return ResponseEntity.ok(paymentRepository.findAll().stream()
                    .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                    .map(PaymentRowDto::from)
                    .toList());
        }
        User me = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return ResponseEntity.ok(paymentRepository.findAll().stream()
                .filter(p -> p.getStudent() != null && me.getId().equals(p.getStudent().getId()))
                .map(PaymentRowDto::from)
                .toList());
    }

    @PostMapping("/payments")
    @PreAuthorize("hasAuthority('PERM_PAYMENT_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
    public ResponseEntity<PaymentRowDto> createPayment(@RequestBody Map<String, String> body) {
        String email = trimToNull(body.get("studentEmail"));
        String amountStr = trimToNull(body.get("amountInr"));
        String purpose = trimToNull(body.get("purpose"));
        if (email == null || amountStr == null) {
            throw new BadRequestException("studentEmail and amountInr are required.");
        }
        User student = userRepository.findByEmail(email.toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ResourceNotFoundException("No user found with email: " + email));
        PaymentTransaction tx = new PaymentTransaction();
        tx.setStudent(student);
        tx.setAmountInr(new BigDecimal(amountStr));
        tx.setGateway("MANUAL");
        tx.setPurpose(purpose != null ? purpose : "Training / Certification Fee");
        tx.setStatus("CREATED");
        return ResponseEntity.status(HttpStatus.CREATED).body(PaymentRowDto.from(paymentRepository.save(tx)));
    }

    @PatchMapping("/payments/{id}/status")
    @PreAuthorize("hasAuthority('PERM_PAYMENT_MANAGE') or hasRole('ROLE_SUPER_ADMIN')")
    public ResponseEntity<PaymentRowDto> updatePaymentStatus(@PathVariable String id, @RequestBody Map<String, String> body) {
        PaymentTransaction tx = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found."));
        String st = trimToNull(body.get("status"));
        if (st == null || !Set.of("CREATED", "PAID", "FAILED", "REFUNDED").contains(st.toUpperCase(Locale.ROOT))) {
            throw new BadRequestException("Invalid payment status.");
        }
        tx.setStatus(st.toUpperCase(Locale.ROOT));
        return ResponseEntity.ok(PaymentRowDto.from(paymentRepository.save(tx)));
    }

    private boolean hasAny(Authentication auth, String... authorities) {
        if (auth == null || auth.getAuthorities() == null) return false;
        Set<String> set = auth.getAuthorities().stream().map(GrantedAuthority::getAuthority).collect(Collectors.toSet());
        for (String a : authorities) {
            if (set.contains(a)) return true;
        }
        return false;
    }

    private String actorRoles(Authentication auth) {
        if (auth == null || auth.getAuthorities() == null) return "";
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(a -> a.startsWith("ROLE_"))
                .collect(Collectors.joining(","));
    }

    private String trimToNull(String val) {
        if (val == null || val.isBlank()) return null;
        return val.trim();
    }
}
