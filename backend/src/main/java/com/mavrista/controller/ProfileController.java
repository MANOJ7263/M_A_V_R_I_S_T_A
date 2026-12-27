package com.mavrista.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mavrista.dto.MessageResponse;
import com.mavrista.dto.ProfileRequest;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.StudentProfile;
import com.mavrista.model.User;
import com.mavrista.repository.StudentProfileRepository;
import com.mavrista.repository.UserRepository;
import com.mavrista.security.UserDetailsImpl;
import com.mavrista.service.AuditService;
import com.mavrista.service.FileStorageService;
import com.mavrista.service.GoogleSheetsSyncService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/profiles")
public class ProfileController {

    @Autowired
    private StudentProfileRepository studentProfileRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private GoogleSheetsSyncService googleSheetsSyncService;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private Validator validator;

    @Autowired
    private AuditService auditService;

    @PostMapping("/complete")
    public ResponseEntity<MessageResponse> completeProfile(
            @AuthenticationPrincipal UserDetailsImpl currentUser,
            @RequestParam("profile") String profileJson,
            @RequestParam("resume") MultipartFile resume,
            @RequestParam("linkedinScreenshot") MultipartFile linkedinScreenshot,
            @RequestParam("instagramScreenshot") MultipartFile instagramScreenshot,
            @RequestParam("whatsappScreenshot") MultipartFile whatsappScreenshot,
            HttpServletRequest httpRequest) {

        User user = userRepository.findByEmail(currentUser.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("Logged-in user not found."));

        ProfileRequest req;
        try {
            req = objectMapper.readValue(profileJson, ProfileRequest.class);
        } catch (JsonProcessingException e) {
            throw new BadRequestException("Invalid profile JSON payload.");
        }

        Set<ConstraintViolation<ProfileRequest>> violations = validator.validate(req);
        if (!violations.isEmpty()) {
            String message = violations.stream()
                    .map(ConstraintViolation::getMessage)
                    .collect(Collectors.joining("; "));
            throw new BadRequestException(message);
        }

        LocalDate parsedDob;
        try {
            parsedDob = LocalDate.parse(req.getDob(), DateTimeFormatter.ISO_LOCAL_DATE);
        } catch (DateTimeParseException e) {
            throw new BadRequestException("Date of birth must be in YYYY-MM-DD format.");
        }

        StudentProfile profile = studentProfileRepository.findByUserId(user.getId())
                .orElse(new StudentProfile());

        profile.setUser(user);
        profile.setCollege(user.getCollege());
        profile.setMobileNumber(req.getMobileNumber());
        profile.setWhatsappNumber(req.getWhatsappNumber());
        profile.setGender(req.getGender());
        profile.setDob(parsedDob);
        profile.setCity(req.getCity());
        profile.setState(req.getState());

        // Academic
        profile.setCollegeName(req.getCollegeName());
        profile.setUniversity(req.getUniversity());
        profile.setDegree(req.getDegree());
        profile.setBranchDepartment(req.getBranchDepartment());
        profile.setExpectedGraduationYear(req.getExpectedGraduationYear());
        profile.setCurrentYearOfStudy(req.getCurrentYearOfStudy());

        // Domain
        profile.setAreasOfInterest(req.getAreasOfInterest());
        profile.setLanguagesKnown(req.getLanguagesKnown());
        profile.setSkillLevel(req.getSkillLevel());
        profile.setHadPastInternship(req.getHadPastInternship());
        profile.setPastInternshipDetails(req.getPastInternshipDetails());
        profile.setInternshipDomain(req.getInternshipDomain());
        profile.setInternshipDuration(req.getInternshipDuration());
        profile.setHasDomainProjects(req.getHasDomainProjects());
        profile.setProjectDetails(req.getProjectDetails());

        // Social links
        profile.setLinkedinUrl(req.getLinkedinUrl());
        profile.setGithubUrl(req.getGithubUrl());
        profile.setPortfolioUrl(req.getPortfolioUrl());

        // Extra
        profile.setExpectations(req.getExpectations());
        profile.setPreferredCommunication(req.getPreferredCommunication());
        profile.setReferralSource(req.getReferralSource());
        profile.setDeclarationAccepted(req.getDeclarationAccepted());
        if (profile.getApplicationStatus() == null || profile.getApplicationStatus().isBlank()) {
            profile.setApplicationStatus("UNDER_REVIEW");
        }

        // Store validated files
        profile.setResumePath(fileStorageService.storeFile(resume, "resumes", user.getId()));
        profile.setLinkedinScreenshotPath(fileStorageService.storeFile(linkedinScreenshot, "screenshots/linkedin", user.getId()));
        profile.setInstagramScreenshotPath(fileStorageService.storeFile(instagramScreenshot, "screenshots/instagram", user.getId()));
        profile.setWhatsappScreenshotPath(fileStorageService.storeFile(whatsappScreenshot, "screenshots/whatsapp", user.getId()));

        StudentProfile saved = studentProfileRepository.save(profile);

        auditService.log(
                user.getEmail(),
                String.join(",", currentUser.getRoleNames()),
                "PROFILE_SUBMITTED",
                "StudentProfile",
                saved.getId(),
                "Domain: " + saved.getInternshipDomain(),
                AuditService.extractIp(httpRequest)
        );

        googleSheetsSyncService.syncProfile(saved.getId());

        return ResponseEntity.ok(new MessageResponse("Profile completed and application submitted successfully!"));
    }

    @GetMapping("/my-profile")
    public ResponseEntity<StudentProfile> getMyProfile(@AuthenticationPrincipal UserDetailsImpl currentUser) {
        User user = userRepository.findByEmail(currentUser.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("Logged-in user not found."));

        StudentProfile profile = studentProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Profile not completed yet."));

        return ResponseEntity.ok(profile);
    }
}
