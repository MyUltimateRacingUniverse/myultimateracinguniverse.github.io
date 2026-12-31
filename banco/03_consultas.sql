-- Consultas prontas (views). Nada aqui é digitado: tudo sai da tabela "resultados".
-- security_invoker: a view respeita as permissões de quem consulta.
BEGIN;

-- cada resultado com tudo "traduzido" e os pontos calculados
CREATE VIEW v_resultados WITH (security_invoker = true) AS
SELECT c.ano, c.rodada, c.gp, c.id AS corrida_id, c.circuito_id,
       i.id AS inscricao_id, i.piloto_id, p.nome AS piloto, r.equipe_id, e.nome AS equipe,
       i.numero, r.posicao, r.abandonou, r.pole, r.volta_rapida,
       (r.posicao IS NOT NULL OR r.abandonou) AS largou,
       coalesce(pp.pontos, 0)
       + CASE WHEN r.volta_rapida   -- volta mais rápida empatada divide o ponto
              THEN t.pontos_volta_rapida / count(*) FILTER (WHERE r.volta_rapida) OVER (PARTITION BY c.id)
              ELSE 0 END AS pontos
FROM resultados r
JOIN corridas c   ON c.id = r.corrida_id
JOIN temporadas t ON t.ano = c.ano
JOIN inscricoes i ON i.id = r.inscricao_id
JOIN pilotos p    ON p.id = i.piloto_id
LEFT JOIN equipes e ON e.id = r.equipe_id
LEFT JOIN pontos_posicao pp ON pp.ano = c.ano AND pp.posicao = r.posicao;

-- Mundial de Pilotos (empate: quem tem mais 1ºs, depois mais 2ºs...)
CREATE VIEW v_mundial_pilotos WITH (security_invoker = true) AS
SELECT i.ano, p.nome AS piloto, i.id AS inscricao_id,
       coalesce(round(sum(r.pontos), 2), 0) AS pontos,
       count(*) FILTER (WHERE r.posicao = 1)  AS vitorias,
       count(*) FILTER (WHERE r.posicao <= 3) AS podios,
       count(*) FILTER (WHERE r.largou)       AS corridas,
       row_number() OVER (PARTITION BY i.ano ORDER BY coalesce(sum(r.pontos), 0) DESC,
           array_agg(coalesce(r.posicao, 999) ORDER BY coalesce(r.posicao, 999)), p.nome) AS posicao
FROM inscricoes i
JOIN pilotos p ON p.id = i.piloto_id
LEFT JOIN v_resultados r ON r.inscricao_id = i.id
GROUP BY i.ano, p.nome, i.id;

-- Mundial de Construtores: só o melhor carro de cada equipe pontua (sem volta mais rápida)
CREATE VIEW v_mundial_construtores WITH (security_invoker = true) AS
WITH melhor AS (
  SELECT ic.ano, ic.equipe_id, r.corrida_id, min(r.posicao) AS posicao
  FROM inscricoes_construtores ic
  LEFT JOIN v_resultados r ON r.ano = ic.ano AND r.equipe_id = ic.equipe_id
  GROUP BY ic.ano, ic.equipe_id, r.corrida_id
)
SELECT m.ano, e.nome AS equipe,
       coalesce(sum(pp.pontos), 0) AS pontos,
       row_number() OVER (PARTITION BY m.ano ORDER BY coalesce(sum(pp.pontos), 0) DESC,
           array_agg(coalesce(m.posicao, 999) ORDER BY coalesce(m.posicao, 999)), e.nome) AS posicao
FROM melhor m
JOIN equipes e ON e.id = m.equipe_id
LEFT JOIN pontos_posicao pp ON pp.ano = m.ano AND pp.posicao = m.posicao
GROUP BY m.ano, e.nome;

-- campeões: só temporadas encerradas
CREATE VIEW v_campeoes WITH (security_invoker = true) AS
SELECT a.ano, a.piloto, a.vitorias, a.podios, a.pontos, a.pontos - b.pontos AS margem,
       (SELECT string_agg(e.nome, '/' ORDER BY ie.ordem) FROM inscricao_equipes ie
        JOIN equipes e ON e.id = ie.equipe_id WHERE ie.inscricao_id = a.inscricao_id) AS equipe
FROM v_mundial_pilotos a
JOIN v_mundial_pilotos b ON b.ano = a.ano AND b.posicao = 2
JOIN temporadas t ON t.ano = a.ano AND t.situacao = 'encerrada'
WHERE a.posicao = 1;

CREATE VIEW v_vitorias_pilotos WITH (security_invoker = true) AS
SELECT piloto,
       count(*) FILTER (WHERE posicao = 1) AS vitorias,
       count(*) FILTER (WHERE largou)      AS corridas,
       round(100.0 * count(*) FILTER (WHERE posicao = 1) / nullif(count(*) FILTER (WHERE largou), 0), 2) AS percentual,
       max(ano) FILTER (WHERE posicao = 1) AS ultima_vitoria
FROM v_resultados
GROUP BY piloto
HAVING count(*) FILTER (WHERE posicao = 1) > 0;

CREATE VIEW v_vitorias_equipes WITH (security_invoker = true) AS
SELECT equipe,
       count(*) FILTER (WHERE posicao = 1)        AS vitorias,
       count(DISTINCT corrida_id) FILTER (WHERE largou) AS corridas,
       max(ano) FILTER (WHERE posicao = 1)        AS ultima_vitoria
