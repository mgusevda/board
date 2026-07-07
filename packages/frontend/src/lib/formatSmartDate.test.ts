import { describe, expect, it } from "vitest";
import { formatSmartDate } from "./formatSmartDate";

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

describe("formatSmartDate", () => {
  it('formats a timestamp from today as "Today HH:MM"', () => {
    const now = new Date();
    now.setHours(9, 5, 0, 0);

    expect(formatSmartDate(now.toISOString())).toBe(
      `Today ${pad(now.getHours())}:${pad(now.getMinutes())}`
    );
  });

  it('formats yesterday\'s timestamp as "Yesterday"', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    expect(formatSmartDate(yesterday.toISOString())).toBe("Yesterday");
  });

  it('formats older timestamps as "Mon D"', () => {
    const older = new Date();
    older.setDate(older.getDate() - 10);

    expect(formatSmartDate(older.toISOString())).toMatch(/^[A-Z][a-z]{2} \d{1,2}$/);
  });
});
