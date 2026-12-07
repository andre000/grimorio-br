import { loadCatalog } from "#shared/catalog.ts";
import { searchableEntries } from "#features/search/searchable-entries.ts";

export function GET() {
  return new Response(JSON.stringify(searchableEntries(loadCatalog())), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
