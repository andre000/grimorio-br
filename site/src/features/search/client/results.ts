import type { SearchableEntry } from "../searchable-entries.ts";
import { cloneTemplate, find } from "./dom.ts";
import { normalize } from "./normalize.ts";
import type { ResultData } from "./pagefind.ts";

const maxEntries = 6;

function dropLeadingText(element: HTMLElement, prefix: string) {
  if (!element.textContent?.startsWith(prefix)) return;
  let remaining = prefix.length;
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (remaining > 0 && walker.nextNode()) {
    const node = walker.currentNode as Text;
    const cut = Math.min(remaining, node.data.length);
    node.data = node.data.slice(cut);
    remaining -= cut;
  }
  for (const mark of element.querySelectorAll("mark")) {
    if (!mark.textContent?.trim()) mark.remove();
  }
}

export function renderResult(root: HTMLElement, { url, meta, excerpt }: ResultData): HTMLElement {
  const item = cloneTemplate(root, "result");
  item.dataset.url = url;
  const link = item.querySelector("a")!;
  link.href = url;
  link.textContent = meta.title ?? url;
  find(item, "result-cover").dataset.color = meta.cover ?? "green";
  find(item, "result-cover-title").textContent = meta.title ?? "";

  const kind = [meta.category, meta.system].filter(Boolean).join(" · ");
  find(item, "result-kind").textContent = kind && meta.years ? `${kind} · ` : kind;
  find(item, "result-years").textContent = meta.years ?? "";

  const authors = find(item, "result-authors");
  authors.textContent = meta.authors ? `Autoria: ${meta.authors}` : "";
  authors.hidden = !meta.authors;

  const excerptText = find(item, "result-excerpt");
  excerptText.innerHTML = excerpt;
  if (meta.title) dropLeadingText(excerptText, `${meta.title}. `);
  return item;
}

export function renderEntries(root: HTMLElement, entries: SearchableEntry[], term: string) {
  const query = normalize(term);
  const matching = query ? entries.filter((entry) => normalize(entry.name).includes(query)).slice(0, maxEntries) : [];
  find(root, "search-entries").hidden = matching.length === 0;
  find(root, "search-entries-list").replaceChildren(
    ...matching.map((entry) => {
      const item = cloneTemplate(root, "entry");
      item.querySelector("a")!.href = entry.url;
      find(item, "entry-kind").textContent = entry.kind;
      find(item, "entry-name").textContent = entry.name;
      const total = find(item, "entry-total");
      total.hidden = entry.total === undefined;
      total.textContent = entry.total === undefined ? "" : `Ver as ${entry.total.toLocaleString("pt-BR")} Obras`;
      return item;
    }),
  );
}
