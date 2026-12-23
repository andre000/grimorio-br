export function todayInBrazil(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now);
}

function dayNumber(isoDate: string): number {
  const [year, month, day] = isoDate.split("-").map(Number);
  return Date.UTC(year!, month! - 1, day!) / 86_400_000;
}

export function daysUntil(isoDate: string, now: Date): number {
  return dayNumber(isoDate) - dayNumber(todayInBrazil(now));
}

export function closingPhrase(days: number): string {
  if (days === 0) return "fecha hoje";
  if (days === 1) return "fecha amanhã";
  return `fecha em ${days} dias`;
}
