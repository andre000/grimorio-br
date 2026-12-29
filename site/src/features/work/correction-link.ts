export function correctionLink(email: string, title: string, pageUrl: string): string {
  const subject = encodeURIComponent(`Correção: ${title}`);
  const body = encodeURIComponent(`Página: ${pageUrl}\n\nO que está errado:\n`);
  return `mailto:${email}?subject=${subject}&body=${body}`;
}
