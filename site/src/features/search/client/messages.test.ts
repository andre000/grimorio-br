import { describe, expect, it } from "vitest";
import { emptyHint, resultCountMessage, showResultsLabel } from "./messages.ts";

describe("resultCountMessage", () => {
  it("names the count, the term and the number of filters", () => {
    expect(resultCountMessage(0, "", 0)).toBe("Nenhuma obra encontrada.");
    expect(resultCountMessage(1, "tagmar", 0)).toBe("1 obra encontrada para “tagmar”.");
    expect(resultCountMessage(12, "rpg", 2)).toBe("12 obras encontradas para “rpg”, com 2 filtros.");
  });

  it("asks about the suggested term when there is one", () => {
    expect(resultCountMessage(0, "tormneta", 0, "Tormenta")).toBe(
      "Nenhuma obra encontrada para “tormneta”. Você quis dizer “Tormenta”?",
    );
  });
});

describe("emptyHint", () => {
  it("suggests a way out that matches what was searched", () => {
    const hints = [emptyHint("x", 1), emptyHint("x", 0), emptyHint("", 1), emptyHint("", 0)];
    expect(new Set(hints).size).toBe(4);
    expect(hints[0]).toContain("tirar um dos filtros");
    expect(hints[1]).toContain("grafia");
  });
});

describe("showResultsLabel", () => {
  it("only offers Obras when there is something to show", () => {
    expect([0, 1, 5].map(showResultsLabel)).toEqual(["Fechar filtros", "Ver 1 obra", "Ver 5 obras"]);
  });
});
