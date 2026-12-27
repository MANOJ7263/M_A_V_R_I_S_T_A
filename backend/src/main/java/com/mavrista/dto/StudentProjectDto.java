package com.mavrista.dto;

import java.util.List;

public record StudentProjectDto(
        String id,
        String title,
        String slug,
        String category,
        String description,
        String overview,
        String functionalModules,
        String documentation,
        String techStack,
        int totalTasks,
        int completedTasks,
        int progressPercent,
        String status,
        List<StudentTaskDto> tasks
) {}
