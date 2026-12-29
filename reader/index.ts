import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { parse } from "yaml";
import { z } from "zod";

const accessOptions = ["loja", "editora", "gratuito", "acervo"] as const;
const statusOptions = ["ok", "quebrado"] as const;
const folders = { works: "obras", publishers: "editoras", people: "pessoas", systems: "sistemas" } as const;

type ReferenceKind = Exclude<keyof typeof folders, "works">;

const referenceLabels: Record<ReferenceKind, string> = {
  publishers: "Editora",
  people: "Pessoa",
  systems: "Sistema",
};
const whereToFindSchema = z.strictObject({
  url: z.url({ protocol: /^https?$/ }),
  modalidade: z.enum(accessOptions),
  verificado_em: z.iso.date(),
  estado: z.enum(statusOptions),
  notas: z.string().trim().min(1, "Escreva as notas ou tire o campo.").optional(),
});

const namedEntrySchema = z.strictObject({
  nome: z.string(),
  fonte: z.url({ protocol: /^https?$/ }).optional(),
});

const socialLinkSchema = z.strictObject({
  rede: z.string().trim().min(1, "Escreva o nome da rede."),
  url: z.url({ protocol: /^https?$/ }),
});

const profileEntrySchema = namedEntrySchema.extend({
  redes: z.array(socialLinkSchema).optional(),
});

type NamedEntrySchema = typeof namedEntrySchema | typeof profileEntrySchema;

type NamesBySlug = Record<string, string>;

type FixedLists = { categories: NamesBySlug; genres: NamesBySlug };

const fixedListFiles: Record<keyof FixedLists, string> = { categories: "tipos.yml", genres: "generos.yml" };

type KnownSlugs = Record<ReferenceKind, ReadonlySet<string>>;

function referenceTo(known: KnownSlugs, kind: ReferenceKind) {
  return z.string().refine((slug) => known[kind].has(slug), {
    error: (issue) =>
      `${referenceLabels[kind]} '${String(issue.input)}' não existe. Confira a grafia ou cadastre em ${folders[kind]}/${String(issue.input)}.md.`,
  });
}

function listedValue(names: NamesBySlug, label: string) {
  return z.string().refine((slug) => Object.hasOwn(names, slug), {
    error: (issue) => `${label} '${String(issue.input)}' não existe. Aceitos: ${Object.keys(names).join(", ")}.`,
  });
}

function isValidIsbn(isbn: string): boolean {
  return /^(?:\d-?){9}[\dX]$/.test(isbn) || /^(?:\d-?){12}\d$/.test(isbn);
}

const isbnSchema = z
  .string({
    error: (issue) =>
      issue.input === undefined ? undefined : "Escreva o ISBN com hífens ou entre aspas. Ex.: 978-85-7522-123-4",
  })
  .refine(isValidIsbn, "ISBN inválido: use 10 ou 13 dígitos, com ou sem hífens.");

const firstYear = 1900;
const lastYear = new Date().getFullYear() + 1;
const yearMessage = `Ano inválido: use um ano entre ${firstYear} e ${lastYear}.`;

const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;

const monthSchema = z
  .string({ error: (issue) => (issue.input === undefined ? undefined : "Use o ano e o mês, no formato AAAA-MM. Ex.: 2027-03") })
  .regex(monthPattern, "Use o ano e o mês, no formato AAAA-MM. Ex.: 2027-03");

const campaignEndSchema = z.iso.date({
  error: (issue) => (issue.input === undefined ? undefined : "Use a data no formato AAAA-MM-DD. Ex.: 2027-01-12"),
});

const releaseDateMessage = "Use AAAA-MM-DD ou, sem o dia, AAAA-MM. Ex.: 2026-07-16 ou 2026-07. Se só souber o ano, deixe o campo de fora.";

const releaseDateSchema = z.union([z.iso.date(), z.string().regex(monthPattern)], {
  error: (issue) => (issue.input === undefined ? undefined : releaseDateMessage),
});

