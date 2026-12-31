// Página "Estatísticas dos pilotos" (dados em carreiras.js).

const PREPOSICAO_GP = { ALE: 'da', ARG: 'da', BEL: 'da', ESP: 'da', EUA: 'dos', FRA: 'da', HOL: 'da',
  ING: 'da', ITA: 'da', MAR: 'do', MON: 'de', PAU: 'de', PES: 'de', RSA: 'da', SUI: 'da' };
const nomeGP = codigo => codigo === 'INDY' ? TEMPORADAS.gps[codigo].nome
  : `GP ${PREPOSICAO_GP[codigo] || 'de'} ${TEMPORADAS.gps[codigo]?.nome || codigo}`;

// sobrenome = última palavra do nome ("Carel Godin de Beaufort" entra no B, "Von Trips" no T)
const sobrenome = nome => nome.split(' ').pop();
const comparar = new Intl.Collator('pt-BR', { sensitivity: 'base', ignorePunctuation: true }).compare;
const inicial = nome => sobrenome(nome).normalize('NFD').charAt(0).toUpperCase();

const decimal = x => x.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const media = l => l.largadas ? numero(l.pontos / l.largadas, 2) : '–';
const fatia = (parte, total) => total ? `<small title="porcentagem">${pct(parte, total)}</small>` : '';

// [título, explicação]
const COLUNAS_CARREIRA = [
  ['Pos.', 'posição final no campeonato'], ['Insc.', 'inscrições'], ['Larg.', 'largadas'], ['Pts.', 'pontos'],
  ['Méd.', 'média de pontos por largada'], ['Vit.', 'vitórias'], ['Pód.', 'pódios'], ['Pont.', 'corridas em que pontuou'],
  ['Poles', 'pole positions'], ['VMR', 'volta mais rápida'], ['Compl.', 'corridas completadas'],
];

function linhaTemporada(t) {
  // temporada em que o piloto ainda não correu: só traços
  const n = campo => t.inscricoes ? decimal(t[campo]) : '–';
  const encerrada = TEMPORADAS.anos[t.ano].encerrada;
  const cor = encerrada && t.posicao <= 3 ? `p${t.posicao}` : '';
  return `<tr><td class="fixa">${anoTemporada(t.ano)}</td>
    <td class="${cor}">${t.posicao ? t.posicao + 'º' : '–'}</td>
    <td>${n('inscricoes')}</td><td>${n('largadas')}</td><td>${n('pontos')}</td><td>${media(t)}</td>
    <td>${n('vitorias')}</td><td>${n('podios')}</td><td>${n('pontuadas')}</td><td>${n('poles')}</td>
    <td>${n('voltas_rapidas')}</td><td>${n('completadas')}</td>
    <td class="esq">${t.equipes.map(([equipe, pais]) => `<span class="equipe">${bandeira(pais)} ${esc(equipe)}</span>`).join('')}</td></tr>`;
}

// um troféu por título mundial
function trofeus(nome) {
  const n = DADOS.maioresCampeoes.find(x => x.piloto === nome)?.titulos || 0;
  return n ? `<span class="trofeus" title="${n} ${n === 1 ? 'título mundial' : 'títulos mundiais'}">${'🏆'.repeat(n)}</span>` : '';
}

function cartaoPiloto(c) {
  const estreia = c.estreia ? `${nomeGP(c.estreia[1])} de ${c.estreia[0]}` : 'ainda não estreou';
  const titulos = ['Temp.', ...COLUNAS_CARREIRA.map(x => x[0])]
    .map((x, i) => `<th class="${i ? '' : 'fixa'}">${x}</th>`).join('') + '<th class="esq">Equipes</th>';
  return `<section class="pista carreira">
    <h2>${bandeiraTemporada(c.piloto)} ${piloto(c.piloto)}${trofeus(c.piloto)} <small>Estreia: ${estreia}</small></h2>
    <div class="rolagem"><table><thead><tr>${titulos}</tr></thead>
    <tbody>${c.temporadas.map(linhaTemporada).join('')}</tbody>
    <tfoot><tr><td class="fixa">Total</td><td></td>
      <td>${c.inscricoes}</td><td>${c.largadas}${fatia(c.largadas, c.inscricoes)}</td><td>${decimal(c.pontos)}</td><td>${media(c)}</td>
      <td>${c.vitorias}</td><td>${c.podios}</td><td>${c.pontuadas}</td><td>${c.poles}</td><td>${c.voltas_rapidas}</td>
      <td>${c.completadas}${fatia(c.completadas, c.largadas)}</td>
      <td class="esq">${c.equipes ? c.equipes + (c.equipes === 1 ? ' equipe' : ' equipes') : '–'}</td></tr></tfoot></table></div></section>`;
}

function desenharCarreiras() {
  const ordenados = [...CARREIRAS].sort((a, b) => comparar(sobrenome(a.piloto), sobrenome(b.piloto)) || comparar(a.piloto, b.piloto));
  const letras = [...new Set(ordenados.map(c => inicial(c.piloto)))];
  const caixa = document.getElementById('pistas');
  caixa.className = 'carreiras';
  caixa.innerHTML = `<div class="guia">
      <p class="siglas">${COLUNAS_CARREIRA.filter(([s]) => s !== 'Poles')
        .map(([s, e]) => `<span><b>${s}</b> ${e}</span>`).join('')}</p>
      <div class="letras">${letras.map(l => `<button type="button" data-letra="${l}">${l}</button>`).join('')}</div>
    </div>` +
    letras.map(l => `<h2 class="letra" id="letra-${l}">${l}</h2>` +
      ordenados.filter(c => inicial(c.piloto) === l).map(cartaoPiloto).join('')).join('');
  // a linha de cada letra fica um pouco mais larga que o maior cartão
  const maior = Math.max(...[...caixa.querySelectorAll('.carreira')].map(e => e.offsetWidth));
  caixa.style.setProperty('--faixa', maior + 60 + 'px');
  caixa.querySelectorAll('[data-letra]').forEach(b =>
    b.onclick = () => document.getElementById('letra-' + b.dataset.letra).scrollIntoView({ behavior: 'smooth' }));
}
