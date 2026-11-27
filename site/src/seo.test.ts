import { describe, expect, it } from "vitest";
import type { Catalog, Person, Publisher, System, Work } from "../../reader/index.ts";
import {
  firstSentence,
  homeDescription,
  personDescription,
  publisherDescription,
  systemDescription,
  truncate,
  workDescription,
} from "./seo.ts";

function work(overrides: Partial<Work> = {}): Work {
  return {
    slug: "3det",
    title: "3DeT",
    category: { slug: "livro-basico", name: "Livro básico" },
    system: { slug: "3det", name: "3D&T" },
    genres: [],
    originCountry: "BR",
    isForeignWork: false,
    decades: [1990],
    authors: [],
    notes: "",
    editions: [
      { year: 1998, language: "pt-BR", publisher: { slug: "jambo", name: "Jambo" }, translators: [], whereToFind: [] },
      { year: 1994, language: "pt-BR", publisher: { slug: "daemon", name: "Daemon" }, translators: [], whereToFind: [] },
    ],
    ...overrides,
  };
}

function publisher(overrides: Partial<Publisher> = {}): Publisher {
  return {
    slug: "daemon",
    name: "Daemon",
    notes: "",
    socialLinks: [],
    editions: [
      { work: { slug: "a", title: "A" }, year: 1991, language: "pt-BR" },
      { work: { slug: "a", title: "A" }, year: 1999, language: "pt-BR" },
      { work: { slug: "b", title: "B" }, year: 2005, language: "pt-BR" },
    ],
    ...overrides,
  };
}

function person(overrides: Partial<Person> = {}): Person {
  return {
    slug: "ana",
    name: "Ana",
    notes: "",
    socialLinks: [],
    authoredWorks: [{ slug: "a", title: "A" }, { slug: "b", title: "B" }],
    translatedEditions: [{ work: { slug: "c", title: "C" }, year: 2000, language: "pt-BR" }],
    ...overrides,
  };
}

function system(works: number): System {
  return {
    slug: "3det",
    name: "3D&T",
    notes: "",
    socialLinks: [],
    works: Array.from({ length: works }, (_, index) => ({ slug: `w${index}`, title: `W${index}` })),
  };
}

describe("truncate", () => {
  it("keeps short text as it is", () => {
    expect(truncate("Texto curto.")).toBe("Texto curto.");
  });

  it("cuts long text at the last whole word and ends with an ellipsis", () => {
    const text = Array.from({ length: 40 }, (_, index) => `palavra${index}`).join(" ");
    const result = truncate(text);
    expect(result.length).toBeLessThanOrEqual(160);
    expect(result.endsWith("…")).toBe(true);
    const words = result.slice(0, -1).split(" ");
    expect(text.split(" ").slice(0, words.length)).toEqual(words);
  });
});

describe("firstSentence", () => {
  it("returns the first sentence", () => {
    expect(firstSentence("RPG de terror. Inclui aventura.")).toBe("RPG de terror.");
  });

  it("does not cut at an abbreviation followed by a digit", () => {
    expect(firstSentence("Volume 2 do Vol. 2 do jogo.")).toBe("Volume 2 do Vol. 2 do jogo.");
  });

  it("does not cut at initials in a name", () => {
    expect(firstSentence("Cenário de J. M. Trevisan para Tormenta. Outra frase.")).toBe("Cenário de J. M. Trevisan para Tormenta.");
  });

  it("cuts after a word that ends in a capital letter", () => {
    expect(firstSentence("Sucessor do 3D&T. Inclui regras novas.")).toBe("Sucessor do 3D&T.");
  });

  it("returns an empty string for empty text", () => {
    expect(firstSentence("")).toBe("");
  });
});

describe("homeDescription", () => {
  it("counts the Obras and Editoras", () => {
    const catalog: Catalog = { works: [work(), work({ slug: "b" })], publishers: [publisher()], people: [], systems: [] };
    expect(homeDescription(catalog)).toBe(
      "Catálogo aberto de RPGs brasileiros e edições em português: 2 obras de 1 editora, com onde encontrar cada uma.",
    );
  });
});

describe("workDescription", () => {
  it("uses the first sentence of the notes", () => {
    expect(workDescription(work({ notes: "Jogo de horror. Segunda frase." }))).toBe("Jogo de horror.");
  });

  it("describes the Obra from its data when it has no notes", () => {
    const genres = [{ slug: "fantasia", name: "Fantasia" }, { slug: "horror", name: "Horror" }];
    expect(workDescription(work({ genres }))).toBe("3DeT, livro básico de fantasia e horror, publicado por Daemon em 1994.");
  });

  it("leaves the Gêneros out when there are none", () => {
    expect(workDescription(work())).toBe("3DeT, livro básico, publicado por Daemon em 1994.");
  });
});

describe("publisherDescription", () => {
  it("counts distinct Obras and the year range", () => {
    expect(publisherDescription(publisher())).toBe("2 obras publicadas por Daemon, de 1991 a 2005.");
  });

  it("uses a single year when all Edições share it", () => {
    const editions = [{ work: { slug: "a", title: "A" }, year: 2005, language: "pt-BR" }];
    expect(publisherDescription(publisher({ editions }))).toBe("1 obra publicada por Daemon em 2005.");
  });

  it("leads with the notes when the Editora has no Edições", () => {
    expect(publisherDescription(publisher({ editions: [], notes: "Editora do Old Dragon. Outra frase." }))).toBe(
      "Daemon: Editora do Old Dragon.",
    );
  });

  it("names the Editora when it has no Edições and no notes", () => {
    expect(publisherDescription(publisher({ editions: [] }))).toBe("Daemon, editora no catálogo de RPG brasileiro.");
  });

  it("adds the first sentence of the notes", () => {
    expect(publisherDescription(publisher({ notes: "Editora paulista. Fechou em 2010." }))).toBe(
      "2 obras publicadas por Daemon, de 1991 a 2005. Editora paulista.",
    );
  });
});

describe("personDescription", () => {
  it("counts authored Obras and translated Edições", () => {
    expect(personDescription(person())).toBe("Obras de RPG de Ana: 2 de autoria e 1 de tradução.");
  });

  it("leaves out translations when there are none", () => {
    expect(personDescription(person({ translatedEditions: [] }))).toBe("Obras de RPG de Ana: 2 de autoria.");
  });
});

describe("systemDescription", () => {
  it("uses the singular for one Obra", () => {
    expect(systemDescription(system(1))).toBe("1 obra que usa o sistema 3D&T.");
  });

  it("uses the plural for several Obras", () => {
    expect(systemDescription(system(3))).toBe("3 obras que usam o sistema 3D&T.");
  });
});
