function filterCountPhrase(count: number): string {
  return count === 1 ? "1 filtro" : `${count} filtros`;
}

export function resultCountMessage(count: number, term: string, filterCount: number, suggestion?: string): string {
  const found =
    count === 0
      ? "Nenhuma obra encontrada"
      : count === 1
        ? "1 obra encontrada"
        : `${count.toLocaleString("pt-BR")} obras encontradas`;
  const forTerm = term ? ` para “${term}”` : "";
  const withFilters = filterCount > 0 ? `, com ${filterCountPhrase(filterCount)}` : "";
  const question = suggestion ? ` Você quis dizer “${suggestion}”?` : "";
  return `${found}${forTerm}${withFilters}.${question}`;
}

export function emptyHint(term: string, filterCount: number): string {
  if (term && filterCount > 0) return "Tente apagar a busca ou tirar um dos filtros.";
  if (term) return "Confira a grafia ou tente outra palavra do título.";
  if (filterCount > 0) return "Nenhuma obra reúne todos esses filtros. Tire um deles para ver mais.";
  return "O catálogo ainda não tem obras.";
}

export function showResultsLabel(count: number): string {
  if (count === 0) return "Fechar filtros";
  return count === 1 ? "Ver 1 obra" : `Ver ${count.toLocaleString("pt-BR")} obras`;
}

export function activeCountLabel(count: number): string {
  if (count === 0) return "";
  return count === 1 ? " (1 ativo)" : ` (${count} ativos)`;
}
