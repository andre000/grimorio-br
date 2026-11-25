import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { readCatalog } from "./index.js";

function createTestCatalog(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), "catalog-"));
  for (const [path, content] of Object.entries(files)) {
    const fullPath = join(dir, path);
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, content);
  }
  return dir;
}

const categories = `
livro-basico: Livro básico
suplemento: Suplemento
`;

const validWork = `---
titulo: Lâmina de Cobre
tipo: livro-basico
edicoes:
  - ano: 1994
    idioma: pt-BR
    onde_encontrar:
      - url: https://loja.exemplo/lamina
        modalidade: loja
        verificado_em: 2026-11-01
        estado: ok
---
Primeiro RPG da editora.
`;

describe("readCatalog", () => {
  it("resolves a valid Work with its Editions and links", () => {
    const dir = createTestCatalog({
      "tipos.yml": categories,
      "obras/lamina-de-cobre.md": validWork,
    });

    const result = readCatalog(dir);

    expect(result).toEqual({
      ok: true,
      catalog: {
        works: [
          {
            slug: "lamina-de-cobre",
            title: "Lâmina de Cobre",
            category: { slug: "livro-basico", name: "Livro básico" },
            notes: "Primeiro RPG da editora.",
            editions: [
              {
                year: 1994,
                language: "pt-BR",
                whereToFind: [
                  {
                    url: "https://loja.exemplo/lamina",
                    access: "loja",
                    checkedAt: "2026-11-01",
                    status: "ok",
                  },
                ],
              },
            ],
          },
        ],
      },
    });
  });

  it("rejects a Category outside the list, naming the file and field", () => {
    const dir = createTestCatalog({
      "tipos.yml": categories,
      "obras/lamina-de-cobre.md": validWork.replace("tipo: livro-basico", "tipo: supl."),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "tipo",
          reason: "Tipo 'supl.' não existe. Aceitos: livro-basico, suplemento.",
        },
      ],
    });
  });

  it("rejects missing required fields, including inside an Edition", () => {
    const dir = createTestCatalog({
      "tipos.yml": categories,
      "obras/lamina-de-cobre.md": validWork
        .replace("titulo: Lâmina de Cobre\n", "")
        .replace("    idioma: pt-BR\n", ""),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        { file: "obras/lamina-de-cobre.md", field: "titulo", reason: "Campo obrigatório." },
        { file: "obras/lamina-de-cobre.md", field: "edicoes[0].idioma", reason: "Campo obrigatório." },
      ],
    });
  });

  it("rejects an Edition without any WhereToFind", () => {
    const dir = createTestCatalog({
      "tipos.yml": categories,
      "obras/lamina-de-cobre.md": `---
titulo: Lâmina de Cobre
tipo: livro-basico
edicoes:
  - ano: 1994
    idioma: pt-BR
    onde_encontrar: []
---
`,
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].onde_encontrar",
          reason: "A Edição precisa de ao menos um link de Onde encontrar.",
        },
      ],
    });
  });

  it("rejects a Work without any Edition in Portuguese", () => {
    const dir = createTestCatalog({
      "tipos.yml": categories,
      "obras/lamina-de-cobre.md": validWork.replace("idioma: pt-BR", "idioma: en"),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes",
          reason: "A Obra precisa de ao menos uma Edição em português.",
        },
      ],
    });
  });

  it("accepts Editions in other languages when one is in Portuguese", () => {
    const dir = createTestCatalog({
      "tipos.yml": categories,
      "obras/lamina-de-cobre.md": validWork.replace(
        "edicoes:\n",
        "edicoes:\n  - ano: 2001\n    idioma: en\n    onde_encontrar:\n      - url: https://store.example/blade\n        modalidade: loja\n        verificado_em: 2026-11-01\n        estado: ok\n",
      ),
    });

    expect(readCatalog(dir).ok).toBe(true);
  });

  it("rejects a file name that is not a valid slug", () => {
    const dir = createTestCatalog({
      "tipos.yml": categories,
      "obras/Lâmina de Cobre.md": validWork,
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/Lâmina de Cobre.md",
          field: "(nome do arquivo)",
          reason: "Use só letras minúsculas sem acento, números e hífens. Ex.: lamina-de-cobre.md",
        },
      ],
    });
  });

  it("explains in Portuguese when a value is not an accepted option", () => {
    const dir = createTestCatalog({
      "tipos.yml": categories,
      "obras/lamina-de-cobre.md": validWork.replace("modalidade: loja", "modalidade: sebo"),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].onde_encontrar[0].modalidade",
          reason: "Valor 'sebo' não aceito. Aceitos: loja, editora, gratuito, acervo.",
        },
      ],
    });
  });

  it("rejects a WhereToFind that is not http or https", () => {
    const dir = createTestCatalog({
      "tipos.yml": categories,
      "obras/lamina-de-cobre.md": validWork.replace("https://loja.exemplo/lamina", "javascript:alert(1)"),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].onde_encontrar[0].url",
          reason: "Formato inválido: esperado um link (https://…).",
        },
      ],
    });
  });

  it("rejects a Work without any Edition with the right message", () => {
    const dir = createTestCatalog({
      "tipos.yml": categories,
      "obras/lamina-de-cobre.md": "---\ntitulo: Lâmina de Cobre\ntipo: livro-basico\nedicoes: []\n---\n",
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes",
          reason: "A Obra precisa de ao menos uma Edição.",
        },
      ],
    });
  });

  it("reports every error in a file at once", () => {
    const dir = createTestCatalog({
      "tipos.yml": categories,
      "obras/lamina-de-cobre.md": validWork
        .replace("titulo: Lâmina de Cobre\n", "")
        .replace("tipo: livro-basico", "tipo: supl.")
        .replace("idioma: pt-BR", "idioma: en")
        .replace("estado: ok", "estado: talvez"),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        { file: "obras/lamina-de-cobre.md", field: "titulo", reason: "Campo obrigatório." },
        {
          file: "obras/lamina-de-cobre.md",
          field: "tipo",
          reason: "Tipo 'supl.' não existe. Aceitos: livro-basico, suplemento.",
        },
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].onde_encontrar[0].estado",
          reason: "Valor 'talvez' não aceito. Aceitos: ok, quebrado.",
        },
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes",
          reason: "A Obra precisa de ao menos uma Edição em português.",
        },
      ],
    });
  });

  it("reports a missing categories file or works folder", () => {
    const dir = createTestCatalog({});

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        { file: "tipos.yml", field: "(arquivo)", reason: "Arquivo não encontrado." },
        { file: "obras/", field: "(pasta)", reason: "Pasta não encontrada." },
      ],
    });
  });

  it("rejects invalid YAML frontmatter without crashing", () => {
    const dir = createTestCatalog({
      "tipos.yml": categories,
      "obras/lamina-de-cobre.md": "---\ntitulo: [aberto\n---\n",
    });

    const result = readCatalog(dir);

    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors[0]).toMatchObject({
      file: "obras/lamina-de-cobre.md",
      field: "(frontmatter)",
    });
  });
});
