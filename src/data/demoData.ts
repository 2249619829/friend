import type { Moment, User } from "../types/moment";

const image = (id: string, width = 640, height = 640) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&h=${height}&q=80`;

export const demoUsers: Record<"current" | "lin" | "ajie" | "xiaoman" | "wangzi", User> = {
  current: {
    id: "user-current",
    name: "小雨晴",
    avatar: image("photo-1494790108377-be9c29b29330", 300, 300)
  },
  lin: {
    id: "user-lin",
    name: "林小鹿",
    avatar: image("photo-1517841905240-472988babdf9", 300, 300)
  },
  ajie: {
    id: "user-ajie",
    name: "阿杰",
    avatar: image("photo-1500648767791-00dcc994a43e", 300, 300)
  },
  xiaoman: {
    id: "user-xiaoman",
    name: "陈小满",
    avatar: image("photo-1574158622682-e40e69881006", 300, 300)
  },
  wangzi: {
    id: "user-wangzi",
    name: "旺仔",
    avatar: image("photo-1535713875002-d1d0cf377fde", 300, 300)
  }
};

export const coverImage = image("photo-1470770841072-f978cf4d019e", 1200, 760);

export const seedMoments: Moment[] = [
  {
    id: "moment-hike",
    author: demoUsers.lin,
    content: "周末爬山吸氧的一天 🌿 远离城市的喧嚣，心情都变好了～",
    images: [
      image("photo-1500534314209-a25ddb2bd429"),
      image("photo-1441974231531-c6227db76b6e"),
      image("photo-1501555088652-021faa106b9b"),
      image("photo-1490750967868-88aa4486c946"),
      image("photo-1528543606781-2f6e6857f318"),
      image("photo-1433086966358-54859d0ed716"),
      image("photo-1500534314209-a25ddb2bd429", 640, 500),
      image("photo-1500534314209-a25ddb2bd429", 600, 700),
      image("photo-1509042239860-f550ce710b93")
    ],
    createdAt: "2026-06-08T10:29:45+08:00",
    likes: ["小雨晴", "阿杰", "陈小满", "旺仔"],
    comments: [
      {
        id: "comment-hike-1",
        author: "阿杰",
        authorId: demoUsers.ajie.id,
        content: "山顶的风景也太治愈了吧！",
        createdAt: "2026-06-08T10:30:20+08:00"
      },
      {
        id: "comment-hike-2",
        author: "陈小满",
        authorId: demoUsers.xiaoman.id,
        content: "你的照片每张我都好好看呀～",
        createdAt: "2026-06-08T10:31:10+08:00"
      }
    ]
  },
  {
    id: "moment-coffee",
    author: demoUsers.ajie,
    content: "今日咖啡打卡 ☕ 喜欢这个角落，安静又舒服。",
    images: [
      image("photo-1495474472287-4d71bcdd2085"),
      image("photo-1517248135467-4c7edcad34c4"),
      image("photo-1515823064-d6e0c04616a7"),
      image("photo-1554118811-1e0d58224f24")
    ],
    createdAt: "2026-06-08T10:18:00+08:00",
    likes: ["小雨晴", "林小鹿"],
    comments: [
      {
        id: "comment-coffee-1",
        author: "小雨晴",
        authorId: demoUsers.current.id,
        content: "看起来好好喝的样子 😋",
        createdAt: "2026-06-08T10:20:00+08:00"
      }
    ]
  },
  {
    id: "moment-cat",
    author: demoUsers.xiaoman,
    content: "我家团子今天又解锁了新睡姿 😴 这小肚肚太可爱了吧～",
    images: [
      image("photo-1518791841217-8f162f1e1131"),
      image("photo-1573865526739-10659fec78a5"),
      image("photo-1592194996308-7b43878e84a6")
    ],
    createdAt: "2026-06-07T22:00:00+08:00",
    likes: ["小雨晴", "阿杰", "林小鹿"],
    comments: [
      {
        id: "comment-cat-1",
        author: "阿杰",
        authorId: demoUsers.ajie.id,
        content: "团子也太会享受生活了 🐱",
        createdAt: "2026-06-07T22:10:00+08:00"
      }
    ]
  }
];
