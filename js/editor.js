// Aba "Editar". As mudanças ficam salvas neste navegador; para valer no site
// publicado, baixe o dados.js e substitua o arquivo js/dados.js.

const CHAVE = 'muru-rascunho';
const ORIGINAL = JSON.stringify(DADOS); // como está no arquivo
let rascunhoAntigo = null;              // rascunho feito sobre outra versão do arquivo
let abaEditor = 'vitoriasPilotos';

// Carrega o rascunho antes de o site desenhar a primeira página
try {
  const salvo = JSON.parse(localStorage.getItem(CHAVE));
  if (salvo && salvo.base === ORIGINAL) Object.assign(DADOS, salvo.dados);
  else if (salvo && JSON.stringify(salvo.dados) !== ORIGINAL) rascunhoAntigo = salvo.dados;
} catch (e) { /* navegador sem armazenamento: segue sem rascunho */ }

const temMudancas = () => JSON.stringify(DADOS) !== ORIGINAL;

function salvar() {
  let aviso = temMudancas() ? 'Há alterações que ainda não estão no arquivo dados.js.' : 'Sem alterações.';
  try {
    if (temMudancas()) localStorage.setItem(CHAVE, JSON.stringify({ base: ORIGINAL, dados: DADOS }));
    else localStorage.removeItem(CHAVE);
  } catch (e) { aviso = 'Este navegador não guarda o rascunho: baixe o dados.js antes de fechar.'; }
  const el = document.getElementById('estado');
  if (el) el.textContent = aviso;
}

// ---------- O que pode ser editado em cada lista ----------
// [campo, título, tipo]
const PILOTO = ['piloto', 'Piloto', 'piloto'];
const VITORIAS = ['vitorias', 'Vitórias', 'inteiro'];
const CORRIDAS = ['corridas', 'Corridas', 'inteiro'];
const ANOS = ['anos', 'Anos (separe por vírgula)', 'anos'];
const ULTIMA = [['ultimaBandeira', 'Última vitória', 'bandeira'], ['ultimoAno', 'Ano', 'inteiro']];
const EQUIPE = [['bandeira', 'País', 'bandeira'], ['equipe', 'Equipe', 'texto'], ANOS];

const porcento = (parte = 'vitorias') => ['%', l => pct(l[parte], l.corridas)];
const qtdAnos = titulo => [titulo, l => l.anos.length];

const LISTAS = {
  vitoriasPilotos: { nome: 'Vitórias: pilotos', campos: [PILOTO, VITORIAS, CORRIDAS, ...ULTIMA], calculo: porcento() },
  vitoriasEquipes: { nome: 'Vitórias: equipes', campos: [['equipe', 'Equipe', 'texto'], ['logo', 'Arquivo da logo', 'texto'], VITORIAS, CORRIDAS, ...ULTIMA], calculo: porcento() },
  motores: { nome: 'Vitórias: motores', campos: [['bandeira', 'País', 'bandeira'], ['motor', 'Motor', 'texto'], VITORIAS, CORRIDAS], calculo: porcento() },
  numeros: { nome: 'Vitórias: números', campos: [['numero', 'N°', 'inteiro'], ['pilotos', 'Pilotos', 'pilotos'], VITORIAS, CORRIDAS], calculo: porcento() },
  campeoes: { nome: 'Campeões ano a ano', campos: [['ano', 'Ano', 'inteiro'], PILOTO, ['equipe', 'Equipe', 'texto'], VITORIAS, ['podios', 'Pódios', 'inteiro'], ['pontos', 'Pontos', 'decimal'], ['margem', 'Margem', 'decimal']] },
  maioresCampeoes: { nome: 'Maiores campeões', campos: [PILOTO, ANOS, ['ordem', 'Campeão (1°, 2°...)', 'texto']], calculo: qtdAnos('Títulos') },
  titulosPilotosPorEquipe: { nome: 'Títulos de pilotos por equipe', campos: EQUIPE, calculo: qtdAnos('Títulos') },
  titulosConstrutores: { nome: 'Construtores', campos: EQUIPE, calculo: qtdAnos('Títulos') },
  pontosCampeoes: { nome: 'Pontos por corrida', campos: [PILOTO, CORRIDAS, ['pontos', 'Pontos', 'decimal']], calculo: ['Média', l => numero(l.corridas ? l.pontos / l.corridas : 0, 2)] },
  hatTricks: { nome: 'Hat-tricks', campos: [PILOTO, ['hatTricks', 'Hat-tricks', 'inteiro'], CORRIDAS], calculo: porcento('hatTricks') },
  quadrupla: { nome: 'Quádrupla Coroa', campos: [PILOTO, ['venceu', 'Venceu em', 'circuitos']] },
  monaco: { nome: 'GP de Mônaco', campos: [PILOTO, ANOS], calculo: qtdAnos('Vitórias') },
  circuitos: { nome: 'Circuitos da Coroa', fixo: true, campos: [['sigla', 'Sigla', 'texto'], ['bandeira', 'Bandeira', 'bandeira'], ['nome', 'Nome', 'texto']] },
};

