# 02: Editora com página

**What to build:** Cada Editora passa a ter um arquivo próprio. A Edição aponta para a Editora pelo slug. A página `/editoras/<slug>` lista todas as Edições que ela publicou, com a Obra e o ano de cada uma. A página da Obra ganha um link para a Editora de cada Edição. Se uma Edição citar uma Editora que não existe, o build falha com um erro claro.

**Blocked by:** 01 (Primeira Obra no ar)

**Status:** ready-for-agent

- [ ] A Editora é um arquivo Markdown próprio, e o seu slug vem do nome do arquivo.
- [ ] A Editora é obrigatória em toda Edição.
- [ ] A validação recusa uma Editora que não existe e diz o arquivo e o campo.
- [ ] O catálogo resolvido oferece a consulta "Edições por Editora".
- [ ] A página `/editoras/<slug>` lista as Edições da Editora.
- [ ] A página da Obra mostra a Editora de cada Edição com um link para a página dela.
- [ ] Há testes do Leitor para a ligação Editora → Edições e para a recusa de uma Editora inexistente.
