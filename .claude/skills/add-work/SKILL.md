---
name: add-work
description: Cadastra uma ou várias Obras no catálogo a partir do nome, pesquisando na web o que faltar. Use quando pedirem para cadastrar, adicionar ou incluir Obras, ou somar uma Edição a uma Obra que já existe.
---

# Cadastrar Obras

Cada dado gravado tem uma **fonte**: uma página que você abriu e que diz aquilo, ou o próprio usuário, quando ele informa o dado. No resumo, o dado do usuário aparece como "informado pelo usuário". O usuário aprova um resumo antes de qualquer arquivo ser gravado. O trabalho termina com os arquivos gravados e `pnpm validate` passando, sem commit.

## 1. Carregar as regras

Leia `CONTRIBUTING.md`, os arquivos de `catalogo/modelos/`, `catalogo/tipos.yml` e `catalogo/generos.yml`. Eles são a única fonte das regras de campo. Pegue a data de hoje com `date +%F`: ela é o `verificado_em` de todo link.

Monte o **inventário** do catálogo:

```sh
grep -H '^titulo:' catalogo/obras/*.md
grep -H '^nome:' catalogo/pessoas/*.md catalogo/editoras/*.md catalogo/sistemas/*.md
```

## 2. Ver se a Obra já existe

Para cada nome pedido, procure no inventário ignorando acento, maiúsculas, pontuação, subtítulo e a palavra "RPG" ("Tormenta 20" é `tormenta20.md`). Procure também no texto inteiro dos arquivos (`grep -ril '<parte do nome>' catalogo/obras/`), porque uma Obra pode ter mudado de nome: "Defensores de Tóquio" aparece no título de `4det.md`, mas é o nome antigo de `3det.md`, e isso só está nas notas. Leia cada candidato inteiro.

- Um candidato que é claramente a mesma Obra: o modo é **somar Edição**, e você só acrescenta Edições ou links ao arquivo existente.
- Nenhum candidato: o modo é **Obra nova**.
- Mais de um candidato, ou dúvida: pergunte ao usuário qual é, mostrando os candidatos, antes de pesquisar essa Obra.

## 3. Pesquisar

- **Uma Obra:** pesquise você mesmo, seguindo `researcher-prompt.md` nesta pasta.
- **Duas ou mais:** dispare um subagente por Obra, todos na mesma mensagem, para rodarem em paralelo. Cada um recebe: o caminho de `researcher-prompt.md` para ler, o nome da Obra, o modo (com o arquivo existente, se houver), o que o usuário já informou, a data de hoje e os dois comandos do inventário para rodar.

O resultado de cada Obra é um **rascunho** no formato de `researcher-prompt.md`.

## 4. Juntar

Junte os rascunhos. Cada Pessoa, Editora ou Sistema citado aponta para um arquivo do inventário ou vira um arquivo novo, criado uma única vez no lote inteiro. Compare cada nome com o inventário e com os nomes novos dos outros rascunhos. Mesmo nome é o mesmo arquivo. Grafia parecida ("Marcelo Cassaro" e `marcelo-cassaro.md`, "J. P. Silva" e "João Paulo Silva") vai para as dúvidas, com a ligação que você propõe.

## 5. Mostrar o resumo e esperar o "ok"

Mostre, por Obra:

- o modo e o nome do arquivo;
- cada campo com o valor e a URL da fonte;
- os arquivos novos de Pessoa, Editora e Sistema;
- as **dúvidas**: dado incerto, dado sem fonte, nome que pode ser de mais de uma Obra, Gênero fora de `generos.yml`.

Faça as perguntas que faltam: campo obrigatório sem fonte, qual Obra é quando o nome é ambíguo, se um Gênero novo entra. Pare aqui até o usuário aprovar.

- Ele respondeu um campo: o dado entra como "informado pelo usuário".
- Ele não sabe um campo obrigatório: a Obra inteira fica de fora e vai para o relatório.
- Ele escolheu uma das opções de um nome ambíguo: volte ao passo 3 só para essa Obra e mostre o resumo dela.

Depois de qualquer correção, mostre de novo o que mudou e espere outro "ok".

## 6. Gravar e validar

Grave exatamente o que foi aprovado, partindo dos modelos. Campo sem fonte fica de fora. No modo somar Edição, acrescente só as Edições e os links novos no fim das listas, e deixe o resto do arquivo como está.

Rode `pnpm validate` e leia cada erro:

- Erro de forma (recuo, aspas no ISBN, grafia de campo) num arquivo desta execução: corrija e rode de novo.
- Erro que pede outro valor (Gênero que não existe, campo obrigatório faltando): pergunte ao usuário.
- Erro em arquivo que esta execução não tocou: deixe como está e cite no relatório.

O passo termina quando os arquivos desta execução não aparecem em nenhum erro.

## 7. Relatar

Liste os arquivos criados e alterados, e o que ficou de fora por falta de fonte. Os arquivos ficam sem commit, para o usuário revisar.
