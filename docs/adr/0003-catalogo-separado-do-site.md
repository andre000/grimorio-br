# Os dados ficam em catalogo/, fora do código do site

Quem contribui cadastrando Obras não deve precisar entender o código. Por isso os dados (Obras, Editoras, Pessoas, Sistemas e Tipos) ficam em `catalogo/`, e o código Astro fica em `site/`, que lê essa pasta. Colocar os dados dentro de `site/src/content/` seria o padrão do Astro, mas misturaria conteúdo da comunidade com código.
