// Maiores vencedores de cada equipe. Tudo é calculado a partir das temporadas (temporadas.js).

// Nomes diferentes da mesma equipe
const MESMA_EQUIPE = { 'Gordini': 'Simca-Gordini', 'Simca': 'Simca-Gordini', 'Simca Gordini': 'Simca-Gordini',
  'Kurtis Kraft': 'Kurtis-Kraft', 'Scuderia Centro Sud': 'Centro Sud' };

function vencedoresPorEquipe() {
  const equipes = {};
  const registro = (equipe, piloto) => {
    const e = equipes[equipe] ??= {};
    return e[piloto] ??= { piloto, vitorias: 0, corridas: 0, titulos: 0, primeira: 9999 };
  };
  Object.entries(TEMPORADAS.anos).filter(([, t]) => t.disputada).forEach(([ano, t]) => {
    t.pilotos.forEach((p, posicao) => p.equipe.split('/').forEach(nome => {
      const r = registro(MESMA_EQUIPE[nome] || nome, p.nome);
      p.res.map(x => ler(x)[0]).forEach(v => {
        if (v !== '') r.corridas++;
        if (v === 1) { r.vitorias++; r.primeira = Math.min(r.primeira, Number(ano)); }
      });
      if (posicao === 0 && t.encerrada) r.titulos++; // temporada em andamento ainda não dá título
    }));
  });
  return Object.entries(equipes).map(([equipe, pilotos]) => {
    const vencedores = Object.values(pilotos).filter(p => p.vitorias)
      .sort((a, b) => b.vitorias - a.vitorias || a.primeira - b.primeira);
    return { equipe, vencedores, total: vencedores.reduce((s, p) => s + p.vitorias, 0) };
  }).filter(e => e.total).sort((a, b) => b.total - a.total);
}

function desenharEquipes() {
  const caixa = document.getElementById('pistas');
  caixa.className = 'larga';
  caixa.innerHTML = vencedoresPorEquipe().map(e => `<section class="pista">
    <h2>${logo(slug(e.equipe), e.equipe)} ${esc(e.equipe)} <small>${e.total} ${e.total === 1 ? 'vitória' : 'vitórias'}</small></h2>
    <div class="rolagem"><table><thead><tr><th>País</th><th class="esq">Piloto</th><th>Vitórias</th><th>Corridas</th><th>%</th><th>Títulos pela<br>equipe</th></tr></thead>
    <tbody>${e.vencedores.map(p => `<tr><td>${bandeiraTemporada(p.piloto)}</td><td class="esq">${piloto(p.piloto)}</td>
      <td>${p.vitorias}</td><td>${p.corridas}</td><td>${pct(p.vitorias, p.corridas)}</td>
      <td>${p.titulos ? `<b>${p.titulos} ${p.titulos === 1 ? 'título' : 'títulos'}</b>` : '–'}</td></tr>`).join('')}</tbody></table></div>
  </section>`).join('');
}
