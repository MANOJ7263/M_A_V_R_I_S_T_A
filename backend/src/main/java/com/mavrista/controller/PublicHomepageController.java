package com.mavrista.controller;

import com.mavrista.dto.HomepagePayloadDto;
import com.mavrista.dto.ShowcaseProjectDto;
import com.mavrista.service.HomepageCmsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicHomepageController {

    @Autowired
    private HomepageCmsService cmsService;

    @GetMapping("/homepage")
    public ResponseEntity<HomepagePayloadDto> getHomepage() {
        return ResponseEntity.ok(cmsService.getPublicHomepageData());
    }

    @GetMapping("/projects")
    public ResponseEntity<List<ShowcaseProjectDto>> listProjects() {
        return ResponseEntity.ok(cmsService.listAllPublicProjects());
    }
}
