package com.mavrista.service;

import com.mavrista.dto.ApplicationSubmissionRequest;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.ApplicationSubmission;
import com.mavrista.model.User;
import com.mavrista.repository.ApplicationSubmissionRepository;
import com.mavrista.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ApplicationCenterServiceTest {

    @Mock
    private ApplicationSubmissionRepository applicationRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private FileStorageService fileStorageService;

    @Mock
    private NotificationService notificationService;

    @Mock
    private EmailService emailService;

    @Mock
    private AuditService auditService;

    @InjectMocks
    private ApplicationCenterService service;

    @Test
    void rejectsEmailOwnershipMismatch() {
        User user = new User("owner@mavrista.local", "hash", "Owner", "User");
        when(userRepository.findByEmail("owner@mavrista.local")).thenReturn(Optional.of(user));

        ApplicationSubmissionRequest req = baseStudentRequest();
        req.setEmail("someoneelse@example.com");

        assertThrows(BadRequestException.class, () ->
                service.createApplication(req, null, null, "owner@mavrista.local", "ROLE_STUDENT", "127.0.0.1"));
    }

    @Test
    void preventsDuplicateActiveApplicationForSamePathwayAndDomain() {
        User user = new User("student@mavrista.local", "hash", "Student", "One");
        when(userRepository.findByEmail("student@mavrista.local")).thenReturn(Optional.of(user));
        when(fileStorageService.storeFile(any(), eq("resumes"), any())).thenReturn("resumes/r1.pdf");
        when(applicationRepository.existsByApplicantUserIdAndPathwayAndPreferredDomainIgnoreCaseAndStatusIn(
                any(), eq("STUDENT_INTERNSHIP"), eq("Java Development"), any(List.class)))
                .thenReturn(true);

        ApplicationSubmissionRequest req = baseStudentRequest();
        MockMultipartFile resume = new MockMultipartFile("resume", "cv.pdf", "application/pdf", new byte[]{1, 2, 3});

        assertThrows(BadRequestException.class, () ->
                service.createApplication(req, resume, null, "student@mavrista.local", "ROLE_STUDENT", "127.0.0.1"));
    }

    @Test
    void trackingIsStrictlyScopedToAuthenticatedApplicant() {
        User user = new User("student@mavrista.local", "hash", "Student", "One");
        when(userRepository.findByEmail("student@mavrista.local")).thenReturn(Optional.of(user));
        when(applicationRepository.findByApplicationNumberAndApplicantUserId("APP-OTHER-999", user.getId()))
                .thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () ->
                service.trackMyApplication("APP-OTHER-999", "student@mavrista.local"));
    }

    @Test
    void csvExportNeutralizesSpreadsheetFormulaInjection() {
        ApplicationSubmission app = new ApplicationSubmission();
        app.setApplicationNumber("APP-20261224-ABC123");
        app.setPathway("STUDENT_INTERNSHIP");
        app.setStatus("SUBMITTED");
        app.setFullName("=cmd|' /C calc'!A0");
        app.setEmail("a@b.com");
        app.setMobileNumber("+919999999999");
        app.setCurrentLocation("Chennai");
        app.setPreferredDomain("Java Development");

        when(applicationRepository.findAllForExport(null, null, null, null)).thenReturn(List.of(app));

        String csv = service.exportAdminApplicationsCsv(null, null, null, null);
        assertTrue(csv.contains("\"'=cmd|' /C calc'!A0\""));
        assertFalse(csv.contains("\"=cmd|"));
    }

    private ApplicationSubmissionRequest baseStudentRequest() {
        ApplicationSubmissionRequest req = new ApplicationSubmissionRequest();
        req.setPathway("STUDENT_INTERNSHIP");
        req.setSaveAsDraft(false);
        req.setFullName("Student One");
        req.setEmail("student@mavrista.local");
        req.setMobileNumber("+91 9876543210");
        req.setCurrentLocation("Chennai");
        req.setCollegeName("Anna University");
        req.setDegree("B.E");
        req.setDepartment("CSE");
        req.setGraduationYear(2027);
        req.setAcademicStatus("Pursuing");
        req.setPreferredDomain("Java Development");
        req.setTermsAccepted(true);
        req.setPrivacyConsent(true);
        req.setAccuracyConfirmed(true);
        return req;
    }
}
