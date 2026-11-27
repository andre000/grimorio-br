Status: needs-triage

# Cópia de links quebrados

O que eu quero: quando um link de Onde encontrar quebra, mostrar ao lado um link para a cópia guardada no Wayback Machine (archive.org).

Como funcionaria:
1. O robô de links (`link-checker/`) já marca os links quebrados toda semana.
2. Para cada link quebrado, ele pergunta à API do Wayback se existe uma cópia guardada.
3. Se existir, o site mostra "ver cópia arquivada" ao lado do link quebrado.
4. Opcional: enquanto o link funciona, o robô pede ao Wayback para guardar uma cópia, para ela já existir quando o link morrer.

Por quê: guarda a memória de Edições esgotadas e de Editoras que fecharam (história 17 do `catalogo-v1/spec.md`), sem o catálogo hospedar nenhum arquivo.
