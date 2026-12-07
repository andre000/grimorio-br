import type { Catalog } from "../../reader/index.ts";

export type SearchableEntry = { kind: "Editora" | "Pessoa" | "Sistema"; name: string; url: string };

export function searchableEntries(catalog: Catalog): SearchableEntry[] {
  return [
    ...catalog.publishers.map((item) => ({ kind: "Editora" as const, name: item.name, url: `/editoras/${item.slug}/` })),
    ...catalog.people.map((item) => ({ kind: "Pessoa" as const, name: item.name, url: `/pessoas/${item.slug}/` })),
    ...catalog.systems.map((item) => ({ kind: "Sistema" as const, name: item.name, url: `/sistemas/${item.slug}/` })),
  ];
}

function initialOf(name: string): string {
  const letter = name.normalize("NFD").replace(/\p{Diacritic}/gu, "").charAt(0).toLocaleUpperCase("pt-BR");
  return /[A-Z]/.test(letter) ? letter : "#";
}

export function groupByInitial<T extends { name: string }>(items: T[]): { initial: string; items: T[] }[] {
  const groups = new Map<string, T[]>();
  const sorted = [...items].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  for (const item of sorted) {
    const initial = initialOf(item.name);
    groups.set(initial, [...(groups.get(initial) ?? []), item]);
  }
  return [...groups]
    .sort(([a], [b]) => (a === "#" ? -1 : b === "#" ? 1 : a.localeCompare(b)))
    .map(([initial, grouped]) => ({ initial, items: grouped }));
}

export function splitFeaturedSystems<T extends { name: string; works: unknown[] }>(systems: T[]): { featured: T[]; others: T[] } {
  const featured = systems
    .filter((system) => system.works.length > 1)
    .sort((a, b) => b.works.length - a.works.length || a.name.localeCompare(b.name, "pt-BR"));
  const others = systems.filter((system) => system.works.length <= 1);
  return { featured, others };
}
