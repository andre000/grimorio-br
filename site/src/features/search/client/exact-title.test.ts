import { describe, expect, it } from "vitest";
import { exactTitleFirst } from "./exact-title.ts";

const results = (...titles: string[]) => titles.map((title) => ({ meta: { title } }));

describe("exactTitleFirst", () => {
  it("moves the Work whose title is the search term to the top", () => {
    const sorted = exactTitleFirst(results("Tormenta20 — Só Aventuras", "Tormenta20", "Tormenta20 — Atlas"), "tormenta20");
    expect(sorted).toEqual(results("Tormenta20", "Tormenta20 — Só Aventuras", "Tormenta20 — Atlas"));
  });

  it("ignores accents", () => {
    expect(exactTitleFirst(results("Ação", "Aiyé"), "aiye")).toEqual(results("Aiyé", "Ação"));
  });

  it("keeps the order when no title is the search term", () => {
    expect(exactTitleFirst(results("B", "A"), "c")).toEqual(results("B", "A"));
  });
});
