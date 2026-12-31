// Monta as páginas a partir de DADOS (js/dados.js).

// ---------- Ajudantes ----------
// Impede que aspas ou < > nos dados quebrem a página
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const numero = (x, casas = 0) => x.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
const pct = (parte, total) => numero(total ? parte / total * 100 : 0, 2) + '%';
const bandeira = c => `<img class="bandeira" src="img/bandeiras/${c}.png" alt="${esc(DADOS.paises[c] || c)}" title="${esc(DADOS.paises[c] || c)}">`;
const bandeiraDe = p => bandeira(DADOS.pilotos[p]);
const piloto = p => `<span class="${DADOS.ativos.includes(p) ? 'ativo' : ''}">${esc(p)}</span>`;
// Se a imagem da logo não existir, mostra a inicial da equipe
const logo = (slug, nome) => `<img class="logo" src="img/equipes/${esc(slug)}.png" alt="${esc(nome)}" title="${esc(nome)}"
  data-inicial="${esc(nome.charAt(0))}" onerror="semLogo(this)">`;
function semLogo(img) {
  const s = document.createElement('span');
  s.className = 'sem-logo';
  s.textContent = img.dataset.inicial;
  img.replaceWith(s);
}

// Cada coluna: [título, função que gera o conteúdo, classe CSS, valor usado para ordenar]
const col = (titulo, html, classe = '', ordem) => ({ titulo, html, classe, ordem });
const colBandeiraPiloto = () => col('País', l => bandeiraDe(l.piloto), '', l => DADOS.pilotos[l.piloto]);
const colPiloto = () => col('Piloto', l => piloto(l.piloto), 'esq', l => l.piloto);
const colNum = (titulo, campo, casas = 0) => col(titulo, l => numero(l[campo], casas), '', l => l[campo]);
// Anos não levam ponto de milhar
const colAno = (titulo, campo) => col(titulo, l => l[campo], '', l => l[campo]);
const colPct = (parte, total) => col('%', l => pct(l[parte], l[total]), '', l => l[parte] / l[total]);
const colUltima = () => [
  col('Últ.', l => bandeira(l.ultimaBandeira), '', l => l.ultimaBandeira),
  colAno('Ano', 'ultimoAno'),
];
const colAnos = () => col('Anos', l => l.anos.join(', '), 'esq', l => l.anos[0]);
const titulosEquipe = () => [
  col('País', l => bandeira(l.bandeira), '', l => l.bandeira),
  col('Equipe', l => comLogo(l.equipe), 'esq', l => l.equipe),
  colNum('Títulos', 'titulos'), colAnos(),
];
const notaAtivos = 'Pilotos em vermelho negrito ainda estão na ativa. Clique no título de uma coluna para ordenar.';

// Quadro explicativo da Quádrupla Coroa; os números saem da própria tabela
function legendaCoroa() {
  const completos = DADOS.quadrupla.filter(l => l.venceu.every(Boolean)).map(l => l.piloto);
  const cartoes = DADOS.circuitos.map((c, i) => {
    const total = DADOS.quadrupla.filter(l => l.venceu[i]).length;
    return `<div class="joia">${bandeira(c.bandeira)}<strong>${esc(c.nome)}</strong>
      <span class="sigla">${esc(c.sigla)}</span><small>${total} ${total === 1 ? 'vencedor' : 'vencedores'}</small></div>`;
  }).join('');
  return `<section class="coroa">
    <h2>👑 Os quatro circuitos da coroa</h2>
    <p>Para completar a Quádrupla Coroa, o piloto precisa vencer nos quatro.</p>
    <div class="joias">${cartoes}</div>
    <p class="coroa-status">${completos.length ? 'Já completaram: <strong>' + completos.map(esc).join(', ') + '</strong>' : 'Ninguém completou a coroa ainda.'}</p>
    <p class="coroa-chave"><span class="chave sim">✓</span> venceu <span class="chave nao">X</span> ainda não venceu</p>
  </section>`;
}

