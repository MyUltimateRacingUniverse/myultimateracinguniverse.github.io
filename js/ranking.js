// Páginas "Ranking de pilotos" e "Ranking de equipes" (dados em rankings.js).

const pontosBR = x => x.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

// nome clicável: destaca o mesmo piloto ou equipe em todas as tabelas da página
const marcavel = (nome, conteudo) => `<td class="esq marcavel" data-nome="${esc(nome)}">${conteudo}</td>`;

const tabelaRanking = (titulo, cabecalho, linhas, classe = '') => `<section class="pista ranking ${classe}">
  <h2>${titulo}</h2><div class="rolagem"><table><thead><tr>${cabecalho}</tr></thead><tbody>${linhas}</tbody></table></div></section>`;

function geral(titulo, rotulo, lista, campo, nome) {
  const linhas = lista.map((l, i) => `<tr><td>${i + 1}º</td><td>${bandeira(l.pais)}</td>
    ${marcavel(l[campo], nome(l[campo]))}<td><b>${pontosBR(l.pontos)}</b></td><td>${l.temporadas}</td></tr>`).join('');
  return tabelaRanking(titulo, `<th>N°</th><th>País</th><th class="esq">${rotulo}</th><th>Pts.</th><th title="temporadas disputadas">Temp.</th>`, linhas, 'geral');
}

// uma linha por temporada; a que ainda não começou fica em aberto no fim
function recordes(titulo, rotulo, lista, campo, nome, comEquipe = false) {
  const linhas = lista.map((l, i) => {
    const vazia = l.pontos === null;
    const andamento = !vazia && !l.encerrada ? ' <small>(em andamento)</small>' : '';
    return `<tr class="${vazia ? 'aberta' : ''}"><td>${vazia ? '–' : i + 1 + 'º'}</td>
      <td>${vazia ? '' : bandeira(l.pais)}</td>
      ${vazia ? '<td class="esq">–</td>' : marcavel(l[campo], nome(l[campo]))}
      ${comEquipe ? `<td class="esq">${vazia ? '' : comLogo(l.equipe)}</td>` : ''}
      <td><b>${vazia ? '–' : pontosBR(l.pontos)}</b></td><td>${vazia ? '–' : numero(l.percentual, 2) + '%'}</td>
      <td>${anoTemporada(l.ano)}${andamento}</td><td>${l.corridas}</td><td>${pontosBR(l.maximo)}</td></tr>`;
  }).join('');
  return tabelaRanking(titulo, `<th>N°</th><th>País</th><th class="esq">${rotulo}</th>${comEquipe ? '<th class="esq">Equipe</th>' : ''}
    <th>Pts.</th><th title="pontos conquistados em relação ao máximo possível">%</th><th>Temp.</th><th title="corridas na temporada">Corr.</th>
    <th title="máximo de pontos possível">Máx.</th>`, linhas);
}

function montarRanking(esquerda, direita) {
  const caixa = document.getElementById('pistas');
  caixa.className = 'rankings';
  caixa.innerHTML = `<p class="dica">Clique num nome para destacá-lo nas tabelas. <b>Máx.</b> é o máximo de pontos possível na temporada.</p>
    <div>${esquerda}</div><div class="direita">${direita}</div>`;
  caixa.querySelectorAll('.marcavel').forEach(td => td.onclick = () => {
    const ligar = !td.parentElement.classList.contains('marcada');
    caixa.querySelectorAll('.marcavel').forEach(o => o.parentElement.classList.toggle('marcada', ligar && o.dataset.nome === td.dataset.nome));
  });
}

const nomePiloto = p => piloto(p);
const nomeEquipe = e => comLogo(e);

function desenharRankingPilotos() {
  montarRanking(
    geral('Pontos na carreira', 'Piloto', RANKINGS.pilotos, 'piloto', nomePiloto),
    recordes('Recorde de pontos em uma temporada', 'Piloto', RANKINGS.recordePilotos, 'piloto', nomePiloto, true));
}

function desenharRankingEquipes() {
  montarRanking(
    geral('Pontos de todos os tempos', 'Equipe', RANKINGS.equipes, 'equipe', nomeEquipe),
    recordes('Recorde de pontos em uma temporada', 'Equipe', RANKINGS.recordeEquipes, 'equipe', nomeEquipe) +
    recordes('Recorde no Mundial de Construtores', 'Equipe', RANKINGS.recordeConstrutores, 'equipe', nomeEquipe));
}
