package com.mavrista.controller;

import com.mavrista.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Locale;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/public/media")
public class PublicMediaController {

    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping("/team/{fileName:.+}")
    public ResponseEntity<Resource> getTeamImage(@PathVariable String fileName) {
        return buildImageResponse(fileStorageService.loadPublicTeamImage(fileName), fileName);
    }

    @GetMapping("/projects/{fileName:.+}")
    public ResponseEntity<Resource> getProjectImage(@PathVariable String fileName) {
        return buildImageResponse(fileStorageService.loadPublicProjectImage(fileName), fileName);
    }

    private ResponseEntity<Resource> buildImageResponse(Resource resource, String fileName) {
        String lower = fileName.toLowerCase(Locale.ROOT);
        MediaType mediaType = MediaType.IMAGE_JPEG;
        if (lower.endsWith(".png")) mediaType = MediaType.IMAGE_PNG;
        else if (lower.endsWith(".webp")) mediaType = MediaType.parseMediaType("image/webp");

        return ResponseEntity.ok()
                .contentType(mediaType)
                .cacheControl(CacheControl.maxAge(1, TimeUnit.DAYS))
                .body(resource);
    }
}
