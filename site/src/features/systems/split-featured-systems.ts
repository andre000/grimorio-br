export function splitFeaturedSystems<T extends { name: string; works: unknown[] }>(systems: T[]): { featured: T[]; others: T[] } {
  const featured = systems
    .filter((system) => system.works.length > 1)
    .sort((a, b) => b.works.length - a.works.length || a.name.localeCompare(b.name, "pt-BR"));
  const others = systems.filter((system) => system.works.length <= 1);
  return { featured, others };
}
