# Banco de dados do MyUltimateRacingUniverse (PostgreSQL)

## Arquivos (rodar nesta ordem, num banco vazio)
1. `01_estrutura.sql`: cria as tabelas.
2. `02_dados.sql`: carga inicial (1950 a 1962).
3. `03_consultas.sql`: consultas prontas (views) e a função `registrar_resultado`.
4. `04_seguranca.sql`: só no Supabase. Visitante apenas lê; não altera nada.
5. `05_migracao_site.sql`: o que faltava para o site sair inteiro do banco.
6. `06_pilotos.sql`: estatísticas por piloto (`v_piloto_temporada`, `v_carreira_pilotos`) e ordem dos inscritos pelo número.
7. `07_inscricoes.sql`: inscrição conta em todas as corridas da temporada.
8. `08_rankings.sql`: rankings de pontos e recordes por temporada.

O projeto `muru` no Supabase já está com os oito aplicados.

## O banco é a fonte do site
`js/dados.js`, `js/temporadas.js`, `js/circuitos.js`, `js/carreiras.js` e `js/rankings.js` são **gerados**. Não edite à mão.

A cada corrida ou correção:
1. Lançar no banco (`registrar_resultado`).
   Depois da última corrida do ano: `UPDATE temporadas SET situacao = 'encerrada' WHERE ano = ...;` (só aí valem título e campeão).
2. `SELECT exportar_site();` e salvar o resultado num arquivo.
3. `python3 banco/gerar_site.py arquivo`
4. Testar, trocar a versão no `index.html` e publicar.

Editar algo direto no Supabase não muda o site sozinho: peça ao Claude para atualizar o site.

## Como criar no Supabase
1. Crie uma conta em https://supabase.com e um projeto novo (região South America, São Paulo).
2. Guarde a senha do banco. Não coloque essa senha em nenhum arquivo deste repositório nem no chat.
3. Abra **SQL Editor**, cole o conteúdo de cada arquivo, na ordem, e clique em **Run**.
4. Em **Table Editor** você vê e edita as tabelas como numa planilha.

## A ideia principal
Você lança só o resultado de cada corrida (tabela `resultados`).
Pontos, campeões, vitórias, hat-tricks e o mundial de construtores são calculados.

## Tabelas
| Tabela | O que guarda |
|---|---|
| pilotos, equipes, motores, paises | cadastros |
| circuitos, previsoes | pistas e anos previstos |
| tracados, recorde_pilotos | recordes de volta (tempo em segundos: 1:25.550 = 85.550) |
| gps, corridas | cada GP de cada ano e o circuito usado |
| temporadas, pontos_posicao | situação do ano e sistema de pontuação |
| inscricoes, inscricao_equipes, inscricoes_construtores | quem corre em cada ano |
| resultados | posição, abandono, pole e volta mais rápida |

## Lançar um resultado
    SELECT registrar_resultado(1960, 1, 'Jack Brabham', 1, pole => true);
    SELECT registrar_resultado(1960, 1, 'Stirling Moss', 2, volta_rapida => true);
    SELECT registrar_resultado(1960, 1, 'Phil Hill', NULL, abandonou => true);

Ano, rodada, piloto, posição. Lançar de novo o mesmo piloto corrige o anterior.
Ao terminar a temporada (só então aparece o campeão):

    UPDATE temporadas SET situacao = 'encerrada' WHERE ano = 1960;

## Consultar
    SELECT * FROM v_mundial_pilotos WHERE ano = 1959 ORDER BY posicao;
    SELECT * FROM v_mundial_construtores WHERE ano = 1959 ORDER BY posicao;
    SELECT * FROM v_vitorias_pilotos ORDER BY vitorias DESC;
    SELECT * FROM v_vencedores_por_equipe WHERE equipe = 'Ferrari' ORDER BY vitorias DESC;
    SELECT * FROM v_vencedores_por_circuito WHERE circuito = 'Monza' ORDER BY ano;
    SELECT * FROM v_recordes;

## Regras usadas
- Desempate como na F1: mais vitórias, depois mais 2º lugares, 3º, e assim por diante.
- Motores como na vida real (coluna `inscricao_equipes.motor_id`).
- Chico Landi, 1954: Lancia até o GP da Alemanha; Cooper da Suíça em diante.

## Fora do banco
Os textos das páginas, o visual, as imagens (logos e bandeiras) continuam nos arquivos do site.
