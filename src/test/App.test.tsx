import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../App";

describe("App", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders the approved Moments-style shell and seeded posts", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "朋友圈" })).toBeInTheDocument();
    expect(screen.getByText("小雨晴")).toBeInTheDocument();
    expect(screen.getByText(/周末爬山吸氧的一天/)).toBeInTheDocument();
    expect(screen.getByText(/今日咖啡打卡/)).toBeInTheDocument();
  });

  it("publishes a text moment at the top of the feed", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByPlaceholderText("分享此刻..."), "今天开始学 React 朋友圈");
    await user.click(screen.getByRole("button", { name: "发布" }));

    const articles = screen.getAllByRole("article");
    expect(within(articles[0]).getByText("今天开始学 React 朋友圈")).toBeInTheDocument();
  });

  it("toggles like from the action popover", async () => {
    const user = userEvent.setup();
    render(<App />);

    const firstPost = screen.getAllByRole("article")[0];
    await user.click(within(firstPost).getByRole("button", { name: "更多操作" }));
    await user.click(screen.getByRole("button", { name: "取消赞" }));

    expect(within(firstPost).queryByText(/小雨晴，阿杰，陈小满，旺仔/)).not.toBeInTheDocument();
  });

  it("adds a comment from the action popover", async () => {
    const user = userEvent.setup();
    render(<App />);

    const firstPost = screen.getAllByRole("article")[0];
    await user.click(within(firstPost).getByRole("button", { name: "更多操作" }));
    await user.click(screen.getByRole("button", { name: "评论" }));
    await user.type(within(firstPost).getByPlaceholderText("评论"), "这个页面我会写了");
    await user.click(within(firstPost).getByRole("button", { name: "发送评论" }));

    expect(within(firstPost).getByText(/这个页面我会写了/)).toBeInTheDocument();
  });
});
