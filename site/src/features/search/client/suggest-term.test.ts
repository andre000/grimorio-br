import { describe, expect, it } from "vitest";
import { suggestTerm } from "./suggest-term.ts";

const words = ["Tormenta", "Ordem", "Paranormal", "Dragão", "Mono"];

describe("suggestTerm", () => {
  it("fixes swapped, missing and wrong letters", () => {
    expect(suggestTerm("tormneta", words)).toBe("tormenta");
    expect(suggestTerm("tormeta", words)).toBe("tormenta");
    expect(suggestTerm("tormenda", words)).toBe("tormenta");
  });

  it("fixes only the misspelled word of a longer term", () => {
    expect(suggestTerm("ordem paranornal", words)).toBe("ordem paranormal");
  });

  it("picks the closest word", () => {
    expect(suggestTerm("tormentas", ["Tormentos", "Tormenta", "Tormentass"])).toBe("tormentos");
    expect(suggestTerm("paranornall", ["Paranormais", "Paranormal"])).toBe("paranormal");
  });

  it("suggests nothing when a word has no close match", () => {
    expect(suggestTerm("xqzwk", words)).toBeUndefined();
    expect(suggestTerm("tormneta xqzwk", words)).toBeUndefined();
  });

  it("suggests nothing for very short words", () => {
    expect(suggestTerm("mom", words)).toBeUndefined();
  });

  it("suggests nothing when every word is already right", () => {
    expect(suggestTerm("dragao", words)).toBeUndefined();
  });
});
