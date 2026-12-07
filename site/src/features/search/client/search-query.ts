import type { FilterSelection, Sort } from "./pagefind.ts";

const defaultOrder = (term: string) => (term ? "relevancia" : "titulo");

export const sortOrders: Record<string, Sort | null> = {
  relevancia: null,
  titulo: { title: "asc" },
  recentes: { latest: "desc" },
  antigas: { first: "asc" },
};

export function searchQuery(term: string, order: string | undefined, filters: FilterSelection): string {
  const params = new URLSearchParams();
  if (term) params.set("q", term);
  if (order && order !== defaultOrder(term)) params.set("ordem", order);
  for (const [groupName, { any }] of Object.entries(filters)) {
    for (const value of any) params.append(groupName, value);
  }
  return params.toString();
}
