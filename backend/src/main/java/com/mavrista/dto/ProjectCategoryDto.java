package com.mavrista.dto;

import com.mavrista.model.ProjectCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ProjectCategoryDto {
    private String id;

    @NotBlank(message = "Category name is required")
    @Size(max = 100)
    private String name;

    @Size(max = 120)
    private String slug;

    @Size(max = 300)
    private String description;

    private int displayOrder = 0;
    private boolean active = true;

    public static ProjectCategoryDto from(ProjectCategory entity) {
        ProjectCategoryDto dto = new ProjectCategoryDto();
        dto.id = entity.getId();
        dto.name = entity.getName();
        dto.slug = entity.getSlug();
        dto.description = entity.getDescription();
        dto.displayOrder = entity.getDisplayOrder();
        dto.active = entity.isActive();
        return dto;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
