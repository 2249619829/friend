import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import type { Moment } from "../types/moment";

const seedMoments: Moment[] = [
  {
    id: "moment-hike",
    author: { id: "user-lin", name: "林小鹿", avatar: "/uploads/lin.png" },
    content: "周末爬山吸氧的一天 🌿 远离城市的喧嚣，心情都变好了～",
    images: ["/uploads/hike-1.png"],
    createdAt: "2026-06-08T02:29:45Z",
    likes: ["小雨晴", "阿杰", "陈小满", "旺仔"],
    comments: []
  },
  {
    id: "moment-coffee",
    author: { id: "user-ajie", name: "阿杰", avatar: "/uploads/ajie.png" },
    content: "今日咖啡打卡 ☕ 喜欢这个角落，安静又舒服。",
    images: ["/uploads/coffee-1.png"],
    createdAt: "2026-06-08T02:18:00Z",
    likes: ["小雨晴"],
    comments: []
  }
];

const okJson = (data: unknown) =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve(data)
  } as Response);

describe("App", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn(() => okJson(seedMoments)));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the approved Moments-style shell and backend posts", async () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "朋友圈" })).toBeInTheDocument();
    expect(screen.getByText("小雨晴")).toBeInTheDocument();
    expect(await screen.findByText(/周末爬山吸氧的一天/)).toBeInTheDocument();
    expect(screen.getByText(/今日咖啡打卡/)).toBeInTheDocument();
  });

  it("publishes a text moment at the top of the feed", async () => {
    const user = userEvent.setup();
    vi.mocked(fetch)
      .mockResolvedValueOnce(await okJson(seedMoments))
      .mockResolvedValueOnce(
        await okJson([
          {
            ...seedMoments[0],
            id: "moment-new",
            content: "今天开始学 React 朋友圈",
            likes: [],
            comments: []
          },
          ...seedMoments
        ])
      );
    render(<App />);

    await user.type(await screen.findByPlaceholderText("分享此刻..."), "今天开始学 React 朋友圈");
    await user.selectOptions(screen.getByLabelText("可见范围"), "PRIVATE");
    await user.click(screen.getByRole("button", { name: "发布" }));

    await waitFor(() => {
      const articles = screen.getAllByRole("article");
      expect(within(articles[0]).getByText("今天开始学 React 朋友圈")).toBeInTheDocument();
    });
  });

  it("toggles like from the action popover", async () => {
    const user = userEvent.setup();
    vi.mocked(fetch)
      .mockResolvedValueOnce(await okJson(seedMoments))
      .mockResolvedValueOnce(await okJson([{ ...seedMoments[0], likes: ["阿杰"] }, seedMoments[1]]));
    render(<App />);

    const firstPost = (await screen.findAllByRole("article"))[0];
    await user.click(within(firstPost).getByRole("button", { name: "更多操作" }));
    await user.click(screen.getByRole("button", { name: "取消赞" }));

    expect(within(firstPost).queryByText(/小雨晴，阿杰，陈小满，旺仔/)).not.toBeInTheDocument();
  });

  it("adds a comment from the action popover", async () => {
    const user = userEvent.setup();
    vi.mocked(fetch)
      .mockResolvedValueOnce(await okJson(seedMoments))
      .mockResolvedValueOnce(
        await okJson([
          {
            ...seedMoments[0],
            comments: [
              {
                id: "comment-new",
                author: "小雨晴",
                authorId: "user-current",
                content: "这个页面我会写了",
                createdAt: "2026-06-08T02:31:10Z"
              }
            ]
          },
          seedMoments[1]
        ])
      );
    render(<App />);

    const firstPost = (await screen.findAllByRole("article"))[0];
    await user.click(within(firstPost).getByRole("button", { name: "更多操作" }));
    await user.click(screen.getByRole("button", { name: "评论" }));
    await user.type(within(firstPost).getByPlaceholderText("评论"), "这个页面我会写了");
    await user.click(within(firstPost).getByRole("button", { name: "发送评论" }));

    expect(within(firstPost).getByText(/这个页面我会写了/)).toBeInTheDocument();
  });

  it("deletes the current user's own moment from the action popover", async () => {
    const user = userEvent.setup();
    const ownMoment: Moment = {
      ...seedMoments[0],
      id: "moment-own",
      author: { id: "user-current", name: "小雨晴", avatar: "/uploads/current.png" },
      content: "我自己发的动态"
    };
    vi.mocked(fetch)
      .mockResolvedValueOnce(await okJson([ownMoment, ...seedMoments]))
      .mockResolvedValueOnce(await okJson(seedMoments));
    render(<App />);

    const firstPost = (await screen.findAllByRole("article"))[0];
    await user.click(within(firstPost).getByRole("button", { name: "更多操作" }));
    await user.click(screen.getByRole("button", { name: "删除" }));

    await waitFor(() => {
      expect(screen.queryByText("我自己发的动态")).not.toBeInTheDocument();
    });
  });

  it("opens another user's album from their avatar and returns to the timeline", async () => {
    const user = userEvent.setup();
    vi.mocked(fetch)
      .mockResolvedValueOnce(await okJson(seedMoments))
      .mockResolvedValueOnce(await okJson([seedMoments[0]]))
      .mockResolvedValueOnce(await okJson(seedMoments));
    render(<App />);

    const firstPost = (await screen.findAllByRole("article"))[0];
    await user.click(within(firstPost).getByRole("button", { name: "查看林小鹿的朋友圈" }));

    await waitFor(() => {
      expect(screen.getByAltText("林小鹿头像")).toBeInTheDocument();
      expect(screen.queryByText(/今日咖啡打卡/)).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "返回朋友圈" }));

    await waitFor(() => {
      expect(screen.getByAltText("小雨晴头像")).toBeInTheDocument();
      expect(screen.getByText(/今日咖啡打卡/)).toBeInTheDocument();
    });
  });
});
