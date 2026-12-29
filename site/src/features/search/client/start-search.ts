import type { SearchableEntry } from "../searchable-entries.ts";
import { find } from "./dom.ts";
import { createFilters } from "./filters.ts";
import { exactTitleFirst } from "./exact-title.ts";
import { emptyHint, resultCountMessage, showResultsLabel } from "./messages.ts";
import { announce, arrive, measure, rearrange } from "./motion.ts";
import { loadPagefind, type FilterCounts, type Pagefind, type ResultData, type SearchResult } from "./pagefind.ts";
import { renderEntries, renderResult } from "./results.ts";
import { searchQuery, sortOrders } from "./search-query.ts";
import { suggestTerm } from "./suggest-term.ts";

const pageSize = 50;
const typingDelay = 200;

function loadList<T>(url: string): Promise<T[]> {
  return fetch(url)
    .then((response) => (response.ok ? response.json() : []))
    .catch(() => []);
}

function loadData(results: SearchResult[], from: number): Promise<ResultData[]> {
  return Promise.all(results.slice(from, from + pageSize).map((result) => result.data()));
}

export async function startSearch(root: HTMLElement) {
  const message = find(root, "search-message");
  const loader = find(root, "search-loader");

  function showFailure() {
    loader.hidden = true;
    message.textContent = "Não deu para carregar a busca. Recarregue a página para tentar de novo.";
  }

  let pagefind: Pagefind;
  let available: FilterCounts;
  try {
    pagefind = await loadPagefind();
    available = await pagefind.filters();
  } catch {
    showFailure();
    return;
  }
  const entries = await loadList<SearchableEntry>("/busca/entradas.json");

  const input = root.querySelector<HTMLInputElement>("#search-input")!;
  const sortSelect = find<HTMLSelectElement>(root, "search-sort");
  const relevanceOption = sortSelect.querySelector<HTMLOptionElement>('option[value="relevancia"]')!;
  const filterPanel = find<HTMLDetailsElement>(root, "search-filter-panel");
  const showResultsButton = find<HTMLButtonElement>(root, "search-show-results");
  const resultsList = find(root, "search-results");
  const clearButton = find<HTMLButtonElement>(root, "search-clear");
  const emptyTermButton = find<HTMLButtonElement>(root, "search-empty-term");
  const suggestionButton = find<HTMLButtonElement>(root, "search-suggestion");
  const emptyFiltersButton = find<HTMLButtonElement>(root, "search-empty-filters");
  const moreCount = find(root, "search-more-count");
  const moreButton = find<HTMLButtonElement>(root, "search-more-button");

  const params = new URLSearchParams(window.location.search);
  const requestedOrder = params.get("ordem") ?? "";
  let orderWasChosen = sortOrders[requestedOrder] !== undefined;
  if (orderWasChosen) sortSelect.value = requestedOrder;
  input.value = params.get("q") ?? "";
  filterPanel.open = window.matchMedia("(min-width: 48rem)").matches;

  const filters = createFilters(root, available, params, (removedIndex) => void runSearch(removedIndex));

  let currentResults: SearchResult[] = [];
  let shownCount = 0;
  let firstRender = true;
  let latestSearch = 0;
  let suggestedTerm = "";
  let words: Promise<string[]> | undefined;

  function updateOrder(term: string) {
    relevanceOption.disabled = !term;
    if (!term && sortSelect.value === "relevancia") sortSelect.value = "titulo";
    if (term && !orderWasChosen) sortSelect.value = "relevancia";
  }

  async function fetchResults(term: string | null) {
    const sort = sortOrders[sortSelect.value] ?? undefined;
    const selection = filters.selection();
    const [search, groupCounts] = await Promise.all([
      pagefind.search(term, sort ? { filters: selection, sort } : { filters: selection }),
      Promise.all(
        Object.keys(selection).map(async (groupName): Promise<[string, FilterCounts | undefined]> => {
          const facet = await pagefind.search(term, { filters: filters.selection(groupName) });
          return [groupName, facet?.filters];
        }),
      ),
    ]);
    const results = search?.results ?? [];
    const data = await loadData(results, 0);
    const countsByGroup = new Map(groupCounts);
    return {
      results,
      data: term && !sort ? exactTitleFirst(data, term) : data,
      countsFor: (groupName: string) => countsByGroup.get(groupName) ?? search?.filters,
    };
  }

  async function findSuggestion(term: string): Promise<string | undefined> {
    words ??= loadList<string>("/busca/palavras.json");
    const suggestion = suggestTerm(term, await words);
    if (!suggestion) return undefined;
    const search = await pagefind.search(suggestion, { filters: filters.selection() });
    return search?.results.length ? suggestion : undefined;
  }

  function renderEmpty(term: string, filterCount: number, suggestion?: string) {
    const isEmpty = currentResults.length === 0;
    find(root, "search-empty").hidden = !isEmpty;
    clearButton.hidden = isEmpty;
    find(root, "search-empty-hint").textContent = emptyHint(term, filterCount);
    suggestedTerm = suggestion ?? "";
    suggestionButton.hidden = !suggestion;
    suggestionButton.textContent = suggestion ? `Buscar por “${suggestion}”` : "";
    emptyTermButton.hidden = !term;
    emptyFiltersButton.hidden = filterCount === 0;
    find(root, "search-empty-actions").hidden = !term && filterCount === 0;
  }

  function renderResults(data: ResultData[]) {
    const before = measure(resultsList);
    const items = data.map((result) => renderResult(root, result));
    resultsList.replaceChildren(...items);
    if (firstRender) arrive(items);
    else rearrange(resultsList, before);
    firstRender = false;
  }

  function updateMore() {
    const total = currentResults.length;
    find(root, "search-more").hidden = shownCount >= total;
    moreCount.textContent = `Mostrando ${shownCount.toLocaleString("pt-BR")} de ${total.toLocaleString("pt-BR")} obras.`;
  }

  function focusActiveFilter(index: number) {
    const buttons = find(root, "search-active-list").querySelectorAll("button");
    (buttons[Math.min(index, buttons.length - 1)] ?? input).focus();
  }

  async function runSearch(removedIndex?: number) {
    const searchId = ++latestSearch;
    const term = input.value.trim();
    const selection = filters.selection();
    const filterCount = filters.active().length;
    updateOrder(term);

    let found: Awaited<ReturnType<typeof fetchResults>>;
    let suggestion: string | undefined;
    try {
      found = await fetchResults(term || null);
      if (term && found.results.length === 0) suggestion = await findSuggestion(term);
    } catch {
      if (searchId === latestSearch) showFailure();
      return;
    }
    if (searchId !== latestSearch) return;

    currentResults = found.results;
    shownCount = found.data.length;
    loader.hidden = true;
    announce(message, resultCountMessage(currentResults.length, term, filterCount, suggestion));
    showResultsButton.textContent = showResultsLabel(currentResults.length);
    filters.updateCounts(found.countsFor);
    filters.renderActive();
    if (removedIndex !== undefined) focusActiveFilter(removedIndex);
    renderEmpty(term, filterCount, suggestion);
    renderResults(found.data);
    renderEntries(root, entries, term);
    updateMore();

    const query = searchQuery(term, orderWasChosen ? sortSelect.value : undefined, selection);
    window.history.replaceState(null, "", query ? `${window.location.pathname}?${query}` : window.location.pathname);
  }

  async function showMore() {
    const searchId = latestSearch;
    moreButton.disabled = true;
    moreButton.textContent = "Carregando…";
    try {
      const data = await loadData(currentResults, shownCount);
      if (searchId !== latestSearch) return;
      const items = data.map((result) => renderResult(root, result));
      resultsList.append(...items);
      arrive(items);
      shownCount += items.length;
      updateMore();
      items[0]?.querySelector("a")?.focus();
    } catch {
      moreCount.textContent = "Não deu para carregar mais obras. Tente de novo.";
    } finally {
      moreButton.disabled = false;
      moreButton.textContent = "Mostrar mais obras";
    }
  }

  function clearFilters() {
    filters.clear();
    void runSearch();
    input.focus();
  }

  clearButton.addEventListener("click", clearFilters);
  emptyFiltersButton.addEventListener("click", clearFilters);
  suggestionButton.addEventListener("click", () => {
    input.value = suggestedTerm;
    void runSearch();
    input.focus();
  });
  emptyTermButton.addEventListener("click", () => {
    input.value = "";
    void runSearch();
    input.focus();
  });
  showResultsButton.addEventListener("click", () => {
    filterPanel.open = false;
    message.scrollIntoView({ block: "start" });
    message.setAttribute("tabindex", "-1");
    message.focus({ preventScroll: true });
  });
  moreButton.addEventListener("click", () => void showMore());
  sortSelect.addEventListener("change", () => {
    orderWasChosen = true;
    void runSearch();
  });

  let typingTimer: number | undefined;
  input.addEventListener("input", () => {
    window.clearTimeout(typingTimer);
    typingTimer = window.setTimeout(() => void runSearch(), typingDelay);
  });
  root.querySelector("form")!.addEventListener("submit", (event) => {
    event.preventDefault();
    window.clearTimeout(typingTimer);
    void runSearch();
  });

  await runSearch();
}
