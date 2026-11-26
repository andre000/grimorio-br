# Spec: Catálogo v1 do Grimório BR

Status: ready-for-agent

## Problem Statement

Quem joga ou mestra RPG no Brasil não tem um lugar único e neutro para descobrir o que existe em português. As informações (quem publicou, em que ano, em que edição, onde encontrar) estão espalhadas entre lojas, redes sociais e sites de editoras. Quem pesquisa a história do RPG nacional tem o mesmo problema e ainda corre o risco de perder registros de livros esgotados ou de editoras que fecharam.

Quem quer ajudar também não tem onde contribuir: não existe um acervo aberto em que um voluntário consiga cadastrar uma Obra sem entender de programação.

## Solution

Um site estático, aberto e sem fins lucrativos, que cataloga Obras de RPG brasileiras e Obras estrangeiras com Edição em português. Cada página mostra uma Obra com todas as suas Edições e, para cada Edição, os links de "Onde encontrar". O site nunca hospeda arquivos.

É possível navegar por Editora, por Pessoa (como Autor ou Tradutor) e por Sistema, e buscar com filtros. Os dados ficam em arquivos de texto num repositório público. Quem contribui edita um arquivo e manda um pull request, e a validação automática recusa dados incompletos ou inconsistentes antes de publicar. Um robô semanal verifica os links e avisa quando algum quebra, mas nunca apaga uma Edição.

## User Stories

### Descobrir (jogador e mestre)

1. Como jogador, quero buscar pelo título de uma Obra, para achar rápido um livro de que ouvi falar.
2. Como jogador, quero filtrar por Sistema, para ver tudo o que existe para as regras que meu grupo já usa.
3. Como mestre, quero filtrar por Tipo (aventura, suplemento, cenário…), para achar material pronto para a minha mesa.
4. Como jogador, quero filtrar só Obras brasileiras, para conhecer a produção nacional.
5. Como jogador, quero ver Obras estrangeiras que têm Edição em português, para saber o que posso ler no meu idioma.
6. Como jogador, quero ver na página da Obra todos os links de "Onde encontrar" de cada Edição, para saber onde comprar ou acessar.
7. Como jogador, quero ver a Modalidade de cada link (loja, editora, gratuito, acervo), para saber antes de clicar se é pago ou grátis.
8. Como jogador, quero ver quando cada link foi verificado pela última vez, para saber se posso confiar nele.
9. Como jogador, quero saber quando um link está quebrado, para não perder tempo clicando nele.
10. Como jogador, quero abrir a página de um Sistema e ver todas as Obras que o usam, para explorar um jogo de que gostei.
11. Como jogador, quero usar o site no celular, para consultar durante a sessão ou numa loja.
12. Como jogador, quero que a busca funcione sem conta e sem login, para consultar na hora.

### Pesquisar (comunidade e pesquisadores)

13. Como pesquisador, quero ver todas as Edições de uma Obra em ordem, com ano e Editora, para entender a história de publicação dela.
14. Como pesquisador, quero filtrar por década, para estudar um período (por exemplo, os anos 90).
15. Como pesquisador, quero abrir a página de uma Editora e ver todas as Edições que ela publicou, para mapear a atuação dela.
16. Como pesquisador, quero abrir a página de uma Pessoa e ver as Obras em que ela é Autor e as Edições em que ela é Tradutor, para entender a trajetória dela.
17. Como pesquisador, quero que Edições esgotadas continuem no catálogo, para que a memória não se perca quando um livro sai de circulação.
18. Como pesquisador, quero saber o país de origem de cada Obra, para separar a produção nacional das traduções.
19. Como pesquisador, quero ver o ISBN de uma Edição quando ele existir, para cruzar com bibliotecas e outras bases.
20. Como pesquisador, quero reusar os dados do catálogo citando a fonte, para usar em trabalhos acadêmicos.
21. Como pesquisador, quero que o endereço de uma página nunca mude, para poder citá-lo num trabalho sem que o link quebre.

### Contribuir (voluntário)

