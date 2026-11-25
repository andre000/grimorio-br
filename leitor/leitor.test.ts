import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { lerCatalogo } from "./index.js";

function catalogoDeTeste(arquivos: Record<string, string>): string {
  const pasta = mkdtempSync(join(tmpdir(), "catalogo-"));
  for (const [caminho, conteudo] of Object.entries(arquivos)) {
    const completo = join(pasta, caminho);
    mkdirSync(dirname(completo), { recursive: true });
    writeFileSync(completo, conteudo);
  }
  return pasta;
}

const tipos = `
livro-basico: Livro básico
suplemento: Suplemento
`;

const obraValida = `---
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

describe("lerCatalogo", () => {
  it("resolve uma Obra válida com as suas Edições e links", () => {
    const pasta = catalogoDeTeste({
      "tipos.yml": tipos,
      "obras/lamina-de-cobre.md": obraValida,
    });

    const resultado = lerCatalogo(pasta);

    expect(resultado).toEqual({
      ok: true,
      catalogo: {
        obras: [
          {
            slug: "lamina-de-cobre",
            titulo: "Lâmina de Cobre",
            tipo: { slug: "livro-basico", nome: "Livro básico" },
            notas: "Primeiro RPG da editora.",
            edicoes: [
              {
                ano: 1994,
                idioma: "pt-BR",
                ondeEncontrar: [
                  {
                    url: "https://loja.exemplo/lamina",
                    modalidade: "loja",
                    verificadoEm: "2026-11-01",
                    estado: "ok",
                  },
                ],
              },
            ],
          },
        ],
      },
    });
  });

  it("recusa um Tipo fora da lista e diz o arquivo e o campo", () => {
    const pasta = catalogoDeTeste({
      "tipos.yml": tipos,
      "obras/lamina-de-cobre.md": obraValida.replace("tipo: livro-basico", "tipo: supl."),
    });

    expect(lerCatalogo(pasta)).toEqual({
      ok: false,
      erros: [
        {
          arquivo: "obras/lamina-de-cobre.md",
          campo: "tipo",
          motivo: "Tipo 'supl.' não existe. Aceitos: livro-basico, suplemento.",
        },
      ],
    });
  });

  it("recusa campos obrigatórios que faltam, inclusive dentro de uma Edição", () => {
    const pasta = catalogoDeTeste({
      "tipos.yml": tipos,
      "obras/lamina-de-cobre.md": obraValida
        .replace("titulo: Lâmina de Cobre\n", "")
        .replace("    idioma: pt-BR\n", ""),
    });

    expect(lerCatalogo(pasta)).toEqual({
      ok: false,
      erros: [
        { arquivo: "obras/lamina-de-cobre.md", campo: "titulo", motivo: "Campo obrigatório." },
        { arquivo: "obras/lamina-de-cobre.md", campo: "edicoes[0].idioma", motivo: "Campo obrigatório." },
      ],
    });
  });

  it("recusa uma Edição sem nenhum Onde encontrar", () => {
    const pasta = catalogoDeTeste({
      "tipos.yml": tipos,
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

    expect(lerCatalogo(pasta)).toEqual({
      ok: false,
      erros: [
        {
          arquivo: "obras/lamina-de-cobre.md",
          campo: "edicoes[0].onde_encontrar",
          motivo: "A Edição precisa de ao menos um link de Onde encontrar.",
        },
      ],
    });
  });

  it("recusa uma Obra sem nenhuma Edição em português", () => {
    const pasta = catalogoDeTeste({
      "tipos.yml": tipos,
      "obras/lamina-de-cobre.md": obraValida.replace("idioma: pt-BR", "idioma: en"),
    });

    expect(lerCatalogo(pasta)).toEqual({
      ok: false,
      erros: [
        {
          arquivo: "obras/lamina-de-cobre.md",
          campo: "edicoes",
          motivo: "A Obra precisa de ao menos uma Edição em português.",
        },
      ],
    });
  });

  it("aceita Edições em outros idiomas quando há uma em português", () => {
    const pasta = catalogoDeTeste({
      "tipos.yml": tipos,
      "obras/lamina-de-cobre.md": obraValida.replace(
        "edicoes:\n",
        "edicoes:\n  - ano: 2001\n    idioma: en\n    onde_encontrar:\n      - url: https://store.example/blade\n        modalidade: loja\n        verificado_em: 2026-11-01\n        estado: ok\n",
      ),
    });

    expect(lerCatalogo(pasta).ok).toBe(true);
  });

  it("recusa um nome de arquivo que não serve como slug", () => {
    const pasta = catalogoDeTeste({
      "tipos.yml": tipos,
      "obras/Lâmina de Cobre.md": obraValida,
    });

    expect(lerCatalogo(pasta)).toEqual({
      ok: false,
      erros: [
        {
          arquivo: "obras/Lâmina de Cobre.md",
          campo: "(nome do arquivo)",
          motivo: "Use só letras minúsculas sem acento, números e hífens. Ex.: lamina-de-cobre.md",
        },
      ],
    });
  });

  it("explica em português quando um valor está fora das opções aceitas", () => {
    const pasta = catalogoDeTeste({
      "tipos.yml": tipos,
      "obras/lamina-de-cobre.md": obraValida.replace("modalidade: loja", "modalidade: sebo"),
    });

    expect(lerCatalogo(pasta)).toEqual({
      ok: false,
      erros: [
        {
          arquivo: "obras/lamina-de-cobre.md",
          campo: "edicoes[0].onde_encontrar[0].modalidade",
          motivo: "Valor 'sebo' não aceito. Aceitos: loja, editora, gratuito, acervo.",
        },
      ],
    });
  });

  it("recusa um Onde encontrar que não é http ou https", () => {
    const pasta = catalogoDeTeste({
      "tipos.yml": tipos,
      "obras/lamina-de-cobre.md": obraValida.replace("https://loja.exemplo/lamina", "javascript:alert(1)"),
    });

    expect(lerCatalogo(pasta)).toEqual({
      ok: false,
      erros: [
        {
          arquivo: "obras/lamina-de-cobre.md",
          campo: "edicoes[0].onde_encontrar[0].url",
          motivo: "Formato inválido: esperado um link (https://…).",
        },
      ],
    });
  });

  it("recusa uma Obra sem nenhuma Edição com a mensagem certa", () => {
    const pasta = catalogoDeTeste({
      "tipos.yml": tipos,
      "obras/lamina-de-cobre.md": "---\ntitulo: Lâmina de Cobre\ntipo: livro-basico\nedicoes: []\n---\n",
    });

    expect(lerCatalogo(pasta)).toEqual({
      ok: false,
      erros: [
        {
          arquivo: "obras/lamina-de-cobre.md",
          campo: "edicoes",
          motivo: "A Obra precisa de ao menos uma Edição.",
        },
      ],
    });
  });

  it("mostra todos os erros de um arquivo de uma vez", () => {
    const pasta = catalogoDeTeste({
      "tipos.yml": tipos,
      "obras/lamina-de-cobre.md": obraValida
        .replace("titulo: Lâmina de Cobre\n", "")
        .replace("tipo: livro-basico", "tipo: supl.")
        .replace("idioma: pt-BR", "idioma: en")
        .replace("estado: ok", "estado: talvez"),
    });

    expect(lerCatalogo(pasta)).toEqual({
      ok: false,
      erros: [
        { arquivo: "obras/lamina-de-cobre.md", campo: "titulo", motivo: "Campo obrigatório." },
        {
          arquivo: "obras/lamina-de-cobre.md",
          campo: "tipo",
          motivo: "Tipo 'supl.' não existe. Aceitos: livro-basico, suplemento.",
        },
        {
          arquivo: "obras/lamina-de-cobre.md",
          campo: "edicoes[0].onde_encontrar[0].estado",
          motivo: "Valor 'talvez' não aceito. Aceitos: ok, quebrado.",
        },
        {
          arquivo: "obras/lamina-de-cobre.md",
          campo: "edicoes",
          motivo: "A Obra precisa de ao menos uma Edição em português.",
        },
      ],
    });
  });

  it("avisa quando falta o arquivo de Tipos ou a pasta de Obras", () => {
    const pasta = catalogoDeTeste({});

    expect(lerCatalogo(pasta)).toEqual({
      ok: false,
      erros: [
        { arquivo: "tipos.yml", campo: "(arquivo)", motivo: "Arquivo não encontrado." },
        { arquivo: "obras/", campo: "(pasta)", motivo: "Pasta não encontrada." },
      ],
    });
  });

  it("recusa um frontmatter que não é YAML válido sem quebrar a leitura", () => {
    const pasta = catalogoDeTeste({
      "tipos.yml": tipos,
      "obras/lamina-de-cobre.md": "---\ntitulo: [aberto\n---\n",
    });

    const resultado = lerCatalogo(pasta);

    expect(resultado.ok).toBe(false);
    expect(!resultado.ok && resultado.erros[0]).toMatchObject({
      arquivo: "obras/lamina-de-cobre.md",
      campo: "(frontmatter)",
    });
  });
});
