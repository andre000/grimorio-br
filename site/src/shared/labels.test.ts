import { describe, expect, it } from "vitest";
import { languageName, sourceName, releaseDateLabel } from "./labels.ts";

describe("languageName", () => {
  it("names a Portuguese variant with an initial capital", () => {
    expect(languageName("pt-BR")).toBe("Português (Brasil)");
    expect(languageName("pt-PT")).toBe("Português (Portugal)");
  });

  it("keeps an unknown code as written", () => {
    expect(languageName("xx-??")).toBe("xx-??");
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

describe("releaseDateLabel", () => {
  it("writes only the parts of the date that are known", () => {
    expect(releaseDateLabel("2026-07-16")).toBe("16 de julho de 2026");
    expect(releaseDateLabel("2026-07")).toBe("julho de 2026");
  });
});
