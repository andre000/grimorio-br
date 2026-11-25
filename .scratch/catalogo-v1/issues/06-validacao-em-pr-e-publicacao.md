# 06: Validação em PR e publicação automática

**What to build:** Quando alguém abre um pull request com dados errados, a validação do Leitor falha e bloqueia o merge, com uma mensagem que diz o arquivo e o campo. Quando um pull request entra na branch principal, o site é gerado e publicado no GitHub Pages sozinho.

**Pré-requisito humano:** o mantenedor precisa criar o repositório público no GitHub, enviar o código e ativar o GitHub Pages. Sem isso, o agente só consegue escrever os workflows, mas não consegue ver eles rodando.

**Blocked by:** 01 (Primeira Obra no ar)

**Status:** ready-for-agent

- [ ] Um workflow roda a validação e os testes em todo pull request.
- [ ] Um pull request com dado inválido falha, e a mensagem mostra o arquivo e o campo.
- [ ] Um merge na branch principal gera o site e publica no GitHub Pages.
- [ ] O site publicado abre e mostra a página de uma Obra.
