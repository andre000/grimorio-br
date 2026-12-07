export function cloneTemplate(root: HTMLElement, name: string): HTMLElement {
  const template = root.querySelector<HTMLTemplateElement>(`[data-${name}-template]`)!;
  return template.content.firstElementChild!.cloneNode(true) as HTMLElement;
}

export function find<T extends HTMLElement = HTMLElement>(root: HTMLElement, name: string): T {
  return root.querySelector<T>(`[data-${name}]`)!;
}
