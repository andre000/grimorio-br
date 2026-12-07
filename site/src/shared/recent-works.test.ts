import { describe, expect, it } from "vitest";
import type { Work } from "#reader";
import { recentWorks } from "./recent-works.ts";

function work(slug: string, years: number[]): Work {
  return {
    slug,
    title: slug,
    category: { slug: "c", name: "C" },
    system: { slug: "s", name: "S" },
    genres: [],
    originCountry: "BR",
    isForeignWork: false,
    decades: [...new Set(years.map((year) => Math.floor(year / 10) * 10))],
    authors: [],
    notes: "",
    editions: years.map((year) => ({
      year,
      language: "pt-BR",
      publisher: { slug: "p", name: "P" },
      translators: [],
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
