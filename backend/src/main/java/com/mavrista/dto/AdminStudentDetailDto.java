package com.mavrista.dto;

import com.mavrista.model.StudentProfile;
import java.util.List;

public class AdminStudentDetailDto {
    private StudentProfileDetailDto profile;
    private String internalNotes;
    private String reviewerNotes;
    private List<TaskSubmissionDto> recentSubmissions = List.of();
    private List<LoginHistoryDto> recentLogins = List.of();

    public static AdminStudentDetailDto from(
            StudentProfile entity,
            List<TaskSubmissionDto> submissions,
            List<LoginHistoryDto> logins) {
        AdminStudentDetailDto dto = new AdminStudentDetailDto();
        dto.profile = StudentProfileDetailDto.from(entity.getUser(), entity);
        dto.internalNotes = entity.getInternalNotes();
        dto.reviewerNotes = entity.getReviewerNotes();
        dto.recentSubmissions = submissions;
        dto.recentLogins = logins;
        return dto;
    }

    public StudentProfileDetailDto getProfile() { return profile; }
    public String getInternalNotes() { return internalNotes; }
    public String getReviewerNotes() { return reviewerNotes; }
    public List<TaskSubmissionDto> getRecentSubmissions() { return recentSubmissions; }
    public List<LoginHistoryDto> getRecentLogins() { return recentLogins; }
}
