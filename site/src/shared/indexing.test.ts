import { describe, expect, it } from "vitest";
import type { Catalog, Person, Publisher, System } from "#reader";
import { isEmptyPublisher, isThinPerson, isThinSystem, unindexedPaths } from "./indexing.ts";

const ref = (slug: string) => ({ slug, title: slug.toUpperCase() });

function person(overrides: Partial<Person> = {}): Person {
  return { slug: "ana", name: "Ana", notes: "", socialLinks: [], authoredWorks: [ref("a")], ...overrides };
}

function system(overrides: Partial<System> = {}): System {
  return { slug: "mono", name: "Mono", notes: "", socialLinks: [], works: [ref("mono")], ...overrides };
}

function publisher(overrides: Partial<Publisher> = {}): Publisher {
  return {
    slug: "daemon",
    name: "Daemon",
    notes: "",
    socialLinks: [],
    editions: [{ work: ref("a"), year: 1994, language: "pt-BR" }],
    ...overrides,
  };
}

describe("isThinPerson", () => {
  it("treats one Work and no notes as thin", () => {
    expect(isThinPerson(person())).toBe(true);
  });

  it("keeps a Person with notes", () => {
    expect(isThinPerson(person({ notes: "Autora carioca." }))).toBe(false);
  });

  it("keeps a Person with two Works", () => {
    expect(isThinPerson(person({ authoredWorks: [ref("a"), ref("b")] }))).toBe(false);
  });
});

describe("isThinSystem", () => {
  it("treats one Work and no notes as thin", () => {
    expect(isThinSystem(system())).toBe(true);
  });

  it("keeps a System with notes", () => {
    expect(isThinSystem(system({ notes: "Sistema de d6." }))).toBe(false);
  });

  it("keeps a System with two Works", () => {
    expect(isThinSystem(system({ works: [ref("a"), ref("b")] }))).toBe(false);
  });
});

describe("isEmptyPublisher", () => {
  it("treats a Publisher without Editions as empty, even with notes", () => {
    expect(isEmptyPublisher(publisher({ editions: [], notes: "Editora nova." }))).toBe(true);
  });

  it("keeps a Publisher with Editions", () => {
    expect(isEmptyPublisher(publisher())).toBe(false);
  });
});

describe("unindexedPaths", () => {
  it("lists the paths of thin and empty pages only", () => {
    const catalog: Catalog = {
      works: [],
      people: [person({ slug: "ana" }), person({ slug: "bia", notes: "Texto." })],
      systems: [system({ slug: "mono" }), system({ slug: "d6", works: [ref("a"), ref("b")] })],
      publishers: [publisher({ slug: "nova", editions: [] }), publisher({ slug: "daemon" })],
    };
    expect([...unindexedPaths(catalog)].sort()).toEqual(["/editoras/nova/", "/pessoas/ana/", "/sistemas/mono/"]);
  });
});
