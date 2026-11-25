import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { parse } from "yaml";
import { z } from "zod";

const linkSchema = z.object({
  url: z.url({ protocol: /^https?$/ }),
  tipo: z.enum(["loja", "editora", "gratuito", "acervo"]),
  verificado_em: z.iso.date(),
  estado: z.enum(["ok", "quebrado"]),
});

const edicaoSchema = z.object({
  ano: z.int(),
  idioma: z.string(),
  onde_encontrar: z
    .array(linkSchema)
    .min(1, "A Edição precisa de ao menos um link de Onde encontrar."),
});

const obraSchema = z.object({
  titulo: z.string(),
  tipo: z.string(),
  edicoes: z
    .array(edicaoSchema)
    .refine(
      (edicoes) => edicoes.some((edicao) => /^pt(-|$)/.test(edicao.idioma)),
      "A Obra precisa de ao menos uma Edição em português.",
    ),
});

export type Link = {
  url: string;
  tipo: "loja" | "editora" | "gratuito" | "acervo";
  verificadoEm: string;
  estado: "ok" | "quebrado";
};

export type Edicao = {
  ano: number;
  idioma: string;
  ondeEncontrar: Link[];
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

export function lerCatalogo(pasta: string): Resultado {
  const tipos = parse(readFileSync(join(pasta, "tipos.yml"), "utf8")) as Record<string, string>;
  const pastaObras = join(pasta, "obras");
  const erros: Erro[] = [];
  const obras = readdirSync(pastaObras)
    .filter((nome) => nome.endsWith(".md"))
    .flatMap((nome): Obra[] => {
      const arquivo = `obras/${nome}`;
      const slug = basename(nome, ".md");
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
        erros.push({
          arquivo,
          campo: "(nome do arquivo)",
          motivo: "Use só letras minúsculas sem acento, números e hífens. Ex.: lamina-de-cobre.md",
        });
        return [];
      }
      let dados: unknown;
      let corpo: string;
      try {
        ({ dados, corpo } = separarFrontmatter(readFileSync(join(pastaObras, nome), "utf8")));
      } catch (erro) {
        erros.push({
          arquivo,
          campo: "(frontmatter)",
          motivo: `O bloco entre --- não é YAML válido: ${(erro as Error).message.split("\n")[0]}`,
        });
        return [];
      }
      const validacao = obraSchema.safeParse(dados, { error: mensagemDeErro });
      if (!validacao.success) {
        for (const issue of validacao.error.issues) {
          erros.push({ arquivo, campo: nomeDoCampo(issue.path), motivo: issue.message });
        }
        return [];
      }
      const obra = validacao.data;
      if (!Object.hasOwn(tipos, obra.tipo)) {
        erros.push({
          arquivo,
          campo: "tipo",
          motivo: `Tipo '${obra.tipo}' não existe. Aceitos: ${Object.keys(tipos).join(", ")}.`,
        });
        return [];
      }
      return [{
        slug,
        titulo: obra.titulo,
        tipo: { slug: obra.tipo, nome: tipos[obra.tipo] ?? obra.tipo },
        notas: corpo.trim(),
        edicoes: obra.edicoes.map((edicao) => ({
          ano: edicao.ano,
          idioma: edicao.idioma,
          ondeEncontrar: edicao.onde_encontrar.map((link) => ({
            url: link.url,
            tipo: link.tipo,
            verificadoEm: link.verificado_em,
            estado: link.estado,
          })),
        })),
      }];
    });
  if (erros.length > 0) return { ok: false, erros };
  return { ok: true, catalogo: { obras } };
}
