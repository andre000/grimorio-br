# 05: Home e busca com filtros

**What to build:** Um jogador abre a home, digita um título e chega na página `/busca`. Lá ele vê os resultados e pode filtrar por Tipo, Sistema, Editora, década e "só brasileiros". Tudo funciona sem servidor: o índice é gerado no build pelo Pagefind.

**Blocked by:** 02 (Editora com página), 03 (Pessoa com papéis), 04 (Sistema com página)

**Status:** ready-for-agent

- [ ] A home tem um campo de busca que leva para `/busca`.
- [ ] A busca acha Obras pelo título.
- [ ] Os filtros funcionam: Tipo, Sistema, Editora, década (tirada do ano das Edições) e "só brasileiros" (tirado do país de origem).
- [ ] Não existe filtro por estado do link.
- [ ] O índice é gerado no build, sem servidor.
- [ ] A busca funciona no celular.
- [ ] O catálogo resolvido entrega a década e a origem de cada Obra, e há testes do Leitor para isso.
