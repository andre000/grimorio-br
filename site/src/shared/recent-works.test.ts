import { describe, expect, it } from "vitest";
import type { Work } from "#reader";
import { recentReleases, recentWorks } from "./recent-works.ts";

function work(slug: string, years: number[]): Work {
  return {
    slug,
    title: slug,
    category: { slug: "c", name: "C" },
    system: { slug: "s", name: "S" },
    genres: [],
    decades: [...new Set(years.map((year) => Math.floor(year / 10) * 10))],
    authors: [],
    notes: "",
    editions: years.map((year) => ({
      year,
      language: "pt-BR",
      publisher: { slug: "p", name: "P" },
      notes: "",
      whereToFind: [],
    })),
  } as Work;
}

describe("recentWorks", () => {
  it("lists the Obras with the newest Edição first", () => {
    const works = [work("a", [1990]), work("b", [1995, 2022]), work("c", [2010])];
    expect(recentWorks(works, 2).map((item) => item.slug)).toEqual(["b", "c"]);
  });
});

function released(slug: string, releaseDate: string | undefined, crowdfunding = false): Work {
  const item = work(slug, [2026]);
  Object.assign(item.editions[0]!, { releaseDate, ...(crowdfunding && { crowdfunding }) });
  return item;
}

describe("release dates", () => {
  const works = [
    released("a-undated", undefined),
    released("b-month", "2026-07"),
    released("c-day", "2026-07-16"),
    released("d-newest", "2026-12-01"),
    released("e-future", "2026-12-31"),
  ];

  it("orders Obras of the same year by release date, undated last", () => {
    expect(recentWorks(works, 5).map((item) => item.slug)).toEqual(["e-future", "d-newest", "c-day", "b-month", "a-undated"]);
  });

  it("only lists as a release what has a known date and is already out", () => {
    const releases = recentReleases([...works, released("f-funding", undefined, true)], "2026-12-29", 5);
    expect(releases.map(({ work: item }) => item.slug)).toEqual(["d-newest", "c-day", "b-month"]);
  });
});
