// Página "Temporadas": resultados corrida a corrida (dados em temporadas.js).

const APELIDOS_LOGO = { 'Scuderia Ferrari': 'ferrari', 'Cooper Car Company': 'cooper', 'Scuderia Centro Sud': 'centro-sud', 'Rob Walker Racing': 'rob-walker', 'Mercedes Daimler Benz': 'mercedes', 'Officine Alfieri Maserati': 'maserati' };
const slug = n => APELIDOS_LOGO[n] || n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// A bandeira de DADOS.pilotos tem prioridade sobre a das temporadas
const bandeiraTemporada = n => bandeira(DADOS.pilotos[n] || TEMPORADAS.pilotos[n]);

// Logo(s) + nome. Parcerias como "Porsche/Ferrari" mostram as duas logos
const comLogo = (equipe, classe = '') => `<span class="com-logo">${equipe.split('/').map(e => logo(slug(e), e)).join('')}
  <span class="${classe}">${esc(equipe)}</span></span>`;

// resultado = 1, "DNF", "" ou [posição, marca]
const ler = r => Array.isArray(r) ? r : [r, 0];
const corPosicao = (pos, pontua) => pos === 1 ? 'p1' : pos === 2 ? 'p2' : pos === 3 ? 'p3' : pontua ? 'pontua' : 'fora';

function miniPontuacao(pontuacao) {
  const itens = Object.entries(pontuacao).map(([chave, pontos]) => chave === 'FL'
    ? { rotulo: 'VMR', cor: 'vmr', pontos }
    : { rotulo: parseInt(chave) + 'º', cor: corPosicao(parseInt(chave), true), pontos });
  return `<table class="pontuacao"><caption>Sistema de pontuação</caption>
    <tr><th>Posição</th>${itens.map(i => `<td class="${i.cor}">${i.rotulo}</td>`).join('')}</tr>
    <tr><th>Pontos</th>${itens.map(i => `<td>${i.pontos.toLocaleString('pt-BR')}</td>`).join('')}</tr></table>`;
}

// pontua = posição que vale pontos naquela temporada
function celula(resultado, pontuacao) {
  const [pos, marca] = ler(resultado);
  if (pos === '') return `<td class="res">–${marca & 1 ? '<sup>P</sup>' : ''}</td>`;
  const pontua = Object.keys(pontuacao).some(k => parseInt(k) === pos);
  const cor = pos === 'DNF' ? 'dnf' : corPosicao(pos, pontua);
  const sinais = (marca & 1 ? 'P' : '') + (marca & 2 ? 'V' : '');
  return `<td class="res ${cor}">${pos === 'DNF' ? 'DNF' : pos + 'º'}${sinais ? `<sup>${sinais}</sup>` : ''}</td>`;
}

function tabelaTemporada(t, tipo) {
  const equipes = tipo === 'construtores';
  const linhas = t[tipo];
  const lider = linhas.length ? linhas[0].pontos : 0;
  const gps = t.disputada ? t.gps : [];
  const cabecalho = (t.disputada ? '<th>Pos.</th>' : '') +
    (equipes ? '<th>País</th><th class="fixa">Equipe</th>' : '<th>País</th><th>N°</th><th class="fixa">Piloto</th><th class="esq">Equipe</th>') +
    gps.map(g => { const c = TEMPORADAS.gps[g]; return `<th title="${c.nome}">${bandeira(c.bandeira)}<br>${g}</th>`; }).join('') +
    (t.disputada ? '<th>Pts.</th><th>Dif.</th>' : '');
  const corpo = linhas.map((l, i) => {
    const classe = l.particular ? 'particular' : '';
    const nomeEquipe = comLogo(equipes ? l.nome : l.equipe, classe);
    return `<tr>${t.disputada ? `<td>${i + 1}</td>` : ''}` +
      (equipes
        ? `<td>${bandeira(l.bandeira)}</td><td class="fixa esq">${nomeEquipe}</td>`
        : `<td>${bandeiraTemporada(l.nome)}</td><td>${l.num ?? ''}</td><td class="fixa">${esc(l.nome)}${l.rookie ? ' <span class="rookie" title="Estreante">R</span>' : ''}</td><td class="esq">${nomeEquipe}</td>`) +
      // nos construtores só interessa a posição, sem as marcas de pole e volta mais rápida
      (t.disputada ? l.res.map(r => celula(equipes ? ler(r)[0] : r, t.pontuacao)).join('') +
        `<td><b>${l.pontos.toLocaleString('pt-BR')}</b></td><td>${i ? (l.pontos - lider).toLocaleString('pt-BR') : '–'}</td>` : '') +
      '</tr>';
  }).join('');
  return `<div class="rolagem"><table class="temporada"><thead><tr>${cabecalho}</tr></thead><tbody>${corpo}</tbody></table></div>`;
}

