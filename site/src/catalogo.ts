import { join } from "node:path";
import { lerCatalogo, type Catalogo } from "../../leitor/index.ts";

let cache: Catalogo | undefined;

export function catalogo(): Catalogo {
  if (cache) return cache;
  const resultado = lerCatalogo(join(process.cwd(), "catalogo"));
  if (!resultado.ok) {
    const linhas = resultado.erros.map((e) => `  ${e.arquivo} → ${e.campo}: ${e.motivo}`);
    throw new Error(`O catálogo tem ${resultado.erros.length} erro(s):\n${linhas.join("\n")}`);
  }
  cache = resultado.catalogo;
  return cache;
}
