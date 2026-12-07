function filterCountPhrase(count: number): string {
  return count === 1 ? "1 filtro" : `${count} filtros`;
}

export function resultCountMessage(count: number, term: string, filterCount: number): string {
  const found =
    count === 0
      ? "Nenhuma Obra encontrada"
      : count === 1
        ? "1 Obra encontrada"
        : `${count.toLocaleString("pt-BR")} Obras encontradas`;
  const forTerm = term ? ` para “${term}”` : "";
  const withFilters = filterCount > 0 ? `, com ${filterCountPhrase(filterCount)}` : "";
  return `${found}${forTerm}${withFilters}.`;
}

export function emptyHint(term: string, filterCount: number): string {
  if (term && filterCount > 0) return "Tente apagar a busca ou tirar um dos filtros.";
  if (term) return "Confira a grafia ou tente outra palavra do título.";
  if (filterCount > 0) return "Nenhuma Obra reúne todos esses filtros. Tire um deles para ver mais.";
  return "O catálogo ainda não tem Obras.";
}

export function showResultsLabel(count: number): string {
  if (count === 0) return "Fechar filtros";
  return count === 1 ? "Ver 1 Obra" : `Ver ${count.toLocaleString("pt-BR")} Obras`;
}

export function activeCountLabel(count: number): string {
  if (count === 0) return "";
  return count === 1 ? " (1 ativo)" : ` (${count} ativos)`;
}
