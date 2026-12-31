-- MyUltimateRacingUniverse: estrutura do banco (PostgreSQL 15 ou mais novo)
-- Rode os arquivos na ordem: 01, 02, 03 (e 04 só no Supabase).
BEGIN;

CREATE TABLE paises (
  codigo text PRIMARY KEY,             -- 'bra', 'gbr'... (mesmo nome da imagem da bandeira)
  nome   text NOT NULL
);

CREATE TABLE pilotos (
  id    int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome  text NOT NULL UNIQUE,
  pais  text REFERENCES paises,
  ativo boolean NOT NULL DEFAULT false
);

CREATE TABLE equipes (
  id   int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text NOT NULL UNIQUE,
  pais text REFERENCES paises
);

CREATE TABLE motores (
  id   int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text NOT NULL UNIQUE,
  pais text REFERENCES paises
);

CREATE TABLE circuitos (
  id         int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome       text NOT NULL UNIQUE,
  pais       text REFERENCES paises,
  aposentado boolean NOT NULL DEFAULT false,
  ordem      int                        -- ordem de exibição no site
);

-- anos em que cada circuito está previsto no calendário
CREATE TABLE previsoes (
  circuito_id int REFERENCES circuitos,
  ano         int,
  PRIMARY KEY (circuito_id, ano)
);

-- traçados e seus recordes de volta
CREATE TABLE tracados (
  id           int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  circuito_id  int NOT NULL REFERENCES circuitos,
  nome         text NOT NULL UNIQUE,
  recorde      numeric(7,3) CHECK (recorde > 0),  -- em segundos: 1:25.550 = 85.550
  recorde_ano  int,
  usado_desde  int
);

CREATE TABLE recorde_pilotos (          -- um recorde pode ser dividido
  tracado_id int REFERENCES tracados,
  piloto_id  int REFERENCES pilotos,
  PRIMARY KEY (tracado_id, piloto_id)
);

CREATE TABLE gps (
  codigo text PRIMARY KEY,              -- 'MON', 'ING'...
  nome   text NOT NULL,
  pais   text REFERENCES paises
);

CREATE TABLE temporadas (
  ano                 int PRIMARY KEY,
  situacao            text NOT NULL DEFAULT 'futura'
                      CHECK (situacao IN ('futura', 'em_andamento', 'encerrada')),
  pontos_volta_rapida numeric(4,2) NOT NULL DEFAULT 0
);

CREATE TABLE pontos_posicao (
  ano     int REFERENCES temporadas,
  posicao int CHECK (posicao > 0),
  pontos  numeric(5,2) NOT NULL,
  PRIMARY KEY (ano, posicao)
);

CREATE TABLE corridas (
  id          int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ano         int NOT NULL REFERENCES temporadas,
  rodada      int NOT NULL CHECK (rodada > 0),
  gp          text NOT NULL REFERENCES gps,
  circuito_id int REFERENCES circuitos,
  UNIQUE (ano, rodada)
);

-- um piloto inscrito numa temporada
CREATE TABLE inscricoes (
  id         int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ano        int NOT NULL REFERENCES temporadas,
  piloto_id  int NOT NULL REFERENCES pilotos,
  numero     text CHECK (numero ~ '^[0-9]+(/[0-9]+)?$'),  -- '16/2' = dois números no ano
  estreante  boolean NOT NULL DEFAULT false,
  particular boolean NOT NULL DEFAULT false,
  UNIQUE (ano, piloto_id)
);

CREATE TABLE inscricao_equipes (        -- normalmente uma; às vezes duas
  inscricao_id int REFERENCES inscricoes ON DELETE CASCADE,
  equipe_id    int REFERENCES equipes,
  ordem        int NOT NULL DEFAULT 1,
  motor_id     int REFERENCES motores,   -- motor usado com essa equipe
  PRIMARY KEY (inscricao_id, equipe_id)
);

CREATE TABLE inscricoes_construtores (
  ano        int REFERENCES temporadas,
  equipe_id  int REFERENCES equipes,
  particular boolean NOT NULL DEFAULT false,
  PRIMARY KEY (ano, equipe_id)
);

-- o coração do banco: uma linha por piloto por corrida
CREATE TABLE resultados (
  corrida_id    int REFERENCES corridas,
  inscricao_id  int REFERENCES inscricoes ON DELETE CASCADE,
  equipe_id     int REFERENCES equipes,          -- equipe usada nessa corrida
  posicao       int CHECK (posicao > 0),         -- vazio = não classificado
  abandonou     boolean NOT NULL DEFAULT false,  -- DNF
  pole          boolean NOT NULL DEFAULT false,
  volta_rapida  boolean NOT NULL DEFAULT false,
  PRIMARY KEY (corrida_id, inscricao_id),
  CHECK (NOT (abandonou AND posicao IS NOT NULL))
);

-- duas pessoas não podem terminar na mesma posição, nem haver duas poles
CREATE UNIQUE INDEX uma_por_posicao ON resultados (corrida_id, posicao);
CREATE UNIQUE INDEX uma_pole ON resultados (corrida_id) WHERE pole;

COMMIT;
