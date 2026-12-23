import { describe, expect, it } from "vitest";
import { closingPhrase, daysUntil, todayInBrazil } from "./campaign-days.ts";

describe("todayInBrazil", () => {
  it("uses the São Paulo date, not the UTC one", () => {
    expect(todayInBrazil(new Date("2026-12-24T01:30:00Z"))).toBe("2026-12-23");
    expect(todayInBrazil(new Date("2026-12-24T03:30:00Z"))).toBe("2026-12-24");
  });
});

describe("daysUntil", () => {
  it("counts calendar days in São Paulo, whatever the hour", () => {
    expect(daysUntil("2026-12-27", new Date("2026-12-23T03:05:00Z"))).toBe(4);
    expect(daysUntil("2026-12-27", new Date("2026-12-24T02:55:00Z"))).toBe(4);
  });

  it("crosses the year and gives zero on the last day and negative after it", () => {
    expect(daysUntil("2027-01-01", new Date("2026-12-31T15:00:00Z"))).toBe(1);
    expect(daysUntil("2026-12-27", new Date("2026-12-27T15:00:00Z"))).toBe(0);
    expect(daysUntil("2026-12-27", new Date("2026-12-28T15:00:00Z"))).toBe(-1);
  });
});

describe("closingPhrase", () => {
  it("says today, tomorrow or the number of days", () => {
    expect(closingPhrase(0)).toBe("fecha hoje");
    expect(closingPhrase(1)).toBe("fecha amanhã");
    expect(closingPhrase(4)).toBe("fecha em 4 dias");
  });
});
