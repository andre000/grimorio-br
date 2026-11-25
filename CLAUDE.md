## Convenções do código

- Use pnpm, nunca npm. A versão do Node fica fixa em `.npmrc`.
- Cada componente do site tem uma pasta própria em `site/src/componentes/<Nome>/`, com `<Nome>.astro` e `<Nome>.module.css`. As páginas só montam componentes e não têm `<style>`.
- O site é publicado na raiz de um domínio próprio, então os links internos começam em `/`.

## Agent skills

### Issue tracker

Issues live as local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