FROM v_resultados
WHERE equipe IS NOT NULL
GROUP BY equipe
HAVING count(*) FILTER (WHERE posicao = 1) > 0;

-- maiores vencedores de cada equipe (vitórias, corridas e títulos PELA equipe)
CREATE VIEW v_vencedores_por_equipe WITH (security_invoker = true) AS
SELECT r.equipe, r.piloto,
       count(*) FILTER (WHERE r.posicao = 1) AS vitorias,
       count(*) FILTER (WHERE r.largou)      AS corridas,
       round(100.0 * count(*) FILTER (WHERE r.posicao = 1) / nullif(count(*) FILTER (WHERE r.largou), 0), 2) AS percentual,
       (SELECT count(*) FROM v_campeoes c WHERE c.piloto = r.piloto AND r.equipe = ANY (string_to_array(c.equipe, '/'))) AS titulos
FROM v_resultados r
WHERE r.equipe IS NOT NULL
GROUP BY r.equipe, r.piloto
HAVING count(*) FILTER (WHERE r.posicao = 1) > 0;

CREATE VIEW v_vencedores_por_circuito WITH (security_invoker = true) AS
SELECT ci.nome AS circuito, r.ano, r.gp, r.piloto, r.equipe
FROM v_resultados r
JOIN circuitos ci ON ci.id = r.circuito_id
WHERE r.posicao = 1;

CREATE VIEW v_hat_tricks WITH (security_invoker = true) AS
SELECT piloto, count(*) AS hat_tricks
FROM v_resultados
WHERE posicao = 1 AND pole AND volta_rapida
GROUP BY piloto;

CREATE VIEW v_vitorias_numeros WITH (security_invoker = true) AS
SELECT numero, count(*) AS vitorias, array_agg(DISTINCT piloto) AS pilotos
FROM v_resultados
WHERE posicao = 1 AND numero IS NOT NULL
GROUP BY numero;

CREATE VIEW v_vitorias_motores WITH (security_invoker = true) AS
SELECT m.nome AS motor,
       count(*) FILTER (WHERE r.posicao = 1) AS vitorias,
       count(DISTINCT r.corrida_id) FILTER (WHERE r.largou) AS corridas
FROM v_resultados r
JOIN inscricao_equipes ie ON ie.inscricao_id = r.inscricao_id AND ie.equipe_id = r.equipe_id
JOIN motores m ON m.id = ie.motor_id
GROUP BY m.nome
HAVING count(*) FILTER (WHERE r.posicao = 1) > 0;

-- recordes, com o tempo já no formato 35.300 ou 1:25.550
CREATE VIEW v_recordes WITH (security_invoker = true) AS
SELECT t.nome AS tracado,
       CASE WHEN t.recorde >= 60
            THEN floor(t.recorde / 60)::int || ':' || lpad(mod(t.recorde, 60)::text, 6, '0')
            ELSE t.recorde::text END AS tempo,
       string_agg(p.nome, ' / ' ORDER BY p.nome) AS pilotos, t.recorde_ano AS ano
FROM tracados t
JOIN recorde_pilotos rp ON rp.tracado_id = t.id
JOIN pilotos p ON p.id = rp.piloto_id
GROUP BY t.id;

-- Atalho para lançar um resultado sem precisar saber os números internos
CREATE FUNCTION registrar_resultado(
  p_ano int, p_rodada int, p_piloto text, p_posicao int,
  pole boolean DEFAULT false, volta_rapida boolean DEFAULT false, abandonou boolean DEFAULT false,
  p_equipe text DEFAULT NULL
) RETURNS void LANGUAGE plpgsql SET search_path = public AS $$
#variable_conflict use_variable
DECLARE v_corrida int; v_inscricao int; v_equipe int;
BEGIN
  SELECT id INTO v_corrida FROM corridas WHERE ano = p_ano AND rodada = p_rodada;
  IF v_corrida IS NULL THEN RAISE EXCEPTION 'Não existe a rodada % de %', p_rodada, p_ano; END IF;
  SELECT i.id INTO v_inscricao FROM inscricoes i JOIN pilotos p ON p.id = i.piloto_id
    WHERE i.ano = p_ano AND p.nome = p_piloto;
  IF v_inscricao IS NULL THEN RAISE EXCEPTION '% não está inscrito em %', p_piloto, p_ano; END IF;
  SELECT ie.equipe_id INTO v_equipe FROM inscricao_equipes ie JOIN equipes e ON e.id = ie.equipe_id
    WHERE ie.inscricao_id = v_inscricao AND (p_equipe IS NULL OR e.nome = p_equipe)
    ORDER BY ie.ordem LIMIT 1;
  IF v_equipe IS NULL THEN RAISE EXCEPTION 'Equipe não encontrada para %', p_piloto; END IF;

  INSERT INTO resultados AS r (corrida_id, inscricao_id, equipe_id, posicao, abandonou, pole, volta_rapida)
  VALUES (v_corrida, v_inscricao, v_equipe, p_posicao, abandonou, pole, volta_rapida)
  ON CONFLICT ON CONSTRAINT resultados_pkey DO UPDATE  -- lançar de novo corrige
  SET equipe_id = excluded.equipe_id, posicao = excluded.posicao, abandonou = excluded.abandonou,
      pole = excluded.pole, volta_rapida = excluded.volta_rapida;
  UPDATE temporadas SET situacao = 'em_andamento' WHERE ano = p_ano AND situacao = 'futura';
END $$;

COMMIT;
