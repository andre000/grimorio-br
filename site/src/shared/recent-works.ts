import type { Work } from "#reader";

function latestYear(work: Work): number {
  return Math.max(...work.editions.map((edition) => edition.year));
}

export function recentWorks(works: Work[], limit: number): Work[] {
  return [...works]
    .sort((a, b) => latestYear(b) - latestYear(a) || a.title.localeCompare(b.title, "pt-BR"))
    .slice(0, limit);
}
