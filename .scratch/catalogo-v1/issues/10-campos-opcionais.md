# 10: Campos opcionais da Obra e da Edição

**What to build:** Um voluntário pode registrar a ambientação ou o gênero de uma Obra, e o número da edição, o ISBN e notas de cada Edição. Hoje esses campos estão na spec, mas o Leitor recusa todos eles com "Campo 'x' não existe". Depois deste ticket, eles são aceitos, validados e mostrados na página da Obra. Um pesquisador consegue cruzar uma Edição com bibliotecas e outras bases pelo ISBN (história 19 da spec).

Nomes nos dados, em português, como os outros campos: `ambientacao` na Obra; `numero`, `isbn` e `notas` na Edição. Antes de implementar, confirme esses nomes com o mantenedor. Também confirme se a ambientação/gênero é texto livre ou uma lista fixa, como o Tipo.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] A Obra aceita `ambientacao`, que é opcional.
- [ ] A Edição aceita `numero`, `isbn` e `notas`, todos opcionais.
- [ ] O ISBN é validado: 10 ou 13 dígitos, aceitando hífens. Um ISBN inválido gera um erro claro, com o arquivo e o campo.
- [ ] O catálogo resolvido entrega esses campos, e há testes do Leitor para o caso válido e para o ISBN inválido.
- [ ] A página da Obra mostra a ambientação e, em cada Edição, o número, o ISBN e as notas, quando existem.
- [ ] Os modelos em `catalogo/modelos/` e as tabelas de campos do `CONTRIBUTING.md` incluem os campos novos, e o teste dos modelos continua passando.
