---
name: Grimório BR
description: Catálogo aberto do RPG feito no Brasil, organizado como um azulejo modernista sobre papel creme.
colors:
  paper: "#f6f1e7"
  paper-deep: "#ece3d2"
  surface: "#ffffff"
  ink: "#15211c"
  ink-muted: "#4e5b55"
  line: "#d9cfbd"
  line-soft: "#e6ddcc"
  green: "#0f5c45"
  green-deep: "#0b4535"
  green-tint: "#dcebe3"
  yellow: "#f2b705"
  red: "#b4471f"
  red-deep: "#973b19"
  red-ink: "#7e3115"
  blue: "#1d4e9e"
typography:
  display-hero:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, Manrope Variable, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 1.6rem + 4.2vw, 5.25rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  display:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, Manrope Variable, system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 1.5rem + 4vw, 4.75rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, Manrope Variable, system-ui, sans-serif"
    fontSize: "clamp(1.6rem, 1.2rem + 1.4vw, 2.25rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  title-lg:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, Manrope Variable, system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, Manrope Variable, system-ui, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "Manrope Variable, Manrope, system-ui, sans-serif"
    fontSize: "clamp(1.1rem, 1rem + 0.4vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.55
  body-lg:
    fontFamily: "Manrope Variable, Manrope, system-ui, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Manrope Variable, Manrope, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "lnum"
  label:
    fontFamily: "Manrope Variable, Manrope, system-ui, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 700
    lineHeight: 1.55
  meta:
    fontFamily: "Manrope Variable, Manrope, system-ui, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 400
    lineHeight: 1.55
  fine:
    fontFamily: "Manrope Variable, Manrope, system-ui, sans-serif"
    fontSize: "0.82rem"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  sm: "0.5rem"
  md: "1rem"
  lg: "1.75rem"
  pill: "999px"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "1rem"
  "4": "1.5rem"
  "5": "2rem"
  "6": "3rem"
  "7": "4.5rem"
components:
  button-search:
    backgroundColor: "{colors.red}"
    textColor: "{colors.surface}"
    rounded: "0.65rem"
    padding: "0.85rem 1.5rem"
  button-search-hover:
    backgroundColor: "{colors.red-deep}"
  input-search:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.85rem 1.15rem"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.3rem 0.85rem"
  chip-strong:
    backgroundColor: "{colors.green}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.3rem 0.85rem"
  hero-panel:
    backgroundColor: "{colors.green}"
    textColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "clamp(2rem, 5vw, 4.5rem)"
  cover-placeholder:
    backgroundColor: "{colors.green}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
  where-to-find-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "clamp(1.25rem, 3vw, 2rem)"
  link-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.85rem 1.15rem"
  link-row-editora:
    backgroundColor: "{colors.red}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "0.85rem 1.15rem"
  link-row-editora-hover:
    backgroundColor: "{colors.red-deep}"
  link-row-broken:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.md}"
    padding: "0.85rem 1.15rem"
  filter-panel:
    backgroundColor: "{colors.paper-deep}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "1rem 1.5rem"
  result-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "1rem"
---

# Design System: Grimório BR

## Overview

**Creative North Star: "O Azulejo do Acervo"**

O Grimório BR é um catálogo que se organiza como um painel de azulejos modernista brasileiro: quartos de círculo amarelos e brancos sobre campo verde-bandeira, repetidos em faixas, nas capas geradas e na marca. O padrão não é ornamento solto; é a assinatura que diz "acervo brasileiro" antes de qualquer palavra, e que permite um catálogo inteiro sem nenhuma capa real.

O mundo é papel creme claro, tinta verde-escura e três cores de campo saturadas (verde, azul, vermelho-terra). Os títulos são Bricolage Grotesque pesada e apertada; o texto corrido é Manrope. Os cantos são generosamente arredondados e as sombras são suaves, deslocadas para baixo, nunca duras. A densidade é de consulta: grades de capas, fichas técnicas e listas de links, com uma única área de persuasão (o painel verde da home).