// ---------- Campos de formulário ----------
const opcoes = (lista, atual) => lista.map(([v, t]) =>
  `<option value="${esc(v)}" ${v === atual ? 'selected' : ''}>${esc(t)}</option>`).join('');
const nomesPilotos = () => Object.keys(DADOS.pilotos).sort((a, b) => a.localeCompare(b, 'pt-BR'));
const listaPaises = () => Object.entries(DADOS.paises).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'));
const seletorBandeira = (atributos, atual) =>
  `<span class="com-bandeira">${bandeira(atual)}<select ${atributos}>${opcoes(listaPaises(), atual)}</select></span>`;

function campo(l, i, [chave, titulo, tipo]) {
  const at = `data-i="${i}" data-c="${chave}" data-t="${tipo}" aria-label="${titulo}"`;
  const v = l[chave];
  if (tipo === 'bandeira') return seletorBandeira(at, v);
  if (tipo === 'piloto') return `<select ${at}>${opcoes(nomesPilotos().map(n => [n, n]), v)}</select>`;
  if (tipo === 'inteiro' || tipo === 'decimal')
    return `<input type="number" min="0" step="${tipo === 'inteiro' ? 1 : 0.5}" value="${v}" ${at} class="curto">`;
  if (tipo === 'anos') return `<input value="${v.join(', ')}" ${at}>`;
  if (tipo === 'circuitos') return DADOS.circuitos.map((c, k) =>
    `<label class="item"><input type="checkbox" data-k="${k}" ${at} ${v[k] ? 'checked' : ''}> ${esc(c.sigla)}</label>`).join('');
  if (tipo === 'pilotos') return v.map((p, k) =>
      `<span class="item">${esc(p)} <button data-acao="tirar" data-i="${i}" data-k="${k}" title="Tirar ${esc(p)}">×</button></span>`).join('') +
    `<select ${at}><option value="">+ piloto</option>${opcoes(nomesPilotos().filter(n => !v.includes(n)).map(n => [n, n]))}</select>`;
  return `<input value="${esc(v)}" ${at}>`;
}

// Alertas de valores estranhos (não impedem salvar)
function alerta(l) {
  if (l.vitorias > l.corridas) return 'mais vitórias que corridas';
  if (l.hatTricks > l.corridas) return 'mais hat-tricks que corridas';
  return '';
}

// ---------- Desenho do editor ----------
function desenharEditor() {
  const abas = [...Object.entries(LISTAS).map(([k, v]) => [k, v.nome]), ['pilotos', 'Pilotos (cadastro)']];
  const caixa = document.getElementById('editor');
  caixa.innerHTML = `
    <p class="nota">As mudanças aparecem na hora nas tabelas, mas só neste navegador. Para gravar de vez,
      baixe o <b>dados.js</b> e coloque no lugar de <b>js/dados.js</b>.</p>
    ${rascunhoAntigo ? `<p class="aviso">O arquivo dados.js mudou desde o último rascunho.
      <button data-acao="recuperar">Usar o rascunho antigo</button> <button data-acao="esquecer">Apagar rascunho</button></p>` : ''}
    <div class="barra">
      <label>Lista <select id="qual">${opcoes(abas, abaEditor)}</select></label>
      <button data-acao="baixar" class="principal">Baixar dados.js</button>
      <button data-acao="descartar">Descartar alterações</button>
      <span id="estado" class="nota"></span>
    </div>
    <div class="rolagem">${abaEditor === 'pilotos' ? tabelaPilotos() : tabelaLista()}</div>
    ${abaEditor === 'pilotos' ? '<button data-acao="novo-piloto">+ Novo piloto</button>'
      : LISTAS[abaEditor].fixo ? '' : '<button data-acao="nova-linha">+ Nova linha</button>'}`;
  salvar();
}

