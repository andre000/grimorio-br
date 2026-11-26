import { describe, expect, it } from "vitest";
import type { Publisher, Work } from "../../reader/index.ts";
import { recentWorks, topPublishers, worksByDecade } from "./home.ts";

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

function publisher(name: string, workSlugs: string[]): Publisher {
  return {
    slug: name.toLowerCase(),
    name,
    notes: "",
    editions: workSlugs.map((slug) => ({ work: { slug, title: slug }, year: 2000, language: "pt-BR" })),
  };
}

describe("recentWorks", () => {
  it("lists the Obras with the newest Edição first", () => {
    const works = [work("a", [1990]), work("b", [1995, 2022]), work("c", [2010])];
    expect(recentWorks(works, 2).map((item) => item.slug)).toEqual(["b", "c"]);
  });
});

describe("worksByDecade", () => {
  it("counts each Obra once in every decade it had an Edição, oldest decade first", () => {
    const works = [work("a", [1991, 1995]), work("b", [1998, 2003]), work("c", [2005])];
    expect(worksByDecade(works)).toEqual([
      { decade: 1990, total: 2 },
      { decade: 2000, total: 2 },
    ]);
  });
});

describe("topPublishers", () => {
  it("ranks Editoras by how many different Obras they published", () => {
    const publishers = [
      publisher("Buró", ["a", "a", "b"]),
      publisher("Jambô", ["a", "b", "c"]),
      publisher("Devir", ["d"]),
    ];
    expect(topPublishers(publishers, 2)).toEqual([
      { slug: "jambô", name: "Jambô", total: 3 },
      { slug: "buró", name: "Buró", total: 2 },
    ]);
  });

  it("leaves out Editoras with no Edição", () => {
    expect(topPublishers([publisher("Vazia", [])], 5)).toEqual([]);
  });
});
