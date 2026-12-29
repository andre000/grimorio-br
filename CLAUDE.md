## Convenções do código

- Use pnpm, nunca npm. A versão do Node fica fixa em `.npmrc` (para o pnpm) e em `.nvmrc` (para o nvm e o CI). As duas precisam ter o mesmo número.
- O código do site é dividido em módulos, dentro de `site/src/`:
  - `features/<módulo>/`: o que pertence a uma parte do site (`search`, `work`, `systems`, `home`, `about`, `not-found`).
  - `shared/`: o que mais de uma parte usa.
  - `pages/`: as rotas, que só montam componentes e não têm `<style>`.
- Um módulo de `features/` só importa dele mesmo, de `shared/` e de `reader/`, nunca de outro módulo. `shared/` não importa de `features/`. O `fallow` confere isso (`.fallowrc.json`).
- Entre pastas diferentes, importe por `#features/...`, `#shared/...` e `#reader`. Dentro do mesmo módulo, use caminho relativo.
- Cada componente tem uma pasta própria, com `<Name>.astro` e `<Name>.module.css`: `site/src/features/<módulo>/<Name>/` ou `site/src/shared/components/<Name>/`.
- O site é publicado na raiz de um domínio próprio, então os links internos começam em `/`.
- A busca (`/busca`) usa o índice do Pagefind, que só existe depois de `pnpm build`. No `pnpm dev` ela não funciona: para testar, rode o build e sirva `site/dist`.
- Mensagens de commit em inglês, no padrão Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`, com escopo opcional, como `feat(search):`). Commits antigos em português ficam como estão.

## Idioma dos nomes

- Código em inglês: componentes, variáveis, funções, tipos, classes e variáveis CSS, pastas de código e nomes de testes.
- Em português: os dados em `catalogo/` (pastas, campos e valores), as URLs do site, os textos da interface e as mensagens de erro.
- Nos textos do site, os termos do glossário vão em minúscula. As regras de texto estão em `docs/adr/0006-textos-do-site.md`.
- Termos do glossário no código:

| Glossário | Código |
|---|---|
| Obra | `Work` |
| Edição | `Edition` |
| Onde encontrar | `WhereToFind` |
| Modalidade | `Access` |
| Tipo | `Category` |
| Gênero | `Genre` |
| Sistema | `System` |
| Editora | `Publisher` |
| Pessoa / Autor | `Person` / `Author` |
| Catálogo / Leitor do catálogo | `Catalog` / `readCatalog` |

## Agent skills

### Issue tracker

Issues live as local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
