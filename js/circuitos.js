// Abas "Vencedores em cada pista" e "Recordes de circuitos" da planilha de estatísticas.
// A ordem desta lista é a ordem da página "Por pista": mais ou menos a do calendário;
// depois as que saem (ou ficam muito tempo fora) após 1960; por último as que ainda não estrearam.
// "antigo": true põe o circuito na parte "aposentados", no fim da página.
// "previstas": o site mostra só a primeira. Indianapolis e Pau: última edição em 1960.
// Monza e Buenos Aires continuam no calendário (Buenos Aires volta em 1972).
const PISTAS = [
  {"nome": "Mônaco", "bandeira": "mon", "previstas": [1960, 1961, 1962, 1963, 1964], "vencedores": [
    {"ano": 1950, "piloto": "Bill Holland", "equipe": "Deidt"},
    {"ano": 1955, "piloto": "Chico Landi", "equipe": "Maserati"},
    {"ano": 1956, "piloto": "Eugenio Castellotti", "equipe": "Ferrari"},
    {"ano": 1957, "piloto": "Juan Manuel Fangio", "equipe": "Maserati"},
    {"ano": 1958, "piloto": "Tony Brooks", "equipe": "Vanwall"},
    {"ano": 1959, "piloto": "Jack Brabham", "equipe": "Cooper"},
  ]},
  {"nome": "Zandvoort", "bandeira": "ned", "previstas": [1960, 1961, 1962, 1963, 1964, 1965], "vencedores": [
    {"ano": 1952, "piloto": "Alberto Ascari", "equipe": "Ferrari"},
    {"ano": 1953, "piloto": "Robert Manzon", "equipe": "Simca-Gordini"},
    {"ano": 1955, "piloto": "Eugenio Castellotti", "equipe": "Ferrari"},
    {"ano": 1958, "piloto": "Tony Brooks", "equipe": "Vanwall"},
    {"ano": 1959, "piloto": "Tony Brooks", "equipe": "Ferrari"},
  ]},
  {"nome": "Spa-Francorchamps", "bandeira": "bel", "previstas": [1960, 1961, 1962], "vencedores": [
    {"ano": 1950, "piloto": "Alberto Ascari", "equipe": "Ferrari"},
    {"ano": 1951, "piloto": "Juan Manuel Fangio", "equipe": "Alfa Romeo"},
    {"ano": 1952, "piloto": "Giuseppe Farina", "equipe": "Ferrari"},
    {"ano": 1953, "piloto": "Stirling Moss", "equipe": "Cooper"},
    {"ano": 1954, "piloto": "José Froilán González", "equipe": "Maserati"},
    {"ano": 1955, "piloto": "José Froilán González", "equipe": "Maserati"},
    {"ano": 1956, "piloto": "Stirling Moss", "equipe": "Maserati"},
    {"ano": 1958, "piloto": "Mike Hawthorn", "equipe": "Ferrari"},
  ]},
  {"nome": "Reims-Gueux", "bandeira": "fra", "previstas": [1960, 1961, 1963, 1966], "vencedores": [
    {"ano": 1950, "piloto": "Louis Rosier", "equipe": "Talbot Lago"},
    {"ano": 1951, "piloto": "Alberto Ascari", "equipe": "Ferrari"},
    {"ano": 1953, "piloto": "Stirling Moss", "equipe": "Cooper"},
    {"ano": 1954, "piloto": "Alberto Ascari", "equipe": "Ferrari"},
    {"ano": 1956, "piloto": "Juan Manuel Fangio", "equipe": "Ferrari"},
    {"ano": 1958, "piloto": "Jack Brabham", "equipe": "Cooper"},
    {"ano": 1959, "piloto": "Phil Hill", "equipe": "Ferrari"},
  ]},
  {"nome": "Rouen-Les-Essarts", "bandeira": "fra", "previstas": [1962, 1964, 1968], "vencedores": [
    {"ano": 1952, "piloto": "Mike Hawthorn", "equipe": "Cooper"},
    {"ano": 1957, "piloto": "Stirling Moss", "equipe": "Vanwall"},
  ]},
  {"nome": "Silverstone", "bandeira": "gbr", "previstas": [1960, 1963, 1965, 1967], "vencedores": [
    {"ano": 1950, "piloto": "Louis Rosier", "equipe": "Talbot Lago"},
    {"ano": 1951, "piloto": "Louis Rosier", "equipe": "Talbot Lago"},
    {"ano": 1952, "piloto": "Giuseppe Farina", "equipe": "Ferrari"},
    {"ano": 1953, "piloto": "Giuseppe Farina", "equipe": "Ferrari"},
    {"ano": 1954, "piloto": "Stirling Moss", "equipe": "Cooper"},
    {"ano": 1956, "piloto": "Mike Hawthorn", "equipe": "BRM"},
    {"ano": 1958, "piloto": "Mike Hawthorn", "equipe": "Ferrari"},
  ]},
  {"nome": "Aintree", "bandeira": "gbr", "previstas": [1961, 1962], "vencedores": [
    {"ano": 1955, "piloto": "Stirling Moss", "equipe": "Mercedes"},
    {"ano": 1957, "piloto": "Luigi Musso", "equipe": "Ferrari"},
    {"ano": 1959, "piloto": "Bruce McLaren", "equipe": "Cooper"},
  ]},
  {"nome": "Nürburgring", "bandeira": "ger", "previstas": [1961, 1962, 1963, 1964], "vencedores": [
    {"ano": 1951, "piloto": "Alberto Ascari", "equipe": "Ferrari"},
    {"ano": 1952, "piloto": "Mike Hawthorn", "equipe": "Cooper"},
    {"ano": 1953, "piloto": "Mike Hawthorn", "equipe": "Cooper"},
    {"ano": 1954, "piloto": "Mike Hawthorn", "equipe": "Ferrari"},
    {"ano": 1956, "piloto": "Mike Hawthorn", "equipe": "BRM"},
    {"ano": 1957, "piloto": "Mike Hawthorn", "equipe": "Ferrari"},
    {"ano": 1958, "piloto": "Mike Hawthorn", "equipe": "Ferrari"},
  ]},
  {"nome": "Monza", "bandeira": "ita", "previstas": [1960], "vencedores": [
    {"ano": 1950, "piloto": "Alberto Ascari", "equipe": "Ferrari"},
    {"ano": 1951, "piloto": "Giuseppe Farina", "equipe": "Alfa Romeo"},
    {"ano": 1952, "piloto": "Mike Hawthorn", "equipe": "Cooper"},
    {"ano": 1953, "piloto": "Juan Manuel Fangio", "equipe": "Maserati"},
    {"ano": 1954, "piloto": "Giuseppe Farina", "equipe": "Lancia"},
    {"ano": 1955, "piloto": "Juan Manuel Fangio", "equipe": "Mercedes"},
    {"ano": 1956, "piloto": "Chico Landi", "equipe": "Maserati"},
    {"ano": 1957, "piloto": "Stirling Moss", "equipe": "Vanwall"},
    {"ano": 1958, "piloto": "Jack Brabham", "equipe": "Cooper"},
    {"ano": 1959, "piloto": "Phil Hill", "equipe": "Ferrari"},
  ]},
  {"nome": "Buenos Aires", "bandeira": "arg", "previstas": [1960], "vencedores": [
    {"ano": 1953, "piloto": "Alberto Ascari", "equipe": "Ferrari"},
    {"ano": 1954, "piloto": "Mike Hawthorn", "equipe": "Ferrari"},
    {"ano": 1955, "piloto": "Stirling Moss", "equipe": "Mercedes"},
    {"ano": 1956, "piloto": "Stirling Moss", "equipe": "Maserati"},
    {"ano": 1957, "piloto": "Stirling Moss", "equipe": "Vanwall"},
    {"ano": 1958, "piloto": "Stirling Moss", "equipe": "Vanwall"},
  ]},
  {"nome": "Indianapolis", "bandeira": "usa", "previstas": [1960], "vencedores": [
    {"ano": 1950, "piloto": "Johnnie Parsons", "equipe": "Kurtis-Kraft"},
    {"ano": 1951, "piloto": "Giuseppe Farina", "equipe": "Alfa Romeo"},
    {"ano": 1952, "piloto": "Alberto Ascari", "equipe": "Ferrari"},
    {"ano": 1953, "piloto": "Juan Manuel Fangio", "equipe": "Maserati"},
    {"ano": 1954, "piloto": "Louis Rosier", "equipe": "Simca-Gordini"},
    {"ano": 1955, "piloto": "Stirling Moss", "equipe": "Mercedes"},
    {"ano": 1956, "piloto": "Mike Hawthorn", "equipe": "BRM"},
    {"ano": 1957, "piloto": "Juan Manuel Fangio", "equipe": "Maserati"},
    {"ano": 1958, "piloto": "Jo Bonnier", "equipe": "Centro Sud"},
    {"ano": 1959, "piloto": "Jack Brabham", "equipe": "Cooper"},
  ]},
  {"nome": "Pau", "bandeira": "bearn", "previstas": [1960], "vencedores": [
    {"ano": 1958, "piloto": "Jack Brabham", "equipe": "Cooper"},
    {"ano": 1959, "piloto": "Jack Brabham", "equipe": "Cooper"},
  ]},
  {"nome": "Riverside", "bandeira": "usa", "previstas": [1960], "vencedores": [
  ]},
  {"nome": "Watkins Glen", "bandeira": "usa", "previstas": [1961, 1962, 1963, 1964, 1965], "vencedores": [
  ]},
  {"nome": "Prince George", "bandeira": "rsa", "previstas": [1962, 1963, 1965], "vencedores": [
  ]},
  {"nome": "Bremgarten", "bandeira": "sui", "antigo": true, "previstas": [], "vencedores": [
    {"ano": 1950, "piloto": "Alberto Ascari", "equipe": "Ferrari"},
    {"ano": 1951, "piloto": "Juan Manuel Fangio", "equipe": "Alfa Romeo"},
    {"ano": 1952, "piloto": "Reg Parnell", "equipe": "Cooper"},
    {"ano": 1953, "piloto": "Stirling Moss", "equipe": "Cooper"},
    {"ano": 1954, "piloto": "Alberto Ascari", "equipe": "Ferrari"},
  ]},
  {"nome": "Pedralbes", "bandeira": "esp", "antigo": true, "previstas": [], "vencedores": [
    {"ano": 1951, "piloto": "Alberto Ascari", "equipe": "Ferrari"},
    {"ano": 1954, "piloto": "Stirling Moss", "equipe": "Cooper"},
  ]},
  {"nome": "Pescara", "bandeira": "pescara", "antigo": true, "previstas": [], "vencedores": [
    {"ano": 1957, "piloto": "Juan Manuel Fangio", "equipe": "Maserati"},
  ]},
  {"nome": "Ain-Diab", "bandeira": "mar", "antigo": true, "previstas": [], "vencedores": [
    {"ano": 1958, "piloto": "Mike Hawthorn", "equipe": "Ferrari"},
  ]},
  {"nome": "AVUS", "bandeira": "ger", "antigo": true, "previstas": [], "vencedores": [
    {"ano": 1959, "piloto": "Bruce McLaren", "equipe": "Cooper"},
  ]},
  {"nome": "Sebring", "bandeira": "usa", "antigo": true, "previstas": [], "vencedores": [
    {"ano": 1959, "piloto": "Jack Brabham", "equipe": "Cooper"},
  ]},
];

