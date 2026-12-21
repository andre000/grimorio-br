import { describe, expect, it } from "vitest";
import type { Person, Publisher, Work } from "#reader";
import {
  breadcrumbData,
  itemListData,
  personData,
  publisherData,
  serializeJsonLd,
  websiteData,
  workData,
} from "./structured-data.ts";

const site = new URL("https://grimoriobr.com");

function work(overrides: Partial<Work> = {}): Work {
  return {
    slug: "3det",
    title: "3DeT",
    category: { slug: "livro-basico", name: "Livro básico" },
    system: { slug: "3det", name: "3D&T" },
    genres: [{ slug: "fantasia", name: "Fantasia" }],
    decades: [1990],
    authors: [{ slug: "marcelo-cassaro", name: "Marcelo Cassaro" }],
    notes: "RPG de anime.",
    editions: [
      {
        year: 1994,
        language: "pt-BR",
        publisher: { slug: "daemon", name: "Daemon" },
        whereToFind: [],
      },
      {
        year: 2024,
        language: "pt-BR",
        publisher: { slug: "jambo", name: "Jambo" },
        isbn: "978-65-88634-82-0",
        whereToFind: [],
      },
    ],
    ...overrides,
  };
}

describe("serializeJsonLd", () => {
  it("never closes the script tag and round-trips through JSON.parse", () => {
    const data = { name: "a</script><b>" };
    const result = serializeJsonLd(data);
    expect(result).not.toContain("</script>");
    expect(result).not.toContain("<");
    expect(JSON.parse(result)).toEqual(data);
  });
});

describe("websiteData", () => {
  it("describes the site with a search action", () => {
    const data = websiteData(site, "Grimório BR") as Record<string, any>;
    expect(data["@context"]).toBe("https://schema.org");
    expect(data["@type"]).toBe("WebSite");
    expect(data.name).toBe("Grimório BR");
    expect(data.url).toBe("https://grimoriobr.com/");
    expect(data.inLanguage).toBe("pt-BR");
    expect(data.alternateName).toBe("Grimório");
    expect(data.publisher.logo).toBe("https://grimoriobr.com/logo.png");
    expect(data.potentialAction.target).toBe("https://grimoriobr.com/busca/?q={search_term_string}");
    expect(data.potentialAction["query-input"]).toBe("required name=search_term_string");
  });
});

describe("workData", () => {
  const data = workData(work(), site) as Record<string, any>;

  it("describes the Obra as a Book", () => {
    expect(data["@type"]).toBe("Book");
    expect(data.name).toBe("3DeT");
    expect(data.url).toBe("https://grimoriobr.com/obras/3det/");
    expect(data.description).toBe("RPG de anime. Livro básico de Marcelo Cassaro (Daemon, 1994).");
    expect(data.image).toBe("https://grimoriobr.com/og/obras/3det.png");
    expect(data.genre).toEqual(["Fantasia"]);
    expect(data.author).toEqual([
      { "@type": "Person", name: "Marcelo Cassaro", url: "https://grimoriobr.com/pessoas/marcelo-cassaro/" },
    ]);
    expect(data).not.toHaveProperty("offers");
  });

  it("lists each Edição as a workExample", () => {
    expect(data.workExample).toHaveLength(2);
    expect(data.workExample[0]).toEqual({
      "@type": "Book",
      datePublished: "1994",
      inLanguage: "pt-BR",
      publisher: { "@type": "Organization", name: "Daemon", url: "https://grimoriobr.com/editoras/daemon/" },
    });
    expect(data.workExample[1].isbn).toBe("978-65-88634-82-0");
  });

  it("leaves out isbn when the Edição has none", () => {
    expect(data.workExample[0]).not.toHaveProperty("isbn");
  });

  it("leaves out datePublished when the Edição is still in crowdfunding", () => {
    const funding = work({
      editions: [{ year: 2026, language: "pt-BR", publisher: { slug: "jambo", name: "Jambo" }, crowdfunding: true, whereToFind: [] }],
    });
    const result = workData(funding, site) as Record<string, any>;
    expect(result.workExample[0]).not.toHaveProperty("datePublished");
  });
});

describe("publisherData and personData", () => {
  const publisher: Publisher = {
    slug: "jambo",
    name: "Jambo",
    notes: "",
    socialLinks: [{ name: "Instagram", url: "https://instagram.com/jambo" }],
    editions: [],
  };
  const person: Person = {
    slug: "ana",
    name: "Ana",
    notes: "",
    socialLinks: [],
    authoredWorks: [],
  };

  it("describes an Editora as an Organization with its social links", () => {
    expect(publisherData(publisher, site)).toEqual({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Jambo",
      url: "https://grimoriobr.com/editoras/jambo/",
      sameAs: ["https://instagram.com/jambo"],
    });
  });

  it("describes a Pessoa without social links and no sameAs", () => {
    expect(personData(person, site)).toEqual({
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Ana",
      url: "https://grimoriobr.com/pessoas/ana/",
    });
  });
});

describe("breadcrumbData", () => {
  it("numbers the steps with absolute URLs", () => {
    const data = breadcrumbData(
      [
        { name: "Início", path: "/" },
        { name: "Obras", path: "/obras/" },
        { name: "3DeT", path: "/obras/3det/" },
      ],
      site,
    ) as Record<string, any>;
    expect(data["@type"]).toBe("BreadcrumbList");
    expect(data.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Início", item: "https://grimoriobr.com/" },
      { "@type": "ListItem", position: 2, name: "Obras", item: "https://grimoriobr.com/obras/" },
      { "@type": "ListItem", position: 3, name: "3DeT", item: "https://grimoriobr.com/obras/3det/" },
    ]);
  });
});

describe("itemListData", () => {
  it("lists the Obras in the given order", () => {
    const data = itemListData([work({ slug: "b", title: "B" }), work({ slug: "a", title: "A" })], site) as Record<string, any>;
    expect(data["@type"]).toBe("ItemList");
    expect(data.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "B", url: "https://grimoriobr.com/obras/b/" },
      { "@type": "ListItem", position: 2, name: "A", url: "https://grimoriobr.com/obras/a/" },
    ]);
  });
});
