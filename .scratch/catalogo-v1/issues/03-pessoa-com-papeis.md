# 03: Pessoa com papéis

**What to build:** Cada Pessoa tem um arquivo próprio. Ela aparece como Autor numa Obra (obrigatório, ao menos um) e como Tradutor numa Edição (opcional). A página `/pessoas/<slug>` mostra separado as Obras em que a Pessoa é Autor e as Edições em que é Tradutor. A Obra ganha o campo país de origem. O Tradutor só é aceito em Edição de Obra estrangeira.

**Blocked by:** 01 (Primeira Obra no ar)

**Status:** ready-for-agent

- [ ] A Pessoa é um arquivo Markdown próprio. Autor e Tradutor são papéis dela, não cadastros separados.
- [ ] A Obra exige ao menos um Autor e o país de origem.
- [ ] A Edição aceita um Tradutor opcional.
- [ ] A validação recusa: Pessoa inexistente, Obra sem Autor, Obra sem país de origem e Tradutor em Edição de Obra brasileira.
- [ ] O catálogo resolvido oferece a consulta "papéis por Pessoa".
- [ ] A página `/pessoas/<slug>` separa os papéis de Autor e de Tradutor.
- [ ] A página da Obra mostra os Autores e, em cada Edição, o Tradutor, com links para as páginas deles.
- [ ] Há testes do Leitor para cada recusa acima e para a mesma Pessoa com os dois papéis.
