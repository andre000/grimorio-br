import { describe, expect, it } from "vitest";
import { groupByInitial, searchableEntries } from "./entries.ts";

describe("groupByInitial", () => {
  it("groups names by first letter, ignoring accents, in alphabetical order", () => {
    const groups = groupByInitial([{ name: "Zé" }, { name: "Ábaco" }, { name: "andré" }, { name: "3D&T" }]);
    expect(groups.map((group) => [group.initial, group.items.map((item) => item.name)])).toEqual([
      ["#", ["3D&T"]],
      ["A", ["Ábaco", "andré"]],
      ["Z", ["Zé"]],
    ]);
  });
});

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
