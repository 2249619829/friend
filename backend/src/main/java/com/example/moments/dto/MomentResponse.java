package com.example.moments.dto;

import java.util.List;

public record MomentResponse(
        String id,
        UserResponse author,
        String content,
        List<String> images,
        String createdAt,
        List<String> likes,
        List<CommentResponse> comments
) {
}