const RECORDES = [
  {"circuito": "Silverstone 1950-1975", "bandeira": "gbr", "tempo": "35.300", "pilotos": ["Peter Collins"], "ano": 1958},
  {"circuito": "Mônaco 1950-1972", "bandeira": "mon", "tempo": "27.330", "pilotos": ["Eugenio Castellotti"], "ano": 1955},
  {"circuito": "Indy 500", "bandeira": "usa", "tempo": "34.780", "pilotos": ["Mike Hawthorn"], "ano": 1958},
  {"circuito": "Bremgarten", "bandeira": "sui", "tempo": "40.800", "pilotos": ["Philippe Étancelin"], "ano": 1951},
  {"circuito": "Spa-Francorchamps 1950-1970", "bandeira": "bel", "tempo": "55.830", "pilotos": ["Mike Hawthorn"], "ano": 1958},
  {"circuito": "Reims-Gueux 1950-1966", "bandeira": "fra", "tempo": "35.600", "pilotos": ["Giuseppe Farina"], "ano": 1951},
  {"circuito": "Monza 1950-1971", "bandeira": "ita", "tempo": "30.370", "pilotos": ["Peter Whitehead"], "ano": 1950},
  {"circuito": "Monza 10 km", "bandeira": "ita", "tempo": "52.570", "pilotos": ["Juan Manuel Fangio"], "ano": 1955},
  {"circuito": "Nürburgring", "bandeira": "ger", "tempo": "1:25.550", "pilotos": ["Juan Manuel Fangio"], "ano": 1956},
  {"circuito": "Pedralbes", "bandeira": "esp-antiga", "tempo": "39.620", "pilotos": ["Mike Hawthorn"], "ano": 1954},
  {"circuito": "Rouen-Les-Essarts", "bandeira": "fra", "tempo": "47.180", "pilotos": ["Jean Behra"], "ano": 1957},
  {"circuito": "Zandvoort 1952-1971", "bandeira": "ned", "tempo": "41.120", "pilotos": ["Jack Brabham"], "ano": 1958},
  {"circuito": "Buenos Aires 1953-1960", "bandeira": "arg", "tempo": "27.080", "pilotos": ["Stirling Moss"], "ano": 1956},
  {"circuito": "Buenos Aires 1972-1973", "bandeira": "arg", "desde": 1972},
  {"circuito": "Buenos Aires 1974-1981", "bandeira": "arg", "desde": 1974},
  {"circuito": "Aintree", "bandeira": "gbr", "tempo": "43.330", "pilotos": ["Jean Behra"], "ano": 1957},
  {"circuito": "Pescara", "bandeira": "pescara", "tempo": "1:00.680", "pilotos": ["Jean Behra"], "ano": 1957},
  {"circuito": "Pau-Ville", "bandeira": "bearn", "tempo": "38.280", "pilotos": ["Wolfgang Von Trips"], "ano": 1958},
  {"circuito": "Ain-Diab", "bandeira": "mar", "tempo": "27.430", "pilotos": ["Stirling Moss"], "ano": 1958},
  {"circuito": "AVUS", "bandeira": "ger", "tempo": "46.650", "pilotos": ["Jack Brabham", "Stirling Moss"], "ano": 1959},
  {"circuito": "Sebring", "bandeira": "usa", "tempo": "54.380", "pilotos": ["Graham Hill"], "ano": 1959},
  {"circuito": "Riverside", "bandeira": "usa", "desde": 1960},
];
