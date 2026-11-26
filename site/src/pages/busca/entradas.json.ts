import { loadCatalog } from "../../catalog";
import { searchableEntries } from "../../entries.ts";

export function GET() {
  return new Response(JSON.stringify(searchableEntries(loadCatalog())), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
