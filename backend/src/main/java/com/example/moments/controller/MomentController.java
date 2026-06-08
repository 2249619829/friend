package com.example.moments.controller;

import com.example.moments.dto.CommentRequest;
import com.example.moments.dto.MomentResponse;
import com.example.moments.service.MomentNotFoundException;
import com.example.moments.service.MomentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
public class MomentController {

    private final MomentService momentService;

    public MomentController(MomentService momentService) {
        this.momentService = momentService;
    }

    @GetMapping("/api/moments")
    public List<MomentResponse> listMoments(
            @RequestParam(value = "cursor", required = false) String cursor,
            @RequestParam(value = "limit", required = false) Integer limit
    ) {
        return momentService.listMoments(cursor, limit);
    }

    @GetMapping("/api/users/{userId}/album")
    public List<MomentResponse> listAlbum(@PathVariable String userId) {
        return momentService.listAlbum(userId);
    }

    @GetMapping("/api/users/{userId}/timeline")
    public List<MomentResponse> listTimeline(@PathVariable String userId) {
        return momentService.listTimeline(userId);
    }

    @PostMapping("/api/moments")
    public List<MomentResponse> createMoment(
            @RequestParam(value = "content", required = false) String content,
            @RequestParam(value = "images", required = false) List<MultipartFile> images,
            @RequestParam(value = "visibility", required = false) String visibility
    ) {
        return momentService.createMoment(content, images, visibility);
    }

    @DeleteMapping("/api/moments/{momentId}")
    public List<MomentResponse> deleteMoment(@PathVariable String momentId) {
        return momentService.deleteMoment(momentId);
    }

    @PostMapping("/api/moments/{momentId}/like")
    public List<MomentResponse> toggleLike(@PathVariable String momentId) {
        return momentService.toggleLike(momentId);
    }

    @PostMapping("/api/moments/{momentId}/comments")
    public List<MomentResponse> addComment(@PathVariable String momentId, @RequestBody CommentRequest request) {
        return momentService.addComment(momentId, request.content());
    }

    @DeleteMapping("/api/moments/{momentId}/comments/{commentId}")
    public List<MomentResponse> deleteComment(@PathVariable String momentId, @PathVariable String commentId) {
        return momentService.deleteComment(momentId, commentId);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(IllegalArgumentException ex) {
        return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
    }

    @ExceptionHandler(MomentNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(MomentNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", ex.getMessage()));
    }
}