const cartao = (rotulo, valor, detalhe = '') => `<div class="cartao"><small>${rotulo}</small><strong>${valor}</strong><span>${detalhe}</span></div>`;

// endereço: #temporada, #temporada-1958 ou #temporada-1958-construtores
function desenharTemporada() {
  const anos = Object.keys(TEMPORADAS.anos).map(Number);
  const [, pedido, aba] = location.hash.split('-');
  const ultima = Math.max(...anos.filter(a => TEMPORADAS.anos[a].disputada));
  const ano = TEMPORADAS.anos[pedido] ? Number(pedido) : ultima;
  const t = TEMPORADAS.anos[ano];
  const link = a => `#temporada-${a}`;

  document.getElementById('titulo').textContent = `Temporada ${ano}`;
  let html = '<div class="anos">' + anos.map(a =>
    `<a href="${link(a)}" class="${TEMPORADAS.anos[a].disputada ? '' : 'futura'}" ${a === ano ? 'aria-current="page"' : ''}>${a}</a>`).join('') + '</div>';

  if (t.disputada) {
    const [campeao, vice] = t.pilotos;
    // temporada em andamento: ainda é líder, não campeão
    const feitas = t.gps.filter((g, i) => t.pilotos.some(p => ler(p.res[i])[0] !== '')).length;
    html += '<div class="cartoes">' +
      cartao(t.encerrada ? 'Campeão' : 'Líder', `${bandeiraTemporada(campeao.nome)} ${esc(campeao.nome)}`, `${comLogo(campeao.equipe)} · ${campeao.pontos.toLocaleString('pt-BR')} pts.`) +
      cartao(t.encerrada ? 'Vice' : 'Vice-líder', `${bandeiraTemporada(vice.nome)} ${esc(vice.nome)}`, `a ${(campeao.pontos - vice.pontos).toLocaleString('pt-BR')} pts.`) +
      (t.construtores.length ? cartao(t.encerrada ? 'Construtor campeão' : 'Construtor líder', `${logo(slug(t.construtores[0].nome), t.construtores[0].nome)} ${esc(t.construtores[0].nome)}`, `${t.construtores[0].pontos.toLocaleString('pt-BR')} pts.`) : '') +
      cartao('Corridas', t.encerrada ? t.gps.length : `${feitas} de ${t.gps.length}`) + '</div>';
  } else {
    html += '<p class="aviso">Temporada ainda não disputada.</p><h2>Calendário</h2><ol class="calendario">' +
      t.gps.map(g => { const c = TEMPORADAS.gps[g]; return `<li>${bandeira(c.bandeira)} ${c.nome}</li>`; }).join('') + '</ol>';
  }

  // sistema de pontuação antes das tabelas, para ser visto primeiro
  html += miniPontuacao(t.pontuacao);
  if (t.disputada) html += `<p class="nota"><sup>P</sup> pole position · <sup>V</sup> volta mais rápida ·
    <span class="rookie">R</span> estreante · <span class="particular">equipe em vermelho</span>: particular</p>`;

  const irParaConstrutores = t.construtores.length
    ? `<button type="button" class="pular" onclick="document.getElementById('construtores').scrollIntoView({ behavior: 'smooth' })">↓ ${t.disputada ? 'Ver Mundial de Construtores' : 'Ver equipes inscritas'}</button>` : '';
  if (t.pilotos.length) {
    html += `<div class="secao"><h2>${t.disputada ? 'Mundial de Pilotos' : 'Pilotos inscritos'}</h2>${irParaConstrutores}</div>`;
    html += tabelaTemporada(t, 'pilotos');
  }

  if (t.construtores.length) {
    html += `<h2 id="construtores" class="titulo-construtores">${t.disputada ? 'Mundial de Construtores' : 'Equipes inscritas'}</h2>` +
      tabelaTemporada(t, 'construtores') +
      `<p class="nota">Apenas o carro mais bem colocado de cada equipe pontua.<br>
      <span class="particular">Nome em vermelho</span>: equipe particular (privada).</p>`;
  }
  document.getElementById('temporada').innerHTML = html;
  // endereços terminados em -construtores abrem direto na tabela das equipes
  if (aba === 'construtores') document.getElementById('construtores')?.scrollIntoView();
}
