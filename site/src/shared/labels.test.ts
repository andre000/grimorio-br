import { describe, expect, it } from "vitest";
import { countryName, languageName, sourceName } from "./labels.ts";

describe("languageName", () => {
  it("names a Portuguese variant with an initial capital", () => {
    expect(languageName("pt-BR")).toBe("Português (Brasil)");
    expect(languageName("pt-PT")).toBe("Português (Portugal)");
  });

  it("keeps an unknown code as written", () => {
    expect(languageName("xx-??")).toBe("xx-??");
  });
});

describe("countryName", () => {
  it("names a country from its two-letter code", () => {
    expect(countryName("BR")).toBe("Brasil");
    expect(countryName("US")).toBe("Estados Unidos");
  });
});

describe("sourceName", () => {
  it("names Wikipedia in any language", () => {
    expect(sourceName("https://pt.wikipedia.org/wiki/Jamb%C3%B4_Editora")).toBe("Wikipédia");
    expect(sourceName("https://en.wikipedia.org/wiki/Tormenta")).toBe("Wikipédia");
  });

  it("uses the site address for any other source", () => {
    expect(sourceName("https://www.jamboeditora.com.br/sobre")).toBe("jamboeditora.com.br");
  });
});
