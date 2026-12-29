import { describe, expect, it } from "vitest";
import type { Work } from "#reader";
import { searchableEntries } from "./searchable-entries.ts";

describe("searchableEntries", () => {
  it("lists Editoras, Pessoas and Sistemas with their pages", () => {
    const entries = searchableEntries({
      works: [],
      publishers: [{ slug: "dp", name: "Dragão de Papel", notes: "", editions: [] }],
      people: [{ slug: "ana", name: "Ana", notes: "", authoredWorks: [] }],
      systems: [{ slug: "d20", name: "D20", notes: "", works: [] }],
    });
    expect(entries).toEqual([
      { kind: "Editora", name: "Dragão de Papel", url: "/editoras/dp/" },
      { kind: "Pessoa", name: "Ana", url: "/pessoas/ana/" },
      { kind: "Sistema", name: "D20", url: "/sistemas/d20/" },
    ]);
  });

  it("lists a Gênero first, with how many Obras its page has", () => {
    const works = ["a", "b", "c"].map((slug) => ({
      slug,
      title: slug,
      genres: [{ slug: "horror", name: "Horror" }],
      editions: [{ year: 2020 }],
    })) as unknown as Work[];
    const entries = searchableEntries({ works, publishers: [], people: [], systems: [] });
    expect(entries).toEqual([{ kind: "Gênero", name: "Horror", url: "/generos/horror/", total: 3 }]);
  });
});