Recusas confirmadas no próprio mundo: não há modo escuro (o "grimório místico" escuro é a anti-referência), não há vitrine de loja com capas reais e preço, e não há eyebrow em caixa alta acima de títulos.

**Key Characteristics:**
- Papel creme claro como único fundo; sem modo escuro, por decisão.
- Azulejo de quartos de círculo (amarelo + branco translúcido sobre a cor de campo) como assinatura recorrente.
- Capas sempre geradas, com cor determinística por slug.
- Bricolage Grotesque 800 com tracking negativo nos títulos; Manrope no resto.
- Cantos de 0.5rem a 1.75rem e pílulas; sombras suaves e deslocadas.

## Colors

Um papel creme quente com três cores de campo brasileiras saturadas e um amarelo de azulejo guardado a sete chaves.

### Primary
- **Verde-Bandeira** (green): a cor de campo dominante. Painel da home, faixa de azulejo, capas verdes, chip de tipo, borda do campo de busca, ano nas listas de edição, ícones e a cor de `accent-color` dos filtros. Também é a `theme-color` do navegador.
- **Verde-Floresta** (green-deep): só o rodapé, um degrau abaixo do verde-bandeira para fechar a página.

### Secondary
- **Vermelho-Terra** (red): a cor de ação. Botão "Buscar", a linha de link de modalidade "editora", o sublinhado de hover dos links e o cursor (caret) dos campos. Também é uma das três cores de capa.
- **Terra Queimada** (red-deep): hover do botão e da linha "editora".
- **Tinta Terra** (red-ink): texto de aviso sobre papel (link quebrado, "limpar filtros"), onde o vermelho-terra não teria contraste suficiente em corpo pequeno.

### Tertiary
- **Azul-Azulejo** (blue): cor de capa, fundo da marca e do bloco "Sobre o acervo" da home. Não é cor de link nem de controle.
- **Amarelo-Ipê** (yellow): os quartos de círculo do azulejo, a marca, o anel de foco (3px), a seleção de texto e, na home, o bloco do total de Obras e um canto de Gênero. Nada mais.

### Neutral
- **Papel Creme** (paper): fundo do `body` e do cabeçalho.
- **Papel Pardo** (paper-deep): faixas de cabeçalho de Obra e de entrada (Editora, Pessoa, Sistema), painel de filtros, trilho da barra de rolagem.
- **Branco** (surface): superfícies elevadas sobre o papel: cartão "Onde encontrar", resultados de busca, campo de busca, chips. Também é o texto sobre campos de cor.
- **Tinta Verde** (ink): todo o texto principal.
- **Tinta Esmaecida** (ink-muted): metadados, legendas, contagens, placeholders.
- **Fio** (line): bordas das linhas de link, separadores de edição e de grupos de filtro, fio inferior do cabeçalho.
- **Fio Leve** (line-soft): borda das fichas técnicas e separador entre edições dentro do cartão branco.
- **Verde-Névoa** (green-tint): só o realce de termos encontrados (`mark`) nos trechos da busca.

### Named Rules
**The Yellow Under Glass Rule.** O amarelo (yellow) existe só no azulejo, na marca, no anel de foco, na seleção e no mosaico da home, onde um único bloco (o total de Obras) é amarelo, com texto em tinta. Nunca em botão, nunca em realce de busca, nunca em texto. A raridade é o que faz o foco ser visível.

**The Deterministic Cover Rule.** A cor de cada capa vem do slug da Obra por FNV-1a módulo 3 sobre [green, blue, red]; a mesma Obra tem a mesma cor em todo lugar e em todo build. Nunca escolha a cor de capa à mão.

**The Paper Only Rule.** Este mundo é claro. Não existe tema escuro, nem `prefers-color-scheme: dark`; não adicione um.

## Typography

