import { describe, expect, it } from "vitest";
import { closingPhrase, daysUntil } from "./campaign-days.ts";

describe("daysUntil", () => {
  it("counts calendar days from the local date, whatever the hour", () => {
    expect(daysUntil("2026-12-27", new Date(2026, 11, 23, 0, 5))).toBe(4);
    expect(daysUntil("2026-12-27", new Date(2026, 11, 23, 23, 55))).toBe(4);
  });

  it("crosses the year and gives zero on the last day and negative after it", () => {
    expect(daysUntil("2027-01-01", new Date(2026, 11, 31))).toBe(1);
    expect(daysUntil("2026-12-27", new Date(2026, 11, 27))).toBe(0);
    expect(daysUntil("2026-12-27", new Date(2026, 11, 28))).toBe(-1);
  });
});

describe("closingPhrase", () => {
  it("says today, tomorrow or the number of days", () => {
    expect(closingPhrase(0)).toBe("fecha hoje");
    expect(closingPhrase(1)).toBe("fecha amanhã");
    expect(closingPhrase(4)).toBe("fecha em 4 dias");
  });
});
