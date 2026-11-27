# Redes sociais de Editoras e Pessoas

## Por quê

Ajudar quem visita o catálogo a achar e seguir quem faz os jogos: as Editoras e as Pessoas, principalmente autores independentes.

## Objetivos

- Uma Editora ou Pessoa pode listar links para os seus perfis e sites.
- Os links aparecem bem à vista na página dela, logo abaixo do nome e das notas.

## Fora do escopo

- Sistemas e Obras não ganham redes.
- Sem ícones nem logos de rede social (`PRODUCT.md`: nada de marcas de terceiros).
- Sem verificação automática dos links: Instagram e X bloqueiam robôs e gerariam alarme falso.

## Anti-objetivos

- Expor perfis pessoais e privados. Só entram perfis públicos usados para o trabalho.
- Favorecer alguém: os links aparecem na ordem do arquivo, todos com o mesmo peso.

## Abordagens

- **A. Só a lista de URLs.** O site deduz o nome da rede pelo endereço. É mais simples para o voluntário, mas não deixa escolher o rótulo.
- **B. Nome e URL em cada item.** Quem contribui escreve o rótulo (ex.: "Instagram", "Loja", "Newsletter"). Dá um pouco mais de trabalho e o rótulo pode ter erro de digitação. **Escolhida pelo André.**

## Formato dos dados

Em `catalogo/editoras/*.md` e `catalogo/pessoas/*.md`, campo opcional `redes`:

```yaml
---
nome: Jorge Valpaços
redes:
  - rede: Instagram
    url: https://instagram.com/exemplo
  - rede: YouTube
    url: https://youtube.com/@exemplo
---
```

- `rede`: texto livre, não vazio.
- `url`: começa com `http://` ou `https://`.
- Nenhum outro campo dentro do item.
- Em `catalogo/sistemas/*.md`, `redes` é recusado.

## No site

- O componente `EntryHeader` mostra uma lista de links logo depois das notas e antes da linha "Fonte", com o texto do `rede` e um link externo (`rel="noopener external"`).
- Nada aparece quando a lista está vazia ou ausente.

## Documentação

- `CONTRIBUTING.md`: o campo novo, a regra de só perfis públicos de trabalho e o lembrete de que Sistemas não têm redes.
- Modelos `catalogo/modelos/editora.md` e `pessoa.md` ganham o exemplo.

## Decisões do builder (chamadas minhas)

- Nome no código: `socialLinks: { name: string; url: string }[]`, sempre presente (lista vazia quando não há).
- Visual dos links: segue os estilos já usados no projeto (tokens de `tokens.css`), quebrando linha no celular.
