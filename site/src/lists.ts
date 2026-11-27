import type { Work } from "../../reader/index.ts";
import { recentWorks } from "./home.ts";
import { truncate } from "./seo.ts";

const MIN_WORKS_PER_PAGE = 3;

export type GenrePage = { slug: string; name: string; works: Work[] };

export type DecadePage = { decade: number; works: Work[] };

export function genrePages(works: Work[]): GenrePage[] {
  const groups = new Map<string, GenrePage>();
  for (const work of works) {
    for (const genre of work.genres) {
      const page = groups.get(genre.slug) ?? { slug: genre.slug, name: genre.name, works: [] };
      page.works.push(work);
      groups.set(genre.slug, page);
    }
  }
  return [...groups.values()]
    .filter((page) => page.works.length >= MIN_WORKS_PER_PAGE)
    .sort((a, b) => b.works.length - a.works.length || a.name.localeCompare(b.name, "pt-BR"))
    .map((page) => ({ ...page, works: recentWorks(page.works, page.works.length) }));
}

export function decadePages(works: Work[]): DecadePage[] {
  const groups = new Map<number, Work[]>();
  for (const work of works) {
    for (const decade of work.decades) groups.set(decade, [...(groups.get(decade) ?? []), work]);
  }
  return [...groups]
    .filter(([, items]) => items.length >= MIN_WORKS_PER_PAGE)
    .sort(([a], [b]) => a - b)
    .map(([decade, items]) => ({ decade, works: recentWorks(items, items.length) }));
}

export function hasGenrePage(pages: GenrePage[], slug: string): boolean {
  return pages.some((page) => page.slug === slug);
}

export function listIntro(works: Work[], subject: string, decade?: number): string {
  const editions = works
    .flatMap((work) => work.editions)
    .filter((edition) => decade === undefined || (edition.year >= decade && edition.year < decade + 10));
  const years = editions.map((edition) => edition.year);
  const first = Math.min(...years);
  const last = Math.max(...years);
  const publishers = new Set(editions.map((edition) => edition.publisher.slug)).size;
  const when = first === last ? `em ${first}` : `entre ${first} e ${last}`;
  const publisherText = `${publishers.toLocaleString("pt-BR")} ${publishers === 1 ? "editora" : "editoras"}`;
  const foreign = works.some((work) => work.isForeignWork)
    ? " Inclui obras nacionais e edições em português de jogos estrangeiros."
    : "";
  return truncate(
    `${works.length.toLocaleString("pt-BR")} ${subject} publicados no Brasil ${when}, de ${publisherText}.${foreign}`,
    200,
  );
}
