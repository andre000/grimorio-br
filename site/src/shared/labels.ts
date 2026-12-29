import type { Access } from "#reader";

const languages = new Intl.DisplayNames("pt-BR", { type: "language", fallback: "code" });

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

export function releaseDateLabel(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    ...(day !== undefined && { day: "numeric" }),
  }).format(Date.UTC(year!, month! - 1, day ?? 1));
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
  loja: "Onde comprar a edição.",
  editora: "A página da edição no site de quem publicou.",
  gratuito: "A edição está disponível de graça, com autorização de quem publicou.",
  acervo: "Um arquivo ou biblioteca que guarda e documenta a edição.",
};
