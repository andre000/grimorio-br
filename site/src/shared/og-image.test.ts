import { describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog.ts";
import { ogCards, renderOgImage } from "./og-image.ts";

describe("ogCards", () => {
  const cards = ogCards(loadCatalog());

  it("gives each page its own image path", () => {
    expect(new Set(cards.map((card) => card.path)).size).toBe(cards.length);
  });

  it("shows the Obra with its cover, Tipo, years and authors", () => {
    expect(cards.find((card) => card.path === "obras/mono")?.card).toEqual({
      kind: "Livro básico · 2024–2026",
      title: "Mono",
      detail: "de Jordny Bor",
      cover: { slug: "mono", title: "Mono", category: "Livro básico" },
    });
  });
});

describe("renderOgImage", () => {
  it("renders a 1200×630 PNG", async () => {
    const png = await renderOgImage({ kind: "Sistema", title: "3D&T", detail: "1 obra usa este sistema" });
    const view = new DataView(png.buffer, png.byteOffset);
    expect([view.getUint32(16), view.getUint32(20)]).toEqual([1200, 630]);
  });
});
