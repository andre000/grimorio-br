import { describe, expect, it } from "vitest";
import { searchableEntries } from "./searchable-entries.ts";

describe("searchableEntries", () => {
  it("lists Editoras, Pessoas and Sistemas with their pages", () => {
    const entries = searchableEntries({
      works: [],
      publishers: [{ slug: "dp", name: "Dragão de Papel", notes: "", editions: [] }],
      people: [{ slug: "ana", name: "Ana", notes: "", authoredWorks: [], translatedEditions: [] }],
      systems: [{ slug: "d20", name: "D20", notes: "", works: [] }],
    });
    expect(entries).toEqual([
      { kind: "Editora", name: "Dragão de Papel", url: "/editoras/dp/" },
      { kind: "Pessoa", name: "Ana", url: "/pessoas/ana/" },
      { kind: "Sistema", name: "D20", url: "/sistemas/d20/" },
    ]);
  });
});
