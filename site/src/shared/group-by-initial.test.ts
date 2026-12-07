import { describe, expect, it } from "vitest";
import { groupByInitial } from "./group-by-initial.ts";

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
