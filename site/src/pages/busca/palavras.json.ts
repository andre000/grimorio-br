import { loadCatalog } from "#shared/catalog.ts";
import { searchableWords } from "#features/search/searchable-words.ts";

export function GET() {
  return new Response(JSON.stringify(searchableWords(loadCatalog())), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
