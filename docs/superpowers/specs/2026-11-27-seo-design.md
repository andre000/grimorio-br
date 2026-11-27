# SEO do catálogo

## Por quê

Fazer o Grimório BR aparecer no Google para buscas gerais sobre RPG brasileiro, como "RPG brasileiro", "RPG nacional de horror" ou "RPGs brasileiros dos anos 90". Hoje o site só tem `<title>` e nenhuma página responde a essas buscas: os filtros por Gênero e década só existem na busca (`/busca/?genero=horror`), montada com JavaScript, e o Google quase não indexa isso.

## Objetivos

- Toda página tem título, descrição e URL canônica.
- O Google acha todas as páginas pelo `sitemap.xml`.
- Links colados no WhatsApp, Discord e redes mostram título, descrição e imagem.
- Páginas de Obra, Editora e Pessoa dizem ao Google o que são (dados estruturados, JSON-LD).
- Existem páginas fixas para listas que respondem a buscas gerais: todas as Obras, cada Gênero e cada década.

## Fora do escopo

- Páginas por Tipo: 63 das 65 Obras são "livro básico", a página seria igual à lista geral.
- Imagem de prévia por página (gerada com o placeholder de cada Obra). Fica uma imagem única do site por enquanto.
- Blog, artigos ou conteúdo escrito à mão para atrair busca.
- Ferramentas pagas, analytics ou rastreamento de visitantes.

## Anti-objetivos

- Páginas vazias ou repetidas só para o Google. Página com pouca Obra é tratada pelo Google como lixo e prejudica o site todo.
- Texto escrito "para robô" (repetir palavra-chave). A voz continua a do `PRODUCT.md`.
- Favorecer Editora ou loja nos dados estruturados ou na ordem das listas.
- Trabalho manual recorrente para os voluntários: tudo sai dos dados do `catalogo/`.

## Restrições

- Site estático (Astro), publicado em `https://grimoriobr.com` no Cloudflare. Sem servidor.
- O nome "Grimório BR" é provisório: título, descrição e dados estruturados leem `project.name` de `site/src/config.ts`.
- Sem capas reais nem marcas de terceiros (ADR-0002, `PRODUCT.md`).
- Convenções do `CLAUDE.md`: componente em pasta própria, páginas sem `<style>`, URLs em português, código em inglês.

## Abordagens

- **1. Só o básico.** Metadados, sitemap, robots, prévia de link e dados estruturados. Pequeno, ajuda todas as páginas, mas não cria nada que responda a buscas gerais.
- **2. Básico + páginas de lista.** Tudo do 1, mais páginas fixas por Gênero e década e uma lista de todas as Obras. É o que pega buscas gerais. Mais trabalho, e precisa de um mínimo de Obras por página. **Escolhida pelo André**, feita em duas etapas.

## Etapa 1: o básico

A página `/obras/` (todas as Obras, descrita na Etapa 2) entra já nesta etapa, para o caminho "Início → Obras → <Obra>" dos dados estruturados apontar para uma página que existe. O contador grande da home ("65 obras…") passa a apontar para `/obras/`. *(Decisão do Claude.)*

### Metadados no `Base.astro`

`site/src/layouts/Base.astro` ganha as props `description` e, opcionalmente, `type` (`website` ou `book`, para o Open Graph). Ele escreve:

- `<meta name="description">`
- `<link rel="canonical">` com `Astro.site` + o caminho da página (com a barra final, como os links internos).
- Open Graph: `og:title`, `og:description`, `og:url`, `og:type`, `og:image`, `og:site_name`, `og:locale` (`pt_BR`).
- `twitter:card` = `summary_large_image`.

Título da home: `Grimório BR · Catálogo de RPG brasileiro` (montado com `project.name`). As outras páginas mantêm o formato `<título> · Grimório BR`.

Descrições, montadas a partir dos dados (sem texto à mão por página):

| Página | Descrição (modelo) |
|---|---|
| Home | Catálogo aberto de RPGs brasileiros e edições em português: N obras de N editoras, com onde encontrar cada uma. |
| Obra | Primeira frase do texto da Obra. Se não tiver texto: "<Título>, <tipo> de <gêneros>, publicado por <editora> em <ano>." |
| Editora | "N obras publicadas pela <Editora>, de <ano> a <ano>." mais a primeira frase das notas, se houver. |
| Pessoa | "Obras de RPG de <Pessoa>: N como autora/autor, N como tradutora/tradutor." (sem gênero gramatical: "autoria", "tradução"). |
| Sistema | "N obras que usam o sistema <Sistema>." |
| Listas | Ver Etapa 2. |
| Sobre, busca, índices | Frase fixa curta. |

Limite de ~160 caracteres: cortar na última palavra inteira e pôr "…".

### Imagem de prévia

Uma imagem única, `site/public/og.png`, 1200×630, com a marca e o padrão de azulejo do `DESIGN.md`. PNG, porque WhatsApp e Facebook não aceitam SVG. Sem o nome escrito na imagem, para não precisar refazer quando o nome mudar (só a marca e o padrão).

### Sitemap e robots

