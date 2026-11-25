import { join } from "node:path";
import { readCatalog, type CatalogError } from "../reader/index.ts";

const catalogDir = "catalogo";
const result = readCatalog(join(process.cwd(), catalogDir));
const inGitHubActions = process.env.GITHUB_ACTIONS === "true";

function escapeData(text: string): string {
  return text.replaceAll("%", "%25").replaceAll("\r", "%0D").replaceAll("\n", "%0A");
}

function escapeProperty(text: string): string {
  return escapeData(text).replaceAll(":", "%3A").replaceAll(",", "%2C");
}

function formatError(error: CatalogError): string {
  const path = `${catalogDir}/${error.file}`;
  const message = `${error.field}: ${error.reason}`;
  if (!inGitHubActions) return `  ${path} → ${message}`;
  return `::error file=${escapeProperty(path)},title=${escapeProperty(error.field)}::${escapeData(`${path} → ${message}`)}`;
}

if (result.ok) {
  console.log(`Catálogo válido: ${result.catalog.works.length} Obra(s).`);
} else {
  console.error(`O catálogo tem ${result.errors.length} erro(s):`);
  for (const error of result.errors) {
    console.error(formatError(error));
  }
  process.exitCode = 1;
}
