package com.mavrista.controller;

import com.mavrista.dto.ProjectCategoryDto;
import com.mavrista.dto.ProjectPortfolioPayloadDto;
import com.mavrista.dto.ShowcaseProjectDetailDto;
import com.mavrista.service.ProjectShowcaseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicProjectsController {

    @Autowired
    private ProjectShowcaseService showcaseService;

    @GetMapping("/portfolio")
    public ResponseEntity<ProjectPortfolioPayloadDto> getPublicPortfolio() {
        return ResponseEntity.ok(showcaseService.getPublicPortfolio());
    }

    @GetMapping("/projects/{slug}")
    public ResponseEntity<ShowcaseProjectDetailDto> getPublicProjectBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(showcaseService.getPublicProjectBySlug(slug));
    }

    @GetMapping("/project-categories")
    public ResponseEntity<List<ProjectCategoryDto>> listPublicCategories() {
        return ResponseEntity.ok(showcaseService.listPublicCategories());
    }
}
