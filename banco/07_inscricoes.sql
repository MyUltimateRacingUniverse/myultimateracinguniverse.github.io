-- Inscrição vale para todas as corridas da temporada; correções de nome e bandeira.
BEGIN;

UPDATE pilotos SET nome = 'Olivier Gendebien' WHERE nome = 'Olivier Genderbien';
UPDATE equipes SET pais = 'bel' WHERE nome = 'Ecurie Pilette';

CREATE OR REPLACE VIEW v_piloto_temporada WITH (security_invoker = true) AS
SELECT i.ano, i.piloto_id, p.nome AS piloto, i.id AS inscricao_id,
       CASE WHEN EXISTS (SELECT 1 FROM v_resultados x WHERE x.ano = i.ano) THEN m.posicao END AS posicao,
       -- todas as corridas já disputadas no ano, mesmo as que o piloto não largou
       (SELECT count(DISTINCT x.corrida_id) FROM v_resultados x WHERE x.ano = i.ano) AS inscricoes,
       count(*) FILTER (WHERE r.largou)               AS largadas,
       coalesce(round(sum(r.pontos), 2), 0)           AS pontos,
       count(*) FILTER (WHERE r.posicao = 1)          AS vitorias,
       count(*) FILTER (WHERE r.posicao <= 3)         AS podios,
       count(*) FILTER (WHERE r.pontos > 0)           AS pontuadas,
       count(*) FILTER (WHERE r.pole)                 AS poles,
       count(*) FILTER (WHERE r.volta_rapida)         AS voltas_rapidas,
       count(*) FILTER (WHERE r.posicao IS NOT NULL)  AS completadas
FROM inscricoes i
JOIN pilotos p ON p.id = i.piloto_id
JOIN v_mundial_pilotos m ON m.inscricao_id = i.id
LEFT JOIN v_resultados r ON r.inscricao_id = i.id
GROUP BY i.ano, i.piloto_id, p.nome, i.id, m.posicao;

COMMIT;
