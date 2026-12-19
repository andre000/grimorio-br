import type { Catalog, Person, Publisher, System } from "#reader";

// Páginas quase vazias são lidas pelo Google como "soft 404". Elas ficam fora
// do índice e do sitemap até ganharem conteúdo; os links continuam a ser seguidos.

export function isThinPerson(person: Person): boolean {
  return person.authoredWorks.length <= 1 && person.notes === "";
}

export function isThinSystem(system: System): boolean {
  return system.works.length <= 1 && system.notes === "";
}

export function isEmptyPublisher(publisher: Publisher): boolean {
  return publisher.editions.length === 0;
}

export function unindexedPaths(catalog: Catalog): Set<string> {
  return new Set([
    ...catalog.people.filter(isThinPerson).map((person) => `/pessoas/${person.slug}/`),
    ...catalog.systems.filter(isThinSystem).map((system) => `/sistemas/${system.slug}/`),
    ...catalog.publishers.filter(isEmptyPublisher).map((publisher) => `/editoras/${publisher.slug}/`),
  ]);
}
