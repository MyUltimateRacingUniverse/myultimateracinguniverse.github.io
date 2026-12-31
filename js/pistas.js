// Páginas feitas com js/circuitos.js: vencedores por pista e recordes de volta.

const anoTemporada = a => TEMPORADAS.anos[a] ? `<a href="#temporada-${a}">${a}</a>` : a;

function cartaoPista(p) {
  const total = p.vencedores.length;
  const linhas = p.vencedores.map(v => `<tr><td>${anoTemporada(v.ano)}</td>
    <td class="esq">${bandeiraTemporada(v.piloto)} ${piloto(v.piloto)}</td>
    <td class="esq">${comLogo(v.equipe)}</td></tr>`).join('');
  const rodape = p.antigo ? `Última corrida: ${p.vencedores[total - 1].ano}`
    : p.previstas.length ? `${total ? 'Próxima edição' : 'Estreia prevista'}: ${p.previstas[0]}` : '';
  return `<section class="pista${total ? '' : ' vazia'}${p.antigo ? ' antiga' : ''}">
    <h2>${bandeira(p.bandeira)} ${esc(p.nome)} <small>${total ? total + (total === 1 ? ' corrida' : ' corridas') : 'sem vencedor'}</small></h2>
    ${total ? `<div class="rolagem"><table><thead><tr><th>Ano</th><th class="esq">Piloto</th><th class="esq">Equipe</th></tr></thead><tbody>${linhas}</tbody></table></div>` : ''}
    ${rodape ? `<p class="previstas">${rodape}</p>` : ''}</section>`;
}

function desenharPistas() {
  const caixa = document.getElementById('pistas');
  caixa.className = '';
  caixa.innerHTML = PISTAS.filter(p => !p.antigo).map(cartaoPista).join('') +
    `<div class="divisoria"><h2>Circuitos aposentados: nunca mais voltam</h2>
      <p>Foram usados apenas nos anos abaixo. Não estão em nenhum calendário futuro da Fórmula 1 e nunca mais serão utilizados.</p></div>` +
    PISTAS.filter(p => p.antigo).map(cartaoPista).join('');
}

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
