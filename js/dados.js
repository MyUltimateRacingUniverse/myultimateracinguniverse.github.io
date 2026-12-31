// Todos os dados do site. Edite aqui quando a temporada avançar e salve.
// Porcentagens e médias são calculadas sozinhas pelo site.js.
const DADOS = {

  // Quem está na ativa (aparece destacado em TODAS as listas)
  ativos: ["Bruce McLaren", "Jack Brabham", "Jo Bonnier", "Phil Hill", "Stirling Moss", "Tony Brooks"],

  // Nome do piloto -> arquivo da bandeira em img/bandeiras/
  pilotos: {
    "Alberto Ascari": "ita",
    "Bill Holland": "usa",
    "Bruce McLaren": "nzl",
    "Chico Landi": "bra",
    "Eugenio Castellotti": "ita",
    "Giuseppe Farina": "ita",
    "Jack Brabham": "aus",
    "Jo Bonnier": "swe",
    "Johnnie Parsons": "usa",
    "José Froilán González": "arg",
    "Juan Manuel Fangio": "arg",
    "Louis Rosier": "fra",
    "Luigi Musso": "ita",
    "Mike Hawthorn": "gbr",
    "Phil Hill": "usa",
    "Reg Parnell": "gbr",
    "Robert Manzon": "fra",
    "Stirling Moss": "gbr",
    "Tony Brooks": "gbr",
  },

  // Nome das bandeiras (texto ao passar o mouse)
  paises: {"ger":"Alemanha","arg":"Argentina","aus":"Austrália","bra":"Brasil","bearn":"Béarn (Pau)","bel":"Bélgica","can":"Canadá","esp":"Espanha","esp-antiga":"Espanha (antiga)","usa":"Estados Unidos","fin":"Finlândia","fra":"França","hun":"Hungria","ita":"Itália","jpn":"Japão","mys":"Malásia","mar":"Marrocos","mex":"México","mon":"Mônaco","nzl":"Nova Zelândia","ned":"Países Baixos","pescara":"Pescara","por":"Portugal","gbr":"Reino Unido","smr":"San Marino","swe":"Suécia","sui":"Suíça","uru":"Uruguai","rsa":"África do Sul","tha":"Tailândia","irl":"Irlanda"},

  vitoriasPilotos: [
    {"piloto": "Mike Hawthorn", "vitorias": 14, "corridas": 60, "ultimaBandeira": "mar", "ultimoAno": 1958},
    {"piloto": "Stirling Moss", "vitorias": 14, "corridas": 77, "ultimaBandeira": "arg", "ultimoAno": 1958},
    {"piloto": "Alberto Ascari", "vitorias": 11, "corridas": 43, "ultimaBandeira": "sui", "ultimoAno": 1954},
    {"piloto": "Juan Manuel Fangio", "vitorias": 9, "corridas": 56, "ultimaBandeira": "pescara", "ultimoAno": 1957},
    {"piloto": "Jack Brabham", "vitorias": 7, "corridas": 35, "ultimaBandeira": "usa", "ultimoAno": 1959},
    {"piloto": "Giuseppe Farina", "vitorias": 6, "corridas": 46, "ultimaBandeira": "ita", "ultimoAno": 1954},
    {"piloto": "Louis Rosier", "vitorias": 4, "corridas": 32, "ultimaBandeira": "usa", "ultimoAno": 1954},
    {"piloto": "Tony Brooks", "vitorias": 3, "corridas": 36, "ultimaBandeira": "ned", "ultimoAno": 1959},
    {"piloto": "Phil Hill", "vitorias": 2, "corridas": 9, "ultimaBandeira": "ita", "ultimoAno": 1959},
    {"piloto": "Bruce McLaren", "vitorias": 2, "corridas": 9, "ultimaBandeira": "ger", "ultimoAno": 1959},
    {"piloto": "Eugenio Castellotti", "vitorias": 2, "corridas": 16, "ultimaBandeira": "mon", "ultimoAno": 1956},
    {"piloto": "José Froilán González", "vitorias": 2, "corridas": 49, "ultimaBandeira": "bel", "ultimoAno": 1955},
    {"piloto": "Chico Landi", "vitorias": 2, "corridas": 49, "ultimaBandeira": "ita", "ultimoAno": 1956},
    {"piloto": "Bill Holland", "vitorias": 1, "corridas": 7, "ultimaBandeira": "mon", "ultimoAno": 1950},
    {"piloto": "Johnnie Parsons", "vitorias": 1, "corridas": 7, "ultimaBandeira": "usa", "ultimoAno": 1950},
    {"piloto": "Luigi Musso", "vitorias": 1, "corridas": 21, "ultimaBandeira": "gbr", "ultimoAno": 1957},
    {"piloto": "Reg Parnell", "vitorias": 1, "corridas": 25, "ultimaBandeira": "sui", "ultimoAno": 1952},
    {"piloto": "Jo Bonnier", "vitorias": 1, "corridas": 28, "ultimaBandeira": "usa", "ultimoAno": 1958},
    {"piloto": "Robert Manzon", "vitorias": 1, "corridas": 56, "ultimaBandeira": "ned", "ultimoAno": 1953},
  ],

  vitoriasEquipes: [
    {"equipe": "Ferrari", "logo": "ferrari", "vitorias": 28, "corridas": 84, "ultimaBandeira": "ita", "ultimoAno": 1959},
    {"equipe": "Cooper", "logo": "cooper", "vitorias": 19, "corridas": 61, "ultimaBandeira": "usa", "ultimoAno": 1959},
    {"equipe": "Maserati", "logo": "maserati", "vitorias": 11, "corridas": 64, "ultimaBandeira": "pescara", "ultimoAno": 1957},
    {"equipe": "Vanwall", "logo": "vanwall", "vitorias": 6, "corridas": 43, "ultimaBandeira": "ned", "ultimoAno": 1958},
    {"equipe": "Alfa Romeo", "logo": "alfa-romeo", "vitorias": 4, "corridas": 15, "ultimaBandeira": "ita", "ultimoAno": 1951},
    {"equipe": "Mercedes", "logo": "mercedes", "vitorias": 4, "corridas": 16, "ultimaBandeira": "ita", "ultimoAno": 1955},
    {"equipe": "Talbot Lago", "logo": "talbot-lago", "vitorias": 3, "corridas": 15, "ultimaBandeira": "gbr", "ultimoAno": 1951},
    {"equipe": "BRM", "logo": "brm", "vitorias": 3, "corridas": 44, "ultimaBandeira": "ger", "ultimoAno": 1956},
    {"equipe": "Simca-Gordini", "logo": "simca-gordini", "vitorias": 2, "corridas": 56, "ultimaBandeira": "usa", "ultimoAno": 1954},
    {"equipe": "Kurtis-Kraft", "logo": "kurtis-kraft", "vitorias": 1, "corridas": 7, "ultimaBandeira": "usa", "ultimoAno": 1950},
    {"equipe": "Lancia", "logo": "lancia", "vitorias": 1, "corridas": 16, "ultimaBandeira": "ita", "ultimoAno": 1954},
    {"equipe": "Centro Sud", "logo": "centro-sud", "vitorias": 1, "corridas": 36, "ultimaBandeira": "usa", "ultimoAno": 1958},
    {"equipe": "Deidt", "logo": "deidt", "vitorias": 1, "corridas": 7, "ultimaBandeira": "mon", "ultimoAno": 1950},
  ],

  campeoes: [
    {"ano": 1950, "piloto": "Alberto Ascari", "equipe": "Ferrari", "vitorias": 3, "podios": 4, "pontos": 34, "margem": 8},
    {"ano": 1951, "piloto": "Alberto Ascari", "equipe": "Ferrari", "vitorias": 3, "podios": 7, "pontos": 48, "margem": 7},
    {"ano": 1952, "piloto": "Mike Hawthorn", "equipe": "Cooper", "vitorias": 3, "podios": 5, "pontos": 43, "margem": 4},
    {"ano": 1953, "piloto": "Stirling Moss", "equipe": "Cooper", "vitorias": 3, "podios": 7, "pontos": 45, "margem": 12},
    {"ano": 1954, "piloto": "Alberto Ascari", "equipe": "Ferrari", "vitorias": 2, "podios": 6, "pontos": 43, "margem": 5},
    {"ano": 1955, "piloto": "Stirling Moss", "equipe": "Mercedes", "vitorias": 3, "podios": 5, "pontos": 33, "margem": 4},
    {"ano": 1956, "piloto": "Juan Manuel Fangio", "equipe": "Ferrari", "vitorias": 1, "podios": 8, "pontos": 39, "margem": 1},
    {"ano": 1957, "piloto": "Juan Manuel Fangio", "equipe": "Maserati", "vitorias": 3, "podios": 8, "pontos": 51, "margem": 8},
    {"ano": 1958, "piloto": "Mike Hawthorn", "equipe": "Ferrari", "vitorias": 4, "podios": 8, "pontos": 60.5, "margem": 7},
    {"ano": 1959, "piloto": "Jack Brabham", "equipe": "Cooper", "vitorias": 4, "podios": 6, "pontos": 48.5, "margem": 12},
  ],

  maioresCampeoes: [
    {"piloto": "Alberto Ascari", "titulos": 3, "anos": [1950, 1951, 1954], "ordem": "1°"},
    {"piloto": "Stirling Moss", "titulos": 2, "anos": [1953, 1955], "ordem": "3°"},
    {"piloto": "Juan Manuel Fangio", "titulos": 2, "anos": [1956, 1957], "ordem": "4°"},
    {"piloto": "Mike Hawthorn", "titulos": 2, "anos": [1952, 1958], "ordem": "2°"},
    {"piloto": "Jack Brabham", "titulos": 1, "anos": [1959], "ordem": "5°"},
  ],

  titulosPilotosPorEquipe: [
    {"equipe": "Scuderia Ferrari", "bandeira": "ita", "titulos": 5, "anos": [1950, 1951, 1954, 1956, 1958]},
    {"equipe": "Cooper Car Company", "bandeira": "gbr", "titulos": 3, "anos": [1952, 1953, 1959]},
    {"equipe": "Mercedes Daimler Benz", "bandeira": "ger", "titulos": 1, "anos": [1955]},
    {"equipe": "Officine Alfieri Maserati", "bandeira": "ita", "titulos": 1, "anos": [1957]},
  ],

  titulosConstrutores: [
    {"equipe": "Scuderia Ferrari", "bandeira": "ita", "titulos": 1, "anos": [1958]},
    {"equipe": "Cooper Car Company", "bandeira": "gbr", "titulos": 1, "anos": [1959]},
  ],

  pontosCampeoes: [
    {"piloto": "Alberto Ascari", "corridas": 43, "pontos": 194},
    {"piloto": "Mike Hawthorn", "corridas": 60, "pontos": 249.5},
    {"piloto": "Juan Manuel Fangio", "corridas": 56, "pontos": 209},
    {"piloto": "Stirling Moss", "corridas": 77, "pontos": 274},
    {"piloto": "Jack Brabham", "corridas": 35, "pontos": 102},
  ],

  hatTricks: [
    {"piloto": "Stirling Moss", "hatTricks": 2, "corridas": 77},
    {"piloto": "Giuseppe Farina", "hatTricks": 1, "corridas": 46},
    {"piloto": "Alberto Ascari", "hatTricks": 1, "corridas": 43},
    {"piloto": "Juan Manuel Fangio", "hatTricks": 1, "corridas": 56},
    {"piloto": "Tony Brooks", "hatTricks": 1, "corridas": 36},
    {"piloto": "Mike Hawthorn", "hatTricks": 1, "corridas": 60},
    {"piloto": "Jack Brabham", "hatTricks": 1, "corridas": 35},
  ],

  motores: [
    {"motor": "Ferrari", "bandeira": "ita", "vitorias": 28, "corridas": 84},
    {"motor": "Maserati", "bandeira": "ita", "vitorias": 12, "corridas": 73},
    {"motor": "Bristol", "bandeira": "gbr", "vitorias": 10, "corridas": 33},
    {"motor": "Climax", "bandeira": "gbr", "vitorias": 9, "corridas": 20},
    {"motor": "Vanwall", "bandeira": "gbr", "vitorias": 6, "corridas": 43},
    {"motor": "Alfa Romeo", "bandeira": "ita", "vitorias": 4, "corridas": 15},
    {"motor": "Mercedes", "bandeira": "ger", "vitorias": 4, "corridas": 16},
    {"motor": "Talbot", "bandeira": "fra", "vitorias": 3, "corridas": 15},
    {"motor": "BRM", "bandeira": "gbr", "vitorias": 3, "corridas": 44},
    {"motor": "Offenhauser", "bandeira": "usa", "vitorias": 2, "corridas": 7},
    {"motor": "Gordini", "bandeira": "fra", "vitorias": 2, "corridas": 56},
    {"motor": "Lancia", "bandeira": "ita", "vitorias": 1, "corridas": 16},
  ],

  quadrupla: [
    {"piloto": "Louis Rosier", "venceu": [false, true, false, false]},
    {"piloto": "Alberto Ascari", "venceu": [false, false, true, true]},
    {"piloto": "Bill Holland", "venceu": [true, false, false, false]},
    {"piloto": "Juan Manuel Fangio", "venceu": [true, false, true, true]},
    {"piloto": "Giuseppe Farina", "venceu": [false, true, true, true]},
    {"piloto": "Mike Hawthorn", "venceu": [false, true, true, true]},
    {"piloto": "Stirling Moss", "venceu": [false, true, true, true]},
    {"piloto": "José Froilán González", "venceu": [false, false, false, true]},
    {"piloto": "Chico Landi", "venceu": [true, false, true, false]},
    {"piloto": "Eugenio Castellotti", "venceu": [true, false, false, false]},
    {"piloto": "Tony Brooks", "venceu": [true, false, false, false]},
    {"piloto": "Jack Brabham", "venceu": [true, false, true, false]},
    {"piloto": "Phil Hill", "venceu": [false, false, true, false]},
  ],

  circuitos: [
    {"sigla": "MON", "bandeira": "mon", "nome": "Mônaco"},
    {"sigla": "ING", "bandeira": "gbr", "nome": "Silverstone"},
    {"sigla": "ITA", "bandeira": "ita", "nome": "Monza"},
    {"sigla": "BEL", "bandeira": "bel", "nome": "Spa-Francorchamps"},
  ],

  monaco: [
    {"piloto": "Bill Holland", "vitorias": 1, "anos": [1950]},
    {"piloto": "Chico Landi", "vitorias": 1, "anos": [1955]},
    {"piloto": "Eugenio Castellotti", "vitorias": 1, "anos": [1956]},
    {"piloto": "Juan Manuel Fangio", "vitorias": 1, "anos": [1957]},
    {"piloto": "Tony Brooks", "vitorias": 1, "anos": [1958]},
    {"piloto": "Jack Brabham", "vitorias": 1, "anos": [1959]},
  ],

  numeros: [
    {"numero": 1, "pilotos": ["Johnnie Parsons", "Alberto Ascari", "Mike Hawthorn", "Stirling Moss", "Juan Manuel Fangio"], "vitorias": 14, "corridas": 59},
    {"numero": 3, "pilotos": ["Bill Holland", "Louis Rosier", "Alberto Ascari", "José Froilán González", "Juan Manuel Fangio", "Mike Hawthorn", "Jack Brabham"], "vitorias": 14, "corridas": 84},
    {"numero": 2, "pilotos": ["Giuseppe Farina", "Stirling Moss", "Chico Landi", "Tony Brooks", "Phil Hill"], "vitorias": 10, "corridas": 84},
    {"numero": 9, "pilotos": ["José Froilán González", "Mike Hawthorn", "Stirling Moss", "Jack Brabham"], "vitorias": 10, "corridas": 77},
    {"numero": 5, "pilotos": ["Giuseppe Farina", "Robert Manzon", "Alberto Ascari", "Juan Manuel Fangio", "Jo Bonnier"], "vitorias": 7, "corridas": 84},
    {"numero": 6, "pilotos": ["Juan Manuel Fangio", "Mike Hawthorn", "Stirling Moss"], "vitorias": 7, "corridas": 84},
    {"numero": 4, "pilotos": ["Giuseppe Farina", "Eugenio Castellotti", "Luigi Musso", "Bruce McLaren"], "vitorias": 6, "corridas": 73},
    {"numero": 48, "pilotos": ["Alberto Ascari"], "vitorias": 3, "corridas": 7},
    {"numero": 7, "pilotos": ["Juan Manuel Fangio", "Louis Rosier"], "vitorias": 3, "corridas": 77},
    {"numero": 14, "pilotos": ["Mike Hawthorn"], "vitorias": 3, "corridas": 84},
    {"numero": 10, "pilotos": ["Louis Rosier", "Chico Landi"], "vitorias": 3, "corridas": 84},
    {"numero": 0, "pilotos": ["Stirling Moss", "Tony Brooks"], "vitorias": 2, "corridas": 20},
    {"numero": 13, "pilotos": ["Reg Parnell"], "vitorias": 1, "corridas": 77},
    {"numero": 15, "pilotos": ["Giuseppe Farina"], "vitorias": 1, "corridas": 77},
  ],

};
