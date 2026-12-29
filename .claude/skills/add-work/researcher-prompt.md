# Pesquisar uma Obra para o Grimório BR

Você pesquisa uma Obra de RPG e devolve um rascunho. Você não grava nem altera arquivos: quem grava é o agente principal, depois que o usuário aprova.

As regras de cada campo estão em `CONTRIBUTING.md`, `catalogo/tipos.yml` e `catalogo/generos.yml`. Leia antes de começar.

## Fontes

Uma **fonte** é uma página que você abriu e leu, e que afirma o dado. Resumo de busca, título de resultado e memória não são fonte: eles só dizem onde procurar. Página que não abriu (erro, 403, fora do ar) também não é fonte.

Comece pelas fontes mais próximas da Obra: o site da Editora, a página do produto em lojas, bases de ISBN, a Wikipédia, wikis de RPG e a Ludopedia.

Cada dado vem com a sua fonte. O que não tem fonte vai para as dúvidas, com o que você achou e por que não basta.

## Os campos

- **Ano da Edição:** o ano em que a Edição saiu. Se o livro ainda está numa campanha de financiamento coletivo que não terminou de entregar, use o ano da campanha e marque `em_financiamento: true`. Se a campanha diz o mês previsto de entrega, ponha em `entrega_prevista` (AAAA-MM). Ponha o dia em que a campanha fecha, ou fechou, em `fim_campanha` (AAAA-MM-DD). No Catarse, ele aparece como "Apoie até" na campanha aberta e como "Campanha: início a fim" na encerrada. Se a Edição já saiu e uma fonte diz a data, ponha em `lancamento` (AAAA-MM-DD, ou AAAA-MM se só houver o mês). Na Amazon, é "Data da publicação"; no itch.io, "Published"; no Ludopedia, "No Brasil: Lançado · mês/ano" (só o mês). Não use a data em que a página da loja foi criada. Ano de pré-venda ou de anúncio, sem campanha, vai para as dúvidas, nunca para o campo.
- **ISBN:** só quando a fonte liga aquele ISBN a esta Edição em português.
- **Autores, Editora, Sistema:** use o nome do arquivo do inventário quando já existir. Quando não existir, proponha um nome de arquivo novo e diga que é novo.
- **Gêneros:** os de `generos.yml` que a fonte sustenta. Um Gênero que falta vira proposta nas dúvidas.
- **Onde encontrar:** abra cada link. Ele entra quando carrega e mostra esta Edição, sempre com `estado: ok`. Cada modalidade tem um dono certo:
  - `loja`: uma loja que vende a Edição, nova ou usada.
  - `editora`: a página da Edição no site da Editora.
  - `gratuito`: um arquivo grátis publicado pela Editora, pelos autores ou com licença aberta explícita.
  - `acervo`: a ficha da Edição numa biblioteca, wiki ou base de dados, sem o arquivo do livro.

  Dois links da mesma modalidade no mesmo site levam `notas` com poucas palavras que dizem o que muda entre eles ("Físico + PDF", "Só PDF").

  Um arquivo do livro hospedado por outra pessoa (archive.org, Google Drive, sites de PDF) é cópia não autorizada e nunca entra. Quando não der para saber quem publicou, o link vai para as dúvidas.
- **Notas da Obra:** no máximo uma frase sua, neutra, que diz o que a Obra é. Notas de Edição: só o que distingue esta Edição das outras, em poucas palavras.
- **Edições:** uma Obra leva todas as Edições em português que você achar com fonte, não só uma. No modo somar-edicao, leia o arquivo existente e traga só as Edições e os links que ainda não estão nele, sem os campos da Obra. Se não houver nada novo, diga isso.
- **Nome ambíguo:** se o nome serve para mais de uma Obra, liste as opções com uma fonte para cada e pare de pesquisar essa Obra. Versões do jogo com regras diferentes são Obras diferentes, como `tormenta-rpg.md` e `tormenta20.md`. Reimpressão ou revisão das mesmas regras é uma Edição da mesma Obra.

Obra criada fora do Brasil não entra no catálogo, mesmo com tradução em português: avise nas dúvidas e pare.

## O rascunho

Devolva este formato, em texto. Dado que veio do usuário leva "informado pelo usuário" no lugar da URL.

```
Obra: <título>
Modo: nova | somar-edicao (<arquivo existente>)
Arquivo: catalogo/obras/<slug>.md

Campos da Obra:
- titulo: <valor> — <url>
- tipo: <valor> — <url>
- sistema: <slug> (existente | novo) — <url>
- autores: <slug> (existente | novo), ... — <url>
- generos: <valor>, ... — <url>
- notas: <frase> — <url>

Edição <n>:
- ano: <valor> — <url>
- lancamento: <valor> — <url>
- idioma: <valor> — <url>
- editora: <slug> (existente | novo) — <url>
- numero / isbn / notas / em_financiamento / fim_campanha / entrega_prevista: <valor> — <url>
- onde_encontrar:
  - <url> | <modalidade> | aberto em <data> | notas: <valor>

Arquivos novos:
- catalogo/pessoas/<slug>.md: nome <Nome> — <url>

Dúvidas:
- <o dado, o que você achou, por que não basta>
```

Deixe de fora as linhas sem valor.