function tabelaLista() {
  const def = LISTAS[abaEditor];
  const titulos = [...def.campos.map(c => c[1]), ...(def.calculo ? [def.calculo[0]] : []), ''];
  return `<table class="edicao"><thead><tr>${titulos.map(t => `<th>${t}</th>`).join('')}</tr></thead><tbody>` +
    DADOS[abaEditor].map((l, i) => '<tr>' + def.campos.map(c => `<td>${campo(l, i, c)}</td>`).join('') +
      (def.calculo ? `<td class="calculado" data-i="${i}">${def.calculo[1](l)}</td>` : '') +
      `<td><span class="alerta" data-i="${i}">${alerta(l)}</span> ${def.fixo ? '' : `<button data-acao="apagar" data-i="${i}">Apagar</button>`}</td></tr>`
    ).join('') + '</tbody></table>';
}

function tabelaPilotos() {
  return `<table class="edicao"><thead><tr><th>Nome</th><th>País</th><th>Na ativa</th><th></th></tr></thead><tbody>` +
    nomesPilotos().map(n => `<tr>
      <td><input value="${esc(n)}" data-p="${esc(n)}" data-t="nome" aria-label="Nome"></td>
      <td>${seletorBandeira(`data-p="${esc(n)}" data-t="pais" aria-label="País"`, DADOS.pilotos[n])}</td>
      <td><input type="checkbox" data-p="${esc(n)}" data-t="ativo" aria-label="Na ativa" ${DADOS.ativos.includes(n) ? 'checked' : ''}></td>
      <td><button data-acao="apagar-piloto" data-p="${esc(n)}">Apagar</button></td></tr>`).join('') + '</tbody></table>';
}

// ---------- Ações ----------
const pilotoEmUso = n => Object.keys(LISTAS).some(k =>
  DADOS[k].some(l => l.piloto === n || (l.pilotos || []).includes(n)));

function renomear(antigo, novo) {
  if (!novo || novo === antigo) return;
  if (novo in DADOS.pilotos) return alert('Já existe um piloto com esse nome.');
  DADOS.pilotos[novo] = DADOS.pilotos[antigo];
  delete DADOS.pilotos[antigo];
  DADOS.ativos = DADOS.ativos.map(n => n === antigo ? novo : n);
  Object.keys(LISTAS).forEach(k => DADOS[k].forEach(l => {
    if (l.piloto === antigo) l.piloto = novo;
    if (l.pilotos) l.pilotos = l.pilotos.map(n => n === antigo ? novo : n);
  }));
}

function linhaNova() {
  const l = {};
  const ano = DADOS.campeoes.reduce((m, c) => Math.max(m, c.ano), 1949) + 1;
  LISTAS[abaEditor].campos.forEach(([chave, , tipo]) => {
    l[chave] = { piloto: nomesPilotos()[0], bandeira: listaPaises()[0][0], inteiro: 0, decimal: 0, texto: '', anos: [], pilotos: [], circuitos: [false, false, false, false] }[tipo];
  });
  if ('ano' in l) l.ano = ano;
  return l;
}

// Títulos e vitórias em Mônaco vêm da quantidade de anos
function recalcular() {
  ['maioresCampeoes', 'titulosPilotosPorEquipe', 'titulosConstrutores'].forEach(k => DADOS[k].forEach(l => l.titulos = l.anos.length));
  DADOS.monaco.forEach(l => l.vitorias = l.anos.length);
}

