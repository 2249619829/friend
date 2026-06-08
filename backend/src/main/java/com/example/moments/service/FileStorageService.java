package com.example.moments.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path uploadDir;

    public FileStorageService(@Value("${moments.upload-dir:uploads}") String uploadDir) {
        this.uploadDir = Path.of(uploadDir).toAbsolutePath().normalize();
    }

    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("上传图片不能为空");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.toLowerCase(Locale.ROOT).startsWith("image/")) {
            throw new IllegalArgumentException("只能上传图片文件");
        }

        try {
            Files.createDirectories(uploadDir);
            String filename = UUID.randomUUID() + extensionOf(file.getOriginalFilename());
            Path target = uploadDir.resolve(filename).normalize();
            file.transferTo(target);
            return "/uploads/" + filename;
        } catch (IOException ex) {
            throw new IllegalStateException("保存图片失败", ex);
        }
    }

    private String extensionOf(String filename) {
        if (filename == null) {
            return ".bin";
        }
        int dotIndex = filename.lastIndexOf('.');
        if (dotIndex < 0 || dotIndex == filename.length() - 1) {
            return ".bin";
        }
        return filename.substring(dotIndex).toLowerCase(Locale.ROOT);
    }
}
