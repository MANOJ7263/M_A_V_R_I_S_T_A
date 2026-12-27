package com.mavrista.controller;

import com.mavrista.dto.ProgramDetailResponse;
import com.mavrista.dto.TrainingProgramResponse;
import com.mavrista.service.TrainingProgramService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/public/programs")
public class PublicProgramsController {

    @Autowired
    private TrainingProgramService programService;

    @GetMapping
    public ResponseEntity<List<TrainingProgramResponse>> listPrograms() {
        return ResponseEntity.ok(programService.listPublicPrograms());
    }

    @GetMapping("/{slug}")
    public ResponseEntity<ProgramDetailResponse> getProgramDetail(@PathVariable String slug) {
        return ResponseEntity.ok(programService.getPublicProgramBySlug(slug));
    }
}