**Display Font:** Bricolage Grotesque Variable (com Manrope e system-ui de fallback)
**Body Font:** Manrope Variable (com system-ui, sans-serif)

**Character:** A Bricolage em 800 com tracking negativo tem peso de cartaz modernista; a Manrope é limpa e legível para fichas e listas. Toda a hierarquia é feita por tamanho e peso, nunca por caixa alta.

### Hierarchy
No código, cada degrau é um token `--text-*` em `site/src/styles/tokens.css` (display-hero, display, headline, lead, xl, lg, md, sm, xs).

- **Display** (800, até 4.75rem; o título da home sobe até clamp(2.6rem, 1.6rem + 4.2vw, 5.25rem) com line-height 0.98): título de Obra, de entrada e da home. Uma vez por página.
- **Headline** (800, clamp(1.6rem, 1.2rem + 1.4vw, 2.25rem), 1.05): títulos de seção ("No acervo", "Onde encontrar").
- **Title** (800, 1.1rem, 1.15, -0.015em): título de cartão na grade, `h3`, nome da modalidade nas linhas de link. **Title-lg** (1.3rem): título de resultado de busca, "Filtros", nome do site no cabeçalho e no rodapé.
- **Body** (400, 1.0625rem, 1.55, algarismos lining): texto corrido. **Body-lg** (1.1rem): notas limitadas a 65ch e campos de busca. **Lead** (clamp até 1.25rem): a frase de abertura da home e das páginas de texto.
- **Label** (700, 0.92rem): chips, metadado de resultado, links de navegação e de seção.
- **Meta** (400, 0.92rem, ink-muted): sistema e anos sob cartões, contagens de filtro (tabular-nums), trilhas de navegação. **Fine** (0.82rem): datas de verificação.

### Named Rules
**The Plain Category Rule.** A categoria aparece sob o título da capa como uma linha simples em Manrope 600, em branco puro e caixa normal; a diferença para o título vem só do peso, porque transparência deixa o texto abaixo de 4,5:1 na capa vermelha. Nunca como eyebrow em caixa alta acima do título, nem em lugar nenhum do site.

**The Tabular Year Rule.** Anos, contagens e datas usam `tabular-nums` quando aparecem em coluna (lista de edições, contagem de filtros).

## Layout

Coluna de conteúdo única centrada, largura máxima de 76rem, com gutter fluido de clamp(1rem, 4vw, 2.5rem). Faixas de largura total (cabeçalho de Obra em papel pardo, faixa de azulejo, rodapé verde) envolvem essa coluna.

Ritmo de espaçamento em sete passos (0.25rem a 4.5rem). Seções começam com 4.5rem acima do título (space-7); blocos internos respiram em 1.5rem a 2rem.

Quebras observadas: 30rem (linha de link empilha domínio sob modalidade), 52rem (Obra ganha coluna de capa sticky de 12 a 20rem; busca ganha painel de filtros de 16rem sticky; ficha técnica passa de 2 para 3 colunas), 60rem (home hero vira duas colunas 1.35fr / 1fr; busca do cabeçalho sobe para a linha da marca). A grade de capas é `auto-fill` com mínimo de min(11rem, 42vw), então mostra duas capas por linha no celular sem media query.

No celular a capa da Obra some do cabeçalho e as notas descem para depois de "Onde encontrar", que fica acima de tudo.

### Named Rules
**The Assembly Rule.** Páginas só montam componentes. Nenhuma página nem layout carrega `<style>`; todo estilo vive em `<Name>.module.css` ao lado de `<Name>.astro`, consumindo tokens de `tokens.css`.

## Elevation & Depth

Híbrido: a profundidade vem principalmente de camadas tonais (papel creme, papel pardo, branco), e duas sombras suaves, deslocadas para baixo e com spread negativo, levantam o que é objeto: capas e cartões brancos.

