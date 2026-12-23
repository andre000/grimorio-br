import { describe, expect, it } from "vitest";
import type { Publisher, Work } from "#reader";
import { closingCampaigns, todayInBrazil, topPublishers, worksByDecade } from "./home.ts";

function work(slug: string, years: number[]): Work {
  return {
    slug,
    title: slug,
    category: { slug: "c", name: "C" },
    system: { slug: "s", name: "S" },
    genres: [],
    decades: [...new Set(years.map((year) => Math.floor(year / 10) * 10))],
    authors: [],
    notes: "",
    editions: years.map((year) => ({
      year,
      language: "pt-BR",
      publisher: { slug: "p", name: "P" },
      notes: "",
      whereToFind: [],
    })),
  } as Work;
}

function publisher(name: string, workSlugs: string[]): Publisher {
  return {
    slug: name.toLowerCase(),
    name,
    notes: "",
    editions: workSlugs.map((slug) => ({ work: { slug, title: slug }, year: 2000, language: "pt-BR" })),
  };
}

describe("worksByDecade", () => {
  it("counts each Obra once in every decade it had an Edição, oldest decade first", () => {
    const works = [work("a", [1991, 1995]), work("b", [1998, 2003]), work("c", [2005])];
    expect(worksByDecade(works)).toEqual([
      { decade: 1990, total: 2 },
      { decade: 2000, total: 2 },
    ]);
  });
});

describe("topPublishers", () => {
  it("ranks Editoras by how many different Obras they published", () => {
    const publishers = [
      publisher("Buró", ["a", "a", "b"]),
      publisher("Jambô", ["a", "b", "c"]),
      publisher("Devir", ["d"]),
    ];
    expect(topPublishers(publishers, 2)).toEqual([
      { slug: "jambô", name: "Jambô", total: 3 },
      { slug: "buró", name: "Buró", total: 2 },
    ]);
  });

  it("leaves out Editoras with no Edição", () => {
    expect(topPublishers([publisher("Vazia", [])], 5)).toEqual([]);
  });
});

describe("closingCampaigns", () => {
  function funded(slug: string, campaignEnd?: string): Work {
    const base = work(slug, [2026]);
    return { ...base, editions: [{ ...base.editions[0]!, crowdfunding: true, ...(campaignEnd && { campaignEnd }) }] };
  }

  it("lists open campaigns from the one closing first, by title on the same day", () => {
    const works = [funded("zeta", "2027-01-08"), funded("alfa", "2027-01-08"), funded("beta", "2026-12-27")];
    expect(closingCampaigns(works, "2026-12-23").map(({ work, campaignEnd }) => [work.slug, campaignEnd])).toEqual([
      ["beta", "2026-12-27"],
      ["alfa", "2027-01-08"],
      ["zeta", "2027-01-08"],
    ]);
  });

  it("stops at the limit, keeping the ones that close first", () => {
    const works = [funded("c", "2027-01-03"), funded("a", "2027-01-01"), funded("b", "2027-01-02")];
    expect(closingCampaigns(works, "2026-12-23", 2).map(({ work }) => work.slug)).toEqual(["a", "b"]);
  });

  it("keeps a campaign on its last day and leaves out closed or undated ones", () => {
    const works = [funded("hoje", "2026-12-23"), funded("ontem", "2026-12-22"), funded("sem-data"), work("publicada", [2020])];
    expect(closingCampaigns(works, "2026-12-23").map(({ work }) => work.slug)).toEqual(["hoje"]);
  });
});

describe("todayInBrazil", () => {
  it("uses the São Paulo date, not the UTC one", () => {
    expect(todayInBrazil(new Date("2026-12-24T01:30:00Z"))).toBe("2026-12-23");
    expect(todayInBrazil(new Date("2026-12-24T03:30:00Z"))).toBe("2026-12-24");
  });
});
