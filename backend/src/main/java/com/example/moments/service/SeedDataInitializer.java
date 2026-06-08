package com.example.moments.service;

import com.example.moments.model.DemoUser;
import com.example.moments.repository.MomentRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;

@Component
public class SeedDataInitializer implements ApplicationRunner {

    private final MomentRepository repository;

    public SeedDataInitializer(MomentRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(ApplicationArguments args) {
        DemoUser current = MomentService.CURRENT_USER;
        DemoUser lin = user("user-lin", "林小鹿", "photo-1517841905240-472988babdf9");
        DemoUser ajie = user("user-ajie", "阿杰", "photo-1500648767791-00dcc994a43e");
        DemoUser xiaoman = user("user-xiaoman", "陈小满", "photo-1574158622682-e40e69881006");

        insertDemoUsers(current, lin, ajie, xiaoman);
        insertFriendship(current, lin);
        insertFriendship(current, ajie);
        insertFriendship(current, xiaoman);

        if (repository.countMoments() > 0) {
            if (repository.countTimeline(current.id()) == 0) {
                repository.backfillIndexesForCurrentTimeline(current.id());
            }
            return;
        }

        Instant catCreatedAt = Instant.parse("2026-06-07T14:00:00Z");
        repository.insertMoment("moment-cat", xiaoman, "我家团子今天又解锁了新睡姿 😴 这小肚肚太可爱了吧～", catCreatedAt);
        insertImages("moment-cat", List.of(
                image("photo-1518791841217-8f162f1e1131"),
                image("photo-1573865526739-10659fec78a5"),
                image("photo-1592194996308-7b43878e84a6")
        ));
        insertIndexes(xiaoman, "moment-cat", catCreatedAt);
        repository.insertLike("moment-cat", "小雨晴");
        repository.insertLike("moment-cat", "阿杰");
        repository.insertLike("moment-cat", "林小鹿");
        repository.insertComment("comment-cat-1", "moment-cat", ajie, "团子也太会享受生活了 🐱", Instant.parse("2026-06-07T14:10:00Z"));

        Instant coffeeCreatedAt = Instant.parse("2026-06-08T02:18:00Z");
        repository.insertMoment("moment-coffee", ajie, "今日咖啡打卡 ☕ 喜欢这个角落，安静又舒服。", coffeeCreatedAt);
        insertImages("moment-coffee", List.of(
                image("photo-1495474472287-4d71bcdd2085"),
                image("photo-1517248135467-4c7edcad34c4"),
                image("photo-1515823064-d6e0c04616a7"),
                image("photo-1554118811-1e0d58224f24")
        ));
        insertIndexes(ajie, "moment-coffee", coffeeCreatedAt);
        repository.insertLike("moment-coffee", "小雨晴");
        repository.insertLike("moment-coffee", "林小鹿");
        repository.insertComment("comment-coffee-1", "moment-coffee", MomentService.CURRENT_USER, "看起来好好喝的样子 😋", Instant.parse("2026-06-08T02:20:00Z"));

        Instant hikeCreatedAt = Instant.parse("2026-06-08T02:29:45Z");
        repository.insertMoment("moment-hike", lin, "周末爬山吸氧的一天 🌿 远离城市的喧嚣，心情都变好了～", hikeCreatedAt);
        insertImages("moment-hike", List.of(
                image("photo-1500534314209-a25ddb2bd429"),
                image("photo-1441974231531-c6227db76b6e"),
                image("photo-1501555088652-021faa106b9b"),
                image("photo-1490750967868-88aa4486c946"),
                image("photo-1528543606781-2f6e6857f318"),
                image("photo-1433086966358-54859d0ed716"),
                image("photo-1500534314209-a25ddb2bd429"),
                image("photo-1500534314209-a25ddb2bd429"),
                image("photo-1509042239860-f550ce710b93")
        ));
        insertIndexes(lin, "moment-hike", hikeCreatedAt);
        repository.insertLike("moment-hike", "小雨晴");
        repository.insertLike("moment-hike", "阿杰");
        repository.insertLike("moment-hike", "陈小满");
        repository.insertLike("moment-hike", "旺仔");
        repository.insertComment("comment-hike-1", "moment-hike", ajie, "山顶的风景也太治愈了吧！", Instant.parse("2026-06-08T02:30:20Z"));
        repository.insertComment("comment-hike-2", "moment-hike", xiaoman, "你的照片每张我都好好看呀～", Instant.parse("2026-06-08T02:31:10Z"));
    }

    private DemoUser user(String id, String name, String photoId) {
        return new DemoUser(id, name, image(photoId, 300, 300));
    }

    private void insertDemoUsers(DemoUser... users) {
        for (DemoUser user : users) {
            repository.insertUser(user);
        }
    }

    private void insertFriendship(DemoUser current, DemoUser friend) {
        Instant createdAt = Instant.parse("2026-06-07T00:00:00Z");
        repository.insertFriendRelation(current.id(), friend.id(), createdAt);
        repository.insertFriendRelation(friend.id(), current.id(), createdAt);
    }

    private void insertIndexes(DemoUser author, String momentId, Instant createdAt) {
        repository.insertVisibility(momentId, "FRIENDS");
        repository.insertAlbumEntry(author.id(), momentId, createdAt);
        repository.insertFeedEntry(MomentService.CURRENT_USER.id(), momentId, author.id(), createdAt);
    }

    private void insertImages(String momentId, List<String> images) {
        for (int i = 0; i < images.size(); i++) {
            repository.insertImage(momentId, images.get(i), i);
        }
    }

    private String image(String id) {
        return image(id, 640, 640);
    }

    private String image(String id, int width, int height) {
        return "https://images.unsplash.com/" + id + "?auto=format&fit=crop&w=" + width + "&h=" + height + "&q=80";
    }
}
