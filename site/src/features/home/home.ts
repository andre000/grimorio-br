import type { Publisher, Work } from "#reader";

export type DecadeCount = { decade: number; total: number };

export type PublisherCount = { slug: string; name: string; total: number };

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

export type ClosingCampaign = { work: Work; campaignEnd: string };

export function closingCampaigns(works: Work[], today: string, limit = Infinity): ClosingCampaign[] {
  return works
    .flatMap((work) => {
      const ends = work.editions
        .filter((edition) => edition.crowdfunding && edition.campaignEnd !== undefined && edition.campaignEnd >= today)
        .map((edition) => edition.campaignEnd as string)
        .sort();
      return ends[0] ? [{ work, campaignEnd: ends[0] }] : [];
    })
    .sort((a, b) => a.campaignEnd.localeCompare(b.campaignEnd) || a.work.title.localeCompare(b.work.title, "pt-BR"))
    .slice(0, limit);
}

export function todayInBrazil(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now);
}
