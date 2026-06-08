package com.example.moments;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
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
