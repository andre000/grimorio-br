import { describe, expect, it } from "vitest";
import { countryName, languageName } from "./labels.ts";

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
