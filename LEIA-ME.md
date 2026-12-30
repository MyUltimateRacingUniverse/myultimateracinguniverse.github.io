# Site MyUltimateRacingUniverse

## Abrir no seu computador
1. Extraia o zip.
2. No VS Code: Arquivo > Abrir Pasta > escolha a pasta `muru-site`.
3. Dê dois cliques no `index.html` para abrir no navegador (não precisa de servidor).
   Opcional: a extensão "Live Server" atualiza a página sozinha quando você salva.

## Arquivos
- index.html ........ a estrutura da página (uma só; o menu troca as tabelas)
- css/estilo.css .... cores e aparência
- js/dados.js ....... TODOS os dados. É aqui que você atualiza
- js/temporadas.js .. resultados de cada temporada (ainda não editável pela aba Editar)
- js/temporada.js ... monta a página Temporadas
- js/site.js ........ monta as tabelas (raramente precisa mexer)
- img/bandeiras ..... bandeiras
- img/equipes ....... logos

## Atualizar depois de uma corrida
Pelo site: abra a aba "Editar", escolha a lista, mude os valores, clique em
"Baixar dados.js" e substitua o arquivo `js/dados.js` pelo baixado (confira se o
nome não virou `dados (1).js`). Se o site estiver publicado, envie o arquivo novo para a pasta `js` no GitHub.

Ou à mão: edite `js/dados.js` e salve. Exemplo:
    {"piloto": "Stirling Moss", "vitorias": 15, "corridas": 78, ...}
Porcentagens e médias são calculadas sozinhas. As listas são independentes:
uma vitória nova precisa ser somada em cada lista onde ela conta.

- Piloto novo: inclua em `pilotos` (nome -> bandeira), escrito sempre igual.
- Aposentadoria: apague o nome de `ativos`; o destaque some em todas as listas.
- Logo: coloque um PNG em img/equipes com o nome do campo `logo`
  (ex.: deidt.png). Para trocar uma logo, substitua o arquivo.
- Bandeira nova: PNG em img/bandeiras (ex.: jpn.png) e o nome em `paises`.

## Publicar na internet e atualizar só recarregando a página (GitHub Pages)
1. Crie uma conta em https://github.com
2. Crie um repositório PÚBLICO chamado `muru-site`, marcando "Add a README file".
3. "Add file" > "Upload files": arraste o CONTEÚDO da pasta muru-site
   (o index.html precisa ficar na raiz) e clique em "Commit changes".
4. Settings > Pages > "Deploy from a branch", branch `main`, pasta `/ (root)`, Save.
5. Aguarde alguns minutos e abra https://SEU-USUARIO.github.io/muru-site/
6. No Claude, conecte o GitHub:
   https://claude.ai/customize/connectors/integration-github
7. Instale o app do Claude no GitHub (https://github.com/apps/claude),
   escolhendo apenas o repositório `muru-site`.
8. Avise o Claude no chat do projeto, informando `SEU-USUARIO/muru-site`.

Depois disso, o repositório é a versão oficial do site. Após cada atualização,
espere 1 ou 2 minutos, aperte Ctrl+F5 e confira a versão no rodapé.
Não envie as planilhas para o repositório: ele é público.
