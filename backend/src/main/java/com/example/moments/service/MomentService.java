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
        return listMoments(null, 50);
    }

    public List<MomentResponse> listMoments(String cursor, Integer limit) {
        int safeLimit = limit == null ? 50 : Math.max(1, Math.min(limit, 50));
        return momentRepository.findTimeline(CURRENT_USER.id(), cursor, safeLimit);
    }

    public List<MomentResponse> listAlbum(String userId) {
        return momentRepository.findAlbum(userId);
    }

    public List<MomentResponse> listTimeline(String userId) {
        return momentRepository.findTimelineForUser(userId);
    }

    @Transactional
    public List<MomentResponse> createMoment(String content, List<MultipartFile> images, String visibility) {
        String text = content == null ? "" : content.trim();
        List<MultipartFile> safeImages = images == null ? List.of() : images.stream()
                .filter(file -> file != null && !file.isEmpty())
                .limit(9)
                .toList();

        if (text.isEmpty() && safeImages.isEmpty()) {
            throw new IllegalArgumentException("动态内容和图片不能都为空");
        }

        String momentId = createId("moment");
        Instant createdAt = Instant.now();
        String visibilityType = normalizeVisibility(visibility);
        momentRepository.insertMoment(momentId, CURRENT_USER, text, createdAt);

        for (int i = 0; i < safeImages.size(); i++) {
            momentRepository.insertImage(momentId, fileStorageService.store(safeImages.get(i)), i);
        }

        momentRepository.insertVisibility(momentId, visibilityType);
        momentRepository.insertAlbumEntry(CURRENT_USER.id(), momentId, createdAt);
        momentRepository.insertFeedEntry(CURRENT_USER.id(), momentId, CURRENT_USER.id(), createdAt);
        if ("FRIENDS".equals(visibilityType)) {
            for (String friendId : momentRepository.findAcceptedFriendIds(CURRENT_USER.id())) {
                momentRepository.insertFeedEntry(friendId, momentId, CURRENT_USER.id(), createdAt);
            }
        }

        return listMoments();
    }

    @Transactional
    public List<MomentResponse> deleteMoment(String momentId) {
        assertMomentExists(momentId);
        momentRepository.deleteOwnMoment(momentId, CURRENT_USER.id());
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

    private String normalizeVisibility(String visibility) {
        if (visibility == null || visibility.isBlank() || "FRIENDS".equalsIgnoreCase(visibility)) {
            return "FRIENDS";
        }
        if ("PRIVATE".equalsIgnoreCase(visibility)) {
            return "PRIVATE";
        }
        throw new IllegalArgumentException("不支持的可见范围");
    }

    private String createId(String prefix) {
        return prefix + "-" + UUID.randomUUID();
    }
}
