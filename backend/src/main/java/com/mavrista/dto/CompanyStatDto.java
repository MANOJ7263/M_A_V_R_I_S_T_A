package com.mavrista.dto;

import com.mavrista.model.CompanyStat;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class CompanyStatDto {
    private String id;

    @NotBlank(message = "Label is required")
    @Size(max = 100)
    private String label;

    @NotBlank(message = "Value is required")
    @Size(max = 40)
    private String valueText;

    @Size(max = 140)
    private String helperText;

    private Integer displayOrder = 0;
    private boolean published = false;

    public static CompanyStatDto from(CompanyStat entity) {
        CompanyStatDto dto = new CompanyStatDto();
        dto.id = entity.getId();
        dto.label = entity.getLabel();
        dto.valueText = entity.getValueText();
        dto.helperText = entity.getHelperText();
        dto.displayOrder = entity.getDisplayOrder();
        dto.published = entity.isPublished();
        return dto;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public String getValueText() { return valueText; }
    public void setValueText(String valueText) { this.valueText = valueText; }
    public String getHelperText() { return helperText; }
    public void setHelperText(String helperText) { this.helperText = helperText; }
    public Integer getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }
    public boolean isPublished() { return published; }
    public void setPublished(boolean published) { this.published = published; }
}
