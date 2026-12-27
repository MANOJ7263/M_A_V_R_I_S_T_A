package com.mavrista.dto;

import java.util.List;

public record ProjectPortfolioPayloadDto(
        List<ProjectCategoryDto> categories,
        List<ShowcaseProjectDto> projects
) {
}
