# Como contribuir com o Grimório BR

O Grimório BR é um catálogo aberto de RPGs brasileiros. Ele só aponta para fora: guarda informações e links, nunca arquivos.

Você não precisa saber programar para contribuir. Cada Obra é um arquivo de texto, e você edita esse arquivo direto pelo site do GitHub.

## O que entra no catálogo

- Obras brasileiras que tenham ao menos uma Edição em português.
- Links para onde encontrar cada Edição: lojas, sites de editoras, páginas gratuitas e acervos.

## O que não entra

- PDFs, imagens de capa ou qualquer arquivo de terceiros.
- Links para cópias não autorizadas.
- Obras sem nenhuma Edição em português.
- Obras criadas fora do Brasil, mesmo que tenham tradução em português.

## As palavras que usamos

| Termo | O que é |
|---|---|
| **Obra** | Um livro de RPG como criação: o livro básico de um jogo, um suplemento, uma aventura. |
| **Edição** | Uma publicação concreta de uma Obra, com ano, Editora e idioma. Uma Obra pode ter várias. |
| **Onde encontrar** | Um link externo de uma Edição. |
| **Modalidade** | O jeito de acessar a Edição por um link: `loja`, `editora`, `gratuito` ou `acervo`. |
| **Tipo** | A classe da Obra: livro básico, suplemento, aventura… A lista fica em `catalogo/tipos.yml`. |
| **Gênero** | A ambientação ou o tema da Obra: fantasia, folclore brasileiro, horror… Uma Obra pode ter vários. A lista fica em `catalogo/generos.yml`. |
| **Sistema** | O conjunto de regras que a Obra usa. |
| **Editora** | Quem publica uma Edição. |
| **Pessoa** | Alguém que participa de Obras como **Autor**. |

O glossário completo está em [`GLOSSARY.md`](GLOSSARY.md).

## Onde ficam os arquivos

```
catalogo/
├── obras/       uma Obra por arquivo, com as suas Edições dentro
├── editoras/    uma Editora por arquivo
├── pessoas/     uma Pessoa por arquivo
├── sistemas/    um Sistema por arquivo
├── tipos.yml    a lista de Tipos aceitos
├── generos.yml  a lista de Gêneros aceitos
├── modelos/     modelos para copiar
└── LICENSE      a licença dos dados (CC BY 4.0)
```

## O nome do arquivo

O nome do arquivo vira o endereço da página e **nunca muda** depois de publicado. Use só letras minúsculas sem acento, números e hífens, sem hífen no começo, no fim ou repetido:

- ✅ `lamina-de-cobre.md`
- ❌ `Lâmina de Cobre.md`

Para citar uma Editora, Pessoa ou Sistema dentro de uma Obra, use o nome do arquivo dela, sem o `.md`. Por exemplo, `editora: dragao-de-papel` aponta para `catalogo/editoras/dragao-de-papel.md`.

## Cadastrar uma Obra

