package com.mavrista.dto;

import com.mavrista.model.TrainingModule;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class TrainingModuleDto {
    private String id;

    @Min(1)
    private Integer moduleOrder = 1;

    @NotBlank(message = "Module title is required")
    @Size(max = 160)
    private String title;

    @Size(max = 60)
    private String durationLabel;

    @NotBlank(message = "Module topics are required")
    private String topics;

    public static TrainingModuleDto from(TrainingModule m) {
        TrainingModuleDto dto = new TrainingModuleDto();
        dto.id = m.getId();
        dto.moduleOrder = m.getModuleOrder();
        dto.title = m.getTitle();
        dto.durationLabel = m.getDurationLabel();
        dto.topics = m.getTopics();
        return dto;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public Integer getModuleOrder() { return moduleOrder; }
    public void setModuleOrder(Integer moduleOrder) { this.moduleOrder = moduleOrder; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDurationLabel() { return durationLabel; }
    public void setDurationLabel(String durationLabel) { this.durationLabel = durationLabel; }
    public String getTopics() { return topics; }
    public void setTopics(String topics) { this.topics = topics; }
}
