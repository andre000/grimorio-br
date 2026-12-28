import { readFileSync } from "node:fs";
import { join } from "node:path";
import satori from "satori";
import sharp from "sharp";
import type { Catalog, Work } from "#reader";
import { coverColorFor } from "./cover.ts";
import { decadePages, genrePages } from "./lists.ts";

export type OgCard = {
  kind: string;
  title: string;
  detail: string;
  cover?: { slug: string; title: string; category: string };
};

const WIDTH = 1200;
const HEIGHT = 630;

const colors = {
  paper: "#f6f1e7",
  ink: "#15211c",
  muted: "#4e5b55",
  green: "#0f5c45",
  blue: "#1d4e9e",
  red: "#b4471f",
};

const coverColors = { green: colors.green, blue: colors.blue, red: colors.red };

const tile = `data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><path d='M0 16A16 16 0 0 1 16 0v16z' fill='#fff' fill-opacity='.22'/><path d='M16 32a16 16 0 0 1 16-16v16z' fill='#f2b705'/></svg>",
)}`;

const logo = `data:image/svg+xml,${encodeURIComponent(readFileSync(join(process.cwd(), "site/public/favicon.svg"), "utf8"))}`;

function joinList(items: string[]): string {
  return items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`;
}

function count(total: number, singular: string, plural: string): string {
  return `${total.toLocaleString("pt-BR")} ${total === 1 ? singular : plural}`;
}

function years(work: Work): string {
  const all = [...new Set(work.editions.map((edition) => edition.year))].sort((a, b) => a - b);
  if (all.length === 0) return "";
  return all.length === 1 ? String(all[0]) : `${all[0]}–${all[all.length - 1]}`;
}

export function ogCards(catalog: Catalog): { path: string; card: OgCard }[] {
  const works = catalog.works.map((work) => ({
    path: `obras/${work.slug}`,
    card: {
      kind: [work.category.name, years(work)].filter(Boolean).join(" · "),
      title: work.title,
      detail: work.authors.length > 0 ? `de ${joinList(work.authors.map((author) => author.name))}` : work.system.name,
      cover: { slug: work.slug, title: work.title, category: work.category.name },
    },
  }));
  const publishers = catalog.publishers.map((publisher) => {
    const total = new Set(publisher.editions.map((edition) => edition.work.slug)).size;
    return {
      path: `editoras/${publisher.slug}`,
      card: { kind: "Editora", title: publisher.name, detail: total > 0 ? `${count(total, "obra", "obras")} no catálogo` : "Editora de RPG" },
    };
  });
  const people = catalog.people.map((person) => ({
    path: `pessoas/${person.slug}`,
    card: { kind: "Autoria", title: person.name, detail: `${count(person.authoredWorks.length, "obra", "obras")} no catálogo` },
  }));
  const systems = catalog.systems.map((system) => ({
    path: `sistemas/${system.slug}`,
    card: { kind: "Sistema", title: system.name, detail: `${count(system.works.length, "obra usa", "obras usam")} este sistema` },
  }));
  const genres = genrePages(catalog.works).map((page) => ({
    path: `generos/${page.slug}`,
    card: { kind: "Gênero", title: `RPGs de ${page.name.toLocaleLowerCase("pt-BR")}`, detail: `${count(page.works.length, "obra", "obras")} no catálogo` },
  }));
  const decades = decadePages(catalog.works).map((page) => ({
    path: `decadas/${page.decade}`,
    card: { kind: "Década", title: `RPGs dos anos ${page.decade}`, detail: `${count(page.works.length, "obra", "obras")} no catálogo` },
  }));
  return [...works, ...publishers, ...people, ...systems, ...genres, ...decades];
}

type Node = { type: string; props: Record<string, unknown> };

function h(type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node {
  return { type, props: { style: { display: "flex", ...style }, children, ...extra } };
}

function sizeFor(text: string, sizes: [number, number][], fallback: number): number {
  return sizes.find(([max]) => text.length <= max)?.[1] ?? fallback;
}

function cover(card: NonNullable<OgCard["cover"]>): Node {
  const color = coverColors[coverColorFor(card.slug)];
  return h("div", { flexDirection: "column", width: 336, height: 448, borderRadius: 28, overflow: "hidden", backgroundColor: color, color: "#fff", boxShadow: "0 24px 40px -20px rgba(21,33,28,.5)" }, [
    h("div", { height: 134, backgroundImage: `url("${tile}")`, backgroundSize: "74px 74px", backgroundRepeat: "repeat" }),
    h("div", { flexDirection: "column", flexGrow: 1, justifyContent: "flex-end", padding: "0 24px 28px" }, [
      h("div", { fontFamily: "Bricolage Grotesque", fontWeight: 800, fontSize: sizeFor(card.title, [[10, 46], [22, 38]], 30), lineHeight: 1.02, letterSpacing: "-0.02em", lineClamp: 5 }, card.title),
      h("div", { fontFamily: "Manrope", fontWeight: 600, fontSize: 22, marginTop: 14, opacity: 0.85 }, card.category),
    ]),
  ]);
}

function roundedLogo(size: number): Node {
  return h("div", { width: size, height: size, borderRadius: (size * 6) / 32, overflow: "hidden" }, h("img", {}, undefined, { src: logo, width: size, height: size }));
}

function emblem(): Node {
  return h("div", { width: 336, height: 448, alignItems: "center", justifyContent: "center" }, roundedLogo(300));
}

function layout(card: OgCard): Node {
  return h("div", { width: WIDTH, height: HEIGHT, flexDirection: "column", backgroundColor: colors.paper, color: colors.ink }, [
    h("div", { flexGrow: 1, alignItems: "center", padding: "0 80px", gap: 64 }, [
      card.cover ? cover(card.cover) : emblem(),
      h("div", { flexDirection: "column", flex: 1, height: 448, justifyContent: "space-between" }, [
        h("div", { flexDirection: "column" }, [
          h("div", { fontFamily: "Manrope", fontWeight: 700, fontSize: 26, color: colors.green, letterSpacing: "0.04em", textTransform: "uppercase" }, card.kind),
          h("div", { fontFamily: "Bricolage Grotesque", fontWeight: 800, fontSize: sizeFor(card.title, [[14, 88], [28, 70], [48, 56]], 46), lineHeight: 1.02, letterSpacing: "-0.025em", marginTop: 18, lineClamp: 3 }, card.title),
          h("div", { fontFamily: "Manrope", fontWeight: 500, fontSize: 30, color: colors.muted, marginTop: 22, lineClamp: 2 }, card.detail),
        ]),
        h("div", { alignItems: "center", gap: 16 }, [
          roundedLogo(44),
          h("div", { fontFamily: "Bricolage Grotesque", fontWeight: 700, fontSize: 32 }, "Grimório BR"),
          h("div", { fontFamily: "Manrope", fontWeight: 600, fontSize: 24, color: colors.muted, marginLeft: "auto" }, "grimoriobr.com"),
        ]),
      ]),
    ]),
    h("div", { height: 48, backgroundColor: colors.green, backgroundImage: `url("${tile}")`, backgroundSize: "48px 48px", backgroundRepeat: "repeat" }),
  ]);
}

let fonts: { name: string; data: Buffer; weight: 500 | 600 | 700 | 800; style: "normal" }[] | undefined;

function loadFonts() {
  if (fonts) return fonts;
  const file = (pkg: string, name: string) => readFileSync(join(process.cwd(), "node_modules/@fontsource", pkg, "files", name));
  fonts = [
    { name: "Bricolage Grotesque", data: file("bricolage-grotesque", "bricolage-grotesque-latin-700-normal.woff2"), weight: 700, style: "normal" },
    { name: "Bricolage Grotesque", data: file("bricolage-grotesque", "bricolage-grotesque-latin-800-normal.woff2"), weight: 800, style: "normal" },
    { name: "Manrope", data: file("manrope", "manrope-latin-500-normal.woff2"), weight: 500, style: "normal" },
    { name: "Manrope", data: file("manrope", "manrope-latin-600-normal.woff2"), weight: 600, style: "normal" },
    { name: "Manrope", data: file("manrope", "manrope-latin-700-normal.woff2"), weight: 700, style: "normal" },
  ];
  return fonts;
}

export async function renderOgImage(card: OgCard): Promise<Uint8Array> {
  const svg = await satori(layout(card) as Parameters<typeof satori>[0], { width: WIDTH, height: HEIGHT, fonts: loadFonts() });
  return sharp(Buffer.from(svg)).png().toBuffer();
}