// ---------- Páginas ----------
const PAGINAS = [
  { id: 'vitorias-pilotos', padrao: (a, b) => b.vitorias - a.vitorias, grupo: 'Vitórias', menu: 'Pilotos', titulo: 'Vencedores da Fórmula 1', linhas: () => DADOS.vitoriasPilotos,
    colunas: () => [colBandeiraPiloto(), colPiloto(), colNum('Vitórias', 'vitorias'), colNum('Corridas', 'corridas'), colPct('vitorias', 'corridas'), ...colUltima()] },

  { id: 'vitorias-equipes', padrao: (a, b) => b.vitorias - a.vitorias, grupo: 'Vitórias', menu: 'Equipes', titulo: 'Equipes vencedoras', linhas: () => DADOS.vitoriasEquipes,
    colunas: () => [col('Eqp.', l => logo(l.logo, l.equipe), '', l => l.equipe), col('Equipe', l => esc(l.equipe), 'esq', l => l.equipe),
      colNum('Vitórias', 'vitorias'), colNum('Corridas', 'corridas'), colPct('vitorias', 'corridas'), ...colUltima()] },

  { id: 'motores', padrao: (a, b) => b.vitorias - a.vitorias, grupo: 'Vitórias', menu: 'Motores', titulo: 'Vitórias por fornecedora de motor', linhas: () => DADOS.motores,
    colunas: () => [col('País', l => bandeira(l.bandeira), '', l => l.bandeira), col('Logo', l => logo(slug(l.motor), l.motor), '', l => l.motor), col('Motor', l => esc(l.motor), 'esq', l => l.motor),
      colNum('Vitórias', 'vitorias'), colNum('Corridas', 'corridas'), colPct('vitorias', 'corridas')] },

  { id: 'numeros', padrao: (a, b) => b.vitorias - a.vitorias, grupo: 'Vitórias', menu: 'Números', titulo: 'Números vencedores de corridas', linhas: () => DADOS.numeros,
    colunas: () => [colNum('N°', 'numero'),
      col('Pilotos', l => l.pilotos.map((p, i) => `<span class="item">${bandeiraDe(p)} ${piloto(p)}${i < l.pilotos.length - 1 ? ',' : ''}</span>`).join(' '), 'lista', l => l.pilotos[0]),
      colNum('Vitórias', 'vitorias'), colNum('Corridas', 'corridas'), colPct('vitorias', 'corridas'),
      col('Qtd. pilotos', l => l.pilotos.length, '', l => l.pilotos.length)] },

  { id: 'pistas', grupo: 'Vitórias', menu: 'Por pista', titulo: 'Vencedores em cada pista', desenho: desenharPistas },

  { id: 'vencedores-equipes', grupo: 'Vitórias', menu: 'Vencedores por equipe', titulo: 'Maiores vencedores de cada equipe', desenho: desenharEquipes },

  { id: 'campeoes', padrao: (a, b) => a.ano - b.ano, grupo: 'Campeonatos', menu: 'Ano a ano', titulo: 'Campeões Mundiais', linhas: () => DADOS.campeoes,
    colunas: () => [col('Ano', l => TEMPORADAS.anos[l.ano] ? `<a href="#temporada-${l.ano}">${l.ano}</a>` : l.ano, '', l => l.ano), colBandeiraPiloto(), colPiloto(), col('Equipe', l => comLogo(l.equipe), 'esq', l => l.equipe),
      colNum('Vitórias', 'vitorias'), colNum('Pódios', 'podios'),
      col('Pts.', l => l.pontos.toLocaleString('pt-BR'), '', l => l.pontos),
      col('Margem', l => `${l.margem.toLocaleString('pt-BR')} ${l.margem === 1 ? 'pt.' : 'pts.'}`, '', l => l.margem)] },

  { id: 'maiores', padrao: (a, b) => b.titulos - a.titulos, grupo: 'Campeonatos', menu: 'Maiores campeões', titulo: 'Maiores Campeões Mundiais', linhas: () => DADOS.maioresCampeoes,
    colunas: () => [colBandeiraPiloto(), colPiloto(), colNum('Títulos', 'titulos'), colAnos(),
      col('Campeão', l => esc(l.ordem), '', l => parseInt(l.ordem))] },

  { id: 'titulos-pilotos', padrao: (a, b) => b.titulos - a.titulos, grupo: 'Campeonatos', menu: 'Pilotos por equipe', titulo: 'Títulos de pilotos por equipe', linhas: () => DADOS.titulosPilotosPorEquipe, colunas: titulosEquipe },
  { id: 'construtores', padrao: (a, b) => b.titulos - a.titulos, grupo: 'Campeonatos', menu: 'Construtores', titulo: 'Títulos de construtores', linhas: () => DADOS.titulosConstrutores, colunas: titulosEquipe },

  { id: 'pontos', grupo: 'Recordes', menu: 'Pontos por corrida', titulo: 'Pontos por corrida dos campeões', linhas: () => DADOS.pontosCampeoes,
    colunas: () => [colBandeiraPiloto(), colPiloto(), colNum('Corridas', 'corridas'),
      col('Pontos', l => l.pontos.toLocaleString('pt-BR'), '', l => l.pontos),
      col('Média', l => numero(l.pontos / l.corridas, 2), '', l => l.pontos / l.corridas)] },

  { id: 'hat-tricks', padrao: (a, b) => b.hatTricks - a.hatTricks, grupo: 'Recordes', menu: 'Hat-tricks', titulo: 'Hat-tricks', nota: 'Hat-trick: vitória, pole e volta mais rápida na mesma corrida.', linhas: () => DADOS.hatTricks,
    colunas: () => [colBandeiraPiloto(), colPiloto(), colNum('Hat-tricks', 'hatTricks'), colNum('Corridas', 'corridas'), colPct('hatTricks', 'corridas')] },

  { id: 'quadrupla-coroa', grupo: 'Recordes', menu: 'Quádrupla Coroa', titulo: 'Vencedores da Quádrupla Coroa', linhas: () => DADOS.quadrupla,
    legenda: legendaCoroa,
    colunas: () => [colBandeiraPiloto(), colPiloto(),
      ...DADOS.circuitos.map((c, i) => col(`${bandeira(c.bandeira)}<br>${esc(c.sigla)}`,
        l => l.venceu[i] ? '✓' : 'X', l => l.venceu[i] ? 'sim' : 'nao', l => l.venceu[i] ? 1 : 0))] },

  { id: 'recordes-circuitos', grupo: 'Recordes', menu: 'Recordes de circuitos', titulo: 'Recordes de tempo em cada circuito', linhas: () => RECORDES.filter(r => r.tempo), colunas: colunasRecordes },

  { id: 'monaco', padrao: (a, b) => b.vitorias - a.vitorias, grupo: 'Recordes', menu: 'GP de Mônaco', titulo: 'Vencedores do GP de Mônaco', linhas: () => DADOS.monaco,
    colunas: () => [colBandeiraPiloto(), colPiloto(), colNum('Vitórias', 'vitorias'), colAnos()] },

  { id: 'carreiras', grupo: 'Pilotos', menu: 'Estatísticas por piloto', titulo: 'Estatísticas dos pilotos', desenho: desenharCarreiras },

  { id: 'ranking-pilotos', grupo: 'Rankings', menu: 'Pontos dos pilotos', titulo: 'Ranking de pontos dos pilotos', desenho: desenharRankingPilotos },
  { id: 'ranking-equipes', grupo: 'Rankings', menu: 'Pontos das equipes', titulo: 'Ranking de pontos das equipes', desenho: desenharRankingEquipes },
];

