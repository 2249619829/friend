package com.example.moments.repository;

import com.example.moments.dto.CommentResponse;
import com.example.moments.dto.MomentResponse;
import com.example.moments.dto.UserResponse;
import com.example.moments.model.DemoUser;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;

@Repository
public class MomentRepository {

    private final JdbcTemplate jdbcTemplate;

    public MomentRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<MomentResponse> findTimeline(String userId, String cursor, int limit) {
        return jdbcTemplate.query(
                """
                        SELECT m.id, m.author_id, m.author_name, m.author_avatar, m.content, m.created_at
                        FROM moment_feeds f
                        JOIN moments m ON m.id = f.moment_id
                        WHERE f.user_id = ? AND (? IS NULL OR f.created_at < ?)
                        ORDER BY f.created_at DESC
                        LIMIT ?
                        """,
                (rs, rowNum) -> mapMoment(rs),
                userId,
                cursor,
                cursor,
                limit
        );
    }

    public List<MomentResponse> findTimeline(String userId) {
        return findTimeline(userId, null, 50);
    }

    public List<MomentResponse> findTimelineForUser(String userId) {
        return jdbcTemplate.query(
                """
                        SELECT m.id, m.author_id, m.author_name, m.author_avatar, m.content, m.created_at
                        FROM moment_feeds f
                        JOIN moments m ON m.id = f.moment_id
                        WHERE f.user_id = ?
                        ORDER BY f.created_at DESC
                        """,
                (rs, rowNum) -> mapMoment(rs),
                userId
        );
    }

    public List<MomentResponse> findAlbum(String userId) {
        return jdbcTemplate.query(
                """
                        SELECT m.id, m.author_id, m.author_name, m.author_avatar, m.content, m.created_at
                        FROM moment_albums a
                        JOIN moments m ON m.id = a.moment_id
                        WHERE a.user_id = ?
                        ORDER BY a.created_at DESC
                        """,
                (rs, rowNum) -> mapMoment(rs),
                userId
        );
    }

    public int countMoments() {
        Integer count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM moments", Integer.class);
        return count == null ? 0 : count;
    }

    public int countTimeline(String userId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM moment_feeds WHERE user_id = ?",
                Integer.class,
                userId
        );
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

    public void insertUser(DemoUser user) {
        jdbcTemplate.update(
                "INSERT OR IGNORE INTO users (id, name, avatar) VALUES (?, ?, ?)",
                user.id(),
                user.name(),
                user.avatar()
        );
    }

    public void insertFriendRelation(String userId, String friendId, Instant createdAt) {
        jdbcTemplate.update(
                "INSERT OR IGNORE INTO friend_relations (user_id, friend_id, status, created_at) VALUES (?, ?, 'accepted', ?)",
                userId,
                friendId,
                createdAt.toString()
        );
    }

    public List<String> findAcceptedFriendIds(String userId) {
        return jdbcTemplate.query(
                "SELECT friend_id FROM friend_relations WHERE user_id = ? AND status = 'accepted' ORDER BY created_at ASC",
                (rs, rowNum) -> rs.getString("friend_id"),
                userId
        );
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

    public void insertAlbumEntry(String userId, String momentId, Instant createdAt) {
        jdbcTemplate.update(
                "INSERT OR IGNORE INTO moment_albums (user_id, moment_id, created_at) VALUES (?, ?, ?)",
                userId,
                momentId,
                createdAt.toString()
        );
    }

    public void insertVisibility(String momentId, String visibilityType) {
        jdbcTemplate.update(
                "INSERT OR REPLACE INTO moment_visibility (moment_id, visibility_type) VALUES (?, ?)",
                momentId,
                visibilityType
        );
    }

    public void insertFeedEntry(String userId, String momentId, String authorId, Instant createdAt) {
        jdbcTemplate.update(
                "INSERT OR IGNORE INTO moment_feeds (user_id, moment_id, author_id, created_at) VALUES (?, ?, ?, ?)",
                userId,
                momentId,
                authorId,
                createdAt.toString()
        );
    }

    public void backfillIndexesForCurrentTimeline(String currentUserId) {
        jdbcTemplate.update(
                """
                        INSERT OR IGNORE INTO moment_albums (user_id, moment_id, created_at)
                        SELECT author_id, id, created_at FROM moments
                        """
        );
        jdbcTemplate.update(
                """
                        INSERT OR IGNORE INTO moment_feeds (user_id, moment_id, author_id, created_at)
                        SELECT ?, id, author_id, created_at FROM moments
                        """,
                currentUserId
        );
        jdbcTemplate.update(
                """
                        INSERT OR IGNORE INTO moment_visibility (moment_id, visibility_type)
                        SELECT id, 'FRIENDS' FROM moments
                        """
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

    public void deleteOwnMoment(String momentId, String authorId) {
        if (!isMomentAuthor(momentId, authorId)) {
            return;
        }
        jdbcTemplate.update("DELETE FROM moment_feeds WHERE moment_id = ?", momentId);
        jdbcTemplate.update("DELETE FROM moment_albums WHERE moment_id = ?", momentId);
        jdbcTemplate.update("DELETE FROM moment_visibility WHERE moment_id = ?", momentId);
        jdbcTemplate.update("DELETE FROM moment_likes WHERE moment_id = ?", momentId);
        jdbcTemplate.update("DELETE FROM moment_comments WHERE moment_id = ?", momentId);
        jdbcTemplate.update("DELETE FROM moment_images WHERE moment_id = ?", momentId);
        jdbcTemplate.update(
                "DELETE FROM moments WHERE id = ?",
                momentId
        );
    }

    private boolean isMomentAuthor(String momentId, String authorId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM moments WHERE id = ? AND author_id = ?",
                Integer.class,
                momentId,
                authorId
        );
        return count != null && count > 0;
    }

    private MomentResponse mapMoment(ResultSet rs) throws SQLException {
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
