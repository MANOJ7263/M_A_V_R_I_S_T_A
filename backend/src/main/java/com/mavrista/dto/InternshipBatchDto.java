package com.mavrista.dto;

import com.mavrista.model.InternshipBatch;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.time.LocalDate;

public class InternshipBatchDto {
    private String id;

    @NotBlank(message = "Batch code is required")
    private String batchCode;

    @NotBlank(message = "Batch name is required")
    private String name;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "End date is required")
    private LocalDate endDate;

    @Min(value = 1, message = "Max seats must be at least 1")
    private Integer maxSeats = 50;

    private Integer enrolledSeats = 0;
    private Integer availableSeats = 50;

    @Pattern(regexp = "UPCOMING|OPEN|CLOSED|IN_PROGRESS|COMPLETED", message = "Invalid batch status")
    private String status = "OPEN";

    private String coordinatorId;
    private String coordinatorName;

    public static InternshipBatchDto from(InternshipBatch b) {
        InternshipBatchDto dto = new InternshipBatchDto();
        dto.id = b.getId();
        dto.batchCode = b.getBatchCode();
        dto.name = b.getName();
        dto.startDate = b.getStartDate();
        dto.endDate = b.getEndDate();
        dto.maxSeats = b.getMaxSeats();
        dto.enrolledSeats = b.getEnrolledSeats();
        dto.availableSeats = Math.max(0, b.getMaxSeats() - b.getEnrolledSeats());
        dto.status = b.getStatus();
        if (b.getCoordinator() != null) {
            dto.coordinatorId = b.getCoordinator().getId();
            dto.coordinatorName = b.getCoordinator().getFirstName() + " " + b.getCoordinator().getLastName();
        }
        return dto;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getBatchCode() { return batchCode; }
    public void setBatchCode(String batchCode) { this.batchCode = batchCode; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    public Integer getMaxSeats() { return maxSeats; }
    public void setMaxSeats(Integer maxSeats) { this.maxSeats = maxSeats; }
    public Integer getEnrolledSeats() { return enrolledSeats; }
    public Integer getAvailableSeats() { return availableSeats; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCoordinatorId() { return coordinatorId; }
    public void setCoordinatorId(String coordinatorId) { this.coordinatorId = coordinatorId; }
    public String getCoordinatorName() { return coordinatorName; }
}