- `@astrojs/sitemap` no `site/astro.config.mjs`. Gera `sitemap-index.xml` no build.
- `site/public/robots.txt`: libera tudo e aponta para `https://grimoriobr.com/sitemap-index.xml`.
- `/busca/` fica fora do sitemap e ganha `<meta name="robots" content="noindex, follow">`: o conteúdo dela muda pela URL e repete as outras páginas.
- O `entradas.json` da busca não entra no sitemap.

### Dados estruturados (JSON-LD)

Um `<script type="application/ld+json">` por página, montado por funções em `site/src/` (com teste, como `home.ts`):

- **Home:** `WebSite` com `name`, `url`, `inLanguage: "pt-BR"` e `potentialAction` `SearchAction` apontando para `/busca/?q={search_term_string}`.
- **Obra:** `Book` com `name`, `author` (`Person` com `url` da página da Pessoa), `genre`, `inLanguage`, `description`. Cada Edição vira um `workExample` (`Book`) com `datePublished` (ano), `publisher` (`Organization` com `url` da página da Editora), `isbn` quando existir, `inLanguage` e `translator` quando existir.
- **Editora:** `Organization` com `name`, `url` e `sameAs` com as redes (spec de redes sociais).
- **Pessoa:** `Person` com `name`, `url` e `sameAs` com as redes.
- **Listas (Etapa 2):** `ItemList` com as Obras na ordem mostrada.
- `BreadcrumbList` nas páginas de Obra, Editora, Pessoa, Sistema e listas (Início → seção → página).

"Onde encontrar" não entra como `offers`: o catálogo não vende e não tem preço.

## Etapa 2: páginas de lista

### Quais páginas

| URL | Título | Conteúdo |
|---|---|---|
| `/obras/` | RPGs brasileiros e em português | Todas as Obras |
| `/generos/` | RPGs por gênero | Lista dos Gêneros com página |
| `/generos/<slug>/` | RPGs de <gênero> | Obras desse Gênero |
| `/decadas/` | RPGs por década | Lista das décadas com página |
| `/decadas/<ano>/` | RPGs dos anos <90 / 2000 / 2010 / 2020> | Obras com alguma Edição nessa década |

URLs em português, slugs iguais aos de `catalogo/generos.yml`. Década pelo ano completo (`/decadas/1990/`).

### Mínimo de Obras

Uma página de Gênero ou década só é gerada se tiver **3 Obras ou mais** (constante única no código). Hoje isso dá 5 Gêneros (fantasia, horror, ficção científica, mistério, folclore brasileiro) e as 4 décadas. Gêneros abaixo do mínimo continuam aparecendo na busca, só não ganham página. Quando um Gênero passar do mínimo, a página aparece sozinha no próximo build.

### Texto de cada página

Um parágrafo curto gerado dos dados, na voz do site. Exemplo para horror: "10 RPGs de horror publicados no Brasil entre 1994 e 2025, de 6 editoras. Inclui obras nacionais e edições em português de jogos estrangeiros." Esse parágrafo também é a descrição da página.

### Lista

Reusa `WorkGrid` (ou o componente que já lista Obras). Ordem: mais recente primeiro, como na home. Sem paginação: a maior lista hoje tem 65 Obras.

### Links para as novas páginas

Para o Google achar e dar peso, as páginas precisam de links internos (não só o sitemap):

- Na home, as barras de décadas passam a apontar para `/decadas/<ano>/` quando a página existir; senão, continuam na busca.
- Os 4 blocos coloridos da home deixam de ser por Tipo e passam a ser por Gênero: os 4 Gêneros com página que têm mais Obras (empate em ordem alfabética; hoje: fantasia, horror, ficção científica, folclore brasileiro). Cada um leva para `/generos/<slug>/`. **Decisão do André.**
- No menu do topo, "Catálogo" passa a levar para `/obras/` em vez de `/busca/`. A busca continua no campo do topo e na home. **Decisão do André.** (Isso fica na Etapa 1, junto com `/obras/`.)
- Na página da Obra, o Gênero vira link para a página do Gênero, quando existir.
- O rodapé ganha links para `/obras/`, `/generos/` e `/decadas/`.

## Depois do deploy (tarefa do André, fora do código)

- Cadastrar `grimoriobr.com` no Google Search Console (verificação por DNS no Cloudflare) e enviar o `sitemap-index.xml`.
- Opcional: o mesmo no Bing Webmaster Tools (importa direto do Search Console).
- Conseguir links de fora. Para buscas gerais ("RPG brasileiro"), o que mais pesa são outros sites apontando para o catálogo; sem isso, um site novo leva meses para aparecer, mesmo com o código certo. Buscas pelo nome de uma Obra aparecem antes. O que ajuda: divulgar em grupos e fóruns de RPG e no Reddit, e pedir a Editoras e autores que linkem a página deles no catálogo.

## Deixado para quem for construir

- Nome e lugar das funções de descrição e JSON-LD em `site/src/`.
- Como desenhar o `og.png` a partir do padrão de azulejo existente.
- Se o `BreadcrumbList` também aparece visível na página ou só no JSON-LD.
- Testes: as funções de descrição, de JSON-LD e de "quais páginas de lista existem" ganham testes no Vitest, como `home.test.ts`.
