import { describe, expect, it } from "vitest";
import { correctionLink } from "./correction-link.ts";

describe("correctionLink", () => {
  it("opens an email that already names the Work and its page", () => {
    const link = new URL(correctionLink("oi@site.com", "Sangue & Glória", "https://site.com/obras/sangue/"));
    expect(link.protocol).toBe("mailto:");
    expect(link.pathname).toBe("oi@site.com");
    expect(link.searchParams.get("subject")).toBe("Correção: Sangue & Glória");
    expect(link.searchParams.get("body")).toContain("https://site.com/obras/sangue/");
  });

  it("encodes spaces the way email apps read them", () => {
    expect(correctionLink("oi@site.com", "A B", "https://site.com/")).not.toContain("+");
  });
});
