# Redes sociais Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Editoras e Pessoas podem listar links de redes sociais (`redes`), e o site mostra esses links no topo da página delas.

**Architecture:** O leitor do catálogo (`reader/index.ts`) ganha um schema próprio para Editora e Pessoa com o campo opcional `redes`; Sistemas continuam com o schema atual. O tipo `NamedEntry` ganha `socialLinks`, e o componente `EntryHeader` renderiza a lista.

**Tech Stack:** TypeScript, Zod 4, YAML, Astro, CSS Modules, Vitest, pnpm.

**Spec:** `docs/superpowers/specs/2026-11-27-redes-sociais-design.md`

## Global Constraints

- Nome do campo nos dados: `redes`; cada item tem exatamente `rede` (texto não vazio) e `url` (`http://` ou `https://`).
- Nome no código: `socialLinks: { name: string; url: string }[]`, sempre presente (lista vazia quando não há).
- Só Editoras e Pessoas. Em `sistemas/`, `redes` dá o erro padrão de campo desconhecido: `Campo 'redes' não existe. Confira a grafia.`
- Sem ícones nem logos. Links na ordem do arquivo, com `rel="noopener external"`.
- Sem comentários no código. Código em inglês, textos de interface e erros em português.
- Use pnpm. Não fazer commit sem o André pedir.

## Review Focus

- `rede` vazio (`rede: ""`) deve ser recusado, não renderizar um link sem texto.
- Item com campo extra (ex.: `nome:` no lugar de `rede:`) deve dar erro de campo desconhecido no caminho `redes[0].nome`.
- `url` sem protocolo (`instagram.com/x`) deve ser recusada.
- Página sem `redes` não deve renderizar `<ul>` vazio.
- Rótulo longo ou muitos links devem quebrar linha no celular sem rolagem horizontal.

---

### Task 1: Ler `redes` no catálogo

**Files:**
- Modify: `reader/index.ts` (schemas perto da linha 30, `NamedEntry` perto da 173, `parseNamedEntry` perto da 285, `readNamed` perto da 402)
- Test: `reader/reader.test.ts`

**Interfaces:**
- Produces: `type SocialLink = { name: string; url: string }` (exportado) e `NamedEntry = NamedRef & { notes: string; source?: string; socialLinks: SocialLink[] }`. `Publisher`, `Person` e `System` herdam `socialLinks`.

- [ ] **Step 1: Write the failing tests**

Em `reader/reader.test.ts`:
- Atualizar o teste "resolves a valid Work with its Editions and links": cada objeto em `publishers`, `people` e `systems` ganha `socialLinks: []`.
- `it("reads the social links of a Publisher or Person, in file order")`: editora com dois itens (`Instagram` → `https://instagram.com/dragao`, `Loja` → `https://loja.exemplo/dragao`); espera `publishers[0].socialLinks` igual a `[{ name: "Instagram", url: "https://instagram.com/dragao" }, { name: "Loja", url: "https://loja.exemplo/dragao" }]`.
- `it("rejects social links on a System")`: `sistemas/regras-de-cobre.md` com `redes`; espera erro `{ file: "sistemas/regras-de-cobre.md", field: "redes", reason: "Campo 'redes' não existe. Confira a grafia." }`.
- `it("rejects an empty name, a link without protocol and an unknown field in social links")`: pessoa com três itens: `rede: ""` + url válida; `rede: Site` + `url: instagram.com/x`; `nome: X` + url válida. Espera `ok: false` com erros nos campos `redes[0].rede`, `redes[1].url` e `redes[2].nome` (use `toMatchObject` com `expect.arrayContaining`).

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm test reader`
Expected: os testes novos e o "resolves a valid Work…" falham.

- [ ] **Step 3: Implement**

- `socialLinkSchema = z.strictObject({ rede: z.string().min(1, "Escreva o nome da rede."), url: z.url({ protocol: /^https?$/ }) })`.
- `profileEntrySchema = namedEntrySchema.extend({ redes: z.array(socialLinkSchema).optional() })`.
- `parseNamedEntry` passa a receber o schema; `readNamed` usa `profileEntrySchema` para `publishers` e `people`, e `namedEntrySchema` para `systems`.
- O valor devolvido inclui `socialLinks: (redes ?? []).map(({ rede, url }) => ({ name: rede, url }))`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm test && pnpm typecheck && pnpm validate`
Expected: todos passam; `Catálogo válido: 65 Obra(s).`

### Task 2: Mostrar as redes na página

**Files:**
- Modify: `site/src/components/EntryHeader/EntryHeader.astro`, `site/src/components/EntryHeader/EntryHeader.module.css`
- Modify: `site/src/pages/editoras/[slug].astro`, `site/src/pages/pessoas/[slug].astro`

**Interfaces:**
- Consumes: `SocialLink` e `socialLinks` da Task 1.
- Produces: prop opcional `socialLinks?: SocialLink[]` em `EntryHeader`.

- [ ] **Step 1: Implement**

- `EntryHeader` renderiza, depois das notas e antes da linha "Fonte", `<ul class={styles.social} aria-label="Redes e sites">` com um `<li><a href={url} rel="noopener external">{name}</a></li>` por item, só quando a lista não é vazia.
- CSS: lista sem marcadores, `display: flex; flex-wrap: wrap; gap: var(--space-2)`; links com cara de botão leve (borda de 1px, cantos arredondados, padding pequeno), usando tokens de `site/src/styles/tokens.css`; `overflow-wrap: anywhere` no texto.
- As páginas de editora e pessoa passam `socialLinks={publisher.socialLinks}` / `socialLinks={person.socialLinks}`. A de sistema não muda.

- [ ] **Step 2: Verify**

Adicionar temporariamente `redes` com dois itens em `catalogo/editoras/jambo.md`, rodar `pnpm build`, e conferir com `grep -o 'aria-label="Redes e sites".*</ul>' site/dist/editoras/jambo/index.html` que os dois links aparecem em ordem; conferir que `site/dist/editoras/gsa/index.html` não contém `Redes e sites`. Desfazer a mudança temporária.

### Task 3: Documentar

**Files:**
- Modify: `CONTRIBUTING.md` (seção "Cadastrar uma Editora, Pessoa ou Sistema")
- Modify: `catalogo/modelos/editora.md`, `catalogo/modelos/pessoa.md`

- [ ] **Step 1: Write**

- `CONTRIBUTING.md`: tabela curta com `redes` (opcional, só Editora e Pessoa), os campos `rede` e `url`, um exemplo em YAML, e a regra: "Só perfis públicos usados para o trabalho. Nada de perfil pessoal ou privado."
- Modelos: um item de exemplo em `redes` (`rede: Instagram`, `url: https://exemplo.com/perfil`).

- [ ] **Step 2: Verify**

Run: `pnpm test`
Expected: o teste "accepts the contribution templates as a valid catalog" continua passando.
