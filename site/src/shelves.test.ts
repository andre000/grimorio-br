import { describe, expect, it } from "vitest";
import type { Work } from "../../reader/index.ts";
import { shelvesByCategory } from "./shelves.ts";

function work(slug: string, category: string, years: number[]): Work {
  return {
    slug,
    title: slug,
    category: { slug: category, name: category },
    system: { slug: "s", name: "S" },
    genres: [],
    originCountry: "BR",
    isForeignWork: false,
    decades: [],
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

describe("shelvesByCategory", () => {
  const works = [
    work("a", "Aventura", [1990]),
    work("b", "Livro básico", [1994, 2015]),
    work("c", "Livro básico", [2001]),
    work("d", "Livro básico", [2015]),
  ];

  it("puts the category with more Obras first", () => {
    expect(shelvesByCategory(works, 6).map((shelf) => shelf.category)).toEqual(["Livro básico", "Aventura"]);
  });

  it("shows the most recently published Obras first and keeps the full count", () => {
    const [basics] = shelvesByCategory(works, 2);
    expect(basics?.works.map((item) => item.slug)).toEqual(["b", "d"]);
    expect(basics?.total).toBe(3);
  });
});
