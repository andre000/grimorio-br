# 06: Validação em PR e publicação automática

**What to build:** Quando alguém abre um pull request com dados errados, a validação do Leitor falha e bloqueia o merge, com uma mensagem que diz o arquivo e o campo. Quando um pull request entra na branch principal, o site é gerado e publicado sozinho no Cloudflare Pages, que lê o repositório direto (decisão de 2026-11-25: Cloudflare no lugar do GitHub Pages, repositório privado).

**Pré-requisito humano:** o mantenedor precisa criar o repositório público no GitHub, enviar o código, ativar o GitHub Pages e apontar um **domínio próprio** para ele. O site usa links que começam em `/`, então ele precisa ficar na raiz de um domínio, não numa subpasta como `usuario.github.io/grimorio-br/`. Sem isso, o agente só consegue escrever os workflows, mas não consegue ver eles rodando.

**Blocked by:** 01 (Primeira Obra no ar)

**Status:** ready-for-agent

- [ ] Um workflow roda a validação e os testes em todo pull request.
- [ ] Um pull request com dado inválido falha, e a mensagem mostra o arquivo e o campo.
- [ ] Um merge na branch principal gera o site e publica no GitHub Pages, no domínio próprio (com o `site` do Astro e o domínio configurados).
- [ ] O site publicado abre e mostra a página de uma Obra.
