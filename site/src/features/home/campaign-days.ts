export function daysUntil(isoDate: string, now: Date): number {
  const [year, month, day] = isoDate.split("-").map(Number);
  const end = Date.UTC(year!, month! - 1, day!);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((end - today) / 86_400_000);
}

export function closingPhrase(days: number): string {
  if (days === 0) return "fecha hoje";
  if (days === 1) return "fecha amanhã";
  return `fecha em ${days} dias`;
}