function createEditionSchema(known: KnownSlugs) {
  return z
    .strictObject({
    ano: z
      .int()
      .min(firstYear, yearMessage)
      .max(lastYear, yearMessage),
    lancamento: releaseDateSchema.optional(),
    idioma: z.string(),
    editora: referenceTo(known, "publishers"),
    numero: z.int().min(1, "O número da edição começa em 1.").optional(),
    isbn: isbnSchema.optional(),
    notas: z.string().optional(),
    em_financiamento: z.boolean().optional(),
    entrega_prevista: monthSchema.optional(),
    fim_campanha: campaignEndSchema.optional(),
    onde_encontrar: z.array(whereToFindSchema).optional(),
  })
    .refine((edition) => edition.entrega_prevista === undefined || edition.em_financiamento === true, {
      message: "Use entrega_prevista só junto com em_financiamento: true.",
      path: ["entrega_prevista"],
    })
    .refine((edition) => edition.fim_campanha === undefined || edition.em_financiamento === true, {
      message: "Use fim_campanha só junto com em_financiamento: true.",
      path: ["fim_campanha"],
    })
    .refine((edition) => edition.lancamento === undefined || edition.em_financiamento !== true, {
      message: "Tire o lancamento enquanto a Edição estiver em financiamento.",
      path: ["lancamento"],
    })
    .refine((edition) => edition.lancamento === undefined || edition.lancamento.startsWith(`${edition.ano}-`), {
      message: "O ano do lancamento precisa ser igual ao ano da Edição.",
      path: ["lancamento"],
    });
}

function createWorkSchema(lists: FixedLists, known: KnownSlugs) {
  const editionSchema = createEditionSchema(known);
  return z
    .strictObject({
      titulo: z.string(),
      tipo: listedValue(lists.categories, "Tipo"),
      generos: z
        .array(listedValue(lists.genres, "Gênero"))
        .refine((genres) => new Set(genres).size === genres.length, "Há Gênero repetido na lista.")
        .optional(),
      sistema: referenceTo(known, "systems"),
      autores: z
        .array(referenceTo(known, "people"))
        .min(1, "A Obra precisa de ao menos um Autor."),
      edicoes: z.array(editionSchema).min(1, "A Obra precisa de ao menos uma Edição.").refine(
        (editions) =>
          editions.length === 0 ||
          editions.some((edition) => typeof edition?.idioma !== "string" || /^pt(-|$)/.test(edition.idioma)),
        { message: "A Obra precisa de ao menos uma Edição em português.", when: () => true },
      ),
    });
}

type WorkSchema = ReturnType<typeof createWorkSchema>;

export type Access = (typeof accessOptions)[number];

export type WhereToFind = {
  url: string;
  access: Access;
  checkedAt: string;
  notes?: string;
  status: (typeof statusOptions)[number];
};

export type NamedRef = { slug: string; name: string };

export type WorkRef = { slug: string; title: string };

export type Edition = {
  year: number;
  releaseDate?: string;
  language: string;
  publisher: NamedRef;
  number?: number;
  isbn?: string;
  notes?: string;
  crowdfunding?: true;
  expectedDelivery?: string;
  campaignEnd?: string;
  whereToFind: WhereToFind[];
};

export type Work = {
  slug: string;
  title: string;
  category: NamedRef;
  system: NamedRef;
  genres: NamedRef[];
  decades: number[];
  authors: NamedRef[];
  notes: string;
  editions: Edition[];
};

export type EditionSummary = {
  work: WorkRef;
  year: number;
  language: string;
};

export type SocialLink = { name: string; url: string };

type NamedEntry = NamedRef & { notes: string; source?: string; socialLinks: SocialLink[] };

export type Publisher = NamedEntry & { editions: EditionSummary[] };

export type Person = NamedEntry & { authoredWorks: WorkRef[] };

export type System = NamedEntry & { works: WorkRef[] };

export type Catalog = { works: Work[]; publishers: Publisher[]; people: Person[]; systems: System[] };

export type CatalogError = { file: string; field: string; reason: string };

export type CatalogResult = { ok: true; catalog: Catalog } | { ok: false; errors: CatalogError[] };

function splitFrontmatter(text: string): { data: unknown; body: string } {
  const parts = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!parts) return { data: {}, body: text };
  return { data: parse(parts[1] ?? ""), body: parts[2] ?? "" };
}

type RawIssue = {
  code?: string;
  input?: unknown;
  values?: readonly unknown[];
  expected?: string;
  format?: string;
};

const formatNames: Record<string, string> = { url: "um link (https://…)", date: "uma data AAAA-MM-DD" };

function errorMessage(issue: RawIssue): string | undefined {
  if (issue.input === undefined) return "Campo obrigatório.";
  if (issue.code === "invalid_value" && issue.values) {
    return `Valor '${String(issue.input)}' não aceito. Aceitos: ${issue.values.join(", ")}.`;
  }
  if (issue.code === "invalid_format" && issue.format) {
    return `Formato inválido: esperado ${formatNames[issue.format] ?? issue.format}.`;
  }
  if (issue.code === "invalid_type") {
    return `Tipo de valor errado: esperado ${issue.expected === "int" ? "número inteiro" : issue.expected}.`;
  }
  return undefined;
}

