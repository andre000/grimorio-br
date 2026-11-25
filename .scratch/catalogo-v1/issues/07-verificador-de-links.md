# 07: Verificador de links semanal

**What to build:** Toda semana um robô testa todos os links de "Onde encontrar". Quando algum quebra, ele abre um aviso no repositório com a lista dos links quebrados, cada um com a sua Obra e a sua Edição. Ele nunca apaga nem edita dados: o mantenedor corrige à mão, marcando o link como quebrado ou trocando a URL.

Este é o segundo seam de testes. O verificador recebe os links do catálogo resolvido e uma forma de fazer requisições HTTP. Por isso os testes usam um cliente HTTP falso.

**Blocked by:** 01 (Primeira Obra no ar), 06 (Validação em PR e publicação automática)

**Status:** ready-for-agent

- [ ] O verificador recebe os "Onde encontrar" do catálogo resolvido e devolve os links quebrados, com a Obra e a Edição de cada um.
- [ ] Há testes com cliente HTTP falso para: link ok, link 404, link que demora demais, redirecionamento, e relatório apontando a Obra e a Edição certas.
- [ ] Um workflow semanal roda o verificador e abre um aviso no repositório quando há links quebrados.
- [ ] O verificador não altera nenhum arquivo de dados.
