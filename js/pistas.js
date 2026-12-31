// Páginas feitas com js/circuitos.js: vencedores por pista e recordes de volta.

const anoTemporada = a => TEMPORADAS.anos[a] ? `<a href="#temporada-${a}">${a}</a>` : a;

function desenharPistas() {
  document.getElementById('pistas').innerHTML = PISTAS.filter(p => !p.antigo).map(p => {
    const total = p.vencedores.length;
    const linhas = p.vencedores.map(v => `<tr><td>${anoTemporada(v.ano)}</td>
      <td class="esq">${bandeiraTemporada(v.piloto)} ${piloto(v.piloto)}</td>
      <td class="esq">${comLogo(v.equipe)}</td></tr>`).join('');
    const previstas = p.previstas.length
      ? `<p class="previstas">${total ? 'Próxima edição' : 'Estreia prevista'}: ${p.previstas[0]}</p>` : '';
    return `<section class="pista${total ? '' : ' vazia'}">
      <h2>${bandeira(p.bandeira)} ${esc(p.nome)} <small>${total ? total + (total === 1 ? ' corrida' : ' corridas') : 'sem vencedor'}</small></h2>
      ${total ? `<div class="rolagem"><table><thead><tr><th>Ano</th><th class="esq">Piloto</th><th class="esq">Equipe</th></tr></thead><tbody>${linhas}</tbody></table></div>` : ''}
      ${previstas}</section>`;
  }).join('');
}

// Circuitos que não voltam mais: uma linha por circuito, só com o essencial
const colunasAntigas = () => [
  col('País', p => bandeira(p.bandeira), '', p => p.bandeira),
  col('Circuito', p => esc(p.nome), 'esq', p => p.nome),
  col('Corridas', p => p.vencedores.length, '', p => p.vencedores.length),
  col('Vencedores', p => p.vencedores.map(v =>
    `<span class="item">${anoTemporada(v.ano)} ${bandeiraTemporada(v.piloto)} ${piloto(v.piloto)}</span>`).join(' '),
    'lista', p => p.vencedores[0].ano),
];

// Tempo "35.300" ou "1:25.55" em segundos, só para ordenar (sem tempo vai para o fim)
const segundos = t => t ? t.split(':').reduce((total, parte) => total * 60 + Number(parte), 0) : 1e9;

const colunasRecordes = () => [
  col('País', l => bandeira(l.bandeira), '', l => l.bandeira),
  col('Circuito', l => esc(l.circuito), 'esq', l => l.circuito),
  col('Tempo', l => l.tempo ? `<strong>${esc(l.tempo)}</strong>` : '–', '', l => segundos(l.tempo)),
  col('Piloto', l => l.pilotos
    ? l.pilotos.map(p => `<span class="item">${bandeiraTemporada(p)} ${piloto(p)}</span>`).join(' / ')
    : `<span class="sem-recorde">Sem recorde (traçado a partir de ${l.desde})</span>`, 'esq', l => l.pilotos ? l.pilotos[0] : 'zzz'),
  col('Ano', l => l.ano ? anoTemporada(l.ano) : '–', '', l => l.ano || 0),
];
