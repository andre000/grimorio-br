import type { Catalog } from "#reader";

export type SearchableEntry = { kind: "Editora" | "Pessoa" | "Sistema"; name: string; url: string };

export function searchableEntries(catalog: Catalog): SearchableEntry[] {
  return [
    ...catalog.publishers.map((item) => ({ kind: "Editora" as const, name: item.name, url: `/editoras/${item.slug}/` })),
    ...catalog.people.map((item) => ({ kind: "Pessoa" as const, name: item.name, url: `/pessoas/${item.slug}/` })),
    ...catalog.systems.map((item) => ({ kind: "Sistema" as const, name: item.name, url: `/sistemas/${item.slug}/` })),
  ];
}
