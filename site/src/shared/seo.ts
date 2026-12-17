import type { Catalog, NamedRef, Person, Publisher, System, Work, WorkRef } from "#reader";

const MAX_DESCRIPTION = 160;
const MAX_TITLE = 48;

export function truncate(text: string, max = MAX_DESCRIPTION): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.]+$/, "")}…`;
}

export function firstSentence(text: string): string {
  const trimmed = text.trim();
  const match = /(?<!(?:^|\s)\p{Lu})[.!?](?=\s+[A-ZÀ-Ý])/u.exec(trimmed);
  return match ? trimmed.slice(0, match.index + 1) : trimmed;
}

function count(total: number, singular: string, plural: string): string {
  return `${total.toLocaleString("pt-BR")} ${total === 1 ? singular : plural}`;
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`;
}

function lower(text: string): string {
  return text.toLocaleLowerCase("pt-BR");
}

export function homeDescription(catalog: Catalog): string {
  return truncate(
    `Catálogo aberto de RPGs brasileiros e edições em português: ${count(catalog.works.length, "obra", "obras")} de ${count(catalog.publishers.length, "editora", "editoras")}, com onde encontrar cada uma.`,
  );
}

function authorList(authors: NamedRef[]): string {
  const names = authors.map((author) => author.name);
  return names.length > 2 ? `${names[0]} e outros` : joinList(names);
}

function titleList(works: WorkRef[], max = 3): string {
  const titles = works.map((work) => work.title);
  if (titles.length <= max) return joinList(titles);
  return `${titles.slice(0, max).join(", ")} e mais ${titles.length - max}`;
}

function withNotes(text: string, notes: string): string {
  const sentence = firstSentence(notes);
  const full = sentence ? `${text} ${sentence}` : text;
  return full.length <= MAX_DESCRIPTION ? full : truncate(text);
}

function firstEdition(work: Work) {
  return [...work.editions].sort((a, b) => a.year - b.year)[0];
}

export function workTitle(work: Work): string {
  const isCore = work.category.slug === "livro-basico";
  const category = lower(work.category.name);
  const kind = /\bRPG\b/i.test(work.title) ? (isCore ? "" : category) : isCore ? "RPG" : `${category} de RPG`;
  const base = kind ? `${work.title}: ${kind}` : work.title;
  const authors = authorList(work.authors);
  const full = authors ? `${base}${kind ? "" : ","} de ${authors}` : base;
  return full.length <= MAX_TITLE ? full : base;
}

export function workDescription(work: Work): string {
  const first = firstEdition(work);
  const fromNotes = firstSentence(work.notes);
  if (fromNotes) {
    const authors = authorList(work.authors);
    const publisherIsAuthor = first && work.authors.length === 1 && work.authors[0]?.name === first.publisher.name;
    const when = first ? ` (${publisherIsAuthor ? first.year : `${first.publisher.name}, ${first.year}`})` : "";
    const full = `${fromNotes} ${work.category.name}${authors ? ` de ${authors}` : ""}${when}.`;
    return full.length <= MAX_DESCRIPTION ? full : truncate(fromNotes);
  }
  const genres = work.genres.length > 0 ? ` de ${joinList(work.genres.map((genre) => lower(genre.name)))}` : "";
  const published = first ? `, publicado por ${first.publisher.name} em ${first.year}` : "";
  return truncate(`${work.title}, ${lower(work.category.name)}${genres}${published}.`);
}

export function publisherDescription(publisher: Publisher): string {
  if (publisher.editions.length === 0) {
    const notes = firstSentence(publisher.notes);
    return truncate(notes ? `${publisher.name}: ${notes}` : `${publisher.name}, editora no catálogo de RPG brasileiro.`);
  }
  const works = new Set(publisher.editions.map((edition) => edition.work.slug)).size;
  const years = publisher.editions.map((edition) => edition.year);
  const first = Math.min(...years);
  const last = Math.max(...years);
  const verb = works === 1 ? "publicada" : "publicadas";
  const when = first === last ? ` em ${first}` : `, de ${first} a ${last}`;
  const notes = firstSentence(publisher.notes);
  return truncate(`${count(works, "obra", "obras")} ${verb} por ${publisher.name}${when}.${notes ? ` ${notes}` : ""}`);
}

export function publisherTitle(publisher: Publisher): string {
  return `${publisher.name}: editora de RPG`;
}

export function personTitle(person: Person): string {
  return `${person.name}: obras de RPG`;
}

export function systemTitle(system: System): string {
  return `${system.name}: sistema de RPG`;
}

export function personDescription(person: Person): string {
  const works = person.authoredWorks.length > 0 ? `: ${titleList(person.authoredWorks)}` : "";
  return withNotes(`Obras de RPG de ${person.name}${works}.`, person.notes);
}

export function systemDescription(system: System): string {
  const verb = system.works.length === 1 ? "que usa" : "que usam";
  const works = system.works.length > 0 ? `: ${titleList(system.works)}` : "";
  return withNotes(`${count(system.works.length, "obra", "obras")} ${verb} o sistema ${system.name}${works}.`, system.notes);
}

export function ogImagePath(pathname: string): string {
  return `/og${pathname.replace(/\/$/, "")}.png`;
}