function fieldName(path: readonly PropertyKey[]): string {
  return path
    .map((part, i) => (typeof part === "number" ? `[${part}]` : `${i === 0 ? "" : "."}${String(part)}`))
    .join("");
}

type Entry = { slug: string; file: string; data: unknown; body: string };

type ReadResult<T> = { ok: true; value: T } | { ok: false; errors: CatalogError[] };

function readEntry(dir: string, folder: string, fileName: string): ReadResult<Entry> {
  const file = `${folder}/${fileName}`;
  const fail = (field: string, reason: string): ReadResult<Entry> => ({ ok: false, errors: [{ file, field, reason }] });

  const slug = basename(fileName, ".md");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    return fail("(nome do arquivo)", "Use só letras minúsculas sem acento, números e hífens. Ex.: lamina-de-cobre.md");
  }

  try {
    const { data, body } = splitFrontmatter(readFileSync(join(dir, folder, fileName), "utf8"));
    return { ok: true, value: { slug, file, data, body } };
  } catch (error) {
    return fail("(frontmatter)", `O bloco entre --- não é YAML válido: ${(error as Error).message.split("\n")[0]}`);
  }
}

function listMarkdownFiles(dir: string, folder: string): string[] {
  return readdirSync(join(dir, folder)).filter((name) => name.endsWith(".md"));
}

function listSlugs(dir: string, folder: string): string[] {
  return listMarkdownFiles(dir, folder).map((fileName) => basename(fileName, ".md"));
}

function readEntries<T>(
  dir: string,
  folder: string,
  errors: CatalogError[],
  parseEntry: (entry: Entry) => ReadResult<T>,
): T[] {
  const values: T[] = [];
  for (const fileName of listMarkdownFiles(dir, folder)) {
    const entry = readEntry(dir, folder, fileName);
    const result = entry.ok ? parseEntry(entry.value) : entry;
    if (result.ok) values.push(result.value);
    else errors.push(...result.errors);
  }
  return values;
}

function toCatalogErrors(file: string, issue: z.core.$ZodIssue): CatalogError[] {
  if (issue.code === "unrecognized_keys") {
    return issue.keys.map((key) => ({
      file,
      field: fieldName([...issue.path, key]),
      reason: `Campo '${key}' não existe. Confira a grafia.`,
    }));
  }
  return [{ file, field: fieldName(issue.path), reason: issue.message }];
}

function validate<S extends z.ZodType>(schema: S, entry: Entry): ReadResult<z.output<S>> {
  const validation = schema.safeParse(entry.data, { error: errorMessage });
  if (validation.success) return { ok: true, value: validation.data };
  return { ok: false, errors: validation.error.issues.flatMap((issue) => toCatalogErrors(entry.file, issue)) };
}

function parseNamedEntry(schema: NamedEntrySchema, entry: Entry): ReadResult<NamedEntry> {
  const result = validate(schema, entry);
  if (!result.ok) return result;
  const { nome, fonte } = result.value;
  const redes = "redes" in result.value ? result.value.redes : undefined;
  return {
    ok: true,
    value: {
      slug: entry.slug,
      name: nome,
      notes: entry.body.trim(),
      ...(fonte !== undefined && { source: fonte }),
      socialLinks: (redes ?? []).map(({ rede, url }) => ({ name: rede, url })),
    },
  };
}

type Names = Record<ReferenceKind | keyof FixedLists, NamesBySlug>;

function namesOf(entries: NamedEntry[]): NamesBySlug {
  return Object.fromEntries(entries.map((entry) => [entry.slug, entry.name]));
}

function decadesOf(years: number[]): number[] {
  return [...new Set(years.map((year) => Math.floor(year / 10) * 10))].sort((a, b) => a - b);
}

function refsTo(slugs: string[], names: NamesBySlug): NamedRef[] {
  return slugs.map((slug) => ({ slug, name: names[slug] as string }));
}

