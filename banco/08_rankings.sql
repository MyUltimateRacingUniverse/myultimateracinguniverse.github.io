-- Rankings de pontos (pilotos e equipes) e recordes de pontos por temporada.
BEGIN;

CREATE VIEW v_ranking_pilotos WITH (security_invoker = true) AS
SELECT p.nome AS piloto, p.pais,
       coalesce(round(sum(r.pontos), 2), 0) AS pontos,
       count(DISTINCT r.ano) FILTER (WHERE r.largou) AS temporadas,
       -- empate em pontos: como na F1 (mais 1º, depois mais 2º...)
       row_number() OVER (ORDER BY coalesce(round(sum(r.pontos), 2), 0) DESC,
           coalesce(array_agg(r.posicao ORDER BY r.posicao) FILTER (WHERE r.posicao IS NOT NULL), '{}') || 999999,
           p.nome) AS posicao
FROM pilotos p
JOIN inscricoes i ON i.piloto_id = p.id
LEFT JOIN v_resultados r ON r.inscricao_id = i.id
GROUP BY p.id, p.nome, p.pais;

-- soma dos pontos de todos os pilotos de cada equipe
CREATE VIEW v_ranking_equipes WITH (security_invoker = true) AS
SELECT e.nome AS equipe, e.pais,
       coalesce(round(sum(r.pontos), 2), 0) AS pontos,
       count(DISTINCT r.ano) FILTER (WHERE r.largou) AS temporadas,
       row_number() OVER (ORDER BY coalesce(round(sum(r.pontos), 2), 0) DESC,
           coalesce(array_agg(r.posicao ORDER BY r.posicao) FILTER (WHERE r.posicao IS NOT NULL), '{}') || 999999,
           e.nome) AS posicao
FROM equipes e
LEFT JOIN v_resultados r ON r.equipe_id = e.id
WHERE EXISTS (SELECT 1 FROM inscricao_equipes ie WHERE ie.equipe_id = e.id)
GROUP BY e.id, e.nome, e.pais;

-- corridas de cada temporada com inscritos e o máximo de pontos possível
CREATE VIEW v_pontos_maximos WITH (security_invoker = true) AS
SELECT t.ano, t.situacao = 'encerrada' AS encerrada,
       c.corridas,
       c.corridas * (p.primeiro + t.pontos_volta_rapida)             AS maximo_piloto,
       c.corridas * (p.primeiro + p.segundo + t.pontos_volta_rapida) AS maximo_equipe,
       c.corridas * p.primeiro                                       AS maximo_construtor
FROM temporadas t
JOIN (SELECT ano, count(*) AS corridas FROM corridas GROUP BY ano) c ON c.ano = t.ano
JOIN (SELECT ano, max(pontos) FILTER (WHERE posicao = 1) AS primeiro,
             max(pontos) FILTER (WHERE posicao = 2) AS segundo
        FROM pontos_posicao GROUP BY ano) p ON p.ano = t.ano
WHERE EXISTS (SELECT 1 FROM inscricoes i WHERE i.ano = t.ano);

-- melhor piloto de cada temporada (vazio enquanto não houver corrida)
CREATE VIEW v_recorde_pontos_pilotos WITH (security_invoker = true) AS
SELECT x.ano, b.piloto, b.pais, b.equipe, b.pontos,
       round(100.0 * b.pontos / x.maximo_piloto, 2) AS percentual,
       x.corridas, x.maximo_piloto AS maximo, x.encerrada
FROM v_pontos_maximos x
LEFT JOIN (
  SELECT m.ano, m.piloto, p.pais, m.pontos,
         (SELECT string_agg(coalesce(ie.nome_exibido, e.nome), '/' ORDER BY ie.ordem)
            FROM inscricao_equipes ie JOIN equipes e ON e.id = ie.equipe_id
           WHERE ie.inscricao_id = m.inscricao_id) AS equipe
  FROM v_mundial_pilotos m JOIN pilotos p ON p.nome = m.piloto
  WHERE m.posicao = 1 AND EXISTS (SELECT 1 FROM v_resultados r WHERE r.ano = m.ano)
) b ON b.ano = x.ano;

-- equipe que mais somou pontos em cada temporada (todos os carros)
CREATE VIEW v_recorde_pontos_equipes WITH (security_invoker = true) AS
SELECT x.ano, b.equipe, b.pais, b.pontos,
       round(100.0 * b.pontos / x.maximo_equipe, 2) AS percentual,
       x.corridas, x.maximo_equipe AS maximo, x.encerrada
FROM v_pontos_maximos x
LEFT JOIN (
  SELECT DISTINCT ON (r.ano) r.ano, e.nome AS equipe, e.pais, round(sum(r.pontos), 2) AS pontos
  FROM v_resultados r JOIN equipes e ON e.id = r.equipe_id
  GROUP BY r.ano, e.nome, e.pais
  ORDER BY r.ano, sum(r.pontos) DESC,
           coalesce(array_agg(r.posicao ORDER BY r.posicao) FILTER (WHERE r.posicao IS NOT NULL), '{}') || 999999
) b ON b.ano = x.ano;

-- campeã de construtores de cada temporada que tem esse campeonato
CREATE VIEW v_recorde_pontos_construtores WITH (security_invoker = true) AS
SELECT x.ano, b.equipe, b.pais, b.pontos,
       round(100.0 * b.pontos / x.maximo_construtor, 2) AS percentual,
       x.corridas, x.maximo_construtor AS maximo, x.encerrada
FROM v_pontos_maximos x
LEFT JOIN (
  SELECT m.ano, m.equipe, e.pais, m.pontos
  FROM v_mundial_construtores m JOIN equipes e ON e.nome = m.equipe
  WHERE m.posicao = 1 AND EXISTS (SELECT 1 FROM v_resultados r WHERE r.ano = m.ano)
) b ON b.ano = x.ano
WHERE EXISTS (SELECT 1 FROM inscricoes_construtores ic WHERE ic.ano = x.ano);

ALTER FUNCTION exportar_site() RENAME TO exportar_com_carreiras;
CREATE FUNCTION exportar_site() RETURNS json LANGUAGE sql STABLE SET search_path = public AS $$
SELECT (exportar_com_carreiras()::jsonb || jsonb_build_object('rankings', jsonb_build_object(
  'pilotos', (SELECT jsonb_agg(to_jsonb(v) ORDER BY v.posicao) FROM v_ranking_pilotos v),
  'equipes', (SELECT jsonb_agg(to_jsonb(v) ORDER BY v.posicao) FROM v_ranking_equipes v),
  'recordePilotos', (SELECT jsonb_agg(to_jsonb(v) ORDER BY v.pontos DESC NULLS LAST, v.percentual DESC, v.ano) FROM v_recorde_pontos_pilotos v),
  'recordeEquipes', (SELECT jsonb_agg(to_jsonb(v) ORDER BY v.pontos DESC NULLS LAST, v.percentual DESC, v.ano) FROM v_recorde_pontos_equipes v),
  'recordeConstrutores', (SELECT jsonb_agg(to_jsonb(v) ORDER BY v.pontos DESC NULLS LAST, v.percentual DESC, v.ano) FROM v_recorde_pontos_construtores v)
)))::json
$$;

COMMIT;
