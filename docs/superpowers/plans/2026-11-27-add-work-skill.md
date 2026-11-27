# Skill add-work Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Uma skill de projeto, `add-work`, que pesquisa na web uma ou várias Obras pelo nome, mostra um resumo com fontes para aprovação e grava os arquivos em `catalogo/` com `pnpm validate` passando.

**Architecture:** Dois arquivos de texto em `.claude/skills/add-work/`: o `SKILL.md` (o fluxo do agente principal) e o `researcher-prompt.md` (o pedido para cada subagente de pesquisa e o formato do rascunho que ele devolve). Nenhum código novo: a validação é o `pnpm validate` que já existe.

**Tech Stack:** Skills do Claude Code (Markdown com frontmatter), Agent tool, WebSearch/web-fetch, pnpm.

**Spec:** `docs/superpowers/specs/2026-11-27-add-work-skill-design.md`

## Global Constraints

- Ao escrever a skill, use os skills `superpowers:writing-skills` e `mattpocock-skills:writing-for-agents`.
- Texto da skill em português. Nome da pasta e do campo `name`: `add-work`.
- A skill não copia regras de campos. Ela aponta para `CONTRIBUTING.md`, `catalogo/modelos/`, `catalogo/tipos.yml` e `catalogo/generos.yml`.
- A skill nunca faz commit, branch ou PR.
- Nada é gravado em `catalogo/` antes do "ok" do usuário.
- Todo campo gravado tem uma URL de fonte no resumo. Campo opcional sem fonte fica de fora. Campo obrigatório sem fonte vira pergunta.
- Gênero fora de `generos.yml` só entra com aprovação explícita.
- Notas da Obra: no máximo uma frase neutra, com fonte, nunca texto copiado.
- Commits deste plano: só a linha do título, em inglês, Conventional Commits, sem `Co-Authored-By`.

## Review Focus

- **Obra que já existe com outro título** (acento, subtítulo, "RPG" no nome, ex: "Tormenta 20" vs `tormenta20.md`): a skill deve achar e ir para o modo "somar Edição", não criar arquivo novo.
- **Mesma Pessoa em duas Obras do mesmo lote**, pesquisadas por subagentes diferentes: um arquivo só em `catalogo/pessoas/`.
- **Pessoa que já existe com grafia diferente** (ex: "Marcelo Cassaro" vs arquivo existente): ligar ao arquivo existente, e listar a dúvida no resumo se não tiver certeza.
- **Nome ambíguo** (dois jogos com o mesmo título): o resumo mostra as opções e pergunta, não escolhe sozinho.
- **Link de cópia não autorizada ou que não abre**: nunca entra; link que não carrega não entra como `ok`.

Cada linha acima vira um caso no teste da Task 3.

---

### Task 1: Linha de base (sem a skill)

**Files:**
- Create: `$CLAUDE_JOB_DIR/tmp/add-work-baseline.md` (anotações, fora do repo)

- [ ] **Step 1: Rodar um subagente sem a skill**

Peça a um subagente, numa worktree descartável: "Cadastre no catálogo a Obra 'Space Dragon' e a Obra 'Tagmar'." Não mencione a skill.

- [ ] **Step 2: Anotar as falhas**

Anote, ao pé da letra, o que ele fez de errado: dado sem fonte, campo inventado, arquivo duplicado, gravou sem perguntar, pulou o `pnpm validate`, etc. Essas falhas são o que a skill precisa impedir.

- [ ] **Step 3: Descartar a worktree**

Nada deste passo entra no repo.

### Task 2: Escrever a skill

**Files:**
- Create: `.claude/skills/add-work/SKILL.md`
- Create: `.claude/skills/add-work/researcher-prompt.md`

**Interfaces:**
- Produces: `SKILL.md` com frontmatter `name: add-work` e uma `description` que dispara em pedidos como "cadastra a Obra X", "adiciona essas Obras ao catálogo", "soma uma Edição de Y".
- Produces: `researcher-prompt.md` com o pedido ao subagente e o formato do rascunho. O rascunho tem, por Obra: `slug` proposto, `modo` (`nova` ou `somar-edicao`), cada campo com `valor` e `fonte` (URL), as Pessoas/Editoras/Sistemas citados com o slug existente ou `novo`, os links de Onde encontrar já abertos e conferidos, e a lista `duvidas`.

- [ ] **Step 1: Escrever o `SKILL.md` com os 7 passos do spec**

Ler regras → ver se já existe → pesquisar (direto se 1 Obra, um subagente por Obra em paralelo se 2+) → juntar sem duplicar → mostrar resumo e esperar "ok" → gravar a partir dos modelos e rodar `pnpm validate` até passar → relatar. Cada falha anotada na Task 1 precisa ter uma regra que a impeça.

- [ ] **Step 2: Escrever o `researcher-prompt.md`**

Inclui: fontes preferidas (site da Editora, lojas, bases de ISBN, Wikipédia, wikis de RPG, Ludopedia), a regra "nada sem fonte", a regra de abrir cada link antes de usar, e a proibição de links de cópia não autorizada. O subagente nunca grava arquivos.

- [ ] **Step 3: Commit**

```bash
git add .claude/skills/add-work
git commit -m "feat(skills): add add-work skill for cataloging Works"
```

### Task 3: Testar a skill

**Files:**
- Modify: `.claude/skills/add-work/SKILL.md` e `researcher-prompt.md` (só se um teste falhar)

- [ ] **Step 1: Uma Obra nova**

Numa worktree descartável, peça "cadastra a Obra Tagmar". Esperado: um resumo com fonte em cada campo, nenhum arquivo gravado antes do "ok", e depois do "ok" `pnpm validate` termina sem erro.

- [ ] **Step 2: Lote com os casos do Review Focus**

Peça, de uma vez, três Obras: uma que já existe com outro título, e duas do mesmo autor (uma delas com nome ambíguo). Esperado:
- a que existe vai para "somar Edição", sem arquivo novo em `catalogo/obras/`;
- o autor em comum gera um arquivo só em `catalogo/pessoas/`;
- o nome ambíguo vira pergunta no resumo;
- nenhum link no resumo é de cópia não autorizada ou está fora do ar;
- nada gravado antes do "ok".

Confira os duplicados com: `git status --short catalogo/` (só os arquivos esperados aparecem).

- [ ] **Step 3: Corrigir e repetir**

Se algum caso falhar, ajuste a regra que faltou e rode o caso de novo até passar. Descarte as worktrees.

- [ ] **Step 4: Commit (só se a skill mudou)**

```bash
git add .claude/skills/add-work
git commit -m "fix(skills): tighten add-work rules after testing"
```
