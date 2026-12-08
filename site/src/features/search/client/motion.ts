const ease = "cubic-bezier(0.16, 1, 0.3, 1)";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function onScreen(rect: DOMRect): boolean {
  return rect.bottom > 0 && rect.top < window.innerHeight;
}

export function measure(list: HTMLElement): Map<string, DOMRect> {
  const rects = new Map<string, DOMRect>();
  for (const item of list.children) {
    const key = (item as HTMLElement).dataset.url;
    if (key) rects.set(key, item.getBoundingClientRect());
  }
  return rects;
}

export function arrive(items: HTMLElement[]) {
  if (reducedMotion.matches) return;
  items
    .filter((item) => onScreen(item.getBoundingClientRect()))
    .forEach((item, index) => {
      item.animate([{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }], {
        duration: 260,
        delay: Math.min(index, 6) * 40,
        easing: ease,
        fill: "backwards",
      });
    });
}

export function rearrange(list: HTMLElement, before: Map<string, DOMRect>) {
  if (reducedMotion.matches) return;
  const fresh: HTMLElement[] = [];
  for (const child of list.children) {
    const item = child as HTMLElement;
    const to = item.getBoundingClientRect();
    const from = before.get(item.dataset.url ?? "");
    if (!from) {
      fresh.push(item);
      continue;
    }
    const dx = from.left - to.left;
    const dy = from.top - to.top;
    if ((dx || dy) && (onScreen(from) || onScreen(to))) {
      item.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], { duration: 320, easing: ease });
    }
  }
  for (const item of fresh.filter((item) => onScreen(item.getBoundingClientRect()))) {
    item.animate([{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }], {
      duration: 220,
      delay: 60,
      easing: ease,
      fill: "backwards",
    });
  }
}

export function popIn(items: HTMLElement[]) {
  if (reducedMotion.matches) return;
  for (const item of items) {
    item.animate([{ opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1 }], { duration: 160, easing: ease });
  }
}

export function announce(element: HTMLElement, text: string) {
  if (element.textContent === text) return;
  element.textContent = text;
  if (reducedMotion.matches) return;
  element.animate([{ opacity: 0, translate: "0 0.4em" }, { opacity: 1, translate: "0 0" }], {
    duration: 220,
    easing: ease,
  });
}
