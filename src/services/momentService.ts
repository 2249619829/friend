import { seedMoments } from "../data/demoData";
import type { Moment, MomentComment, NewMomentInput, User } from "../types/moment";

export const MOMENTS_STORAGE_KEY = "moments-react-demo:moments";

const createId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const cloneMoments = (moments: Moment[]) => structuredClone(moments);

export function saveMoments(moments: Moment[]): Moment[] {
  window.localStorage.setItem(MOMENTS_STORAGE_KEY, JSON.stringify(moments));
  return moments;
}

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

export function createMoment(moments: Moment[], input: NewMomentInput): Moment[] {
  const nextMoment: Moment = {
    id: createId("moment"),
    author: input.author,
    content: input.content.trim(),
    images: input.images.slice(0, 9),
    createdAt: new Date().toISOString(),
    likes: [],
    comments: []
  };

  return saveMoments([nextMoment, ...moments]);
}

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
