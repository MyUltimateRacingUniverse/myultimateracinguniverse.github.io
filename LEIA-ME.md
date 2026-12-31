# Site MyUltimateRacingUniverse

## Como o site é atualizado
As mudanças são pedidas ao Claude, na conversa do projeto, e enviadas direto para
este repositório. Depois de 1 ou 2 minutos, aperte Ctrl+F5 em
https://myultimateracinguniverse.github.io/ e confira a versão no rodapé.
Não envie as planilhas para o repositório: ele é público.

## Arquivos
- index.html ........ a estrutura da página (uma só; o menu troca as tabelas)
- css/estilo.css .... cores e aparência
- js/dados.js ....... dados das listas
- js/temporadas.js .. resultados de cada temporada
- js/circuitos.js ... vencedores por pista e recordes de circuitos
- js/pistas.js ...... monta essas duas páginas
- js/equipes.js ..... vencedores por equipe (calculado das temporadas)
- js/temporada.js ... monta a página Temporadas
- js/site.js ........ monta as tabelas (raramente precisa mexer)
- img/bandeiras ..... bandeiras
- img/equipes ....... logos

## Dados
Os arquivos `js/dados.js`, `js/temporadas.js`, `js/circuitos.js` e `js/carreiras.js` são gerados a partir do banco de dados. Veja `banco/LEIA-ME.md`.
