package com.mavrista.service;

import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Set<String> RESUME_EXTENSIONS = Set.of(".pdf", ".doc", ".docx");
    private static final Set<String> IMAGE_EXTENSIONS = Set.of(".png", ".jpg", ".jpeg", ".webp");
    private static final Set<String> RESUME_MIME_TYPES = Set.of(
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    private static final Set<String> IMAGE_MIME_TYPES = Set.of(
            "image/png",
            "image/jpeg",
            "image/webp"
    );

    private final Path fileStorageLocation;

    public FileStorageService(@Value("${app.upload.dir}") String uploadDir) {
        this.fileStorageLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.fileStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Could not create the directory where the uploaded files will be stored.", ex);
        }
    }

    public String storeFile(MultipartFile file, String category, String userId) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded file for " + category + " cannot be empty.");
        }

        String originalFileName = StringUtils.cleanPath(Objects.requireNonNull(file.getOriginalFilename()));
        if (originalFileName.contains("..")) {
            throw new BadRequestException("Filename contains invalid path sequence: " + originalFileName);
        }

        String fileExtension = "";
        int i = originalFileName.lastIndexOf('.');
        if (i > 0) {
            fileExtension = originalFileName.substring(i).toLowerCase(Locale.ROOT);
        }

        validateFileType(category, fileExtension, file.getContentType(), file.getSize());

        try {
            String safePrefix = category.replace("/", "_");
            String newFileName = safePrefix + "_" + userId + "_" + UUID.randomUUID() + fileExtension;

            Path targetLocation = this.fileStorageLocation.resolve(category).resolve(newFileName).normalize();
            if (!targetLocation.startsWith(this.fileStorageLocation)) {
                throw new BadRequestException("Invalid target upload path.");
            }

            Files.createDirectories(targetLocation.getParent());
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            return category + "/" + newFileName;
        } catch (IOException ex) {
            throw new RuntimeException("Could not store file " + originalFileName + ". Please try again!", ex);
        }
    }

    private void validateFileType(String category, String extension, String contentType, long fileSizeBytes) {
        Set<String> allowedExtensions;
        Set<String> allowedMimeTypes;
        long maxBytes = 10L * 1024L * 1024L;

        if ("resumes".equals(category) || "task-docs".equals(category)) {
            allowedExtensions = "task-docs".equals(category) ? Set.of(".pdf") : RESUME_EXTENSIONS;
            allowedMimeTypes = "task-docs".equals(category) ? Set.of("application/pdf") : RESUME_MIME_TYPES;
        } else if ("task-zips".equals(category)) {
            allowedExtensions = Set.of(".zip");
            allowedMimeTypes = Set.of("application/zip", "application/x-zip-compressed", "application/octet-stream");
            maxBytes = 25L * 1024L * 1024L;
        } else if ("task-resources".equals(category) || "application-docs".equals(category)) {
            allowedExtensions = Set.of(".pdf", ".zip", ".doc", ".docx", ".png", ".jpg", ".jpeg", ".webp");
            allowedMimeTypes = Set.of(
                    "application/pdf",
                    "application/zip",
                    "application/x-zip-compressed",
                    "application/octet-stream",
                    "application/msword",
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                    "image/png",
                    "image/jpeg",
                    "image/webp"
            );
            maxBytes = 20L * 1024L * 1024L;
        } else {
            allowedExtensions = IMAGE_EXTENSIONS;
            allowedMimeTypes = IMAGE_MIME_TYPES;
        }

        if (fileSizeBytes > maxBytes) {
            throw new BadRequestException("File exceeds maximum allowed limit (" + (maxBytes / (1024 * 1024)) + "MB).");
        }

        if (!allowedExtensions.contains(extension)) {
            throw new BadRequestException("Unsupported file extension '" + extension + "' for " + category + ".");
        }

        if (contentType != null && !contentType.isBlank() && !allowedMimeTypes.contains(contentType.toLowerCase(Locale.ROOT))) {
            throw new BadRequestException("Unsupported content type '" + contentType + "' for " + category + ".");
        }
    }

    public Resource loadStoredFile(String relativePath) {
        if (relativePath == null || relativePath.isBlank() || relativePath.contains("..")) {
            throw new ResourceNotFoundException("Stored file not found.");
        }
        Path filePath = this.fileStorageLocation.resolve(relativePath).normalize();
        if (!filePath.startsWith(this.fileStorageLocation) || !Files.exists(filePath)) {
            throw new ResourceNotFoundException("Stored file not found.");
        }
        try {
            return new UrlResource(filePath.toUri());
        } catch (MalformedURLException e) {
            throw new ResourceNotFoundException("Stored file not found.");
        }
    }

    public Resource loadPublicTeamImage(String fileName) {
        return loadPublicImage("team", fileName);
    }

    public Resource loadPublicProjectImage(String fileName) {
        return loadPublicImage("projects", fileName);
    }

    public Resource loadPublicImage(String folder, String fileName) {
        if (fileName == null || fileName.contains("..") || fileName.contains("/") || fileName.contains("\\")) {
            throw new BadRequestException("Invalid image filename.");
        }
        Path baseDir = this.fileStorageLocation.resolve(folder).normalize();
        Path filePath = baseDir.resolve(fileName).normalize();
        if (!filePath.startsWith(baseDir) || !Files.exists(filePath)) {
            throw new ResourceNotFoundException("Image not found.");
        }
        try {
            return new UrlResource(filePath.toUri());
        } catch (MalformedURLException e) {
            throw new ResourceNotFoundException("Image not found.");
        }
    }

    public void deleteStoredFile(String relativePath) {
        if (relativePath == null || relativePath.isBlank() || relativePath.contains("..")) {
            return;
        }
        Path filePath = this.fileStorageLocation.resolve(relativePath).normalize();
        if (filePath.startsWith(this.fileStorageLocation)) {
            try {
                Files.deleteIfExists(filePath);
            } catch (IOException ignored) {
                // Best-effort cleanup of replaced media
            }
        }
    }
}