function parseWork(entry: Entry, workSchema: WorkSchema, names: Names): ReadResult<Work> {
  const result = validate(workSchema, entry);
  if (!result.ok) return result;
  const raw = result.value;
  return {
    ok: true,
    value: {
      slug: entry.slug,
      title: raw.titulo,
      category: { slug: raw.tipo, name: names.categories[raw.tipo] as string },
      system: { slug: raw.sistema, name: names.systems[raw.sistema] as string },
      genres: refsTo(raw.generos ?? [], names.genres),
      decades: decadesOf(raw.edicoes.map((edition) => edition.ano)),
      authors: refsTo(raw.autores, names.people),
      notes: entry.body.trim(),
      editions: raw.edicoes.map((edition) => ({
        year: edition.ano,
        ...(edition.lancamento !== undefined && { releaseDate: edition.lancamento }),
        language: edition.idioma,
        publisher: { slug: edition.editora, name: names.publishers[edition.editora] as string },
        ...(edition.numero !== undefined && { number: edition.numero }),
        ...(edition.isbn !== undefined && { isbn: edition.isbn }),
        ...(edition.notas !== undefined && { notes: edition.notas }),
        ...(edition.em_financiamento === true && { crowdfunding: true as const }),
        ...(edition.entrega_prevista !== undefined && { expectedDelivery: edition.entrega_prevista }),
        ...(edition.fim_campanha !== undefined && { campaignEnd: edition.fim_campanha }),
        whereToFind: (edition.onde_encontrar ?? []).map((link) => ({
          url: link.url,
          access: link.modalidade,
          checkedAt: link.verificado_em,
          status: link.estado,
          ...(link.notas !== undefined && { notes: link.notas }),
        })),
      })),
    },
  };
}

function workRef(work: Work): WorkRef {
  return { slug: work.slug, title: work.title };
}

function byTitle(a: WorkRef, b: WorkRef): number {
  return a.title.localeCompare(b.title, "pt-BR");
}

function summarizeEditions(works: Work[], include: (edition: Edition) => boolean): EditionSummary[] {
  return works
    .flatMap((work) =>
      work.editions.filter(include).map((edition) => ({
        work: workRef(work),
        year: edition.year,
        language: edition.language,
      })),
    )
    .sort((a, b) => a.year - b.year || byTitle(a.work, b.work));
}

function toPublisher(entry: NamedEntry, works: Work[]): Publisher {
  return { ...entry, editions: summarizeEditions(works, (edition) => edition.publisher.slug === entry.slug) };
}

function toSystem(entry: NamedEntry, works: Work[]): System {
  return {
    ...entry,
    works: works.filter((work) => work.system.slug === entry.slug).map(workRef).sort(byTitle),
  };
}

function toPerson(entry: NamedEntry, works: Work[]): Person {
  return {
    ...entry,
    authoredWorks: works
      .filter((work) => work.authors.some((author) => author.slug === entry.slug))
      .map(workRef)
      .sort(byTitle),
  };
}

export function readCatalog(dir: string): CatalogResult {
  const errors: CatalogError[] = [];
  for (const file of Object.values(fixedListFiles)) {
    if (!existsSync(join(dir, file))) {
      errors.push({ file, field: "(arquivo)", reason: "Arquivo não encontrado." });
    }
  }
  for (const folder of Object.values(folders)) {
    if (!existsSync(join(dir, folder))) {
      errors.push({ file: `${folder}/`, field: "(pasta)", reason: "Pasta não encontrada." });
    }
  }
  if (errors.length > 0) return { ok: false, errors };

  const readList = (key: keyof FixedLists) =>
    parse(readFileSync(join(dir, fixedListFiles[key]), "utf8")) as NamesBySlug;
  const lists: FixedLists = { categories: readList("categories"), genres: readList("genres") };
  const readNamed = (kind: ReferenceKind) => {
    const schema = kind === "systems" ? namedEntrySchema : profileEntrySchema;
    return readEntries(dir, folders[kind], errors, (entry: Entry) => parseNamedEntry(schema, entry));
  };
  const entries: Record<ReferenceKind, NamedEntry[]> = {
    publishers: readNamed("publishers"),
    people: readNamed("people"),
    systems: readNamed("systems"),
  };
  const existingSlugs = (kind: ReferenceKind) => new Set(listSlugs(dir, folders[kind]));
  const known: KnownSlugs = {
    publishers: existingSlugs("publishers"),
    people: existingSlugs("people"),
    systems: existingSlugs("systems"),
  };
  const names: Names = {
    ...lists,
    publishers: namesOf(entries.publishers),
    people: namesOf(entries.people),
    systems: namesOf(entries.systems),
  };
  const workSchema = createWorkSchema(lists, known);
  const works = readEntries(dir, folders.works, errors, (entry) => parseWork(entry, workSchema, names));
  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    catalog: {
      works,
      publishers: entries.publishers.map((entry) => toPublisher(entry, works)),
      people: entries.people.map((entry) => toPerson(entry, works)),
      systems: entries.systems.map((entry) => toSystem(entry, works)),
    },
  };
}
