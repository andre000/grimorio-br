import { describe, expect, it } from "vitest";
import type { Edition } from "#reader";
import { crowdfundingEdition, crowdfundingLabel } from "./crowdfunding.ts";

function edition(year: number, extra: Partial<Edition> = {}): Edition {
  return { year, language: "pt-BR", publisher: { slug: "p", name: "P" }, whereToFind: [], ...extra };
}

describe("crowdfundingEdition", () => {
  it("finds the earliest edition in crowdfunding", () => {
    const editions = [edition(2026, { crowdfunding: true, number: 3 }), edition(2020), edition(2025, { crowdfunding: true })];
    expect(crowdfundingEdition(editions)?.year).toBe(2025);
  });

  it("returns undefined when no edition is in crowdfunding", () => {
    expect(crowdfundingEdition([edition(2020)])).toBeUndefined();
  });
});

describe("crowdfundingLabel", () => {
  it("shows the expected delivery month", () => {
    expect(crowdfundingLabel(edition(2026, { crowdfunding: true, expectedDelivery: "2027-05" }))).toBe(
      "Em financiamento · entrega mai/2027",
    );
  });

  it("omits the delivery when there is none", () => {
    expect(crowdfundingLabel(edition(2026, { crowdfunding: true }))).toBe("Em financiamento");
  });
});
