package com.mavrista.service;

import com.mavrista.dto.AdminStudentDetailDto;
import com.mavrista.dto.AdminStudentEditRequest;
import com.mavrista.dto.LoginHistoryDto;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.StaffAssigneeDto;
import com.mavrista.dto.StudentProfileDetailDto;
import com.mavrista.dto.TaskSubmissionDto;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.InternshipBatch;
import com.mavrista.model.StudentProfile;
import com.mavrista.model.User;
import com.mavrista.repository.InternshipBatchRepository;
import com.mavrista.repository.LoginHistoryRepository;
import com.mavrista.repository.StudentProfileRepository;
import com.mavrista.repository.TaskSubmissionRepository;
import com.mavrista.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class AdminStudentsService {

    private static final Set<String> COORDINATOR_ROLES = Set.of(
            "ROLE_SUPER_ADMIN", "ROLE_ADMIN", "ROLE_TRAINER", "ROLE_INTERNSHIP_COORDINATOR", "ROLE_PROJECT_MANAGER"
    );

    @Autowired private StudentProfileRepository profileRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private InternshipBatchRepository batchRepository;
    @Autowired private TaskSubmissionRepository submissionRepository;
    @Autowired private LoginHistoryRepository loginHistoryRepository;
    @Autowired private RefreshTokenService refreshTokenService;
    @Autowired private FileStorageService fileStorageService;
    @Autowired private NotificationService notificationService;
    @Autowired private AuditService auditService;

    @Transactional(readOnly = true)
    public PageResponse<StudentProfileDetailDto> listStudents(String search, String batchId, String status, int page, int size) {
        String s = search != null && !search.isBlank() ? search.trim() : null;
        String b = batchId != null && !batchId.isBlank() && !"ALL".equalsIgnoreCase(batchId) ? batchId.trim() : null;
        String st = status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status) ? status.trim() : null;
        return PageResponse.from(
                profileRepository.searchAdminProfiles(s, b, st,
                                PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100),
                                        Sort.by(Sort.Direction.DESC, "createdAt")))
                        .map(p -> StudentProfileDetailDto.from(p.getUser(), p))
        );
    }

    @Transactional(readOnly = true)
    public AdminStudentDetailDto getStudentDetail(String profileId) {
        StudentProfile p = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        List<TaskSubmissionDto> subs = submissionRepository.findByStudentIdOrderBySubmittedAtDesc(p.getUser().getId())
                .stream().map(TaskSubmissionDto::from).toList();
        List<LoginHistoryDto> logins = loginHistoryRepository
                .findByUserIdOrderByCreatedAtDesc(p.getUser().getId(), PageRequest.of(0, 15))
                .getContent().stream().map(LoginHistoryDto::from).toList();
        return AdminStudentDetailDto.from(p, subs, logins);
    }

    @Transactional
    public AdminStudentDetailDto updateStudent(
            String profileId, AdminStudentEditRequest req, String actorEmail, String actorRoles, String ip) {
        StudentProfile p = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        if (notBlank(req.getInternshipDomain())) p.setInternshipDomain(req.getInternshipDomain().trim());
        if (notBlank(req.getInternshipDuration())) p.setInternshipDuration(req.getInternshipDuration().trim());
        if (notBlank(req.getApplicationStatus())) p.setApplicationStatus(req.getApplicationStatus().trim().toUpperCase(Locale.ROOT));
        if (notBlank(req.getCollegeName())) p.setCollegeName(req.getCollegeName().trim());
        if (notBlank(req.getDegree())) p.setDegree(req.getDegree().trim());
        if (notBlank(req.getBranchDepartment())) p.setBranchDepartment(req.getBranchDepartment().trim());
        if (req.getStartDate() != null) p.setStartDate(req.getStartDate());
        if (req.getEndDate() != null) p.setEndDate(req.getEndDate());
        if (req.getInternalNotes() != null) p.setInternalNotes(req.getInternalNotes().trim());
        if (req.getReviewerNotes() != null) p.setReviewerNotes(req.getReviewerNotes().trim());
        p.setReviewedAt(Instant.now());

        StudentProfile saved = profileRepository.save(p);
        auditService.log(actorEmail, actorRoles, "ADMIN_STUDENT_UPDATED", "StudentProfile", saved.getId(),
                saved.getUser().getEmail(), ip);
        return getStudentDetail(saved.getId());
    }

    @Transactional
    public AdminStudentDetailDto assignBatch(
            String profileId, String batchId, LocalDate startDate, LocalDate endDate,
            String actorEmail, String actorRoles, String ip) {
        StudentProfile p = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        InternshipBatch batch = batchRepository.findById(batchId)
                .filter(b -> !b.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Internship batch not found."));
        p.setAssignedBatch(batch);
        if (p.getInternshipCode() == null || p.getInternshipCode().isBlank()) {
            p.setInternshipCode("INT-" + LocalDate.now().getYear() + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 5).toUpperCase(Locale.ROOT));
        }
        p.setStartDate(startDate != null ? startDate : batch.getStartDate());
        p.setEndDate(endDate != null ? endDate : batch.getEndDate());
        if (batch.getCoordinator() != null && p.getAssignedCoordinator() == null) {
            p.setAssignedCoordinator(batch.getCoordinator());
        }
        p.setApplicationStatus("ONBOARDED");
        StudentProfile saved = profileRepository.save(p);

        notificationService.createNotification(
                saved.getUser(),
                "Batch Assigned: " + batch.getName(),
                "You have been assigned to cohort " + batch.getBatchCode() + ".",
                "INTERNSHIP",
                "/student/internship"
        );
        auditService.log(actorEmail, actorRoles, "STUDENT_BATCH_ASSIGNED", "StudentProfile", saved.getId(),
                batch.getBatchCode(), ip);
        return getStudentDetail(saved.getId());
    }

    @Transactional
    public AdminStudentDetailDto assignCoordinator(
            String profileId, String coordinatorId, String actorEmail, String actorRoles, String ip) {
        StudentProfile p = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        User coordinator = userRepository.findById(coordinatorId)
                .filter(User::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Coordinator account not found."));
        p.setAssignedCoordinator(coordinator);
        StudentProfile saved = profileRepository.save(p);

        notificationService.createNotification(
                saved.getUser(),
                "Coordinator Assigned",
                coordinator.getFirstName() + " " + coordinator.getLastName() + " is now your internship coordinator.",
                "INTERNSHIP",
                "/student/internship"
        );
        auditService.log(actorEmail, actorRoles, "STUDENT_COORDINATOR_ASSIGNED", "StudentProfile", saved.getId(),
                coordinator.getEmail(), ip);
        return getStudentDetail(saved.getId());
    }

    @Transactional
    public AdminStudentDetailDto setAccountActiveStatus(
            String profileId, boolean active, String actorEmail, String actorRoles, String ip) {
        StudentProfile p = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        User u = p.getUser();
        u.setActive(active);
        userRepository.save(u);
        if (!active) {
            refreshTokenService.revokeAllForUser(u);
        }
        auditService.log(actorEmail, actorRoles, active ? "STUDENT_ACCOUNT_ACTIVATED" : "STUDENT_ACCOUNT_DEACTIVATED",
                "User", u.getId(), u.getEmail(), ip);
        return getStudentDetail(p.getId());
    }

    @Transactional(readOnly = true)
    public List<StaffAssigneeDto> listCoordinators() {
        return userRepository.findDistinctByRolesNameInAndActiveTrue(COORDINATOR_ROLES)
                .stream().map(StaffAssigneeDto::from).toList();
    }

    @Transactional(readOnly = true)
    public ApplicationCenterService.FileDownloadPayload loadStudentFile(String profileId, String kind) {
        StudentProfile p = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        String path = "picture".equalsIgnoreCase(kind) ? p.getProfilePicturePath() : p.getResumePath();
        Resource res = fileStorageService.loadStoredFile(path);
        String name = path.contains("/") ? path.substring(path.lastIndexOf('/') + 1) : path;
        return new ApplicationCenterService.FileDownloadPayload(res, name);
    }

    private boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }
}
