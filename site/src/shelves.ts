import type { Work } from "../../reader/index.ts";

export type Shelf = { category: string; total: number; works: Work[] };

function latestYear(work: Work): number {
  return Math.max(...work.editions.map((edition) => edition.year));
}

export function shelvesByCategory(works: Work[], limit: number): Shelf[] {
  const groups = new Map<string, Work[]>();
  for (const work of works) {
    groups.set(work.category.name, [...(groups.get(work.category.name) ?? []), work]);
  }
  return [...groups]
    .sort(([a, left], [b, right]) => right.length - left.length || a.localeCompare(b, "pt-BR"))
    .map(([category, items]) => ({
      category,
      total: items.length,
      works: [...items]
        .sort((a, b) => latestYear(b) - latestYear(a) || a.title.localeCompare(b.title, "pt-BR"))
        .slice(0, limit),
    }));
}
