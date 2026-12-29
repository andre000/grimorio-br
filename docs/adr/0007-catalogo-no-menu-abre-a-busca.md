# "Catálogo" no menu abre a busca

O link "Catálogo" do topo levava para `/obras/` desde a revisão de SEO de 27/11/2026, para dar ao Google um caminho até a lista completa. Mas quem clica ali quer procurar, e a lista não tem filtros. Decidimos que ele leva para `/busca/`, que já abre com as obras e os filtros.

A página `/obras/` continua existindo para o Google e para quem está sem JavaScript. Por isso os links para ela na home e no rodapé precisam ficar: `/busca/` tem `noindex` e não a substitui.
