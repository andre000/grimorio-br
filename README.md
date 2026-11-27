<img src="docs/readme-border.svg" alt="" width="100%">

<h1 align="center">Grimório BR</h1>

<p align="center">
  Catálogo aberto e sem fins lucrativos de RPGs brasileiros e de Edições publicadas em português.
</p>

<p align="center">
  <a href="https://grimoriobr.com"><strong>grimoriobr.com</strong></a>
  ·
  <a href="CONTRIBUTING.md">Como contribuir</a>
  ·
  <a href="GLOSSARY.md">Glossário</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/c%C3%B3digo-MIT-0e5c45" alt="Código: MIT"> <img src="https://img.shields.io/badge/dados-CC%20BY%204.0-f2b705" alt="Dados: CC BY 4.0"> <img src="https://img.shields.io/badge/feito%20com-Astro-1e4f9c" alt="Feito com Astro">
</p>

---

## O que é

Quem joga, mestra ou pesquisa RPG no Brasil encontra a informação espalhada entre lojas, redes sociais e sites de editoras. O Grimório BR junta tudo num lugar só, neutro e aberto.

Cada página mostra uma **Obra** com todas as suas **Edições** e, para cada Edição, os links de **Onde encontrar**. Dá para navegar por Editora, Pessoa, Sistema, Gênero e década, e buscar com filtros.

## Princípios

- **Função primeiro.** Buscar e consultar rápido vale mais que qualquer efeito.
- **Neutro e aberto.** Nenhuma Editora ou loja é favorecida, e os dados podem ser reusados.
- **Memória não se apaga.** Edições esgotadas e links quebrados continuam registrados.
- **Contribuir sem programar.** Cada Obra é um arquivo de texto que qualquer pessoa consegue editar.
- **Só aponta para fora.** O catálogo guarda informações e links, nunca arquivos de terceiros.

## Contribuir

Você não precisa saber programar. Cada Obra é um arquivo em `catalogo/obras/`, e dá para editar direto pelo site do GitHub e mandar um pull request.

A validação automática confere os dados antes de publicar. O passo a passo completo está no [`CONTRIBUTING.md`](CONTRIBUTING.md), e há modelos prontos para copiar em [`catalogo/modelos/`](catalogo/modelos/).

## Rodar na sua máquina

Precisa do Node (versão em `.nvmrc`) e do [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev
```

| Comando | O que faz |
|---|---|
| `pnpm dev` | Sobe o site em modo de desenvolvimento |
| `pnpm build` | Gera o site em `site/dist` e o índice da busca |
| `pnpm validate` | Valida os dados de `catalogo/` |
| `pnpm test` | Roda os testes |
| `pnpm typecheck` | Confere os tipos do TypeScript |
| `pnpm check-links` | Testa os links de Onde encontrar |

> A busca (`/busca`) só funciona depois de `pnpm build`. Para testar, gere o build e sirva a pasta `site/dist`.

## Como o projeto é organizado

```
catalogo/       os dados: Obras, Editoras, Pessoas e Sistemas em Markdown
reader/         o Leitor do catálogo, que lê e valida os dados
site/           o site em Astro
link-checker/   o robô que verifica os links toda semana
scripts/        comandos de validação e verificação de links
docs/adr/       as decisões de arquitetura
```

O site é estático e publicado no Cloudflare. A busca usa o [Pagefind](https://pagefind.app), sem servidor.

## Licenças

- O **código** está sob a licença [MIT](LICENSE).
- Os **dados** em `catalogo/` estão sob a licença [CC BY 4.0](catalogo/LICENSE).
