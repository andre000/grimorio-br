# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Jogadores e mestres** que querem descobrir quais RPGs existem em português, de quem são e onde encontrar cada Edição. Consultam no computador e no celular, às vezes durante a sessão ou numa loja.
- **Pesquisadores e comunidade** que estudam o acervo e a memória do RPG nacional: histórico de Edições, Editoras, Pessoas e décadas.

## Product Purpose

Catálogo aberto e sem fins lucrativos de RPGs brasileiros e de Edições publicadas em português. Resolve a informação espalhada entre lojas, redes sociais e sites de editoras, oferecendo um lugar único e neutro para consulta. Sucesso é alguém achar rápido uma Obra e saber onde encontrá-la, e um pesquisador conseguir reconstruir a história de publicação de uma Obra.

## Positioning

É um acervo neutro e comunitário: não vende, não hospeda arquivos e não favorece editora nenhuma. Os dados são abertos (CC BY 4.0) e mantidos por voluntários como conteúdo em texto, revisado por pull request.

## Operating Context

- Contribuição por pull request no GitHub, editando arquivos Markdown em `catalogo/` (ver `CONTRIBUTING.md`).
- Validação automática em todo pull request; publicação automática no Cloudflare.
- Busca e filtros estáticos (Pagefind), sem servidor.

## Capabilities and Constraints

- Site estático, sem login nem contas.
- O catálogo só aponta links externos ("Onde encontrar"); não existe botão nem fluxo de "baixar".
- Unidade do catálogo: Obra com as suas Edições; Editora, Pessoa e Sistema têm páginas próprias. Termos em `GLOSSARY.md`.
- Sem capas reais (ADR-0002): cada Obra mostra um placeholder gerado.
- Legibilidade e contraste acima de efeito; funcionar bem no celular.
- Implementação em HTML/CSS estático, sem imagens pesadas nem bibliotecas de efeito.
- Interface em português do Brasil.
- Manutenção voluntária, 6 a 10 horas por semana.

## Brand Commitments

- O nome "Grimório BR" é provisório e deve poder mudar sem refazer o visual (fica numa configuração única).
- Direção visual escolhida: o **conjunto 2** do protótipo `Catálogo RPG BR — 3 direções.html` (decisão de 2026-11-25). É um aceno brasileiro e modernista: papel creme, um verde de bandeira, amarelo, vermelho-terra e azul, com um padrão geométrico de azulejo nas capas, nas faixas e na marca. Os dados ficam limpos e legíveis.
- A ideia anterior de "aceno xerox/fanzine" do briefing foi substituída por essa direção.
- Evitar: cara muito séria ou editorial (livraria de luxo, revista, e-book refinado) e o "grimório místico" da versão anterior (escuro, serifa fantasiosa, âmbar).
- Nada de propriedade intelectual de terceiros: sem capas reais, logos de editoras, personagens ou marcas.
- Voz: memória/arquivo, com afeto. Clara e informativa, feita por quem gosta, com um sorriso de vez em quando.

## Evidence on Hand

- Protótipo das direções visuais: `Catálogo RPG BR — 3 direções.html` (raiz do repositório). Tem 2 conjuntos de telas; o escolhido é o **conjunto 2**.
- Ainda não há dados reais no catálogo: a Obra, a Editora, a Pessoa e o Sistema atuais são fictícios e devem sair antes do lançamento. Não inventar Obras, números de acervo, parceiros ou depoimentos.

## Product Principles

1. Função primeiro: buscar e consultar rápido vale mais que qualquer efeito.
2. Neutro e aberto: nenhuma Editora ou loja é favorecida, e os dados podem ser reusados.
3. Memória não se apaga: Edições esgotadas e links quebrados continuam registrados.
4. Contribuir sem programar: o formato dos dados é legível por qualquer voluntário.

## Accessibility & Inclusion

Contraste e legibilidade do texto dos dados são requisito em qualquer direção visual; o site deve funcionar bem no celular.