### Shadow Vocabulary
- **Cartão** (`box-shadow: 0 10px 24px -12px rgb(21 33 28 / 0.28)`): superfícies brancas sobre o papel: cartão "Onde encontrar", resultado de busca, campo de busca da home.
- **Capa** (`box-shadow: 0 18px 32px -16px rgb(21 33 28 / 0.45)`): capas geradas de tamanho médio e grande; as pequenas não têm sombra.

### Named Rules
**The Tinted Shadow Rule.** Sombras são sempre da tinta verde (rgb 21 33 28), borradas e com spread negativo. Nunca preto puro, nunca sombra dura sem desfoque.

## Shapes

Cantos generosos em quatro passos: 0.5rem (capa pequena, botão interno), 1rem (cartões, campos, linhas de link, fichas, capas médias), 1.75rem (painel da home, cartão "Onde encontrar", painel de filtros, capa grande) e pílula (chips e atalhos). O botão dentro do campo de busca segue o raio do campo menos o recuo (calc(1rem - 0.35rem)) para os cantos ficarem concêntricos.

Bordas são de 2px em elementos interativos (campo de busca em verde, linhas de link em fio) e de 1px em separadores. A forma-assinatura é o quarto de círculo de 16 unidades num módulo de 32: um quarto branco a 22% no canto superior esquerdo e um amarelo no inferior direito.

Capas têm proporção fixa de 3:4.

## Components

### Buttons
Um só botão de verdade, sólido e direto.
- **Shape:** cantos concêntricos ao campo (0.65rem).
- **Primary ("Buscar"):** vermelho-terra com texto branco, Bricolage 800 em 1.05rem, padding 0.85rem 1.5rem.
- **Hover / Focus:** vira terra queimada em 160ms ease-out; o foco é o anel amarelo do contêiner.
- **Texto ("Limpar filtros"):** sem fundo, tinta terra, 700, sublinhado.

### Chips
- **Style:** pílula branca, Manrope 700 em 0.92rem, padding 0.3rem 0.85rem. Na Obra, chips de Tipo, Sistema e similares.
- **State:** a variante forte (verde com texto branco) marca o tipo da entrada (chip de tipo na Obra e na entrada de Editora, Pessoa e Sistema). Na Obra com Edição em financiamento, o último chip é papel creme com borda tracejada de 2px e ícone de relógio em tinta terra, mostra o mês de entrega prevista ("Em financiamento · entrega mai/2027") e leva à Edição em "Onde encontrar". Os atalhos da home são pílulas vazadas com borda branca a 55% que viram brancas com texto verde no hover.

### Cards / Containers
- **Corner Style:** 1rem para cartões de lista, 1.75rem para painéis.
- **Background:** branco sobre papel para conteúdo consultável; papel pardo para painéis de controle (filtros) e faixas de cabeçalho.
- **Shadow Strategy:** sombra Cartão nos brancos; painéis pardos são planos.
- **Border:** fichas técnicas usam 2px de fio leve sem fundo, em vez de sombra.
- **Internal Padding:** 1rem a 1.5rem; o cartão "Onde encontrar" usa clamp(1.25rem, 3vw, 2rem).

### Inputs / Fields
- **Style:** fundo branco, texto tinta, placeholder esmaecido, caret vermelho-terra. Na busca e no cabeçalho, borda verde de 2px e raio 1rem; no hero, sem borda, com sombra Cartão e o botão embutido.
- **Focus:** anel amarelo de 3px com offset de 1 a 2px, aplicado ao contêiner (`:focus-within`).
- **Filtros:** checkboxes nativos com `accent-color` verde, rótulo à esquerda e contagem tabular à direita, agrupados por fio de 1px.

