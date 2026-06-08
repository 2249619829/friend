import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Moment } from "../types/moment";
import {
  addComment,
  createMoment,
  loadMoments,
  removeComment,
  toggleLike
} from "../services/momentService";

const moments: Moment[] = [
  {
    id: "moment-1",
    author: {
      id: "user-lin",
      name: "林小鹿",
      avatar: "/uploads/avatar.png"
    },
    content: "后端返回的朋友圈",
    images: ["/uploads/one.png"],
    createdAt: "2026-06-08T02:29:45Z",
    likes: ["小雨晴"],
    comments: []
  }
];

const okJson = (data: unknown) =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve(data)
  } as Response);

describe("momentService API client", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn(() => okJson(moments)));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads moments from the backend API", async () => {
    await expect(loadMoments()).resolves.toEqual(moments);

    expect(fetch).toHaveBeenCalledWith("/api/moments");
  });

  it("creates a moment with multipart form data", async () => {
    const file = new File(["hello"], "hello.png", { type: "image/png" });

    await createMoment({
      content: "Spring Boot 发朋友圈",
      images: [file]
    });

    expect(fetch).toHaveBeenCalledWith(
      "/api/moments",
      expect.objectContaining({
        method: "POST",
        body: expect.any(FormData)
      })
    );

    const request = vi.mocked(fetch).mock.calls[0][1]!;
    const body = request.body as FormData;
    expect(body.get("content")).toBe("Spring Boot 发朋友圈");
    expect(body.getAll("images")).toEqual([file]);
  });

  it("toggles likes through the backend API", async () => {
    await toggleLike("moment-1");

    expect(fetch).toHaveBeenCalledWith("/api/moments/moment-1/like", { method: "POST" });
  });

  it("adds and removes comments through the backend API", async () => {
    await addComment("moment-1", "照片很好看");
    await removeComment("moment-1", "comment-1");

    expect(fetch).toHaveBeenNthCalledWith(
      1,
      "/api/moments/moment-1/comments",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "照片很好看" })
      })
    );
    expect(fetch).toHaveBeenNthCalledWith(2, "/api/moments/moment-1/comments/comment-1", {
      method: "DELETE"
    });
  });
});
