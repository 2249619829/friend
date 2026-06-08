package com.example.moments;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.example.moments.model.DemoUser;
import com.example.moments.repository.MomentRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_EACH_TEST_METHOD)
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:sqlite:file:memdb_moments_test?mode=memory&cache=shared",
        "spring.sql.init.mode=always",
        "moments.upload-dir=${java.io.tmpdir}/moments-test-uploads"
})
class MomentApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private MomentRepository momentRepository;

    @Test
    void listsSeededMomentsNewestFirst() throws Exception {
        mockMvc.perform(get("/api/moments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(3)))
                .andExpect(jsonPath("$[0].author.name").value("林小鹿"))
                .andExpect(jsonPath("$[0].images.length()", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$[0].likes.length()", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$[0].comments.length()", greaterThanOrEqualTo(1)));
    }

    @Test
    void createsMomentWithUploadedImage() throws Exception {
        MockMultipartFile image = new MockMultipartFile(
                "images",
                "hello.png",
                "image/png",
                "fake image bytes".getBytes(StandardCharsets.UTF_8)
        );

        mockMvc.perform(multipart("/api/moments")
                        .file(image)
                        .param("content", "Spring Boot 发朋友圈"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].content").value("Spring Boot 发朋友圈"))
                .andExpect(jsonPath("$[0].author.name").value("小雨晴"))
                .andExpect(jsonPath("$[0].images[0]", containsString("/uploads/")));
    }

    @Test
    void listsOnlyMomentsFromCurrentUsersTimeline() throws Exception {
        momentRepository.insertMoment(
                "moment-stranger",
                new DemoUser("user-stranger", "路人甲", "https://example.com/avatar.png"),
                "这条动态不在当前用户时间线里",
                Instant.parse("2026-06-08T03:00:00Z")
        );

        mockMvc.perform(get("/api/moments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", not(hasItem("moment-stranger"))));
    }

    @Test
    void listsUsersAlbumNewestFirst() throws Exception {
        mockMvc.perform(get("/api/users/user-lin/album"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("moment-hike"))
                .andExpect(jsonPath("$[0].author.id").value("user-lin"));
    }

    @Test
    void limitsTimelineResultsWithCursorPagination() throws Exception {
        mockMvc.perform(get("/api/moments").param("limit", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    void createsPrivateMomentOnlyInAuthorsOwnTimeline() throws Exception {
        mockMvc.perform(multipart("/api/moments")
                        .param("content", "只有自己能看的动态")
                        .param("visibility", "PRIVATE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].content").value("只有自己能看的动态"));

        List<Map<String, Object>> album = objectMapper.readValue(
                mockMvc.perform(get("/api/users/user-current/album"))
                        .andExpect(status().isOk())
                        .andReturn()
                        .getResponse()
                        .getContentAsString(StandardCharsets.UTF_8),
                new TypeReference<>() {
                }
        );

        String momentId = album.stream()
                .filter(moment -> "只有自己能看的动态".equals(moment.get("content")))
                .map(moment -> String.valueOf(moment.get("id")))
                .findFirst()
                .orElseThrow();

        mockMvc.perform(get("/api/users/user-lin/timeline"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", not(hasItem(momentId))));
    }

    @Test
    void deletesOwnMomentFromTimelineAndAlbum() throws Exception {
        String response = mockMvc.perform(multipart("/api/moments")
                        .param("content", "待删除动态"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].content").value("待删除动态"))
                .andReturn()
                .getResponse()
                .getContentAsString(StandardCharsets.UTF_8);

        List<Map<String, Object>> moments = objectMapper.readValue(response, new TypeReference<>() {
        });
        String momentId = String.valueOf(moments.get(0).get("id"));

        mockMvc.perform(delete("/api/moments/" + momentId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", not(hasItem(momentId))));

        mockMvc.perform(get("/api/users/user-current/album"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", not(hasItem(momentId))));
    }

    @Test
    void togglesLikeForCurrentDemoUser() throws Exception {
        mockMvc.perform(post("/api/moments/moment-coffee/like"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == 'moment-coffee')].likes[0]").isArray());
    }

    @Test
    void addsAndDeletesCurrentUsersComment() throws Exception {
        String response = mockMvc.perform(post("/api/moments/moment-cat/comments")
                        .contentType("application/json")
                        .content("{\"content\":\"SQLite 后端评论\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == 'moment-cat')].comments[0]").isArray())
                .andReturn()
                .getResponse()
                .getContentAsString(StandardCharsets.UTF_8);

        List<Map<String, Object>> moments = objectMapper.readValue(response, new TypeReference<>() {
        });
        String commentId = moments.stream()
                .filter(moment -> "moment-cat".equals(moment.get("id")))
                .flatMap(moment -> ((List<Map<String, Object>>) moment.get("comments")).stream())
                .filter(comment -> "SQLite 后端评论".equals(comment.get("content")))
                .map(comment -> String.valueOf(comment.get("id")))
                .findFirst()
                .orElseThrow();

        mockMvc.perform(delete("/api/moments/moment-cat/comments/" + commentId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == 'moment-cat')].comments[0]").isArray());
    }
}
