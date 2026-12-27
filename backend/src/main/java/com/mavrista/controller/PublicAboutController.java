package com.mavrista.controller;

import com.mavrista.dto.AboutPayloadDto;
import com.mavrista.service.AboutCmsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/about")
public class PublicAboutController {

    @Autowired
    private AboutCmsService aboutCmsService;

    @GetMapping
    public ResponseEntity<AboutPayloadDto> getAbout() {
        return ResponseEntity.ok(aboutCmsService.getPublicAboutPayload());
    }
}