### Navigation
- **Cabeçalho:** fundo papel, fio inferior de 1px. Marca (azulejo 2.25rem + "Grimório BR" em Bricolage 800, 1.35rem) à esquerda, links em Manrope 700 sem sublinhado, que ganham sublinhado vermelho-terra no hover; o da seção atual fica sempre sublinhado, com traço mais grosso. A busca do cabeçalho quebra para a segunda linha abaixo de 60rem.
- **Rodapé:** campo verde-floresta, nome em Bricolage 800, texto legal em verde claro, precedido pela faixa de azulejo.

### Cover Placeholder (assinatura)
Capa gerada em proporção 3:4: faixa de azulejo nos 30% superiores, título em Bricolage 800 (12.5cqi) ancorado embaixo, categoria em linha simples logo abaixo. Cor de campo determinística pelo slug (ver Colors). Na grade, uma Obra com alguma Edição em financiamento ganha uma fita diagonal no canto superior direito: papel creme, texto tinta em Manrope 800, costura tracejada e a sombra da tinta; tudo em `cqi`, para a fita acompanhar o tamanho da capa. Tamanhos sm (raio 0.5rem, sem sombra), md (raio 1rem) e lg (raio 1.75rem). Na grade, hover e foco levantam a capa 4px e giram -1deg em 220ms, e a faixa de azulejo corre 11% em 520ms; o toque afunda a capa para scale(0.98). A home é um mosaico de blocos numa grade de 12 colunas (busca, total de Obras, destaque, Gêneros, lançamentos recentes, campanhas perto de fechar, décadas, Editoras), que entram em sequência (560ms, 45ms entre blocos) e sobem 3px no hover. A capa da grade e a capa grande da Obra têm o mesmo `view-transition-name` (`capa-<slug>`, só com a prop `morph`), então a capa cresce até a página da Obra na navegação. O bloco "Em destaque" da home é ele mesmo uma capa larga: cor de campo do slug, faixa de azulejo de 3rem, título em três tamanhos conforme o comprimento (até 3 linhas) e a nota da Obra (até 2 linhas). Ele usa o mesmo `view-transition-name` e cresce até a capa da Obra.

### Where To Find (assinatura)
Cartão branco de raio 1.75rem com uma lista de edições em ordem de ano; cada edição tem linhas de link em grade (modalidade em Bricolage 800 à esquerda, domínio com ícone de link externo à direita, data de verificação embaixo).
- **Padrão:** borda de fio 2px, raio 1rem; hover troca a borda para verde.
- **Editora:** a única linha preenchida: vermelho-terra com texto branco, hover em terra queimada.
- **Quebrado:** borda tracejada, texto esmaecido, domínio riscado, aviso em tinta terra 700 com o ícone de azulejo rachado, e não é link (é um `div`).
- **Movimento:** a seta de link externo dá um passo de 2px para fora no hover e no foco; o toque afunda a linha para scale(0.985).

### Campanhas perto de fechar
Bloco de papel pardo na home, abaixo de "Lançamentos recentes", com até 4 campanhas abertas em ordem de fechamento, sem rótulo acima do título. O sistema some da linha quando tem o mesmo nome da Obra, e a data por extenso fica disponível ao leitor de tela. Cada linha começa com uma mini folhinha de calendário (mês numa faixa verde, dia em Bricolage 800). Até 7 dias do fim, a faixa fica vermelho-terra e o "fecha em N dias" fica em tinta terra. A conta dos dias é feita no navegador, e o bloco some quando nenhuma campanha está aberta.

### Tile Band
Faixa decorativa de 1.5rem de altura, azulejo de 1.5rem em campo verde, sobre o rodapé.

## Motion

**O movimento é o azulejo sendo assentado:** peças que giram 90°, encaixam e param firmes. Toda curva é `cubic-bezier(0.16, 1, 0.3, 1)`; nada quica. Retorno (saída) é mais rápido que a chegada.

