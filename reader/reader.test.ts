import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { readCatalog } from "./index.js";

function createTestCatalog(files: Record<string, string>, defaults = defaultFiles): string {
  const dir = mkdtempSync(join(tmpdir(), "catalog-"));
  for (const [path, content] of Object.entries({ ...defaults, ...files })) {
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

const genres = `
fantasia: Fantasia
folclore-brasileiro: Folclore brasileiro
`;

const defaultFiles: Record<string, string> = {
  "tipos.yml": categories,
  "generos.yml": genres,
  "editoras/dragao-de-papel.md": "---\nnome: Dragão de Papel\n---\n",
  "pessoas/ana-lima.md": "---\nnome: Ana Lima\n---\n",
  "sistemas/regras-de-cobre.md": "---\nnome: Regras de Cobre\n---\n",
};

const validWork = `---
titulo: Lâmina de Cobre
tipo: livro-basico
sistema: regras-de-cobre
autores: [ana-lima]
edicoes:
  - ano: 1994
    idioma: pt-BR
    editora: dragao-de-papel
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
            system: { slug: "regras-de-cobre", name: "Regras de Cobre" },
            genres: [],
            decades: [1990],
            authors: [{ slug: "ana-lima", name: "Ana Lima" }],
            notes: "Primeiro RPG da editora.",
            editions: [
              {
                year: 1994,
                language: "pt-BR",
                publisher: { slug: "dragao-de-papel", name: "Dragão de Papel" },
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
        publishers: [
          {
            slug: "dragao-de-papel",
            name: "Dragão de Papel",
            notes: "",
            socialLinks: [],
            editions: [
              { work: { slug: "lamina-de-cobre", title: "Lâmina de Cobre" }, year: 1994, language: "pt-BR" },
            ],
          },
        ],
        people: [
          {
            slug: "ana-lima",
            name: "Ana Lima",
            notes: "",
            socialLinks: [],
            authoredWorks: [{ slug: "lamina-de-cobre", title: "Lâmina de Cobre" }],
          },
        ],
        systems: [
          {
            slug: "regras-de-cobre",
            name: "Regras de Cobre",
            notes: "",
            socialLinks: [],
            works: [{ slug: "lamina-de-cobre", title: "Lâmina de Cobre" }],
          },
        ],
      },
    });
  });

  it("rejects a Category outside the list, naming the file and field", () => {
    const dir = createTestCatalog({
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

  it("accepts an Edition without any WhereToFind", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": `---
titulo: Lâmina de Cobre
tipo: livro-basico
sistema: regras-de-cobre
autores: [ana-lima]
edicoes:
  - ano: 1994
    idioma: pt-BR
    editora: dragao-de-papel
---
`,
    });

    const result = readCatalog(dir);

    expect(result.ok && result.catalog.works[0]?.editions[0]?.whereToFind).toEqual([]);
  });

  it("reads the optional notes of a WhereToFind", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace("estado: ok", "estado: ok\n        notas: Só PDF"),
    });

    const result = readCatalog(dir);

    expect(result.ok && result.catalog.works[0]?.editions[0]?.whereToFind[0]?.notes).toBe("Só PDF");
  });

  it("rejects blank notes in a WhereToFind", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace("estado: ok", 'estado: ok\n        notas: " "'),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].onde_encontrar[0].notas",
          reason: "Escreva as notas ou tire o campo.",
        },
      ],
    });
  });

  it("reads the source of a Publisher, Person or System", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork,
      "editoras/dragao-de-papel.md": "---\nnome: Dragão de Papel\nfonte: https://pt.wikipedia.org/wiki/Drag%C3%A3o\n---\n",
    });

    const result = readCatalog(dir);

    expect(result.ok && result.catalog.publishers[0]?.source).toBe("https://pt.wikipedia.org/wiki/Drag%C3%A3o");
    expect(result.ok && result.catalog.people[0]).not.toHaveProperty("source");
  });

  it("rejects a source that is not a link", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork,
      "pessoas/ana-lima.md": "---\nnome: Ana Lima\nfonte: Wikipédia\n---\n",
    });

    expect(readCatalog(dir)).toMatchObject({ ok: false, errors: [{ file: "pessoas/ana-lima.md", field: "fonte" }] });
  });

  it("reads the social links of a Publisher or Person, in file order", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork,
      "editoras/dragao-de-papel.md":
        "---\nnome: Dragão de Papel\nredes:\n  - rede: Instagram\n    url: https://instagram.com/dragao\n  - rede: Loja\n    url: https://loja.exemplo/dragao\n---\n",
    });

    const result = readCatalog(dir);

    expect(result.ok && result.catalog.publishers[0]?.socialLinks).toEqual([
      { name: "Instagram", url: "https://instagram.com/dragao" },
      { name: "Loja", url: "https://loja.exemplo/dragao" },
    ]);
  });

  it("rejects social links on a System", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork,
      "sistemas/regras-de-cobre.md":
        "---\nnome: Regras de Cobre\nredes:\n  - rede: Site\n    url: https://regras.exemplo\n---\n",
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        { file: "sistemas/regras-de-cobre.md", field: "redes", reason: "Campo 'redes' não existe. Confira a grafia." },
      ],
    });
  });

  it("rejects an empty or blank name, a link without protocol and an unknown field in social links", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork,
      "pessoas/ana-lima.md":
        '---\nnome: Ana Lima\nredes:\n  - rede: ""\n    url: https://a.exemplo\n  - rede: Site\n    url: instagram.com/x\n  - nome: X\n    url: https://b.exemplo\n  - rede: "   "\n    url: https://c.exemplo\n---\n',
    });

    expect(readCatalog(dir)).toMatchObject({
      ok: false,
      errors: expect.arrayContaining([
        expect.objectContaining({ file: "pessoas/ana-lima.md", field: "redes[0].rede" }),
        expect.objectContaining({ file: "pessoas/ana-lima.md", field: "redes[1].url" }),
        expect.objectContaining({ file: "pessoas/ana-lima.md", field: "redes[2].nome" }),
        expect.objectContaining({ file: "pessoas/ana-lima.md", field: "redes[3].rede" }),
      ]),
    });
  });

  it("rejects a Work without any Edition in Portuguese", () => {
    const dir = createTestCatalog({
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
      "obras/lamina-de-cobre.md": validWork.replace(
        "edicoes:\n",
        "edicoes:\n  - ano: 2001\n    idioma: en\n    editora: dragao-de-papel\n    onde_encontrar:\n      - url: https://store.example/blade\n        modalidade: loja\n        verificado_em: 2026-11-01\n        estado: ok\n",
      ),
    });

    expect(readCatalog(dir).ok).toBe(true);
  });

  it("rejects a file name that is not a valid slug", () => {
    const dir = createTestCatalog({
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
      "obras/lamina-de-cobre.md": "---\ntitulo: Lâmina de Cobre\ntipo: livro-basico\nsistema: regras-de-cobre\nautores: [ana-lima]\nedicoes: []\n---\n",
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

  it("rejects an Edition whose Publisher does not exist", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace("editora: dragao-de-papel", "editora: dragao-de-pano"),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].editora",
          reason: "Editora 'dragao-de-pano' não existe. Confira a grafia ou cadastre em editoras/dragao-de-pano.md.",
        },
      ],
    });
  });

  it("rejects an Edition year outside the plausible range", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace("ano: 1994", "ano: 19944"),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].ano",
          reason: `Ano inválido: use um ano entre 1900 e ${new Date().getFullYear() + 1}.`,
        },
      ],
    });
  });

  it("rejects an Edition without a Publisher", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace("    editora: dragao-de-papel\n", ""),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [{ file: "obras/lamina-de-cobre.md", field: "edicoes[0].editora", reason: "Campo obrigatório." }],
    });
  });

  it("rejects an invalid Publisher file", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork,
      "editoras/sem-nome.md": "---\nfundada: 1990\n---\n",
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        { file: "editoras/sem-nome.md", field: "nome", reason: "Campo obrigatório." },
        { file: "editoras/sem-nome.md", field: "fundada", reason: "Campo 'fundada' não existe. Confira a grafia." },
      ],
    });
  });

  it("does not blame the Work when its Publisher file exists but is invalid", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork,
      "editoras/dragao-de-papel.md": "---\nfundada: 1990\n---\n",
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        { file: "editoras/dragao-de-papel.md", field: "nome", reason: "Campo obrigatório." },
        { file: "editoras/dragao-de-papel.md", field: "fundada", reason: "Campo 'fundada' não existe. Confira a grafia." },
      ],
    });
  });

  it("lists every Edition of a Publisher across Works, oldest first", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork,
      "obras/cripta-de-vidro.md": validWork
        .replace("titulo: Lâmina de Cobre", "titulo: Cripta de Vidro")
        .replace("ano: 1994", "ano: 1990"),
    });

    const result = readCatalog(dir);

    expect(result.ok && result.catalog.publishers[0]?.editions).toEqual([
      { work: { slug: "cripta-de-vidro", title: "Cripta de Vidro" }, year: 1990, language: "pt-BR" },
      { work: { slug: "lamina-de-cobre", title: "Lâmina de Cobre" }, year: 1994, language: "pt-BR" },
    ]);
  });

  it("rejects a Work without Author", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace("autores: [ana-lima]", "autores: []"),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [{ file: "obras/lamina-de-cobre.md", field: "autores", reason: "A Obra precisa de ao menos um Autor." }],
    });
  });

  it("rejects an Author that does not exist", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace("autores: [ana-lima]", "autores: [ana-lima, joao-sem-cadastro]"),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "autores[1]",
          reason: "Pessoa 'joao-sem-cadastro' não existe. Confira a grafia ou cadastre em pessoas/joao-sem-cadastro.md.",
        },
      ],
    });
  });

  it("rejects origin country and Translators, which the catalog does not have", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork
        .replace("autores: [ana-lima]", "pais_de_origem: US\nautores: [ana-lima]")
        .replace("    editora: dragao-de-papel\n", "    editora: dragao-de-papel\n    tradutores: [ana-lima]\n"),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        { file: "obras/lamina-de-cobre.md", field: "edicoes[0].tradutores", reason: "Campo 'tradutores' não existe. Confira a grafia." },
        { file: "obras/lamina-de-cobre.md", field: "pais_de_origem", reason: "Campo 'pais_de_origem' não existe. Confira a grafia." },
      ],
    });
  });

  it("rejects a Work without a System or with one that does not exist", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace("sistema: regras-de-cobre\n", ""),
      "obras/cripta-de-vidro.md": validWork.replace("sistema: regras-de-cobre", "sistema: regras-de-vidro"),
    });

    const result = readCatalog(dir);

    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors).toEqual(
      expect.arrayContaining([
        { file: "obras/lamina-de-cobre.md", field: "sistema", reason: "Campo obrigatório." },
        {
          file: "obras/cripta-de-vidro.md",
          field: "sistema",
          reason: "Sistema 'regras-de-vidro' não existe. Confira a grafia ou cadastre em sistemas/regras-de-vidro.md.",
        },
      ]),
    );
    expect(!result.ok && result.errors).toHaveLength(2);
  });

  it("lists the Works of each System by title", () => {
    const dir = createTestCatalog({
      "sistemas/sistema-livre.md": "---\nnome: Sistema Livre\n---\n",
      "obras/lamina-de-cobre.md": validWork,
      "obras/cripta-de-vidro.md": validWork.replace("titulo: Lâmina de Cobre", "titulo: Cripta de Vidro"),
      "obras/torre-de-sal.md": validWork
        .replace("titulo: Lâmina de Cobre", "titulo: Torre de Sal")
        .replace("sistema: regras-de-cobre", "sistema: sistema-livre"),
    });

    const result = readCatalog(dir);
    const worksOf = (slug: string) => result.ok && result.catalog.systems.find((system) => system.slug === slug)?.works;

    expect(worksOf("regras-de-cobre")).toEqual([
      { slug: "cripta-de-vidro", title: "Cripta de Vidro" },
      { slug: "lamina-de-cobre", title: "Lâmina de Cobre" },
    ]);
    expect(worksOf("sistema-livre")).toEqual([{ slug: "torre-de-sal", title: "Torre de Sal" }]);
  });

  it("gives each Work the decades of its Editions, without repeats, oldest first", () => {
    const edition = (year: number) =>
      `  - ano: ${year}\n    idioma: pt-BR\n    editora: dragao-de-papel\n    onde_encontrar:\n      - url: https://loja.exemplo/x\n        modalidade: loja\n        verificado_em: 2026-11-01\n        estado: ok\n`;
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace("edicoes:\n", `edicoes:\n${edition(2015)}${edition(1999)}${edition(2010)}`),
    });

    const result = readCatalog(dir);

    expect(result.ok && result.catalog.works[0]?.decades).toEqual([1990, 2010]);
  });

  it("rejects unknown fields instead of silently dropping them", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork
        .replace("titulo: Lâmina de Cobre", "titlo: Lâmina de Cobre")
        .replace("    editora: dragao-de-papel\n", "    editora: dragao-de-papel\n    preco: 50\n"),
      "editoras/dragao-de-papel.md": "---\nnome: Dragão de Papel\nsite: https://exemplo.com\n---\n",
    });

    const result = readCatalog(dir);

    expect(!result.ok && result.errors).toEqual(
      expect.arrayContaining([
        { file: "editoras/dragao-de-papel.md", field: "site", reason: "Campo 'site' não existe. Confira a grafia." },
        { file: "obras/lamina-de-cobre.md", field: "titlo", reason: "Campo 'titlo' não existe. Confira a grafia." },
        { file: "obras/lamina-de-cobre.md", field: "titulo", reason: "Campo obrigatório." },
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].preco",
          reason: "Campo 'preco' não existe. Confira a grafia.",
        },
      ]),
    );
  });

  it("resolves the optional Genres of a Work and the optional details of an Edition", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork
        .replace("autores: [ana-lima]\n", "autores: [ana-lima]\ngeneros: [folclore-brasileiro, fantasia]\n")
        .replace(
          "    editora: dragao-de-papel\n",
          "    editora: dragao-de-papel\n    numero: 2\n    isbn: 978-85-7522-123-4\n    notas: Revisada e ampliada.\n",
        ),
    });

    const result = readCatalog(dir);
    const work = result.ok ? result.catalog.works[0] : undefined;

    expect(work?.genres).toEqual([
      { slug: "folclore-brasileiro", name: "Folclore brasileiro" },
      { slug: "fantasia", name: "Fantasia" },
    ]);
    expect(work?.editions[0]).toMatchObject({ number: 2, isbn: "978-85-7522-123-4", notes: "Revisada e ampliada." });
  });

  it("marks an Edition that is still in crowdfunding", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace(
        "    editora: dragao-de-papel\n",
        "    editora: dragao-de-papel\n    em_financiamento: true\n",
      ),
    });

    const result = readCatalog(dir);

    expect(result.ok && result.catalog.works[0]?.editions[0]?.crowdfunding).toBe(true);
  });

  it("leaves an Edition out of crowdfunding when the field is false", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace(
        "    editora: dragao-de-papel\n",
        "    editora: dragao-de-papel\n    em_financiamento: false\n",
      ),
    });

    const result = readCatalog(dir);

    expect(result.ok && result.catalog.works[0]?.editions[0]).not.toHaveProperty("crowdfunding");
  });

  it("rejects a crowdfunding flag that is not true or false", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace(
        "    editora: dragao-de-papel\n",
        "    editora: dragao-de-papel\n    em_financiamento: sim\n",
      ),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].em_financiamento",
          reason: "Tipo de valor errado: esperado boolean.",
        },
      ],
    });
  });

  it("reads the expected delivery month of an Edition in crowdfunding", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace(
        "    editora: dragao-de-papel\n",
        "    editora: dragao-de-papel\n    em_financiamento: true\n    entrega_prevista: 2027-03\n",
      ),
    });

    const result = readCatalog(dir);

    expect(result.ok && result.catalog.works[0]?.editions[0]).toMatchObject({ crowdfunding: true, expectedDelivery: "2027-03" });
  });

  it("rejects an expected delivery that is not a year and month", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace(
        "    editora: dragao-de-papel\n",
        "    editora: dragao-de-papel\n    em_financiamento: true\n    entrega_prevista: março de 2027\n",
      ),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].entrega_prevista",
          reason: "Use o ano e o mês, no formato AAAA-MM. Ex.: 2027-03",
        },
      ],
    });
  });

  it("rejects an expected delivery on an Edition that is not in crowdfunding", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace(
        "    editora: dragao-de-papel\n",
        "    editora: dragao-de-papel\n    entrega_prevista: 2027-03\n",
      ),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].entrega_prevista",
          reason: "Use entrega_prevista só junto com em_financiamento: true.",
        },
      ],
    });
  });

  it("reads the campaign end date of an Edition in crowdfunding", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace(
        "    editora: dragao-de-papel\n",
        "    editora: dragao-de-papel\n    em_financiamento: true\n    fim_campanha: 2027-01-12\n",
      ),
    });

    const result = readCatalog(dir);

    expect(result.ok && result.catalog.works[0]?.editions[0]).toMatchObject({ crowdfunding: true, campaignEnd: "2027-01-12" });
  });

  it("rejects a campaign end that is not a full date", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace(
        "    editora: dragao-de-papel\n",
        "    editora: dragao-de-papel\n    em_financiamento: true\n    fim_campanha: 2027-01\n",
      ),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].fim_campanha",
          reason: "Use a data no formato AAAA-MM-DD. Ex.: 2027-01-12",
        },
      ],
    });
  });

  it("rejects a campaign end on an Edition that is not in crowdfunding", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace(
        "    editora: dragao-de-papel\n",
        "    editora: dragao-de-papel\n    fim_campanha: 2027-01-12\n",
      ),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].fim_campanha",
          reason: "Use fim_campanha só junto com em_financiamento: true.",
        },
      ],
    });
  });

  function withEditionFields(fields: string): string {
    return createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace(
        /- ano: \d+\n/,
        `- ano: 2026\n${fields}`,
      ),
    });
  }

  it.each(["2026-07-16", "2026-07"])("reads the release date %s", (date) => {
    const result = readCatalog(withEditionFields(`    lancamento: ${date}\n`));

    expect(result.ok && result.catalog.works[0]?.editions[0]?.releaseDate).toBe(date);
  });

  it.each([
    ["    lancamento: 2026\n", "Use AAAA-MM-DD ou, sem o dia, AAAA-MM. Ex.: 2026-07-16 ou 2026-07. Se só souber o ano, deixe o campo de fora."],
    ["    lancamento: 2026-02-31\n", "Use AAAA-MM-DD ou, sem o dia, AAAA-MM. Ex.: 2026-07-16 ou 2026-07. Se só souber o ano, deixe o campo de fora."],
    ["    lancamento: 2025-07\n", "O ano do lancamento precisa ser igual ao ano da Edição."],
    ["    lancamento: 2026-07\n    em_financiamento: true\n", "Tire o lancamento enquanto a Edição estiver em financiamento."],
  ])("rejects an invalid release date in %j", (fields, reason) => {
    expect(readCatalog(withEditionFields(fields))).toEqual({
      ok: false,
      errors: [{ file: "obras/lamina-de-cobre.md", field: "edicoes[0].lancamento", reason }],
    });
  });

  it("rejects an unknown Genre, an invalid ISBN and an edition number below 1", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork
        .replace("autores: [ana-lima]\n", "autores: [ana-lima]\ngeneros: [ficcao-cientifica]\n")
        .replace("    editora: dragao-de-papel\n", "    editora: dragao-de-papel\n    numero: 0\n    isbn: 978-85-75\n"),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "generos[0]",
          reason: "Gênero 'ficcao-cientifica' não existe. Aceitos: fantasia, folclore-brasileiro.",
        },
        { file: "obras/lamina-de-cobre.md", field: "edicoes[0].numero", reason: "O número da edição começa em 1." },
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].isbn",
          reason: "ISBN inválido: use 10 ou 13 dígitos, com ou sem hífens.",
        },
      ],
    });
  });

  it("asks for hyphens or quotes when an ISBN is written as a bare number", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace(
        "    editora: dragao-de-papel\n",
        "    editora: dragao-de-papel\n    isbn: 0306406152\n",
      ),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        {
          file: "obras/lamina-de-cobre.md",
          field: "edicoes[0].isbn",
          reason: "Escreva o ISBN com hífens ou entre aspas. Ex.: 978-85-7522-123-4",
        },
      ],
    });
  });

  it("rejects hyphens out of place in an ISBN and accepts a final X", () => {
    const withIsbn = (isbn: string) =>
      createTestCatalog({
        "obras/lamina-de-cobre.md": validWork.replace(
          "    editora: dragao-de-papel\n",
          `    editora: dragao-de-papel\n    isbn: "${isbn}"\n`,
        ),
      });

    expect(readCatalog(withIsbn("--978--85-7522-123-4")).ok).toBe(false);
    expect(readCatalog(withIsbn("978-85-7522-123-4-")).ok).toBe(false);
    expect(readCatalog(withIsbn("0-8044-2957-X")).ok).toBe(true);
    expect(readCatalog(withIsbn("0306406152")).ok).toBe(true);
  });

  it("rejects a repeated Genre", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": validWork.replace(
        "autores: [ana-lima]\n",
        "autores: [ana-lima]\ngeneros: [fantasia, fantasia]\n",
      ),
    });

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [{ file: "obras/lamina-de-cobre.md", field: "generos", reason: "Há Gênero repetido na lista." }],
    });
  });

  it("reports every error in a file at once", () => {
    const dir = createTestCatalog({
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

  it("reports a missing categories file or data folder", () => {
    const dir = createTestCatalog({}, {});

    expect(readCatalog(dir)).toEqual({
      ok: false,
      errors: [
        { file: "tipos.yml", field: "(arquivo)", reason: "Arquivo não encontrado." },
        { file: "generos.yml", field: "(arquivo)", reason: "Arquivo não encontrado." },
        { file: "obras/", field: "(pasta)", reason: "Pasta não encontrada." },
        { file: "editoras/", field: "(pasta)", reason: "Pasta não encontrada." },
        { file: "pessoas/", field: "(pasta)", reason: "Pasta não encontrada." },
        { file: "sistemas/", field: "(pasta)", reason: "Pasta não encontrada." },
      ],
    });
  });

  it("rejects invalid YAML frontmatter without crashing", () => {
    const dir = createTestCatalog({
      "obras/lamina-de-cobre.md": "---\ntitulo: [aberto\n---\n",
    });

    const result = readCatalog(dir);

    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors[0]).toMatchObject({
      file: "obras/lamina-de-cobre.md",
      field: "(frontmatter)",
    });
  });

  it("accepts the contribution templates as a valid catalog", () => {
    const template = (name: string) => readFileSync(join(import.meta.dirname, "../catalogo/modelos", name), "utf8");
    const dir = createTestCatalog(
      {
        "tipos.yml": readFileSync(join(import.meta.dirname, "../catalogo/tipos.yml"), "utf8"),
        "generos.yml": readFileSync(join(import.meta.dirname, "../catalogo/generos.yml"), "utf8"),
        "obras/titulo-da-obra.md": template("obra.md"),
        "editoras/nome-da-editora.md": template("editora.md"),
        "pessoas/nome-da-pessoa.md": template("pessoa.md"),
        "sistemas/nome-do-sistema.md": template("sistema.md"),
      },
      {},
    );

    expect(readCatalog(dir)).toMatchObject({ ok: true });
  });
});
