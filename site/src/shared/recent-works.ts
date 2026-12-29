import type { Edition, Work } from "#reader";

function releaseKey(edition: Edition): number {
  const [year, month = "00", day = "00"] = (edition.releaseDate ?? String(edition.year)).split("-");
  return Number(`${year}${month}${day}`);
}

export function latestReleaseKey(work: Work): number {
  return Math.max(...work.editions.map(releaseKey));
}

function byRecency(a: Work, b: Work): number {
  return latestReleaseKey(b) - latestReleaseKey(a) || a.title.localeCompare(b.title, "pt-BR");
}

export function recentWorks(works: Work[], limit: number): Work[] {
  return [...works].sort(byRecency).slice(0, limit);
}

export type Release = { work: Work; releaseDate: string };

export function recentReleases(works: Work[], today: string, limit: number): Release[] {
  return works
    .flatMap((work) => {
      const dates = work.editions
        .flatMap((edition) => (edition.releaseDate !== undefined && !edition.crowdfunding ? [edition.releaseDate] : []))
        .filter((date) => date <= today)
        .sort();
      const releaseDate = dates.at(-1);
      return releaseDate ? [{ work, releaseDate }] : [];
    })
    .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate) || a.work.title.localeCompare(b.work.title, "pt-BR"))
    .slice(0, limit);
}