22. Como voluntário, quero cadastrar uma Obra editando um único arquivo de texto, para contribuir sem mexer em código.
23. Como voluntário, quero partir de um modelo de Obra pronto, para não esquecer nenhum campo.
24. Como voluntário, quero um guia de contribuição em português, para entender o passo a passo do pull request.
25. Como voluntário, quero que a validação me diga exatamente qual campo está errado e em qual arquivo, para corrigir sem depender de ninguém.
26. Como voluntário, quero que um Tipo ou Sistema escrito errado seja recusado, para não criar duplicatas como "Suplemento" e "supl.".
27. Como voluntário, quero ser avisado quando uma Obra cita uma Editora, Pessoa ou Sistema que não existe, para cadastrar o que falta ou corrigir o nome.
28. Como voluntário, quero que uma Edição sem nenhum link seja recusada, porque o catálogo existe para apontar para fora.
29. Como voluntário, quero cadastrar uma Pessoa uma vez só e usá-la como Autor numa Obra e como Tradutor numa Edição, para não duplicar cadastros.
30. Como voluntário, quero adicionar uma nova Edição a uma Obra que já existe, para registrar uma reimpressão ou nova edição sem criar outra página.
31. Como voluntário, quero adicionar um novo Sistema com página própria, para que Obras de um jogo novo possam ser agrupadas.

### Manter (mantenedor)

32. Como mantenedor, quero que a validação rode em cada pull request, para revisar só o conteúdo e não o formato.
33. Como mantenedor, quero que um robô verifique os links toda semana, para descobrir links quebrados sem testar um por um.
34. Como mantenedor, quero receber um aviso listando os links quebrados com Obra e Edição, para corrigir rápido.
35. Como mantenedor, quero que o site seja publicado automaticamente quando um pull request entra, para não fazer deploy à mão.
36. Como mantenedor, quero trocar as cores e as fontes num lugar só, para ajustar a identidade visual sem refazer páginas.
37. Como mantenedor, quero trocar o nome do projeto num lugar só, porque o nome ainda é provisório.
38. Como mantenedor, quero que o site não precise de servidor nem de banco de dados, para que custe zero e seja fácil de manter com poucas horas por semana.

## Implementation Decisions

### Modelo de dados

- A unidade do catálogo é a **Obra**. Cada Obra tem uma ou mais **Edições** guardadas dentro dela (ver ADR-0001).
- **Editora**, **Pessoa** e **Sistema** são entidades próprias, com arquivo e página. A Obra e a Edição apontam para elas pelo slug.
- **Tipo** é uma lista fixa simples, sem página.
- Não existe Linha. O agrupamento principal é o Sistema. Uma Linha pode voltar depois como campo opcional, sem quebrar nada.
- **Autor** e **Tradutor** são papéis de uma Pessoa, não cadastros separados.
- Campos obrigatórios da Obra: título, Tipo, Sistema, ao menos um Autor, país de origem, ao menos uma Edição. Opcionais: Gêneros (lista fixa em `catalogo/generos.yml`, vários por Obra, usados como filtro da busca) e notas.
- Campos obrigatórios da Edição: ano, Editora, idioma e ao menos um "Onde encontrar". Opcionais: número da edição, Tradutor, ISBN e notas.
- Cada "Onde encontrar" tem: URL, Modalidade (loja, editora, gratuito ou acervo), data de "verificado em" e um estado (ok ou quebrado).
- Uma **Obra estrangeira** é uma Obra cujo país de origem não é o Brasil.
- Toda Obra, brasileira ou estrangeira, só entra no catálogo se tiver ao menos uma Edição em português.
- O Tradutor só pode aparecer em Edição de Obra estrangeira.
- Nenhuma Edição é apagada por estar esgotada ou por ter o link quebrado. O link só é marcado como quebrado.
- Não há capas. Cada Obra mostra um placeholder gerado com o título e o Tipo (ver ADR-0002).

### Formato do conteúdo

- Cada Obra, Editora, Pessoa e Sistema é um arquivo Markdown. Os campos ficam no frontmatter e as notas longas no corpo.
- As Edições ficam como uma lista dentro do frontmatter da Obra.
- O slug vem do nome do arquivo e nunca muda depois de publicado.
- Os dados ficam numa pasta própria, separada do código do site (ver ADR-0003).

### Módulos

- **Leitor do catálogo**: é o módulo central. Ele recebe a pasta de dados e devolve uma de duas coisas: o catálogo resolvido, ou uma lista de erros.
  - O catálogo resolvido tem Obras, Editoras, Pessoas e Sistemas já ligados entre si. Ele também traz as consultas derivadas: Obras por Sistema, Edições por Editora, papéis por Pessoa, e as décadas e a origem de cada Obra para os filtros.
  - Cada erro diz o arquivo, o campo e o motivo.
  - Ele valida o formato dos campos, os valores das listas fixas, as referências (Editora, Pessoa e Sistema precisam existir), os slugs únicos e as regras do domínio (Edição com ao menos um link, toda Obra com ao menos uma Edição em português, Tradutor só em Edição de Obra estrangeira).
  - O site só consome o que o Leitor entrega. Nenhuma página lê os arquivos direto.
