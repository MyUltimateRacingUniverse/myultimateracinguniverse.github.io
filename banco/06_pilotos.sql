-- Estatísticas por piloto (página "Estatísticas dos pilotos") e ordem pelo número de inscrição.
BEGIN;

-- pontos; desempate da F1 (mais 1º, depois mais 2º...); sem diferença nenhuma, o número de inscrição
CREATE OR REPLACE VIEW v_mundial_pilotos WITH (security_invoker = true) AS
SELECT i.ano, p.nome AS piloto, i.id AS inscricao_id,
       coalesce(round(sum(r.pontos), 2), 0) AS pontos,
       count(*) FILTER (WHERE r.posicao = 1)  AS vitorias,
       count(*) FILTER (WHERE r.posicao <= 3) AS podios,
       count(*) FILTER (WHERE r.largou)       AS corridas,
       row_number() OVER (PARTITION BY i.ano ORDER BY coalesce(sum(r.pontos), 0) DESC,
           coalesce(array_agg(r.posicao ORDER BY r.posicao) FILTER (WHERE r.posicao IS NOT NULL), '{}') || 999999,
           split_part(i.numero, '/', 1)::int, i.ordem, p.nome) AS posicao
FROM inscricoes i
JOIN pilotos p ON p.id = i.piloto_id
LEFT JOIN v_resultados r ON r.inscricao_id = i.id
GROUP BY i.ano, p.nome, i.id;

-- país das equipes que ainda não tinham (bandeiras da aba Drivers Stats)
UPDATE equipes SET pais = 'ita' WHERE nome IN ('Alfa Romeo', 'Lancia', 'Scuderia Ambrosiana', 'Scuderia Guastalla', 'Scuderia Milano', 'Enrico Plate');
UPDATE equipes SET pais = 'gbr' WHERE nome IN ('Alta', 'Bob Gerard', 'ERA', 'Frazer Nash', 'Stirling Moss Ltd.');
UPDATE equipes SET pais = 'fra' WHERE nome IN ('Ecurie Rosier', 'Simca-Gordini', 'Talbot Lago', 'Ecurie Pilette');
UPDATE equipes SET pais = 'bel' WHERE nome IN ('Ecurie Belge', 'Ecurie Francorchamps');
UPDATE equipes SET pais = 'sui' WHERE nome IN ('Ecurie Espadon', 'Ottorino Volonterio');
UPDATE equipes SET pais = 'usa' WHERE nome IN ('Deidt', 'Kurtis-Kraft', 'Lesovsky');
UPDATE equipes SET pais = 'uru' WHERE nome IN ('Alberto Uría');

-- uma linha por piloto em cada temporada
CREATE VIEW v_piloto_temporada WITH (security_invoker = true) AS
SELECT i.ano, i.piloto_id, p.nome AS piloto, i.id AS inscricao_id,
       -- posição no campeonato (vazia enquanto a temporada não começa)
       CASE WHEN EXISTS (SELECT 1 FROM v_resultados x WHERE x.ano = i.ano) THEN m.posicao END AS posicao,
       count(r.corrida_id)                            AS inscricoes,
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

-- totais da carreira
CREATE VIEW v_carreira_pilotos WITH (security_invoker = true) AS
SELECT t.piloto_id, t.piloto,
       sum(t.inscricoes) AS inscricoes, sum(t.largadas) AS largadas, sum(t.pontos) AS pontos,
       round(sum(t.pontos) / nullif(sum(t.largadas), 0), 2) AS media_pontos,
       sum(t.vitorias) AS vitorias, sum(t.podios) AS podios, sum(t.pontuadas) AS pontuadas,
       sum(t.poles) AS poles, sum(t.voltas_rapidas) AS voltas_rapidas, sum(t.completadas) AS completadas,
       round(100.0 * sum(t.largadas) / nullif(sum(t.inscricoes), 0), 2)  AS pct_largadas,
       round(100.0 * sum(t.completadas) / nullif(sum(t.largadas), 0), 2) AS pct_completadas,
       (SELECT count(DISTINCT r.equipe_id) FROM v_resultados r
         WHERE r.piloto_id = t.piloto_id AND r.largou) AS equipes,
       (SELECT array[r.ano::text, r.gp] FROM v_resultados r
         WHERE r.piloto_id = t.piloto_id AND r.largou ORDER BY r.ano, r.rodada LIMIT 1) AS estreia
FROM v_piloto_temporada t
GROUP BY t.piloto_id, t.piloto;

-- acrescenta as carreiras ao que o site lê
ALTER FUNCTION exportar_site() RENAME TO exportar_base;
CREATE FUNCTION exportar_site() RETURNS json LANGUAGE sql STABLE SET search_path = public AS $$
SELECT (exportar_base()::jsonb || jsonb_build_object('carreiras', (
  SELECT jsonb_agg(to_jsonb(c) - 'piloto_id' || jsonb_build_object('temporadas', (
      SELECT jsonb_agg(jsonb_build_object(
               'ano', t.ano, 'posicao', t.posicao, 'inscricoes', t.inscricoes, 'largadas', t.largadas,
               'pontos', t.pontos, 'vitorias', t.vitorias, 'podios', t.podios, 'pontuadas', t.pontuadas,
               'poles', t.poles, 'voltas_rapidas', t.voltas_rapidas, 'completadas', t.completadas,
               'equipes', (SELECT jsonb_agg(jsonb_build_array(coalesce(ie.nome_exibido, e.nome), e.pais) ORDER BY ie.ordem)
                             FROM inscricao_equipes ie JOIN equipes e ON e.id = ie.equipe_id
                            WHERE ie.inscricao_id = t.inscricao_id)) ORDER BY t.ano)
        FROM v_piloto_temporada t WHERE t.piloto_id = c.piloto_id)) ORDER BY c.piloto)
  FROM v_carreira_pilotos c)))::json
$$;

COMMIT;
