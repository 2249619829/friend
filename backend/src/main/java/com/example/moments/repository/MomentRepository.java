package com.example.moments.repository;

import com.example.moments.dto.CommentResponse;
import com.example.moments.dto.MomentResponse;
import com.example.moments.dto.UserResponse;
import com.example.moments.model.DemoUser;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

@Repository
public class MomentRepository {

    private final JdbcTemplate jdbcTemplate;

    public MomentRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<MomentResponse> findAll() {
        return jdbcTemplate.query(
                "SELECT id, author_id, author_name, author_avatar, content, created_at FROM moments ORDER BY created_at DESC",
                (rs, rowNum) -> {
                    String momentId = rs.getString("id");
                    return new MomentResponse(
                            momentId,
                            new UserResponse(
                                    rs.getString("author_id"),
                                    rs.getString("author_name"),
                                    rs.getString("author_avatar")
                            ),
                            rs.getString("content"),
                            findImages(momentId),
                            rs.getString("created_at"),
                            findLikes(momentId),
                            findComments(momentId)
                    );
                }
        );
    }

    public int countMoments() {
        Integer count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM moments", Integer.class);
        return count == null ? 0 : count;
    }

    public boolean existsMoment(String momentId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM moments WHERE id = ?",
                Integer.class,
                momentId
        );
        return count != null && count > 0;
    }

    public void insertMoment(String id, DemoUser author, String content, Instant createdAt) {
        jdbcTemplate.update(
                "INSERT INTO moments (id, author_id, author_name, author_avatar, content, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                id,
                author.id(),
                author.name(),
                author.avatar(),
                content,
                createdAt.toString()
        );
    }

    public void insertImage(String momentId, String url, int sortOrder) {
        jdbcTemplate.update(
                "INSERT INTO moment_images (moment_id, url, sort_order) VALUES (?, ?, ?)",
                momentId,
                url,
                sortOrder
        );
    }

    public void insertLike(String momentId, String userName) {
        jdbcTemplate.update(
                "INSERT OR IGNORE INTO moment_likes (moment_id, user_name) VALUES (?, ?)",
                momentId,
                userName
        );
    }

    public boolean hasLike(String momentId, String userName) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM moment_likes WHERE moment_id = ? AND user_name = ?",
                Integer.class,
                momentId,
                userName
        );
        return count != null && count > 0;
    }

    public void deleteLike(String momentId, String userName) {
        jdbcTemplate.update(
                "DELETE FROM moment_likes WHERE moment_id = ? AND user_name = ?",
                momentId,
                userName
        );
    }

    public void insertComment(String id, String momentId, DemoUser author, String content, Instant createdAt) {
        jdbcTemplate.update(
                "INSERT INTO moment_comments (id, moment_id, author_id, author_name, content, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                id,
                momentId,
                author.id(),
                author.name(),
                content,
                createdAt.toString()
        );
    }

    public void deleteOwnComment(String momentId, String commentId, String authorId) {
        jdbcTemplate.update(
                "DELETE FROM moment_comments WHERE moment_id = ? AND id = ? AND author_id = ?",
                momentId,
                commentId,
                authorId
        );
    }

    private List<String> findImages(String momentId) {
        return jdbcTemplate.query(
                "SELECT url FROM moment_images WHERE moment_id = ? ORDER BY sort_order ASC",
                (rs, rowNum) -> rs.getString("url"),
                momentId
        );
    }

    private List<String> findLikes(String momentId) {
        return jdbcTemplate.query(
                "SELECT user_name FROM moment_likes WHERE moment_id = ? ORDER BY rowid ASC",
                (rs, rowNum) -> rs.getString("user_name"),
                momentId
        );
    }

    private List<CommentResponse> findComments(String momentId) {
        return jdbcTemplate.query(
                "SELECT id, author_id, author_name, content, created_at FROM moment_comments WHERE moment_id = ? ORDER BY created_at ASC",
                (rs, rowNum) -> new CommentResponse(
                        rs.getString("id"),
                        rs.getString("author_name"),
                        rs.getString("author_id"),
                        rs.getString("content"),
                        rs.getString("created_at")
                ),
                momentId
        );
    }
}