// ---------- Desenho da página ----------
// deixa marcado o botão do grupo em que está a página aberta
function marcarGrupo() {
  document.querySelectorAll('nav .grupo').forEach(g => g.classList.toggle('atual', !!g.querySelector('a[aria-current]')));
}

function desenhar() {
  const emTemporada = location.hash.startsWith('#temporada');
  document.getElementById('temporada').hidden = !emTemporada;
  ['nota', 'legenda'].forEach(id => document.getElementById(id).hidden = emTemporada);
  document.querySelector('main > .rolagem').hidden = emTemporada;
  const pagina = PAGINAS.find(p => '#' + p.id === location.hash) || PAGINAS[0];
  const emCartoes = !emTemporada && !!pagina.desenho; // página sem a tabela única
  document.getElementById('pistas').hidden = !emCartoes;
  if (emCartoes) document.querySelector('main > .rolagem').hidden = document.getElementById('legenda').hidden = true;
  document.querySelector('main').classList.toggle('largo', emTemporada || emCartoes);
  if (emTemporada) {
    document.querySelectorAll('nav a').forEach(a =>
      a.hash === '#temporada' ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    marcarGrupo();
    return desenharTemporada();
  }
  document.querySelectorAll('nav a').forEach(a =>
    a.hash === '#' + pagina.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  marcarGrupo();
  document.getElementById('titulo').textContent = pagina.titulo;
  if (emCartoes) {
    document.getElementById('nota').textContent = 'Pilotos em vermelho negrito ainda estão na ativa.';
    return pagina.desenho();
  }
  const colunas = pagina.colunas();
  let linhas = [...pagina.linhas()];
  if (pagina.padrao) linhas.sort(pagina.padrao);
  let colunaOrdenada = -1, sentido = 1;

  document.getElementById('nota').textContent = (pagina.nota ? pagina.nota + ' ' : '') + notaAtivos;
  document.getElementById('legenda').innerHTML = pagina.legenda ? pagina.legenda() : '';

  const tabela = document.getElementById('tabela');
  function preencher() {
    const cabecalho = colunas.map(c => `<th class="${typeof c.classe === 'string' ? c.classe : ''}">${c.titulo}</th>`).join('');
    const corpo = linhas.map(l => '<tr>' + colunas.map(c => {
      const classe = typeof c.classe === 'function' ? c.classe(l) : c.classe;
      return `<td class="${classe}">${c.html(l)}</td>`;
    }).join('') + '</tr>').join('');
    tabela.innerHTML = `<thead><tr>${cabecalho}</tr></thead><tbody>${corpo}</tbody>`;

    tabela.querySelectorAll('th').forEach((th, i) => th.onclick = () => {
      const valor = colunas[i].ordem;
      // primeiro clique: texto de A a Z, números do maior para o menor
      if (colunaOrdenada === i) sentido = -sentido;
      else if (linhas.length) sentido = typeof valor(linhas[0]) === 'string' ? 1 : -1;
      colunaOrdenada = i;
      linhas.sort((a, b) => {
        const x = valor(a), y = valor(b);
        return sentido * (typeof x === 'string' ? x.localeCompare(y, 'pt-BR') : x - y);
      });
      preencher();
    });
  }
  preencher();
}

// ---------- Menu ----------
const grupos = [...new Set(PAGINAS.map(p => p.grupo))];
const menu = document.getElementById('menu');
menu.innerHTML = '<div class="temporadas"><a href="#temporada">🏁 Temporadas</a></div>' + grupos.map(g => `<div class="grupo">
  <button type="button" aria-expanded="false">${g} <span aria-hidden="true">▾</span></button><div class="opcoes" hidden>` +
  PAGINAS.filter(p => p.grupo === g).map(p => `<a href="#${p.id}">${p.menu}</a>`).join('') + '</div></div>').join('');

// cada grupo abre a sua lista; só um fica aberto por vez
function abrirGrupo(alvo) {
  menu.querySelectorAll('button').forEach(b => {
    b.setAttribute('aria-expanded', b === alvo);
    b.nextElementSibling.hidden = b !== alvo;
  });
}
menu.querySelectorAll('button').forEach(b => b.onclick = () => abrirGrupo(b.getAttribute('aria-expanded') === 'true' ? null : b));
// fecha ao escolher uma página, clicar fora ou apertar Esc
document.addEventListener('click', e => { if (!e.target.closest('nav button')) abrirGrupo(null); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') abrirGrupo(null); });

window.addEventListener('hashchange', () => { abrirGrupo(null); desenhar(); });
desenhar();
