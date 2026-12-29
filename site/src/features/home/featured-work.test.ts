import { describe, expect, it } from "vitest";
import type { Work } from "#reader";
import { featuredWork, weekNumber } from "./featured-work.ts";

const works = Array.from({ length: 50 }, (_, index) => ({ slug: `work-${index}` }) as Work);

describe("weekNumber", () => {
  it("changes at midnight on Monday in Brazil", () => {
    const sunday = weekNumber(new Date("2027-01-04T02:59:59Z"));
    const monday = weekNumber(new Date("2027-01-04T03:00:00Z"));
    expect(monday).toBe(sunday + 1);
    expect(weekNumber(new Date("2027-01-11T02:59:59Z"))).toBe(monday);
  });
});

describe("featuredWork", () => {
  it("returns nothing without works", () => {
    expect(featuredWork([], 1)).toBeUndefined();
  });

  it("does not depend on the order of the works", () => {
    expect(featuredWork([...works].reverse(), 2974)).toBe(featuredWork(works, 2974));
  });

  it("varies across weeks", () => {
    const slugs = Array.from({ length: 50 }, (_, week) => featuredWork(works, 2974 + week)?.slug);
    expect(new Set(slugs).size).toBeGreaterThan(20);
  });

  it("keeps the pick of the week when another work leaves the catalog", () => {
    const pick = featuredWork(works, 2974);
    const other = works.find((work) => work !== pick);
    expect(featuredWork(works.filter((work) => work !== other), 2974)).toBe(pick);
  });
});
