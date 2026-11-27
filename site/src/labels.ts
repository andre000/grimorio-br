import type { Access } from "../../reader/index.ts";

const languages = new Intl.DisplayNames("pt-BR", { type: "language", fallback: "code" });
const regions = new Intl.DisplayNames("pt-BR", { type: "region", fallback: "code" });

function displayName(names: Intl.DisplayNames, code: string): string {
  try {
    const name = names.of(code) ?? code;
    return name.charAt(0).toLocaleUpperCase("pt-BR") + name.slice(1);
  } catch {
    return code;
  }
}

export function languageName(code: string): string {
  return displayName(languages, code);
}

export function countryName(code: string): string {
  return displayName(regions, code);
}

export function sourceName(url: string): string {
  const host = new URL(url).hostname.replace(/^www\./, "");
  return host === "wikipedia.org" || host.endsWith(".wikipedia.org") ? "Wikipédia" : host;
}

export const accessOrder: Access[] = ["loja", "editora", "gratuito", "acervo"];

export const accessLabels: Record<Access, string> = {
  loja: "Loja",
  editora: "Site da editora",
  gratuito: "Gratuito",
  acervo: "Acervo",
};

export const accessDescriptions: Record<Access, string> = {
  loja: "Onde comprar a Edição.",
  editora: "A página da Edição no site de quem publicou.",
  gratuito: "A Edição está disponível de graça, com autorização de quem publicou.",
  acervo: "Um arquivo ou biblioteca que guarda e documenta a Edição.",
};