- **Feedback (90–180ms):** toque que afunda (scale 0.97–0.985), sublinhado que engrossa de 0.08em para 0.13em, anel de foco amarelo que chega de 8px de distância até 2px (`focus-settle`, 180ms).
- **Estado (160–320ms):** contagem de resultados que sobe 0.4em ao mudar; resultados que trocam de lugar deslizam da posição antiga (FLIP) e os novos entram com 6px; a primeira lista chega em cascata de 40ms, parando no sexto item; a etiqueta de um filtro recém-escolhido cresce de 95% em 160ms (só ela anima). O conteúdo dos painéis "Filtros" (abaixo de 48rem) e "Ver os outros Sistemas" surge descendo 8px em 220ms ao abrir; ao fechar, some na hora.
- **Continuidade (420–480ms):** navegação entre páginas com View Transitions entre documentos (`@view-transition { navigation: auto }` em `base.css`); a capa da grade cresce até a capa da Obra. Abaixo de 52rem a página da Obra não mostra a capa, então quem cresce é o título do cartão, até virar o título da Obra (`titulo-obra`). Só o título novo aparece no caminho, sem fusão, para o texto não ficar duplicado.
- **Assinatura:** a marca gira seus quartos de círculo 90° em sequência (520ms, 80ms entre peças) no hover e foco do link da home; o carregamento da busca mostra quatro azulejos girando um quarto de volta cada, só enquanto o índice abre.
- **Estado vazio:** painel de 4×3 azulejos com uma peça faltando, desenho parado. Azulejos em miniatura (loader, painel) usam raio de 3–4px, proporcional à marca.

- **Página 404 (`NotFoundMural`):** um mural de 25×7 azulejos (13×7 no celular) escreve "404" em amarelo. Uma peça do zero cai ao abrir (620ms) e fica no chão; o toque encaixa ou solta a peça (520ms). Ao encaixar, uma onda sai da peça: cada azulejo do fundo gira 90° (520ms, 35ms por azulejo de distância). No toque, cada um gira sozinho. Com movimento reduzido, a peça já aparece caída.
- **Página Sobre (`AboutPoster`):** um cartaz de 3×3 formas geométricas (círculo, meio círculo, quarto de círculo, anel e quadrado) nas cores da bandeira, ao lado do título. As peças entram girando uma após a outra, e cada uma gira 90° quando o ponteiro passa por cima. Com movimento reduzido, o cartaz aparece pronto e não gira.

### Named Rules
**The Reduced Path Rule.** `base.css` tem uma regra global para `prefers-reduced-motion: reduce`: animações viram 1ms e só cor, fundo, borda, opacidade e contorno fazem transição. O JavaScript da busca consulta a mesma media query antes de animar. Nenhuma animação nova pode depender de escapar dessa regra.

## Do's and Don'ts

### Do:
- **Do** usar o anel amarelo de 3px como o único indicador de foco, em todo elemento interativo.
- **Do** gerar toda capa com o Cover Placeholder e a cor de `coverColorFor(slug)`; capas reais não existem neste mundo (ADR 0002).
- **Do** manter "Onde encontrar" como o bloco mais alto da Obra no celular.
- **Do** usar a linha preenchida vermelho-terra só para links de modalidade "editora".
- **Do** marcar links quebrados com borda tracejada, domínio riscado e sem âncora.
- **Do** criar todo estilo novo num `<Name>.module.css` de componente, consumindo os tokens de `tokens.css`.

### Don't:
- **Don't** adicionar modo escuro nem fundo escuro de página.
- **Don't** usar amarelo em botões, textos ou no realce de termos da busca; o realce é verde-névoa.
- **Don't** usar azul como cor de link ou de controle; ele é cor de capa, de marca e do bloco "Sobre o acervo" da home.
- **Don't** colocar eyebrow ou kicker em caixa alta acima de títulos; a categoria é uma linha simples sob o título da capa.
- **Don't** escrever `<style>` em páginas ou layouts.
- **Don't** usar sombra dura, preta ou sem desfoque.
- **Don't** escolher manualmente a cor de uma capa nem usar imagem de capa real.
