import { seedMoments } from "../data/demoData";
import type { Moment, MomentComment, NewMomentInput, User } from "../types/moment";

// 浏览器 localStorage 里的 key。
// 现在这个项目是纯前端版本，所以朋友圈数据会存在用户当前浏览器里。
// 以后接后端时，可以把这个文件里的 localStorage 读写替换成 fetch API 请求。
export const MOMENTS_STORAGE_KEY = "moments-react-demo:moments";

// 创建一个简单的前端临时 id。
// Date.now() 保证大致按时间唯一，Math.random() 降低同一毫秒内重复的概率。
// 真实后端版本里，id 通常由数据库或后端服务生成。
const createId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// 深拷贝初始种子数据，避免页面运行过程中直接修改 demoData.ts 里导出的原始对象。
const cloneMoments = (moments: Moment[]) => structuredClone(moments);

// 把完整朋友圈列表写入 localStorage，并把同一份数据返回给调用方。
// 返回值的作用是让 App.tsx 可以直接 setMoments(save 后的新数组)。
export function saveMoments(moments: Moment[]): Moment[] {
  window.localStorage.setItem(MOMENTS_STORAGE_KEY, JSON.stringify(moments));
  return moments;
}

// 读取朋友圈列表。
// 优先读取浏览器 localStorage；如果没有数据，就使用 seedMoments 初始化一份演示数据。
// 如果 localStorage 里的 JSON 损坏，先清掉坏数据，再重新写入演示数据。
export function loadMoments(): Moment[] {
  const stored = window.localStorage.getItem(MOMENTS_STORAGE_KEY);

  if (stored) {
    try {
      return JSON.parse(stored) as Moment[];
    } catch {
      window.localStorage.removeItem(MOMENTS_STORAGE_KEY);
    }
  }

  return saveMoments(cloneMoments(seedMoments));
}

// 发布一条新朋友圈。
// 注意这里不直接修改传入的 moments，而是创建一个新数组 [新动态, ...旧动态]。
// React 更推荐这种不可变更新方式，因为它能让状态变化更清晰，也更容易触发页面重新渲染。
export function createMoment(moments: Moment[], input: NewMomentInput): Moment[] {
  const nextMoment: Moment = {
    id: createId("moment"),
    author: input.author,
    content: input.content.trim(),
    // 最多保留 9 张图，对应朋友圈九宫格。
    images: input.images.slice(0, 9),
    createdAt: new Date().toISOString(),
    likes: [],
    comments: []
  };

  return saveMoments([nextMoment, ...moments]);
}

// 点赞或取消点赞。
// 如果当前用户已经在 likes 里，就移除；如果不在，就追加进去。
// 这里用用户名数组展示点赞列表，是为了学习版简单直观；真实项目里更常保存 userId。
export function toggleLike(moments: Moment[], postId: string, user: User): Moment[] {
  const updated = moments.map((moment) => {
    if (moment.id !== postId) {
      return moment;
    }

    const hasLiked = moment.likes.includes(user.name);
    return {
      ...moment,
      likes: hasLiked
        ? moment.likes.filter((name) => name !== user.name)
        : [...moment.likes, user.name]
    };
  });

  return saveMoments(updated);
}

// 给某条朋友圈添加评论。
// 空白评论不会写入；有效评论会追加到目标动态的 comments 数组末尾。
export function addComment(
  moments: Moment[],
  postId: string,
  user: User,
  content: string
): Moment[] {
  const text = content.trim();
  if (!text) {
    return moments;
  }

  const comment: MomentComment = {
    id: createId("comment"),
    author: user.name,
    authorId: user.id,
    content: text,
    createdAt: new Date().toISOString()
  };

  const updated = moments.map((moment) =>
    moment.id === postId
      ? {
          ...moment,
          comments: [...moment.comments, comment]
        }
      : moment
  );

  return saveMoments(updated);
}

// 删除评论。
// 只有当前用户自己发的评论才会被删除：
// - comment.id 要匹配
// - comment.authorId 也要等于当前用户 id
// 这样可以避免用户删除别人发的评论。
export function removeComment(
  moments: Moment[],
  postId: string,
  commentId: string,
  user: User
): Moment[] {
  const updated = moments.map((moment) =>
    moment.id === postId
      ? {
          ...moment,
          comments: moment.comments.filter(
            (comment) => comment.id !== commentId || comment.authorId !== user.id
          )
        }
      : moment
  );

  return saveMoments(updated);
}
