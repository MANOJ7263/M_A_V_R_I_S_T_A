package com.mavrista.service;

import com.mavrista.model.StudentProfile;
import com.mavrista.repository.StudentProfileRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.HashMap;
import java.util.Map;

@Service
public class GoogleSheetsSyncService {
    private static final Logger logger = LoggerFactory.getLogger(GoogleSheetsSyncService.class);

    @Value("${app.google-sheets.webhook-url:}")
    private String webhookUrl;

    @Autowired
    private StudentProfileRepository studentProfileRepository;

    @Async
    public void syncProfile(String profileId) {
        StudentProfile profile = studentProfileRepository.findById(profileId).orElse(null);
        if (profile == null) {
            return;
        }

        if (webhookUrl == null || webhookUrl.trim().isEmpty()) {
            logger.warn("Google Sheets Webhook URL is not configured. Skipping sync for profile {}", profileId);
            profile.setSheetSynced(false);
            profile.setSheetSyncError("Webhook URL not configured");
            studentProfileRepository.save(profile);
            return;
        }

        logger.info("Initiating Google Sheets synchronization for student profile: {}", profile.getUser().getEmail());

        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("userId", profile.getUser().getId());
            payload.put("email", profile.getUser().getEmail());
            payload.put("firstName", profile.getUser().getFirstName());
            payload.put("lastName", profile.getUser().getLastName());

            payload.put("mobileNumber", profile.getMobileNumber());
            payload.put("whatsappNumber", profile.getWhatsappNumber());
            payload.put("gender", profile.getGender());
            payload.put("dob", profile.getDob().toString());
            payload.put("city", profile.getCity());
            payload.put("state", profile.getState());

            payload.put("collegeName", profile.getCollegeName());
            payload.put("university", profile.getUniversity());
            payload.put("degree", profile.getDegree());
            payload.put("branchDepartment", profile.getBranchDepartment());
            payload.put("expectedGraduationYear", profile.getExpectedGraduationYear());
            payload.put("currentYearOfStudy", profile.getCurrentYearOfStudy());

            payload.put("areasOfInterest", profile.getAreasOfInterest());
            payload.put("languagesKnown", profile.getLanguagesKnown());
            payload.put("skillLevel", profile.getSkillLevel());
            payload.put("hadPastInternship", profile.getHadPastInternship());
            payload.put("pastInternshipDetails", profile.getPastInternshipDetails());
            payload.put("internshipDomain", profile.getInternshipDomain());
            payload.put("internshipDuration", profile.getInternshipDuration());
            payload.put("hasDomainProjects", profile.getHasDomainProjects());
            payload.put("projectDetails", profile.getProjectDetails());

            payload.put("linkedinUrl", profile.getLinkedinUrl());
            payload.put("githubUrl", profile.getGithubUrl());
            payload.put("portfolioUrl", profile.getPortfolioUrl());
            payload.put("resumePath", profile.getResumePath());

            payload.put("expectations", profile.getExpectations());
            payload.put("preferredCommunication", profile.getPreferredCommunication());
            payload.put("referralSource", profile.getReferralSource());

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(payload, headers);
            RestTemplate restTemplate = new RestTemplate();
            ResponseEntity<String> response = restTemplate.postForEntity(webhookUrl, requestEntity, String.class);

            profile.setSheetSynced(response.getStatusCode().is2xxSuccessful());
            profile.setSheetSyncError(null);
            studentProfileRepository.save(profile);

            logger.info("Google Sheets synchronization completed. Status: {}", response.getStatusCode());
        } catch (Exception e) {
            logger.error("Failed to sync profile {} to Google Sheets: {}", profileId, e.getMessage());
            profile.setSheetSynced(false);
            String msg = e.getMessage() != null ? e.getMessage() : "Unknown error";
            profile.setSheetSyncError(msg.length() > 480 ? msg.substring(0, 480) : msg);
            studentProfileRepository.save(profile);
        }
    }
}
