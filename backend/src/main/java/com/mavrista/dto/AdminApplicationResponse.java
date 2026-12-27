package com.mavrista.dto;

import com.mavrista.model.ApplicationSubmission;

public class AdminApplicationResponse extends ApplicationSubmissionResponse {
    private String internalNotes;
    private String assignedReviewerId;
    private String assignedReviewerName;
    private String assignedReviewerEmail;
    private String decisionEmailStatus;

    public static AdminApplicationResponse fromAdmin(ApplicationSubmission e) {
        AdminApplicationResponse r = new AdminApplicationResponse();
        populateCommon(e, r);
        r.internalNotes = e.getInternalNotes();
        r.decisionEmailStatus = e.getDecisionEmailStatus();
        if (e.getAssignedReviewer() != null) {
            r.assignedReviewerId = e.getAssignedReviewer().getId();
            r.assignedReviewerName = (e.getAssignedReviewer().getFirstName() + " " + e.getAssignedReviewer().getLastName()).trim();
            r.assignedReviewerEmail = e.getAssignedReviewer().getEmail();
        }
        return r;
    }

    public String getInternalNotes() { return internalNotes; }
    public String getAssignedReviewerId() { return assignedReviewerId; }
    public String getAssignedReviewerName() { return assignedReviewerName; }
    public String getAssignedReviewerEmail() { return assignedReviewerEmail; }
    public String getDecisionEmailStatus() { return decisionEmailStatus; }
}
