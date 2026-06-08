package com.example.moments.service;

import com.example.moments.dto.MomentResponse;
import com.example.moments.model.DemoUser;
import com.example.moments.repository.MomentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class MomentService {

    public static final DemoUser CURRENT_USER = new DemoUser(
            "user-current",
            "小雨晴",
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&h=300&q=80"
    );

    private final MomentRepository momentRepository;
    private final FileStorageService fileStorageService;

    public MomentService(MomentRepository momentRepository, FileStorageService fileStorageService) {
        this.momentRepository = momentRepository;
        this.fileStorageService = fileStorageService;
    }

    public List<MomentResponse> listMoments() {
        return momentRepository.findAll();
    }

    @Transactional
    public List<MomentResponse> createMoment(String content, List<MultipartFile> images) {
        String text = content == null ? "" : content.trim();
        List<MultipartFile> safeImages = images == null ? List.of() : images.stream()
                .filter(file -> file != null && !file.isEmpty())
                .limit(9)
                .toList();

        if (text.isEmpty() && safeImages.isEmpty()) {
            throw new IllegalArgumentException("动态内容和图片不能都为空");
        }

        String momentId = createId("moment");
        momentRepository.insertMoment(momentId, CURRENT_USER, text, Instant.now());

        for (int i = 0; i < safeImages.size(); i++) {
            momentRepository.insertImage(momentId, fileStorageService.store(safeImages.get(i)), i);
        }

        return listMoments();
    }

    @Transactional
    public List<MomentResponse> toggleLike(String momentId) {
        assertMomentExists(momentId);
        if (momentRepository.hasLike(momentId, CURRENT_USER.name())) {
            momentRepository.deleteLike(momentId, CURRENT_USER.name());
        } else {
            momentRepository.insertLike(momentId, CURRENT_USER.name());
        }
        return listMoments();
    }

    @Transactional
    public List<MomentResponse> addComment(String momentId, String content) {
        assertMomentExists(momentId);
        String text = content == null ? "" : content.trim();
        if (text.isEmpty()) {
            throw new IllegalArgumentException("评论不能为空");
        }

        momentRepository.insertComment(createId("comment"), momentId, CURRENT_USER, text, Instant.now());
        return listMoments();
    }

    @Transactional
    public List<MomentResponse> deleteComment(String momentId, String commentId) {
        assertMomentExists(momentId);
        momentRepository.deleteOwnComment(momentId, commentId, CURRENT_USER.id());
        return listMoments();
    }

    private void assertMomentExists(String momentId) {
        if (!momentRepository.existsMoment(momentId)) {
            throw new MomentNotFoundException(momentId);
        }
    }

    private String createId(String prefix) {
        return prefix + "-" + UUID.randomUUID();
    }
}
