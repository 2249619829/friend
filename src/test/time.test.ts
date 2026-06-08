import { describe, expect, it } from "vitest";
import { formatMomentTime } from "../utils/time";

describe("formatMomentTime", () => {
  const now = new Date("2026-06-08T10:30:00+08:00");

  it("shows moments created within one minute as just now", () => {
    expect(formatMomentTime("2026-06-08T10:29:45+08:00", now)).toBe("刚刚");
  });

  it("shows minutes and hours for same-day moments", () => {
    expect(formatMomentTime("2026-06-08T10:18:00+08:00", now)).toBe("12分钟前");
    expect(formatMomentTime("2026-06-08T08:30:00+08:00", now)).toBe("2小时前");
  });

  it("shows yesterday and month-day for older moments", () => {
    expect(formatMomentTime("2026-06-07T22:00:00+08:00", now)).toBe("昨天");
    expect(formatMomentTime("2026-05-30T12:00:00+08:00", now)).toBe("5月30日");
  });
});