// Mesmo formato do arquivo original, para continuar fácil de ler
function textoDados() {
  const j = JSON.stringify;
  const linhas = ['// Todos os dados do site. Pode editar aqui ou pela aba "Editar".', 'const DADOS = {',
    `  ativos: ${j(DADOS.ativos)},`, '  pilotos: {',
    ...nomesPilotos().map(n => `    ${j(n)}: ${j(DADOS.pilotos[n])},`), '  },', `  paises: ${j(DADOS.paises)},`];
  Object.keys(LISTAS).forEach(k => linhas.push(`  ${k}: [`, ...DADOS[k].map(l => `    ${j(l)},`), '  ],'));
  return linhas.join('\n') + '\n};\n';
}

function baixar() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([textoDados()], { type: 'text/javascript' }));
  a.download = 'dados.js';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const caixaEditor = document.getElementById('editor');

caixaEditor.addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'qual') { abaEditor = el.value; return desenharEditor(); }
  const { t, p, c, i, k } = el.dataset;
  if (p !== undefined) { // cadastro de pilotos
    if (t === 'nome') renomear(p, el.value.trim());
    if (t === 'pais') DADOS.pilotos[p] = el.value;
    if (t === 'ativo') DADOS.ativos = el.checked ? [...DADOS.ativos, p] : DADOS.ativos.filter(n => n !== p);
    return desenharEditor();
  }
  const linha = DADOS[abaEditor][i];
  if (t === 'inteiro' || t === 'decimal') {
    const n = Math.max(0, Number(el.value) || 0);
    linha[c] = t === 'inteiro' ? Math.round(n) : n;
    el.value = linha[c];
  } else if (t === 'anos') {
    linha[c] = (el.value.match(/\d{4}/g) || []).map(Number).sort();
    el.value = linha[c].join(', ');
  } else if (t === 'circuitos') linha[c][k] = el.checked;
  else if (t === 'pilotos') linha[c].push(el.value);
  else linha[c] = el.value.trim();
  recalcular();
  if (t === 'pilotos' || t === 'bandeira') return desenharEditor();
  // atualiza só o que é calculado, sem perder o cursor
  const def = LISTAS[abaEditor];
  if (def.calculo) caixaEditor.querySelector(`.calculado[data-i="${i}"]`).textContent = def.calculo[1](linha);
  caixaEditor.querySelector(`.alerta[data-i="${i}"]`).textContent = alerta(linha);
  salvar();
});

caixaEditor.addEventListener('click', e => {
  const b = e.target.closest('button[data-acao]');
  if (!b) return;
  const { acao, i, k, p } = b.dataset;
  if (acao === 'baixar') return baixar();
  if (acao === 'descartar') {
    if (!confirm('Voltar aos dados do arquivo dados.js?')) return;
    Object.assign(DADOS, JSON.parse(ORIGINAL));
  }
  if (acao === 'recuperar') { Object.assign(DADOS, rascunhoAntigo); rascunhoAntigo = null; }
  if (acao === 'esquecer') rascunhoAntigo = null;
  if (acao === 'apagar') { if (!confirm('Apagar esta linha?')) return; DADOS[abaEditor].splice(i, 1); }
  if (acao === 'tirar') DADOS[abaEditor][i].pilotos.splice(k, 1);
  if (acao === 'nova-linha') { DADOS[abaEditor].push(linhaNova()); recalcular(); }
  if (acao === 'novo-piloto') {
    const nome = (prompt('Nome do novo piloto:') || '').trim();
    if (!nome) return;
    if (nome in DADOS.pilotos) return alert('Esse piloto já existe.');
    DADOS.pilotos[nome] = listaPaises()[0][0];
  }
  if (acao === 'apagar-piloto') {
    if (pilotoEmUso(p)) return alert('Este piloto aparece em alguma lista. Tire-o das listas antes.');
    if (!confirm(`Apagar ${p}?`)) return;
    delete DADOS.pilotos[p];
    DADOS.ativos = DADOS.ativos.filter(n => n !== p);
  }
  desenharEditor();
});
