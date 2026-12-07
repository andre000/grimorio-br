import { describe, expect, it } from "vitest";
import { splitFeaturedSystems } from "./split-featured-systems.ts";

describe("splitFeaturedSystems", () => {
  it("features Sistemas with more than one Obra, most Obras first, and leaves the rest apart", () => {
    const { featured, others } = splitFeaturedSystems([
      { name: "Solo", works: ["a"] },
      { name: "Beta", works: ["a", "b"] },
      { name: "Alfa", works: ["a", "b"] },
      { name: "Grande", works: ["a", "b", "c"] },
      { name: "Vazio", works: [] },
    ]);
    expect(featured.map((system) => system.name)).toEqual(["Grande", "Alfa", "Beta"]);
    expect(others.map((system) => system.name)).toEqual(["Solo", "Vazio"]);
  });
});
