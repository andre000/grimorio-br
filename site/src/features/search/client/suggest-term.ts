import { normalize } from "./normalize.ts";

const minWordLength = 4;
const longWordLength = 8;

function editDistance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(rows[i - 1]![j]! + 1, rows[i]![j - 1]! + 1, rows[i - 1]![j - 1]! + cost);
      const swapped = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      if (swapped) best = Math.min(best, rows[i - 2]![j - 2]! + 1);
      rows[i]![j] = best;
    }
  }
  return rows[a.length]![b.length]!;
}

function closestWord(word: string, words: string[]): string | undefined {
  const query = normalize(word);
  let closest: string | undefined;
  let closestDistance = (query.length >= longWordLength ? 2 : 1) + 1;
  for (const candidate of words) {
    const distance = editDistance(query, normalize(candidate));
    if (distance < closestDistance) {
      closest = candidate;
      closestDistance = distance;
    }
  }
  return closestDistance === 0 ? word : closest?.toLocaleLowerCase("pt-BR");
}

export function suggestTerm(term: string, words: string[]): string | undefined {
  const typed = term.toLocaleLowerCase("pt-BR").split(/\s+/).filter(Boolean);
  const fixed = typed.map((word) => (word.length < minWordLength ? word : closestWord(word, words)));
  if (fixed.includes(undefined)) return undefined;
  const suggestion = fixed.join(" ");
  return suggestion === typed.join(" ") ? undefined : suggestion;
}
