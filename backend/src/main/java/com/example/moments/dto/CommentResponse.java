package com.example.moments.dto;

public record CommentResponse(
        String id,
        String author,
        String authorId,
        String content,
        String createdAt
) {
}
