export function currentState(href: string, pathname: string): "page" | "true" | undefined {
  const current = pathname.endsWith("/") ? pathname : `${pathname}/`;
  if (current === href) return "page";
  if (current.startsWith(href)) return "true";
  return href === "/busca/" && current.startsWith("/obras/") ? "true" : undefined;
}
