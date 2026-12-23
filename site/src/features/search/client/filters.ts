import { cloneTemplate, find } from "./dom.ts";
import { activeCountLabel } from "./messages.ts";
import { popIn } from "./motion.ts";
import { normalize } from "./normalize.ts";
import type { FilterCounts, FilterSelection } from "./pagefind.ts";

type FilterOption = {
  value: string;
  element: HTMLElement;
  checkbox: HTMLInputElement;
  count: HTMLElement;
  available: number;
};

type FilterGroup = {
  name: string;
  element: HTMLElement;
  options: FilterOption[];
  search: HTMLInputElement;
  empty: HTMLElement;
  toggle: HTMLButtonElement;
  expanded: boolean;
};

const filterOrder = ["Situação", "Tipo", "Gênero", "Sistema", "Editora", "Década"];
const collapsedSize = 6;
const searchableGroupSize = 10;

const byFilterOrder = (a: string, b: string) => filterOrder.indexOf(a) - filterOrder.indexOf(b);

function updateGroup(group: FilterGroup) {
  const query = normalize(group.search.value.trim());
  const candidates = group.options.filter((option) => option.checkbox.checked || option.available > 0);
  const matching = query ? candidates.filter((option) => normalize(option.value).includes(query)) : candidates;
  const collapsible = !query && matching.length > collapsedSize + 1;
  let unchecked = 0;
  for (const option of group.options) {
    let visible = matching.includes(option);
    if (visible && collapsible && !group.expanded && !option.checkbox.checked) {
      visible = unchecked < collapsedSize;
      unchecked += 1;
    }
    option.element.hidden = !visible;
  }
  group.element.hidden = candidates.length === 0;
  group.search.hidden = candidates.length <= searchableGroupSize;
  group.empty.hidden = !query || matching.length > 0;
  group.toggle.hidden = !collapsible;
  group.toggle.setAttribute("aria-expanded", String(group.expanded));
  group.toggle.textContent = group.expanded ? "Mostrar menos" : `Ver todos (${matching.length})`;
}

function createOption(root: HTMLElement, groupName: string, value: string, available: number): FilterOption {
  const element = cloneTemplate(root, "filter-option");
  const checkbox = element.querySelector("input")!;
  checkbox.name = groupName;
  checkbox.value = value;
  find(element, "option-label").textContent = value;
  return { value, element, checkbox, count: find(element, "option-count"), available };
}

function createGroup(root: HTMLElement, name: string, counts: Record<string, number>): FilterGroup {
  const element = cloneTemplate(root, "filter-group");
  element.querySelector("legend")!.textContent = name;
  const group: FilterGroup = {
    name,
    element,
    options: Object.keys(counts)
      .sort((a, b) => a.localeCompare(b, "pt-BR"))
      .map((value) => createOption(root, name, value, counts[value] ?? 0)),
    search: find<HTMLInputElement>(element, "group-filter"),
    empty: find(element, "group-empty"),
    toggle: find<HTMLButtonElement>(element, "group-toggle"),
    expanded: false,
  };
  find(element, "group-options").append(...group.options.map((option) => option.element));
  group.search.setAttribute("aria-label", `Procurar em ${name}`);
  group.search.addEventListener("input", () => updateGroup(group));
  group.toggle.addEventListener("click", () => {
    group.expanded = !group.expanded;
    updateGroup(group);
  });
  return group;
}

export function createFilters(
  root: HTMLElement,
  available: FilterCounts,
  params: URLSearchParams,
  onChange: (removedIndex?: number) => void,
) {
  const selected = new Map<string, Set<string>>();
  const groups = Object.keys(available)
    .sort(byFilterOrder)
    .map((name) => createGroup(root, name, available[name] ?? {}));

  function setSelected(groupName: string, value: string, checked: boolean) {
    const chosen = selected.get(groupName) ?? new Set<string>();
    if (checked) chosen.add(value);
    else chosen.delete(value);
    if (chosen.size > 0) selected.set(groupName, chosen);
    else selected.delete(groupName);
  }

  for (const group of groups) {
    const preselected = new Set(params.getAll(group.name));
    for (const { checkbox, value } of group.options) {
      if (preselected.has(value)) {
        checkbox.checked = true;
        setSelected(group.name, value, true);
      }
      checkbox.addEventListener("change", () => {
        setSelected(group.name, value, checkbox.checked);
        onChange();
      });
    }
    updateGroup(group);
  }
  find(root, "search-filters").append(...groups.map((group) => group.element));

  function active(): [string, string][] {
    return [...selected]
      .sort(([a], [b]) => byFilterOrder(a, b))
      .flatMap(([groupName, values]) => [...values].map((value): [string, string] => [groupName, value]));
  }

  function remove(groupName: string, value: string) {
    const group = groups.find(({ name }) => name === groupName);
    const option = group?.options.find((candidate) => candidate.value === value);
    if (option) option.checkbox.checked = false;
    setSelected(groupName, value, false);
  }

  function clear() {
    for (const group of groups) for (const option of group.options) option.checkbox.checked = false;
    selected.clear();
  }

  function selection(excludedGroup?: string): FilterSelection {
    const filters: FilterSelection = {};
    for (const [groupName, values] of selected) {
      if (groupName !== excludedGroup) filters[groupName] = { any: [...values] };
    }
    return filters;
  }

  function updateCounts(countsFor: (groupName: string) => FilterCounts | undefined) {
    for (const group of groups) {
      const counts = countsFor(group.name)?.[group.name];
      for (const option of group.options) {
        option.available = counts?.[option.value] ?? 0;
        option.count.textContent = option.available.toLocaleString("pt-BR");
      }
      updateGroup(group);
    }
  }

  let shownFilters: Set<string> | undefined;

  function renderActive() {
    const filters = active();
    const previous = shownFilters;
    const current = new Set<string>();
    shownFilters = current;
    const added: HTMLElement[] = [];
    find(root, "search-active").hidden = filters.length === 0;
    const badge = find(root, "search-filter-count");
    badge.hidden = filters.length === 0;
    badge.textContent = String(filters.length);
    find(root, "search-filter-count-label").textContent = activeCountLabel(filters.length);
    find(root, "search-active-list").replaceChildren(
      ...filters.map(([groupName, value], index) => {
        const item = cloneTemplate(root, "active-filter");
        const button = item.querySelector("button")!;
        button.setAttribute("aria-label", `Tirar o filtro ${groupName}: ${value}`);
        find(item, "active-group").textContent = groupName;
        find(item, "active-value").textContent = value;
        button.addEventListener("click", () => {
          remove(groupName, value);
          onChange(index);
        });
        const key = `${groupName}:${value}`;
        current.add(key);
        if (previous && !previous.has(key)) added.push(item);
        return item;
      }),
    );
    popIn(added);
  }

  return { active, clear, renderActive, selection, updateCounts };
}