- **Site**: é feito em Astro e gera só HTML estático. As páginas são:
  - página da Obra, com as Edições e os links de cada uma;
  - página da Editora;
  - página da Pessoa, separando os papéis de Autor e de Tradutor;
  - página do Sistema;
  - busca;
  - home.
- **Busca**: usa o Pagefind, que gera o índice no build. Filtros: Tipo, Sistema, Editora, década e "só brasileiros". Não há filtro por estado do link.
- **Verificador de links**: recebe os "Onde encontrar" do catálogo resolvido e uma forma de fazer requisições HTTP, e devolve quais links estão quebrados, com Obra e Edição. Ele roda toda semana como uma GitHub Action e abre um aviso no repositório quando encontra links quebrados. Ele não edita dados sozinho.

### Endereços

- `/obras/<slug>`, `/editoras/<slug>`, `/pessoas/<slug>`, `/sistemas/<slug>`, `/busca`.

### Visual

- A direção visual é o **conjunto 2** do protótipo: papel creme, verde, amarelo, vermelho-terra e azul, com padrão geométrico de azulejo nas capas e nas faixas, e a área dos dados limpa e legível.
- As cores, as fontes e os espaçamentos ficam em tokens CSS centralizados.
- O nome do projeto fica numa configuração única, porque é provisório.
- Nenhum elemento de "baixar" ou "download".

### Infraestrutura e licenças

- O repositório é público no GitHub. O site é publicado no GitHub Pages a cada merge.
- A validação do Leitor roda em todo pull request e bloqueia o merge quando há erro.
- Licenças: código com MIT, dados com CC BY 4.0.
- O repositório tem um guia de contribuição em português e um modelo de Obra.

## Testing Decisions

- Um bom teste olha só o comportamento externo: o que entra (uma pasta de dados ou uma lista de links) e o que sai (o catálogo resolvido, os erros ou os links quebrados). Ele não olha como o módulo faz isso por dentro.
- **Leitor do catálogo** (seam principal): os testes usam pastas de exemplo pequenas, com dados fictícios. Casos que precisam de teste:
  - um catálogo válido é resolvido, com as ligações certas (Obras por Sistema, Edições por Editora, papéis por Pessoa);
  - os Tipos e Sistemas inválidos são recusados;
  - as referências que não existem são recusadas;
  - os slugs duplicados são recusados;
  - a Edição sem link é recusada;
  - a Obra sem Edição em português é recusada, seja brasileira ou estrangeira;
  - o Tradutor em Edição de Obra brasileira é recusado;
  - os campos obrigatórios que faltam são recusados;
  - cada erro diz o arquivo e o campo.
- **Verificador de links** (segundo seam): os testes usam um cliente HTTP falso, sem acessar a internet. Casos: link ok, link 404, link que demora demais, redirecionamento, e o relatório trazendo a Obra e a Edição certas.
- As páginas, o visual e a busca do Pagefind não têm teste automático. Eles são conferidos olhando o site gerado.
- Ainda não há testes no repositório. Estes serão os primeiros.

## Out of Scope

- Hospedar PDFs, capas ou qualquer arquivo de terceiros.
- Login, contas, comentários ou avaliações.
- Linha, cenário ou série como agrupamento.
- Formulário ou planilha de contribuição: por enquanto, só pull request.
- Correção automática de links quebrados.
- Fins comerciais, links de afiliado e anúncios.
- Escolher o nome definitivo do projeto.
- Parcerias e a curadoria inicial do conteúdo.

## Further Notes

- O tempo disponível é de 6 a 10 horas por semana. A ordem natural de trabalho é: Leitor do catálogo, páginas, busca, verificador de links, e por último a identidade visual B.
- Os termos seguem o `GLOSSARY.md`. As decisões de arquitetura estão nos ADRs 0001 a 0003.
- A referência visual é o conjunto 2 do protótipo `Catálogo RPG BR — 3 direções.html`, na raiz do repositório (decisão de 2026-11-25, no lugar da direção B xerox).
