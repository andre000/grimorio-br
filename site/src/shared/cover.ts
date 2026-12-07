export type CoverColor = "green" | "blue" | "red";

const coverColors: CoverColor[] = ["green", "blue", "red"];

export function coverColorFor(slug: string): CoverColor {
  let hash = 0x811c9dc5;
  for (const char of slug) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  return coverColors[hash % coverColors.length] as CoverColor;
}
