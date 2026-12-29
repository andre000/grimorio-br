import { normalize } from "./normalize.ts";

export function exactTitleFirst<T extends { meta: { title?: string } }>(results: T[], term: string): T[] {
  const query = normalize(term);
  const isExact = (result: T) => normalize(result.meta.title ?? "") === query;
  return [...results.filter(isExact), ...results.filter((result) => !isExact(result))];
}
