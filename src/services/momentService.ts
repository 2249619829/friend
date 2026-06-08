import type { Moment, NewMomentInput } from "../types/moment";

// 这个文件是前端的数据访问层。
// React 组件不直接写 fetch，而是调用这里的函数；这样以后接口路径或参数变化时，
// 主要改这个文件即可，页面组件不用跟着到处改。

async function requestMoments(url: string, init?: RequestInit): Promise<Moment[]> {
  const response = init ? await fetch(url, init) : await fetch(url);

  if (!response.ok) {
    throw new Error(`Moments API failed: ${response.status}`);
  }

  return response.json() as Promise<Moment[]>;
}

// 从 Spring Boot 后端读取朋友圈列表。
export function loadMoments(options?: { cursor?: string; limit?: number }): Promise<Moment[]> {
  const params = new URLSearchParams();
  if (options?.cursor) {
    params.set("cursor", options.cursor);
  }
  if (options?.limit) {
    params.set("limit", String(options.limit));
  }

  const query = params.toString();
  return requestMoments(query ? `/api/moments?${query}` : "/api/moments");
}

// 读取某个用户自己的朋友圈相册。
export function loadAlbum(userId: string): Promise<Moment[]> {
  return requestMoments(`/api/users/${userId}/album`);
}

// 发布朋友圈。
// 图片使用 multipart/form-data 上传：content 是普通字段，images 是多个文件字段。
// 注意这里不要手动设置 Content-Type；浏览器会自动带上 multipart boundary。
export function createMoment(input: NewMomentInput): Promise<Moment[]> {
  const formData = new FormData();
  formData.append("content", input.content);
  formData.append("visibility", input.visibility ?? "FRIENDS");
  input.images.slice(0, 9).forEach((image) => formData.append("images", image));

  return requestMoments("/api/moments", {
    method: "POST",
    body: formData
  });
}

// 删除当前演示用户自己的朋友圈动态。
export function removeMoment(postId: string): Promise<Moment[]> {
  return requestMoments(`/api/moments/${postId}`, { method: "DELETE" });
}

// 点赞/取消赞由后端判断当前用户是否已经点过赞。
export function toggleLike(postId: string): Promise<Moment[]> {
  return requestMoments(`/api/moments/${postId}/like`, { method: "POST" });
}

// 添加评论。后端会校验空评论，并写入当前演示用户。
export function addComment(postId: string, content: string): Promise<Moment[]> {
  return requestMoments(`/api/moments/${postId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content })
  });
}

// 删除评论。后端只会删除当前演示用户自己的评论。
export function removeComment(postId: string, commentId: string): Promise<Moment[]> {
  return requestMoments(`/api/moments/${postId}/comments/${commentId}`, {
    method: "DELETE"
  });
}
