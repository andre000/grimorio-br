# 01: Primeira Obra no ar

**What to build:** Um voluntário cria o arquivo de uma Obra, com as suas Edições e os links de "Onde encontrar". O site gera a página `/obras/<slug>`, que mostra a Obra, cada Edição e cada link com a sua Modalidade, a data de "verificado em" e o estado (ok ou quebrado). Se o arquivo estiver errado, o build falha com uma mensagem que diz o arquivo, o campo e o motivo.

Este é o tracer bullet. Ele cria o projeto Astro, a pasta de dados separada do site (ADR-0003) e o Leitor do catálogo, que é o seam principal de testes. Editora, Pessoa e Sistema entram em tickets próprios. Até lá, a Obra pode ter só os campos que este ticket cobre.

Ver a spec: `.scratch/catalogo-v1/spec.md`.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] O projeto Astro gera HTML estático, e a pasta de dados fica separada do código do site.
- [ ] O Leitor do catálogo recebe a pasta de dados e devolve o catálogo resolvido ou uma lista de erros, com arquivo, campo e motivo.
- [ ] A Obra é um arquivo Markdown. Os campos ficam no frontmatter e as notas no corpo. As Edições ficam numa lista dentro da Obra. O slug vem do nome do arquivo.
- [ ] O Tipo é validado contra uma lista fixa.
- [ ] A validação recusa: campo obrigatório faltando, Tipo inválido, nome de arquivo que não serve como slug (isso já impede slug duplicado, porque cada Obra é um arquivo numa pasta só), Edição sem nenhum "Onde encontrar" e Obra sem nenhuma Edição em português.
- [ ] A página `/obras/<slug>` mostra a Obra, as Edições e os links. Cada link aparece com a Modalidade (loja, editora, gratuito, acervo), o "verificado em" e o estado.
- [ ] A página não mostra capa: no lugar dela aparece um placeholder com o título e o Tipo (ADR-0002). Não existe nenhum elemento de "baixar".
- [ ] As cores e as fontes ficam em tokens CSS centralizados. O nome do projeto fica numa configuração única.
- [ ] Há testes do Leitor com pastas de exemplo fictícias, cobrindo o caso válido e cada recusa acima.
