export type FilterSelection = Record<string, { any: string[] }>;

export type FilterCounts = Record<string, Record<string, number>>;

export type ResultData = {
  url: string;
  meta: { title?: string; category?: string; system?: string; cover?: string; years?: string; authors?: string };
  excerpt: string;
};

export type SearchResult = { data: () => Promise<ResultData> };

export type Sort = Record<string, "asc" | "desc">;

export type Pagefind = {
  filters: () => Promise<FilterCounts>;
  search: (
    term: string | null,
    options: { filters: FilterSelection; sort?: Sort },
  ) => Promise<{ results: SearchResult[]; filters: FilterCounts } | null>;
};

const pagefindUrl = "/pagefind/pagefind.js";

export function loadPagefind(): Promise<Pagefind> {
  return import(/* @vite-ignore */ pagefindUrl);
}
