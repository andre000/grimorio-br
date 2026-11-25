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

const editionSchema = z.object({
  ano: z.int(),
  idioma: z.string(),
  onde_encontrar: z
    .array(whereToFindSchema)
    .min(1, "A Edição precisa de ao menos um link de Onde encontrar."),
});

function createWorkSchema(categories: Record<string, string>) {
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

export type Edition = {
  year: number;
  language: string;
  whereToFind: WhereToFind[];
};

export type Work = {
  slug: string;
  title: string;
  category: { slug: string; name: string };
  notes: string;
  editions: Edition[];
};

export type Catalog = { works: Work[] };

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

type WorkReadResult = { ok: true; work: Work } | { ok: false; errors: CatalogError[] };

function readWork(
  worksDir: string,
  fileName: string,
  workSchema: WorkSchema,
  categories: Record<string, string>,
): WorkReadResult {
  const file = `obras/${fileName}`;
  const fail = (field: string, reason: string): WorkReadResult => ({ ok: false, errors: [{ file, field, reason }] });

  const slug = basename(fileName, ".md");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    return fail("(nome do arquivo)", "Use só letras minúsculas sem acento, números e hífens. Ex.: lamina-de-cobre.md");
  }

  let data: unknown;
  let body: string;
  try {
    ({ data, body } = splitFrontmatter(readFileSync(join(worksDir, fileName), "utf8")));
  } catch (error) {
    return fail("(frontmatter)", `O bloco entre --- não é YAML válido: ${(error as Error).message.split("\n")[0]}`);
  }

  const validation = workSchema.safeParse(data, { error: errorMessage });
  if (!validation.success) {
    return {
      ok: false,
      errors: validation.error.issues.map((issue) => ({ file, field: fieldName(issue.path), reason: issue.message })),
    };
  }

  const raw = validation.data;
  return {
    ok: true,
    work: {
      slug,
      title: raw.titulo,
      category: { slug: raw.tipo, name: categories[raw.tipo] as string },
      notes: body.trim(),
      editions: raw.edicoes.map((edition) => ({
        year: edition.ano,
        language: edition.idioma,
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

export function readCatalog(dir: string): CatalogResult {
  const categoriesPath = join(dir, "tipos.yml");
  const worksDir = join(dir, "obras");
  const errors: CatalogError[] = [];
  if (!existsSync(categoriesPath)) {
    errors.push({ file: "tipos.yml", field: "(arquivo)", reason: "Arquivo não encontrado." });
  }
  if (!existsSync(worksDir)) {
    errors.push({ file: "obras/", field: "(pasta)", reason: "Pasta não encontrada." });
  }
  if (errors.length > 0) return { ok: false, errors };

  const categories = parse(readFileSync(categoriesPath, "utf8")) as Record<string, string>;
  const workSchema = createWorkSchema(categories);
  const works: Work[] = [];
  for (const fileName of readdirSync(worksDir).filter((name) => name.endsWith(".md"))) {
    const result = readWork(worksDir, fileName, workSchema, categories);
    if (result.ok) works.push(result.work);
    else errors.push(...result.errors);
  }
  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, catalog: { works } };
}
