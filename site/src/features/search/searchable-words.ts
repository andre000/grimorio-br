import type { Catalog } from "#reader";

const minWordLength = 4;

export function searchableWords(catalog: Catalog): string[] {
  const names = [
    ...catalog.works.map((work) => work.title),
    ...[...catalog.publishers, ...catalog.people, ...catalog.systems].map((item) => item.name),
  ];
  const words = new Map<string, { word: string; count: number }>();
  for (const word of names.flatMap((name) => name.match(/[\p{L}\p{N}]+/gu) ?? [])) {
    if (word.length < minWordLength) continue;
    const key = word.toLocaleLowerCase("pt-BR");
    const known = words.get(key);
    if (known) known.count += 1;
    else words.set(key, { word, count: 1 });
  }
  return [...words.values()].sort((a, b) => b.count - a.count).map(({ word }) => word);
}
