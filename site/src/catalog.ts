import { join } from "node:path";
import { readCatalog, type Catalog } from "../../reader/index.ts";

let cache: Catalog | undefined;

export function loadCatalog(): Catalog {
  if (cache) return cache;
  const result = readCatalog(join(process.cwd(), "catalogo"));
  if (!result.ok) {
    const lines = result.errors.map((error) => `  ${error.file} → ${error.field}: ${error.reason}`);
    throw new Error(`O catálogo tem ${result.errors.length} erro(s):\n${lines.join("\n")}`);
  }
  cache = result.catalog;
  return cache;
}
