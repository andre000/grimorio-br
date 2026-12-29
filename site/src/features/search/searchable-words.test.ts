import { describe, expect, it } from "vitest";
import type { Catalog } from "#reader";
import { searchableWords } from "./searchable-words.ts";

describe("searchableWords", () => {
  it("lists each word of the catalog names once, most frequent first", () => {
    const catalog = {
      works: [{ title: "Ação: Dragão" }, { title: "O dragão" }],
      publishers: [{ name: "Dragão de Papel" }],
      people: [{ name: "Ana “Momo” Sá" }],
      systems: [],
    } as unknown as Catalog;
    expect(searchableWords(catalog)).toEqual(["Dragão", "Ação", "Papel", "Momo"]);
  });
});
