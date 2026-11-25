import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { parse } from "yaml";
import { z } from "zod";

const accessOptions = ["loja", "editora", "gratuito", "acervo"] as const;
const statusOptions = ["ok", "quebrado"] as const;

const whereToFindSchema = z.object({
  url: z.url({ protocol: /^https?$/ }),
  modalidade: z.enum(accessOptions),
  verificado_em: z.iso.date(),
  estado: z.enum(statusOptions),
});

const publisherSchema = z.object({
  nome: z.string(),
});

type NamesBySlug = Record<string, string>;

function referenceTo(existingSlugs: ReadonlySet<string>, label: string, folder: string) {
  return z.string().refine((slug) => existingSlugs.has(slug), {
    error: (issue) => `${label} '${String(issue.input)}' não existe. Cadastre em ${folder}/${String(issue.input)}.md.`,
  });
}

function createEditionSchema(publisherSlugs: ReadonlySet<string>) {
  return z.object({
    ano: z.int(),
    idioma: z.string(),
    editora: referenceTo(publisherSlugs, "Editora", "editoras"),
    onde_encontrar: z
      .array(whereToFindSchema)
      .min(1, "A Edição precisa de ao menos um link de Onde encontrar."),
  });
}

function createWorkSchema(categories: NamesBySlug, publisherSlugs: ReadonlySet<string>) {
  const editionSchema = createEditionSchema(publisherSlugs);
  return z.object({
    titulo: z.string(),
    tipo: z.string().refine((category) => Object.hasOwn(categories, category), {
      error: (issue) =>
        `Tipo '${String(issue.input)}' não existe. Aceitos: ${Object.keys(categories).join(", ")}.`,
    }),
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
  status: (typeof statusOptions)[number];
};

type NamedRef = { slug: string; name: string };

export type Edition = {
  year: number;
  language: string;
  publisher: NamedRef;
  whereToFind: WhereToFind[];
};

export type Work = {
  slug: string;
  title: string;
  category: NamedRef;
  notes: string;
  editions: Edition[];
};

export type PublisherEdition = {
  work: { slug: string; title: string };
  year: number;
  language: string;
};

export type Publisher = {
  slug: string;
  name: string;
  notes: string;
  editions: PublisherEdition[];
};

export type Catalog = { works: Work[]; publishers: Publisher[] };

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

function validate<S extends z.ZodType>(schema: S, entry: Entry): ReadResult<z.output<S>> {
  const validation = schema.safeParse(entry.data, { error: errorMessage });
  if (validation.success) return { ok: true, value: validation.data };
  return {
    ok: false,
    errors: validation.error.issues.map((issue) => ({
      file: entry.file,
      field: fieldName(issue.path),
      reason: issue.message,
    })),
  };
}

function parsePublisher(entry: Entry): ReadResult<Publisher> {
  const result = validate(publisherSchema, entry);
  if (!result.ok) return result;
  return { ok: true, value: { slug: entry.slug, name: result.value.nome, notes: entry.body.trim(), editions: [] } };
}

function parseWork(
  entry: Entry,
  workSchema: WorkSchema,
  categories: NamesBySlug,
  publishers: NamesBySlug,
): ReadResult<Work> {
  const result = validate(workSchema, entry);
  if (!result.ok) return result;
  const raw = result.value;
  return {
    ok: true,
    value: {
      slug: entry.slug,
      title: raw.titulo,
      category: { slug: raw.tipo, name: categories[raw.tipo] as string },
      notes: entry.body.trim(),
      editions: raw.edicoes.map((edition) => ({
        year: edition.ano,
        language: edition.idioma,
        publisher: { slug: edition.editora, name: publishers[edition.editora] as string },
        whereToFind: edition.onde_encontrar.map((link) => ({
          url: link.url,
          access: link.modalidade,
          checkedAt: link.verificado_em,
          status: link.estado,
        })),
      })),
    },
  };
}

function attachEditionsToPublishers(works: Work[], publishers: Publisher[]): void {
  const bySlug = new Map(publishers.map((publisher) => [publisher.slug, publisher]));
  for (const work of works) {
    for (const edition of work.editions) {
      bySlug.get(edition.publisher.slug)?.editions.push({
        work: { slug: work.slug, title: work.title },
        year: edition.year,
        language: edition.language,
      });
    }
  }
  for (const publisher of publishers) {
    publisher.editions.sort((a, b) => a.year - b.year || a.work.title.localeCompare(b.work.title, "pt-BR"));
  }
}

export function readCatalog(dir: string): CatalogResult {
  const errors: CatalogError[] = [];
  const categoriesPath = join(dir, "tipos.yml");
  if (!existsSync(categoriesPath)) {
    errors.push({ file: "tipos.yml", field: "(arquivo)", reason: "Arquivo não encontrado." });
  }
  for (const folder of ["obras", "editoras"]) {
    if (!existsSync(join(dir, folder))) {
      errors.push({ file: `${folder}/`, field: "(pasta)", reason: "Pasta não encontrada." });
    }
  }
  if (errors.length > 0) return { ok: false, errors };

  const categories = parse(readFileSync(categoriesPath, "utf8")) as NamesBySlug;
  const publishers = readEntries(dir, "editoras", errors, parsePublisher);
  const publisherNames: NamesBySlug = Object.fromEntries(
    publishers.map((publisher) => [publisher.slug, publisher.name]),
  );
  const workSchema = createWorkSchema(categories, new Set(listSlugs(dir, "editoras")));
  const works = readEntries(dir, "obras", errors, (entry) => parseWork(entry, workSchema, categories, publisherNames));
  if (errors.length > 0) return { ok: false, errors };

  attachEditionsToPublishers(works, publishers);
  return { ok: true, catalog: { works, publishers } };
}