1. Confira na busca do site se a Obra já existe. Se existir, veja [Adicionar uma Edição](#adicionar-uma-edição).
2. Confira se a Editora, as Pessoas e o Sistema já existem em `catalogo/`. Se faltar algum, cadastre antes. Veja [Cadastrar uma Editora, Pessoa ou Sistema](#cadastrar-uma-editora-pessoa-ou-sistema).
3. No GitHub, abra a pasta `catalogo/obras/` e clique em **Add file → Create new file**.
4. Dê o nome do arquivo, por exemplo `lamina-de-cobre.md`.
5. Copie o conteúdo de [`catalogo/modelos/obra.md`](catalogo/modelos/obra.md) e troque os valores.
6. Clique em **Commit changes**. Se o GitHub perguntar, escolha **Create a new branch and start a pull request**. Se você não faz parte do projeto, o botão se chama **Propose changes**: o GitHub cria uma cópia do repositório para você (um *fork*) e abre o pull request a partir dela.

### Os campos da Obra

| Campo | Obrigatório | Exemplo | Observação |
|---|---|---|---|
| `titulo` | sim | `Lâmina de Cobre` | |
| `tipo` | sim | `livro-basico` | Um dos valores de `catalogo/tipos.yml`. |
| `sistema` | sim | `regras-de-cobre` | O nome do arquivo em `catalogo/sistemas/`. |
| `autores` | sim | `[ana-lima, bruno-reis]` | Ao menos uma Pessoa. |
| `generos` | não | `[fantasia, folclore-brasileiro]` | Valores de `catalogo/generos.yml`. Falta um Gênero? Proponha no mesmo pull request, acrescentando-o ao arquivo. |
| `edicoes` | sim | | Ao menos uma Edição, e ao menos uma delas em português. |

O texto depois do segundo `---` são as **notas** da Obra. Ele é opcional.

### Os campos de cada Edição

| Campo | Obrigatório | Exemplo | Observação |
|---|---|---|---|
| `ano` | sim | `1995` | |
| `lancamento` | não | `2026-07-16` | O dia em que a Edição saiu, no formato AAAA-MM-DD. Se só achar o mês, use AAAA-MM (`2026-07`). Se só achar o ano, deixe o campo de fora: o `ano` já basta. O ano precisa ser igual ao do campo `ano`. Não use junto com `em_financiamento: true`. É o que ordena os "Lançamentos recentes" da tela inicial. |
| `idioma` | sim | `pt-BR` | Para português, use um código que comece com `pt`, como `pt-BR` ou `pt-PT`. |
| `editora` | sim | `dragao-de-papel` | O nome do arquivo em `catalogo/editoras/`. |
| `numero` | não | `2` | O número da edição: `2` para "2ª edição". Começa em 1. |
| `isbn` | não | `978-85-7522-123-4` | 10 ou 13 dígitos; o de 10 pode terminar em `X`. Use hífens entre os dígitos ou escreva entre aspas (`"9788575221234"`): sem isso, o zero do começo se perde. |
| `notas` | não | `Revisada e ampliada.` | Um comentário curto sobre esta Edição. |
| `em_financiamento` | não | `true` | Use quando a Edição está numa campanha de financiamento coletivo que ainda não entregou o livro. O `ano` é o ano da campanha. Quando o livro sair, apague este campo, o `fim_campanha` e o `entrega_prevista`, e troque o `ano` pelo ano em que ele saiu. |
| `fim_campanha` | não | `2027-01-12` | O dia em que a campanha para de aceitar apoios, no formato AAAA-MM-DD. Só vale junto com `em_financiamento: true`. Enquanto a data não passa, a Obra aparece na tela inicial, em "Campanhas perto de fechar". |
| `entrega_prevista` | não | `2027-03` | O mês em que a campanha promete entregar o livro, no formato AAAA-MM. Só vale junto com `em_financiamento: true`. O verificador de links só lista a Edição depois que esse mês passar. Sem o campo, ela aparece toda semana. |
| `onde_encontrar` | não | | Os links da Edição. Se você não achar nenhum, deixe o campo de fora: a Edição aparece como sem link disponível. |

### Os campos de cada link de Onde encontrar

| Campo | Obrigatório | Exemplo | Observação |
|---|---|---|---|
| `url` | sim | `https://loja.exemplo/lamina` | Precisa começar com `https://` ou `http://`. |
| `modalidade` | sim | `loja` | `loja`, `editora`, `gratuito` ou `acervo`. |
| `verificado_em` | sim | `2026-11-25` | A data em que você abriu o link, no formato `AAAA-MM-DD`. |
| `estado` | sim | `ok` | `ok` ou `quebrado`. |
| `notas` | não | `Só PDF` | Poucas palavras que aparecem no título do link. Use quando a Edição tem dois links da mesma modalidade no mesmo site, para dizer o que muda entre eles. |

## Adicionar uma Edição

Uma Edição nova de uma Obra que já existe **não** ganha um arquivo novo. Abra o arquivo da Obra, clique no lápis (**Edit**) e acrescente a Edição na lista `edicoes`, com o mesmo recuo das outras:

```yaml
edicoes:
  - ano: 1995
    idioma: pt-BR
    editora: dragao-de-papel
    onde_encontrar:
      - url: https://acervo.exemplo/lamina-1995
        modalidade: acervo
        verificado_em: 2026-11-25
        estado: ok
  - ano: 2015
    idioma: pt-BR
    editora: casa-do-dado
    onde_encontrar:
      - url: https://loja.exemplo/lamina-2015
        modalidade: loja
        verificado_em: 2026-11-25
        estado: ok
```

Nunca apague uma Edição esgotada. Se o link parou de funcionar, troque o `estado` para `quebrado` ou coloque um link novo. O catálogo também é memória.

## Cadastrar uma Editora, Pessoa ou Sistema

Crie um arquivo na pasta certa, partindo do modelo:

| Para cadastrar | Pasta | Modelo |
|---|---|---|
| Editora | `catalogo/editoras/` | [`catalogo/modelos/editora.md`](catalogo/modelos/editora.md) |
| Pessoa | `catalogo/pessoas/` | [`catalogo/modelos/pessoa.md`](catalogo/modelos/pessoa.md) |
| Sistema | `catalogo/sistemas/` | [`catalogo/modelos/sistema.md`](catalogo/modelos/sistema.md) |

O único campo obrigatório é `nome`. O campo `fonte` é opcional: é o link de onde vieram as informações das notas, como uma página da Wikipédia. No site, ele aparece como "Fonte: Wikipédia". O texto depois do segundo `---` são as notas, e elas são opcionais.

### Redes e sites

Editoras e Pessoas podem ter o campo opcional `redes`, com os links para os perfis e sites delas. Eles aparecem na página, para quem quiser seguir. Sistemas não têm redes.

| Campo | Obrigatório | Exemplo | Observação |
|---|---|---|---|
| `rede` | sim | `Instagram` | O nome que aparece no site. Pode ser uma rede, `Site`, `Loja`, `Newsletter`… |
| `url` | sim | `https://instagram.com/exemplo` | Precisa começar com `https://` ou `http://`. |

```yaml
redes:
  - rede: Instagram
    url: https://instagram.com/exemplo
  - rede: YouTube
    url: https://youtube.com/@exemplo
```

Só perfis públicos usados para o trabalho. Nada de perfil pessoal ou privado.

Antes de criar, procure na pasta se já existe. Uma Pessoa tem um arquivo só, mesmo que seja Autor de várias Obras.

## Quando a validação recusa

Todo pull request passa por uma validação automática. Se algo estiver errado, o pull request ganha um ❌ no check **Validação**. Clique em **Details** ao lado dele, ou abra a aba **Checks**, para ver as mensagens. Elas seguem sempre o mesmo formato:

```
catalogo/obras/lamina-de-cobre.md → tipo: Tipo 'supl.' não existe. Aceitos: livro-basico, suplemento, aventura, cenario, fanzine.
```

Leia assim: **arquivo → campo: o que está errado**. Os campos dentro de listas aparecem com a posição, contando do zero. Por exemplo, `edicoes[1].onde_encontrar[0].url` é a URL do primeiro link da segunda Edição.

As recusas mais comuns:

| Mensagem | O que fazer |
|---|---|
| `Campo obrigatório.` | Preencha o campo indicado. |
| `Campo 'x' não existe. Confira a grafia.` | O nome do campo está errado (por exemplo, `titlo` em vez de `titulo`) ou o campo não faz parte do catálogo. |
| `Gênero 'x' não existe. Aceitos: …` | Use um dos Gêneros listados, ou acrescente o novo em `catalogo/generos.yml`. |
| `ISBN inválido: …` | Confira os dígitos: são 10 ou 13, e só hífens podem separar, sempre entre dois dígitos. |
| `Escreva o ISBN com hífens ou entre aspas.` | Escreva `978-85-7522-123-4` ou `"9788575221234"`. |
| `Há Gênero repetido na lista.` | Tire o Gênero que aparece duas vezes em `generos`. |
| `O número da edição começa em 1.` | Use `1` para a primeira edição, `2` para a segunda, e assim por diante. |
| `Valor 'x' não aceito. Aceitos: …` | Use um dos valores listados. Atenção às maiúsculas: é `loja`, não `Loja`. |
| `Formato inválido: esperado …` | Links começam com `https://`. Datas são `AAAA-MM-DD`, como `2026-11-25`. |
| `Tipo de valor errado: esperado …` | Por exemplo, o `ano` precisa ser um número, sem aspas. |
| `Tipo 'x' não existe.` | Use um dos valores listados na mensagem. |
| `Editora 'x' não existe. Confira a grafia ou cadastre em editoras/x.md.` | Corrija o nome. Se a Editora for nova, cadastre-a. O mesmo vale para Pessoa e Sistema. |
| `A Obra precisa de ao menos uma Edição em português.` | O catálogo só aceita Obras com Edição em português. |
| `A Obra precisa de ao menos um Autor.` | Preencha `autores` com ao menos uma Pessoa. |
| `Use só letras minúsculas sem acento, números e hífens.` | Renomeie o arquivo. |
| `O bloco entre --- não é YAML válido` | Confira o recuo e os dois-pontos. Copiar o modelo de novo ajuda. |

Corrija no mesmo pull request: a validação roda de novo a cada alteração.

### Validar no seu computador (opcional)

Se você tem o projeto na sua máquina, com Node e pnpm:

```sh
pnpm install
pnpm validate
```

## Licença

Ao contribuir, você concorda com as licenças do projeto:

- **Dados** (tudo em `catalogo/`): [Creative Commons Atribuição 4.0 Internacional (CC BY 4.0)](catalogo/LICENSE). Qualquer pessoa pode reusar os dados, desde que cite o Grimório BR.
- **Código** (todo o resto): [MIT](LICENSE).
