import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { parse } from "yaml";
import { z } from "zod";

const modalidades = ["loja", "editora", "gratuito", "acervo"] as const;
const estados = ["ok", "quebrado"] as const;

const ondeEncontrarSchema = z.object({
  url: z.url({ protocol: /^https?$/ }),
  modalidade: z.enum(modalidades),
  verificado_em: z.iso.date(),
  estado: z.enum(estados),
});

const edicaoSchema = z.object({
  ano: z.int(),
  idioma: z.string(),
  onde_encontrar: z
    .array(ondeEncontrarSchema)
    .min(1, "A Edição precisa de ao menos um link de Onde encontrar."),
});

function criarObraSchema(tipos: Record<string, string>) {
  return z.object({
    titulo: z.string(),
    tipo: z.string().refine((tipo) => Object.hasOwn(tipos, tipo), {
      error: (issue) => `Tipo '${String(issue.input)}' não existe. Aceitos: ${Object.keys(tipos).join(", ")}.`,
    }),
    edicoes: z.array(edicaoSchema).min(1, "A Obra precisa de ao menos uma Edição.").refine(
      (edicoes) =>
        edicoes.length === 0 ||
        edicoes.some((edicao) => typeof edicao?.idioma !== "string" || /^pt(-|$)/.test(edicao.idioma)),
      { message: "A Obra precisa de ao menos uma Edição em português.", when: () => true },
    ),
  });
}

export type Modalidade = (typeof modalidades)[number];

export type OndeEncontrar = {
  url: string;
  modalidade: Modalidade;
  verificadoEm: string;
  estado: (typeof estados)[number];
};

export type Edicao = {
  ano: number;
  idioma: string;
  ondeEncontrar: OndeEncontrar[];
};

export type Obra = {
  slug: string;
  titulo: string;
  tipo: { slug: string; nome: string };
  notas: string;
  edicoes: Edicao[];
};

export type Catalogo = { obras: Obra[] };

export type Erro = { arquivo: string; campo: string; motivo: string };

export type Resultado = { ok: true; catalogo: Catalogo } | { ok: false; erros: Erro[] };

function separarFrontmatter(texto: string): { dados: unknown; corpo: string } {
  const partes = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(texto);
  if (!partes) return { dados: {}, corpo: texto };
  return { dados: parse(partes[1] ?? ""), corpo: partes[2] ?? "" };
}

type IssueBruta = {
  code?: string;
  input?: unknown;
  values?: readonly unknown[];
  expected?: string;
  format?: string;
};

const formatos: Record<string, string> = { url: "um link (https://…)", date: "uma data AAAA-MM-DD" };

function mensagemDeErro(issue: IssueBruta): string | undefined {
  if (issue.input === undefined) return "Campo obrigatório.";
  if (issue.code === "invalid_value" && issue.values) {
    return `Valor '${String(issue.input)}' não aceito. Aceitos: ${issue.values.join(", ")}.`;
  }
  if (issue.code === "invalid_format" && issue.format) {
    return `Formato inválido: esperado ${formatos[issue.format] ?? issue.format}.`;
  }
  if (issue.code === "invalid_type") {
    return `Tipo de valor errado: esperado ${issue.expected === "int" ? "número inteiro" : issue.expected}.`;
  }
  return undefined;
}

function nomeDoCampo(caminho: readonly PropertyKey[]): string {
  return caminho
    .map((parte, i) => (typeof parte === "number" ? `[${parte}]` : `${i === 0 ? "" : "."}${String(parte)}`))
    .join("");
}

type ObraLida = { ok: true; obra: Obra } | { ok: false; erros: Erro[] };

function lerObra(
  pastaObras: string,
  nome: string,
  obraSchema: ReturnType<typeof criarObraSchema>,
  tipos: Record<string, string>,
): ObraLida {
  const arquivo = `obras/${nome}`;
  const falha = (campo: string, motivo: string): ObraLida => ({ ok: false, erros: [{ arquivo, campo, motivo }] });

  const slug = basename(nome, ".md");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    return falha("(nome do arquivo)", "Use só letras minúsculas sem acento, números e hífens. Ex.: lamina-de-cobre.md");
  }

  let dados: unknown;
  let corpo: string;
  try {
    ({ dados, corpo } = separarFrontmatter(readFileSync(join(pastaObras, nome), "utf8")));
  } catch (erro) {
    return falha("(frontmatter)", `O bloco entre --- não é YAML válido: ${(erro as Error).message.split("\n")[0]}`);
  }

  const validacao = obraSchema.safeParse(dados, { error: mensagemDeErro });
  if (!validacao.success) {
    return {
      ok: false,
      erros: validacao.error.issues.map((issue) => ({ arquivo, campo: nomeDoCampo(issue.path), motivo: issue.message })),
    };
  }

  const obra = validacao.data;
  return {
    ok: true,
    obra: {
      slug,
      titulo: obra.titulo,
      tipo: { slug: obra.tipo, nome: tipos[obra.tipo] as string },
      notas: corpo.trim(),
      edicoes: obra.edicoes.map((edicao) => ({
        ano: edicao.ano,
        idioma: edicao.idioma,
        ondeEncontrar: edicao.onde_encontrar.map((link) => ({
          url: link.url,
          modalidade: link.modalidade,
          verificadoEm: link.verificado_em,
          estado: link.estado,
        })),
      })),
    },
  };
}

export function lerCatalogo(pasta: string): Resultado {
  const caminhoTipos = join(pasta, "tipos.yml");
  const pastaObras = join(pasta, "obras");
  const erros: Erro[] = [];
  if (!existsSync(caminhoTipos)) {
    erros.push({ arquivo: "tipos.yml", campo: "(arquivo)", motivo: "Arquivo não encontrado." });
  }
  if (!existsSync(pastaObras)) {
    erros.push({ arquivo: "obras/", campo: "(pasta)", motivo: "Pasta não encontrada." });
  }
  if (erros.length > 0) return { ok: false, erros };

  const tipos = parse(readFileSync(caminhoTipos, "utf8")) as Record<string, string>;
  const obraSchema = criarObraSchema(tipos);
  const obras: Obra[] = [];
  for (const nome of readdirSync(pastaObras).filter((nome) => nome.endsWith(".md"))) {
    const lida = lerObra(pastaObras, nome, obraSchema, tipos);
    if (lida.ok) obras.push(lida.obra);
    else erros.push(...lida.erros);
  }
  if (erros.length > 0) return { ok: false, erros };
  return { ok: true, catalogo: { obras } };
}
