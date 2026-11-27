import { describe, expect, it } from "vitest";
import type { NamedRef, Work } from "../../reader/index.ts";
import { decadePages, genrePages, hasGenrePage, listIntro } from "./lists.ts";

function work(slug: string, genres: NamedRef[], editions: [number, string][], isForeignWork = false): Work {
  return {
    slug,
    title: slug,
    category: { slug: "livro-basico", name: "Livro básico" },
    system: { slug: "s", name: "S" },
    genres,
    originCountry: isForeignWork ? "US" : "BR",
    isForeignWork,
    decades: [...new Set(editions.map(([year]) => Math.floor(year / 10) * 10))],
    authors: [],
    notes: "",
    editions: editions.map(([year, publisher]) => ({
      year,
      language: "pt-BR",
      publisher: { slug: publisher, name: publisher },
      translators: [],
      whereToFind: [],
    })),
  };
}

const horror = { slug: "horror", name: "Horror" };
const mystery = { slug: "misterio", name: "Mistério" };
const folklore = { slug: "folclore-brasileiro", name: "Folclore brasileiro" };

describe("genrePages", () => {
  it("keeps only Gêneros with at least 3 Obras, newest Obra first", () => {
    const works = [
      work("a", [horror], [[1994, "p"]]),
      work("b", [horror, mystery], [[2020, "p"]]),
      work("c", [horror, mystery], [[2005, "p"]]),
    ];
    const pages = genrePages(works);
    expect(pages.map((page) => page.slug)).toEqual(["horror"]);
    expect(pages[0].name).toBe("Horror");
    expect(pages[0].works.map((item) => item.slug)).toEqual(["b", "c", "a"]);
  });

  it("breaks ties by name", () => {
    const works = [
      work("a", [mystery, folklore], [[2000, "p"]]),
      work("b", [mystery, folklore], [[2000, "p"]]),
      work("c", [mystery, folklore], [[2000, "p"]]),
    ];
    expect(genrePages(works).map((page) => page.slug)).toEqual(["folclore-brasileiro", "misterio"]);
  });
});

describe("hasGenrePage", () => {
  it("is false for a Gênero below the minimum", () => {
    const works = [
      work("a", [horror], [[2000, "p"]]),
      work("b", [horror, mystery], [[2000, "p"]]),
      work("c", [horror, mystery], [[2000, "p"]]),
    ];
    const pages = genrePages(works);
    expect(hasGenrePage(pages, "horror")).toBe(true);
    expect(hasGenrePage(pages, "misterio")).toBe(false);
  });
});

describe("decadePages", () => {
  it("counts an Obra with two Edições in the same decade once, and drops decades below the minimum", () => {
    const works = [
      work("a", [], [[1994, "p"], [1998, "p"]]),
      work("b", [], [[1991, "p"], [2001, "p"]]),
      work("c", [], [[1999, "p"], [2010, "p"]]),
    ];
    const pages = decadePages(works);
    expect(pages.map((page) => page.decade)).toEqual([1990]);
    expect(pages[0].works.map((item) => item.slug).sort()).toEqual(["a", "b", "c"]);
  });
});

describe("listIntro", () => {
  const national = [
    work("a", [horror], [[1994, "Daemon"]]),
    work("b", [horror], [[2010, "Jambo"]]),
    work("c", [horror], [[2025, "Jambo"]]),
  ];

  it("counts Obras, years and Editoras", () => {
    expect(listIntro(national, "RPGs de horror")).toBe("3 RPGs de horror publicados no Brasil entre 1994 e 2025, de 2 editoras.");
  });

  it("mentions foreign Obras when there are any", () => {
    const works = [...national, work("d", [horror], [[2000, "Devir"]], true)];
    expect(listIntro(works, "RPGs de horror")).toBe(
      "4 RPGs de horror publicados no Brasil entre 1994 e 2025, de 3 editoras. Inclui obras nacionais e edições em português de jogos estrangeiros.",
    );
  });

  it("uses a single year when all Edições share it", () => {
    const works = [work("a", [], [[2025, "p"]]), work("b", [], [[2025, "p"]]), work("c", [], [[2025, "p"]])];
    expect(listIntro(works, "RPGs")).toBe("3 RPGs publicados no Brasil em 2025, de 1 editora.");
  });

  it("counts only the Edições inside the decade", () => {
    const works = [
      work("a", [], [[1994, "Daemon"], [2010, "Jambo"]]),
      work("b", [], [[1991, "Daemon"]]),
      work("c", [], [[1999, "GSA"]]),
    ];
    expect(listIntro(works, "RPGs dos anos 1990", 1990)).toBe(
      "3 RPGs dos anos 1990 publicados no Brasil entre 1991 e 1999, de 2 editoras.",
    );
  });
});
