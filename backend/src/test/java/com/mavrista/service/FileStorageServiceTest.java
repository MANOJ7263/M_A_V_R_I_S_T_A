package com.mavrista.service;

import com.mavrista.exception.BadRequestException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import java.nio.file.Files;
import java.nio.file.Path;
import static org.junit.jupiter.api.Assertions.*;

class FileStorageServiceTest {

    @TempDir
    Path tempDir;

    @Test
    void allowsValidResumePdfAndRejectsExecutable() {
        FileStorageService storage = new FileStorageService(tempDir.toString());

        MockMultipartFile validPdf = new MockMultipartFile(
                "resume",
                "resume.pdf",
                "application/pdf",
                new byte[]{1, 2, 3, 4}
        );

        String storedPath = storage.storeFile(validPdf, "resumes", "user-1");
        assertTrue(storedPath.startsWith("resumes/"));
        assertTrue(Files.exists(tempDir.resolve(storedPath)));

        MockMultipartFile exeFile = new MockMultipartFile(
                "resume",
                "malware.exe",
                "application/octet-stream",
                new byte[]{1, 2, 3}
        );

        assertThrows(BadRequestException.class, () -> storage.storeFile(exeFile, "resumes", "user-1"));
    }
}
