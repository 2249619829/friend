import { beforeEach, describe, expect, it } from "vitest";
import { demoUsers } from "../data/demoData";
import {
  addComment,
  createMoment,
  loadMoments,
  MOMENTS_STORAGE_KEY,
  removeComment,
  toggleLike
} from "../services/momentService";

describe("momentService", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("loads seeded demo moments when local storage is empty", () => {
    const moments = loadMoments();

    expect(moments.length).toBeGreaterThanOrEqual(3);
    expect(moments[0].author.name).toBe("林小鹿");
    expect(window.localStorage.getItem(MOMENTS_STORAGE_KEY)).toBeTruthy();
  });

  it("creates a new moment at the top of the feed", () => {
    const currentUser = demoUsers.current;
    const moments = loadMoments();

    const updated = createMoment(moments, {
      author: currentUser,
      content: "今天开始学 React 朋友圈",
      images: ["data:image/png;base64,abc"]
    });

    expect(updated[0].content).toBe("今天开始学 React 朋友圈");
    expect(updated[0].images).toEqual(["data:image/png;base64,abc"]);
    expect(updated[0].likes).toEqual([]);
    expect(updated[0].comments).toEqual([]);
  });

  it("toggles the current user's like without duplicating it", () => {
    const moments = loadMoments();
    const postId = moments[0].id;

    expect(moments[0].likes).toContain(demoUsers.current.name);

    const unliked = toggleLike(moments, postId, demoUsers.current);
    expect(unliked[0].likes).not.toContain(demoUsers.current.name);

    const likedAgain = toggleLike(unliked, postId, demoUsers.current);
    expect(likedAgain[0].likes).toContain(demoUsers.current.name);
  });

  it("adds and removes comments for a post", () => {
    const moments = loadMoments();
    const postId = moments[0].id;

    const withComment = addComment(moments, postId, demoUsers.current, "照片很好看");
    const comment = withComment[0].comments.at(-1);

    expect(comment?.author).toBe(demoUsers.current.name);
    expect(comment?.content).toBe("照片很好看");

    const removed = removeComment(withComment, postId, comment!.id, demoUsers.current);
    expect(removed[0].comments.find((item) => item.id === comment!.id)).toBeUndefined();
  });
});
