import type { Publisher, Work } from "../../reader/index.ts";

export type DecadeCount = { decade: number; total: number };

export type PublisherCount = { slug: string; name: string; total: number };

function latestYear(work: Work): number {
  return Math.max(...work.editions.map((edition) => edition.year));
}

export function recentWorks(works: Work[], limit: number): Work[] {
  return [...works]
    .sort((a, b) => latestYear(b) - latestYear(a) || a.title.localeCompare(b.title, "pt-BR"))
    .slice(0, limit);
}

export function worksByDecade(works: Work[]): DecadeCount[] {
  const totals = new Map<number, number>();
  for (const work of works) {
    for (const decade of work.decades) totals.set(decade, (totals.get(decade) ?? 0) + 1);
  }
  return [...totals]
    .sort(([a], [b]) => a - b)
    .map(([decade, total]) => ({ decade, total }));
}

export function topPublishers(publishers: Publisher[], limit: number): PublisherCount[] {
  return publishers
    .map((publisher) => ({
      slug: publisher.slug,
      name: publisher.name,
      total: new Set(publisher.editions.map((edition) => edition.work.slug)).size,
    }))
    .filter((publisher) => publisher.total > 0)
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, "pt-BR"))
    .slice(0, limit);
}
