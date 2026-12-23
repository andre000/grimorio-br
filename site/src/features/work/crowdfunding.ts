import type { Edition } from "#reader";

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export const CROWDFUNDING_ANCHOR = "em-financiamento";

export function crowdfundingEdition(editions: Edition[]): Edition | undefined {
  return [...editions].sort((a, b) => a.year - b.year).find((edition) => edition.crowdfunding);
}

export function crowdfundingLabel(edition: Edition): string {
  if (!edition.expectedDelivery) return "Em financiamento";
  const [year, month] = edition.expectedDelivery.split("-");
  return `Em financiamento · entrega ${MONTHS[Number(month) - 1]}/${year}`;
}
