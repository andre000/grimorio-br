# Skill para cadastrar Obras no catálogo

## Por quê

Cadastrar uma Obra à mão dá trabalho: achar autores, Editora, ano, ISBN e links, e montar o YAML certo. A skill faz a pesquisa na web a partir do nome da Obra e prepara os arquivos, para uma ou várias Obras de uma vez.

## Objetivos

- Receber um ou vários nomes de Obra, com ou sem dados extras.
- Pesquisar na web o que não foi informado.
- Criar o arquivo da Obra, ou somar uma Edição a uma Obra que já existe.
- Criar a Editora, Pessoa ou Sistema que faltar.
- Terminar com `pnpm validate` passando.

## Não objetivos

- Não faz commit, não cria branch, não abre PR. Só grava os arquivos.
- Não edita Obras já existentes além de somar Edições ou links.

## Anti-objetivos (falha mesmo se "funcionar")

- Dado inventado ou "provável" sem fonte.
- Link para cópia não autorizada.
- Pessoa, Editora ou Sistema duplicado com outro nome de arquivo.
- Gravar arquivos sem a aprovação do usuário.

## Abordagens

- **A) Tudo no mesmo chat.** Simples, mas com várias Obras o chat enche de páginas da web.
- **B) Pesquisa dividida em subagentes.** Um subagente por Obra, em paralelo. O agente principal junta tudo. **Escolhida pelo usuário**, porque aguenta várias Obras.

## Como funciona

1. **Ler as regras.** A skill não copia regras. Ela manda ler `CONTRIBUTING.md`, `catalogo/modelos/`, `catalogo/tipos.yml` e `catalogo/generos.yml`, e listar os arquivos de `catalogo/obras/`, `editoras/`, `pessoas/` e `sistemas/`.
2. **Ver se já existe.** Para cada nome, procurar a Obra em `catalogo/obras/`. Se existir, o modo é "somar Edição".
3. **Pesquisar.**
   - 1 Obra: o agente principal pesquisa direto.
   - 2 ou mais: um subagente por Obra, em paralelo. Cada um recebe o nome, os dados informados e a lista de arquivos existentes. Devolve um rascunho: cada campo com a URL da fonte, mais a lista de dúvidas.
   - Fontes preferidas: site da Editora, lojas, bases de ISBN, Wikipédia, wikis de RPG, Ludopedia.
   - Links de Onde encontrar: abrir cada um, conferir que carrega e que é a Edição certa. `verificado_em` é a data do dia, `estado: ok`.
4. **Juntar.** Ligar autores, Editoras e Sistemas aos arquivos existentes. Os novos são criados uma vez só, mesmo que apareçam em várias Obras.
5. **Mostrar e aprovar.** Um resumo por Obra: os campos, a fonte de cada um, os arquivos novos de Editora/Pessoa/Sistema e as dúvidas. Campo obrigatório sem fonte vira pergunta. Gênero que não está em `generos.yml` vira proposta, nunca entra sem aprovação. Só segue com o "ok" do usuário.
6. **Gravar e validar.** Criar os arquivos a partir dos modelos, rodar `pnpm validate`, corrigir o que falhar e rodar de novo.
7. **Relatar.** Listar os arquivos criados ou alterados e o que ficou de fora por falta de fonte.

## Regras

- Campo opcional sem fonte fica de fora.
- Nome de arquivo segue a regra do `CONTRIBUTING.md` (minúsculas, sem acento, hífens).

## Decisões minhas (pode corrigir)

- Nome da skill: `add-work`, em `.claude/skills/add-work/SKILL.md`. Nome em inglês pela regra de código; texto da skill em português, como o resto do projeto.
- Notas da Obra: só uma frase curta e neutra, com fonte. Nunca texto copiado de loja ou editora.
- Em Obra estrangeira, só entram Edições em português.

## Fica para quem construir

- O texto exato da skill e do pedido ao subagente.
- O formato do rascunho que o subagente devolve.
