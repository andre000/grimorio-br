import type { Catalog, Person, Publisher, System, Work } from "../../reader/index.ts";

const MAX_DESCRIPTION = 160;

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

export function workDescription(work: Work): string {
  const fromNotes = firstSentence(work.notes);
  if (fromNotes) return truncate(fromNotes);
  const first = [...work.editions].sort((a, b) => a.year - b.year)[0];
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

export function personDescription(person: Person): string {
  const parts = [
    person.authoredWorks.length > 0 ? `${person.authoredWorks.length.toLocaleString("pt-BR")} de autoria` : "",
    person.translatedEditions.length > 0 ? `${person.translatedEditions.length.toLocaleString("pt-BR")} de tradução` : "",
  ].filter(Boolean);
  return truncate(`Obras de RPG de ${person.name}${parts.length > 0 ? `: ${joinList(parts)}` : ""}.`);
}

export function systemDescription(system: System): string {
  const verb = system.works.length === 1 ? "que usa" : "que usam";
  return truncate(`${count(system.works.length, "obra", "obras")} ${verb} o sistema ${system.name}.`);
}
