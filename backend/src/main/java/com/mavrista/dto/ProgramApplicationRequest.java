package com.mavrista.dto;

import jakarta.validation.constraints.NotBlank;

public class ProgramApplicationRequest {
    private String batchId;

    @NotBlank(message = "Please select a program duration")
    private String selectedDuration;

    private String collegeName;
    private String phoneNumber;
    private String statementOfPurpose;

    public String getBatchId() { return batchId; }
    public void setBatchId(String batchId) { this.batchId = batchId; }
    public String getSelectedDuration() { return selectedDuration; }
    public void setSelectedDuration(String selectedDuration) { this.selectedDuration = selectedDuration; }
    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }
    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
    public String getStatementOfPurpose() { return statementOfPurpose; }
    public void setStatementOfPurpose(String statementOfPurpose) { this.statementOfPurpose = statementOfPurpose; }
}
