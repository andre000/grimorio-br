import { describe, expect, it } from "vitest";
import type { Edition, WhereToFind, Work } from "../reader/index.ts";
import { checkLinks, crowdfundingEditions, formatReport, type LinkRequest } from "./index.ts";

function link(url: string, status: WhereToFind["status"] = "ok"): WhereToFind {
  return { url, access: "loja", checkedAt: "2026-11-01", status };
}

function edition(year: number, links: WhereToFind[]): Edition {
  return {
    year,
    language: "pt-BR",
    publisher: { slug: "dragao-de-papel", name: "Dragão de Papel" },
    whereToFind: links,
  };
}

function work(slug: string, title: string, editions: Edition[]): Work {
  return {
    slug,
    title,
    category: { slug: "livro-basico", name: "Livro básico" },
    system: { slug: "regras-de-cobre", name: "Regras de Cobre" },
    genres: [],
    decades: [],
    authors: [],
    notes: "",
    editions,
  };
}

function fakeInternet(responses: Record<string, number>): LinkRequest {
  return async (url) => {
    const status = responses[url];
    if (status === undefined) throw new Error(`URL inesperada no teste: ${url}`);
    return { status };
  };
}

describe("checkLinks", () => {
  it("reports a link that answers 404 with its Work and Edition", async () => {
    const works = [
      work("lamina-de-cobre", "Lâmina de Cobre", [
        edition(1994, [link("https://loja.exemplo/viva")]),
        edition(2015, [link("https://loja.exemplo/sumiu")]),
      ]),
    ];

    const broken = await checkLinks(
      works,
      fakeInternet({ "https://loja.exemplo/viva": 200, "https://loja.exemplo/sumiu": 404 }),
    );

    expect(broken).toEqual([
      {
        work: { slug: "lamina-de-cobre", title: "Lâmina de Cobre" },
        edition: { year: 2015, language: "pt-BR", publisher: "Dragão de Papel" },
        url: "https://loja.exemplo/sumiu",
        reason: "HTTP 404",
        verdict: "broken",
      },
    ]);
  });

  it("asks for a manual check when a site blocks robots instead of calling the link broken", async () => {
    const works = [
      work("lamina-de-cobre", "Lâmina de Cobre", [
        edition(1994, [link("https://a.exemplo/"), link("https://b.exemplo/"), link("https://c.exemplo/")]),
      ]),
    ];

    const results = await checkLinks(
      works,
      fakeInternet({ "https://a.exemplo/": 403, "https://b.exemplo/": 429, "https://c.exemplo/": 401 }),
    );

    expect(results.map(({ url, verdict }) => ({ url, verdict }))).toEqual([
      { url: "https://a.exemplo/", verdict: "check-by-hand" },
      { url: "https://b.exemplo/", verdict: "check-by-hand" },
      { url: "https://c.exemplo/", verdict: "check-by-hand" },
    ]);
  });

  it("treats a redirect status as a working link", async () => {
    const works = [work("lamina-de-cobre", "Lâmina de Cobre", [edition(1994, [link("https://loja.exemplo/mudou")])])];

    expect(await checkLinks(works, fakeInternet({ "https://loja.exemplo/mudou": 301 }))).toEqual([]);
  });

  it("reports a link that takes too long to answer", async () => {
    const works = [work("lamina-de-cobre", "Lâmina de Cobre", [edition(1994, [link("https://lento.exemplo/")])])];
    const neverAnswers: LinkRequest = (_url, { signal }) =>
      new Promise((_resolve, reject) => signal.addEventListener("abort", () => reject(signal.reason)));

    const broken = await checkLinks(works, neverAnswers, { timeoutMs: 20 });

    expect(broken).toMatchObject([{ url: "https://lento.exemplo/", reason: "Não respondeu em 20 ms" }]);
  });

  it("reports a link whose site cannot be reached", async () => {
    const works = [work("lamina-de-cobre", "Lâmina de Cobre", [edition(1994, [link("https://sumiu.exemplo/")])])];
    const offline: LinkRequest = async () => {
      throw new TypeError("getaddrinfo ENOTFOUND sumiu.exemplo");
    };

    expect(await checkLinks(works, offline)).toMatchObject([
      { url: "https://sumiu.exemplo/", reason: "Falha de conexão: getaddrinfo ENOTFOUND sumiu.exemplo" },
    ]);
  });

  it("shows the underlying network error code instead of a generic fetch failure", async () => {
    const works = [work("lamina-de-cobre", "Lâmina de Cobre", [edition(1994, [link("https://sumiu.exemplo/")])])];
    const offline: LinkRequest = async () => {
      throw new TypeError("fetch failed", { cause: Object.assign(new Error("getaddrinfo"), { code: "ENOTFOUND" }) });
    };

    expect(await checkLinks(works, offline)).toMatchObject([{ reason: "Falha de conexão: ENOTFOUND" }]);
  });

  it("skips links already marked as broken in the catalog", async () => {
    const works = [
      work("lamina-de-cobre", "Lâmina de Cobre", [edition(1994, [link("https://ja-quebrado.exemplo/", "quebrado")])]),
    ];

    expect(await checkLinks(works, fakeInternet({}))).toEqual([]);
  });

  it("checks several links at once without passing the concurrency limit", async () => {
    const urls = Array.from({ length: 10 }, (_, index) => `https://loja.exemplo/${index}`);
    const works = [work("lamina-de-cobre", "Lâmina de Cobre", [edition(1994, urls.map((url) => link(url)))])];
    let inFlight = 0;
    let peak = 0;
    const slowButFine: LinkRequest = async () => {
      inFlight += 1;
      peak = Math.max(peak, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 5));
      inFlight -= 1;
      return { status: 200 };
    };

    await checkLinks(works, slowButFine, { concurrency: 3 });

    expect(peak).toBe(3);
  });

  it("skips Ludopedia links, which refuse robots", async () => {
    const works = [
      work("lamina-de-cobre", "Lâmina de Cobre", [
        edition(1994, [
          link("https://ludopedia.com.br/jogo/lamina-de-cobre"),
          link("https://www.ludopedia.com.br/jogo/lamina-de-cobre"),
        ]),
      ]),
    ];

    expect(await checkLinks(works, fakeInternet({}))).toEqual([]);
  });

  it("lists broken links in catalog order", async () => {
    const works = [
      work("a-obra", "A Obra", [edition(1990, [link("https://x.exemplo/1"), link("https://x.exemplo/2")])]),
      work("b-obra", "B Obra", [edition(2000, [link("https://x.exemplo/3")])]),
    ];
    const slowFirst: LinkRequest = async (url) => {
      await new Promise((resolve) => setTimeout(resolve, url.endsWith("1") ? 15 : 1));
      return { status: 500 };
    };

    const broken = await checkLinks(works, slowFirst, { concurrency: 3 });

    expect(broken.map((item) => item.url)).toEqual(["https://x.exemplo/1", "https://x.exemplo/2", "https://x.exemplo/3"]);
  });

  it("lists the Editions still in crowdfunding, with their links", () => {
    const works = [
      work("lamina-de-cobre", "Lâmina de Cobre", [
        edition(1994, [link("https://loja.exemplo/lamina")]),
        { ...edition(2026, [link("https://catarse.exemplo/lamina")]), crowdfunding: true },
      ]),
      work("cripta-de-vidro", "Cripta de Vidro", [edition(1990, [])]),
    ];

    expect(crowdfundingEditions(works, "2026-12")).toEqual([
      {
        work: { slug: "lamina-de-cobre", title: "Lâmina de Cobre" },
        edition: { year: 2026, language: "pt-BR", publisher: "Dragão de Papel" },
        urls: ["https://catarse.exemplo/lamina"],
      },
    ]);
  });

  it("lists an Edition in crowdfunding only after its expected delivery month has passed", () => {
    const works = [
      work("lamina-de-cobre", "Lâmina de Cobre", [
        { ...edition(2025, []), crowdfunding: true, expectedDelivery: "2026-11" },
        { ...edition(2026, []), crowdfunding: true, expectedDelivery: "2026-12" },
        { ...edition(2026, []), crowdfunding: true, expectedDelivery: "2027-03" },
      ]),
    ];

    expect(crowdfundingEditions(works, "2026-12")).toEqual([
      {
        work: { slug: "lamina-de-cobre", title: "Lâmina de Cobre" },
        edition: { year: 2025, language: "pt-BR", publisher: "Dragão de Papel" },
        expectedDelivery: "2026-11",
        urls: [],
      },
    ]);
  });

  it("shows the expected delivery month in the crowdfunding section", () => {
    const report = formatReport([], "2026-12-21", [
      {
        work: { slug: "lamina-de-cobre", title: "Lâmina de Cobre" },
        edition: { year: 2025, language: "pt-BR", publisher: "Dragão de Papel" },
        expectedDelivery: "2026-11",
        urls: [],
      },
    ]);

    expect(report).toContain(
      "- **Lâmina de Cobre** (`catalogo/obras/lamina-de-cobre.md`), Edição de 2025 · pt-BR · Dragão de Papel · entrega prevista para 2026-11",
    );
  });

  it("adds a separate section for Editions in crowdfunding to the report", () => {
    const report = formatReport([], "2026-12-21", [
      {
        work: { slug: "lamina-de-cobre", title: "Lâmina de Cobre" },
        edition: { year: 2026, language: "pt-BR", publisher: "Dragão de Papel" },
        urls: ["https://catarse.exemplo/lamina"],
      },
    ]);

    expect(report).toBe(
      [
        "O verificador de links rodou em 2026-12-21.",
        "",
        "## Em financiamento (1)",
        "",
        "Confira se o livro já saiu. Se saiu, apague `em_financiamento` e `entrega_prevista` e troque o `ano` pelo ano em que ele saiu. Se ainda não saiu, ponha a nova data em `entrega_prevista`.",
        "",
        "- **Lâmina de Cobre** (`catalogo/obras/lamina-de-cobre.md`), Edição de 2026 · pt-BR · Dragão de Papel",
        "  - https://catarse.exemplo/lamina",
        "",
      ].join("\n"),
    );
  });

  it("formats a report that separates broken links from links to check by hand", () => {
    const report = formatReport(
      [
        {
          work: { slug: "lamina-de-cobre", title: "Lâmina de Cobre" },
          edition: { year: 2015, language: "pt-BR", publisher: "Dragão de Papel" },
          url: "https://loja.exemplo/sumiu",
          reason: "HTTP 404",
          verdict: "broken",
        },
        {
          work: { slug: "cripta-de-vidro", title: "Cripta de Vidro" },
          edition: { year: 1990, language: "pt-BR", publisher: "Casa do Dado" },
          url: "https://loja.exemplo/protegida",
          reason: "HTTP 403",
          verdict: "check-by-hand",
        },
      ],
      "2026-11-26",
    );

    expect(report).toBe(
      [
        "O verificador de links rodou em 2026-11-26.",
        "",
        "## Quebrados (1)",
        "",
        "Confira o link, troque a URL ou mude o `estado` para `quebrado` e a data em `verificado_em`.",
        "",
        "- **Lâmina de Cobre** (`catalogo/obras/lamina-de-cobre.md`), Edição de 2015 · pt-BR · Dragão de Papel",
        "  - https://loja.exemplo/sumiu — HTTP 404",
        "",
        "## Verificar à mão (1)",
        "",
        "O site recusou o robô, mas pode estar funcionando. Abra no navegador antes de mudar qualquer coisa.",
        "",
        "- **Cripta de Vidro** (`catalogo/obras/cripta-de-vidro.md`), Edição de 1990 · pt-BR · Casa do Dado",
        "  - https://loja.exemplo/protegida — HTTP 403",
        "",
      ].join("\n"),
    );
  });
});
