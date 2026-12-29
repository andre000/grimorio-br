import type { Catalog } from "#reader";
import { genrePages } from "#shared/lists.ts";

export type SearchableEntry = {
  kind: "Gênero" | "Editora" | "Pessoa" | "Sistema";
  name: string;
  url: string;
  total?: number;
};

export function searchableEntries(catalog: Catalog): SearchableEntry[] {
  return [
    ...genrePages(catalog.works).map((page) => ({
      kind: "Gênero" as const,
      name: page.name,
      url: `/generos/${page.slug}/`,
      total: page.works.length,
    })),
    ...catalog.publishers.map((item) => ({ kind: "Editora" as const, name: item.name, url: `/editoras/${item.slug}/` })),
    ...catalog.people.map((item) => ({ kind: "Pessoa" as const, name: item.name, url: `/pessoas/${item.slug}/` })),
    ...catalog.systems.map((item) => ({ kind: "Sistema" as const, name: item.name, url: `/sistemas/${item.slug}/` })),
  ];
}
