import { describe, expect, it } from "vitest";
import { searchQuery } from "./search-query.ts";

describe("searchQuery", () => {
  it("is empty when nothing was searched", () => {
    expect(searchQuery("", undefined, {})).toBe("");
  });

  it("leaves out the order that is already the default", () => {
    expect(searchQuery("rpg", "relevancia", {})).toBe("q=rpg");
    expect(searchQuery("", "titulo", {})).toBe("");
    expect(searchQuery("rpg", "titulo", {})).toBe("q=rpg&ordem=titulo");
  });

  it("repeats the filter name for each chosen value", () => {
    const params = new URLSearchParams(searchQuery("", undefined, { Gênero: { any: ["Horror", "Fantasia"] } }));
    expect(params.getAll("Gênero")).toEqual(["Horror", "Fantasia"]);
  });
});
