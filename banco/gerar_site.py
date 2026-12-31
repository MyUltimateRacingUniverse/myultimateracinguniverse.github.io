"""Gera js/dados.js, js/temporadas.js e js/circuitos.js a partir do banco de dados.

Uso:  python3 gerar_site.py arquivo_exportado
O arquivo é o resultado de  SELECT exportar_site();  (JSON puro ou a resposta salva do Supabase).
"""
import json
import pathlib
import re
import sys
import unicodedata

JS = pathlib.Path(__file__).resolve().parent.parent / 'js'


def ler_exportacao(caminho):
    texto = pathlib.Path(caminho).read_text(encoding='utf-8')
    try:
        dado = json.loads(texto)
    except ValueError:
        dado = None
    if isinstance(dado, dict) and 'result' in dado:  # resposta do conector do Supabase
        texto = dado['result']
        dado = None
    if dado is None:
        texto = re.search(r'\n(\[\{.*\}\])\n', texto, re.S).group(1)
        dado = json.loads(texto)
    if isinstance(dado, list):
        dado = dado[0]
    return dado.get('exportar_site', dado)


def num(v):
    """60.50 -> 60.5 e 34.00 -> 34"""
    v = float(v)
    return int(v) if v.is_integer() else v


def j(v):
    return json.dumps(v, ensure_ascii=False, separators=(',', ':'))


def slug(nome):
    s = unicodedata.normalize('NFD', nome).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


ORDINAL = {1: '1st', 2: '2nd', 3: '3rd'}


def gerar(banco):
    pais_piloto = {n: p for n, p, _ in banco['pilotos']}
    equipes = {n: (oficial or n, pais) for n, oficial, pais in banco['equipes']}
    gps = {c: (nome, pais) for c, nome, pais in banco['gps']}

    corridas = {}                                   # (ano, rodada) -> (gp, circuito)
    calendario = {}                                 # ano -> [gp, ...]
    for ano, rodada, gp, circuito in banco['corridas']:
        corridas[ano, rodada] = (gp, circuito)
        calendario.setdefault(ano, []).append(gp)

    inscritos = {}                                  # (ano, piloto) -> dados da inscrição
    por_ano = {}
    for ano, piloto, numero, estreante, particular, pontos, times in banco['inscricoes']:
        i = dict(ano=ano, piloto=piloto, numero=numero, estreante=estreante, particular=particular,
                 pontos=num(pontos), equipes=times, res={})
        inscritos[ano, piloto] = i
        por_ano.setdefault(ano, []).append(i)

    resultados = []
    for ano, rodada, piloto, equipe, posicao, dnf, pole, vr in banco['resultados'] or []:
        r = dict(ano=ano, rodada=rodada, piloto=piloto, equipe=equipe, pos=posicao,
                 dnf=bool(dnf), pole=bool(pole), vr=bool(vr), largou=posicao is not None or bool(dnf))
        resultados.append(r)
        inscritos[ano, piloto]['res'][rodada] = r
    resultados.sort(key=lambda r: (r['ano'], r['rodada']))
    vitorias = [r for r in resultados if r['pos'] == 1]

    construtores = {}
    for ano, equipe, exibido, particular, pontos in banco['construtores'] or []:
        construtores.setdefault(ano, []).append(
            dict(equipe=equipe, exibido=exibido, particular=particular, pontos=num(pontos)))

    # ---------- temporadas ----------
    temporadas, situacao = {}, {}
    for ano, sit, pontos_vr, posicoes in banco['temporadas']:
        situacao[ano] = sit
        tem_resultado = any(r['ano'] == ano for r in resultados)
        pontuacao = {ORDINAL.get(int(p), p + 'th'): float(v) for p, v in (posicoes or {}).items()}
        if float(pontos_vr):
            pontuacao['FL'] = float(pontos_vr)
        temporadas[ano] = dict(disputada=tem_resultado, encerrada=sit == 'encerrada', pontuacao=pontuacao,
                               gps=calendario.get(ano, []))

    def celula(r):
        if r is None:
            return ''
        valor = r['pos'] if r['pos'] is not None else ('DNF' if r['dnf'] else '')
        marca = r['pole'] + 2 * r['vr']
        return [valor, marca] if marca else valor

    def linha_piloto(i, rodadas):
        linha = dict(nome=i['piloto'], res=[celula(i['res'].get(n)) for n in rodadas], pontos=i['pontos'],
                     equipe='/'.join(x[1] for x in i['equipes']))
        if i['numero'] is not None:
            linha['num'] = i['numero']
        if i['estreante']:
            linha['rookie'] = True
        if i['particular']:
            linha['particular'] = True
        return linha

    def linha_construtor(c, ano, rodadas):
        res = []
        for n in rodadas:
            doDia = [r for r in resultados if r['ano'] == ano and r['rodada'] == n and r['equipe'] == c['equipe']]
            posicoes = [r['pos'] for r in doDia if r['pos'] is not None]
            res.append(min(posicoes) if posicoes else ('DNF' if any(r['dnf'] for r in doDia) else ''))
        linha = dict(nome=c['exibido'], res=res, pontos=c['pontos'])
        if c['particular']:
            linha['particular'] = True
        linha['bandeira'] = equipes[c['equipe']][1]
        return linha

    saida = ['// GERADO A PARTIR DO BANCO DE DADOS (banco/gerar_site.py). Não edite à mão.',
             '// res: posição em cada GP, "DNF" ou "" (não correu). [posição, marca]: 1 = pole, 2 = volta mais rápida, 3 = as duas.',
             'const TEMPORADAS = {',
             '  pilotos: ' + j({n: pais_piloto[n] for n in sorted(pais_piloto)}) + ',',
             '  gps: ' + j({c: dict(nome=n, bandeira=p) for c, (n, p) in gps.items()}) + ',',
             '  anos: {']
    for ano, t in temporadas.items():
        rodadas = range(1, len(t['gps']) + 1)
        saida += [f'    {ano}: {{',
                  f'      disputada:{j(t["disputada"])}, encerrada:{j(t["encerrada"])}, pontuacao:{j(t["pontuacao"])},',
                  f'      gps:{j(t["gps"])},',
                  '      pilotos:[']
        saida += ['        ' + j(linha_piloto(i, rodadas)) + ',' for i in por_ano.get(ano, [])]
        saida += ['      ],', '      construtores:[']
        saida += ['        ' + j(linha_construtor(c, ano, rodadas)) + ',' for c in construtores.get(ano, [])]
        saida += ['      ],', '    },']
    saida += ['  },', '};', '']
    (JS / 'temporadas.js').write_text('\n'.join(saida), encoding='utf-8')

    # ---------- carreiras (os números já vêm calculados pelo banco) ----------
    saida = ['// GERADO A PARTIR DO BANCO DE DADOS (banco/gerar_site.py). Não edite à mão.',
             'const CARREIRAS = [']
    saida += ['  ' + j(c) + ',' for c in banco['carreiras']]
    saida += ['];', '']
    (JS / 'carreiras.js').write_text('\n'.join(saida), encoding='utf-8')

    saida = ['// GERADO A PARTIR DO BANCO DE DADOS (banco/gerar_site.py). Não edite à mão.',
             'const RANKINGS = {']
    for nome, linhas in banco['rankings'].items():
        saida += [f'  {nome}: ['] + ['    ' + j(x) + ',' for x in linhas] + ['  ],']
    saida += ['};', '']
    (JS / 'rankings.js').write_text('\n'.join(saida), encoding='utf-8')

    # ---------- listas de estatísticas ----------
    def agrupar(lista, chave):
        grupos = {}
        for r in lista:
            grupos.setdefault(chave(r), []).append(r)
        return grupos

    salva = {(lista, chave): ordem for lista, chave, ordem in banco['ordem'] or []}
    desempate = lambda lista, chave: salva.get((lista, str(chave)), 10 ** 6)

    def ranking(lista_nome, grupos, contar_corridas):
        """Mais vitórias primeiro; no empate, a ordem salva; depois menos corridas e quem venceu antes."""
        linhas = []
        for nome, lista in grupos.items():
            ganhas = [r for r in lista if r['pos'] == 1]
            if ganhas:
                linhas.append((nome, len(ganhas), contar_corridas(lista), ganhas))
        return sorted(linhas, key=lambda x: (-x[1], desempate(lista_nome, x[0]), x[2], x[3][0]['ano'], x[3][0]['rodada']))

    largadas = [r for r in resultados if r['largou']]
    por_piloto = agrupar(largadas, lambda r: r['piloto'])
    por_equipe = agrupar([r for r in largadas if r['equipe']], lambda r: r['equipe'])
    distintas = lambda lista: len({(r['ano'], r['rodada']) for r in lista})

    def motor_de(r):
        return next((m for e, _, m in inscritos[r['ano'], r['piloto']]['equipes'] if e == r['equipe']), None)

    por_motor = agrupar([r for r in largadas if motor_de(r)], motor_de)
    bandeira_motor = dict(banco['motores'])

    def ultima(ganhas):
        r = ganhas[-1]
        return dict(ultimaBandeira=gps[corridas[r['ano'], r['rodada']][0]][1], ultimoAno=r['ano'])

    d = {}
    d['ativos'] = [n for n, _, ativo in banco['pilotos'] if ativo]
    d['pilotos'] = {n: pais_piloto[n] for n in sorted({r['piloto'] for r in vitorias})}
    d['paises'] = banco['paises']
    d['vitoriasPilotos'] = [dict(piloto=n, vitorias=v, corridas=c, **ultima(g))
                            for n, v, c, g in ranking('vitoriasPilotos', por_piloto, len)]
    d['vitoriasEquipes'] = [dict(equipe=n, logo=slug(n), vitorias=v, corridas=c, **ultima(g))
                            for n, v, c, g in ranking('vitoriasEquipes', por_equipe, distintas)]

    # campeões: só temporadas encerradas
    campeoes, construtores_campeoes = [], []
    for ano, sit in situacao.items():
        if sit != 'encerrada' or len(por_ano.get(ano, [])) < 2:
            continue
        primeiro, segundo = por_ano[ano][0], por_ano[ano][1]
        posicoes = [r['pos'] for r in primeiro['res'].values() if r['pos'] is not None]
        campeoes.append(dict(ano=ano, piloto=primeiro['piloto'],
                             equipe='/'.join(x[1] for x in primeiro['equipes']),
                             vitorias=posicoes.count(1), podios=sum(p <= 3 for p in posicoes),
                             pontos=primeiro['pontos'], margem=num(round(primeiro['pontos'] - segundo['pontos'], 2))))
        if construtores.get(ano):
            construtores_campeoes.append((ano, construtores[ano][0]['equipe']))
    d['campeoes'] = campeoes

    def em_ordem(lista_nome, grupos):
        """Ordem salva; quem é novo entra no fim, por ordem de chegada."""
        return sorted(grupos.items(), key=lambda x: (desempate(lista_nome, x[0]), x[1][0]['ano'], x[1][0]['rodada']))

    def titulos(pares):
        """pares (ano, nome) -> [(nome, [anos])], mais títulos primeiro"""
        g = {}
        for ano, nome in pares:
            g.setdefault(nome, []).append(ano)
        return sorted(g.items(), key=lambda x: (-len(x[1]), x[1][-1]))

    ordem_campeao = list(dict.fromkeys(c['piloto'] for c in campeoes))   # 1º campeão da história, 2º...
    d['maioresCampeoes'] = [dict(piloto=n, titulos=len(a), anos=a, ordem=f'{ordem_campeao.index(n) + 1}°')
                            for n, a in titulos((c['ano'], c['piloto']) for c in campeoes)]

    def por_titulo_de_equipe(pares):
        return [dict(equipe=equipes[n][0], bandeira=equipes[n][1], titulos=len(a), anos=a) for n, a in titulos(pares)]

    d['titulosPilotosPorEquipe'] = por_titulo_de_equipe(
        (c['ano'], por_ano[c['ano']][0]['equipes'][0][0]) for c in campeoes)
    d['titulosConstrutores'] = por_titulo_de_equipe(construtores_campeoes)

    pontos = {}
    for (ano, piloto), i in inscritos.items():
        pontos[piloto] = pontos.get(piloto, 0) + i['pontos']
    d['pontosCampeoes'] = sorted(
        [dict(piloto=n, corridas=len(por_piloto[n]), pontos=num(round(pontos[n], 2)))
         for n in dict.fromkeys(c['piloto'] for c in campeoes)],
        key=lambda x: -x['pontos'] / x['corridas'])

    hats = agrupar([r for r in vitorias if r['pole'] and r['vr']], lambda r: r['piloto'])
    d['hatTricks'] = [dict(piloto=n, hatTricks=len(v), corridas=len(por_piloto[n]))
                      for n, v in sorted(em_ordem('hatTricks', hats), key=lambda x: -len(x[1]))]
    d['motores'] = [dict(motor=n, bandeira=bandeira_motor[n], vitorias=v, corridas=c)
                    for n, v, c, _ in ranking('motores', por_motor, distintas)]

    coroa = sorted([c for c in banco['circuitos'] if c[3]], key=lambda c: c[4])
    circuito_de = lambda r: corridas[r['ano'], r['rodada']][1]
    nomes_coroa = [c[0] for c in coroa]
    venceram = agrupar([r for r in vitorias if circuito_de(r) in nomes_coroa], lambda r: r['piloto'])
    d['quadrupla'] = [dict(piloto=n, venceu=[any(circuito_de(r) == c for r in v) for c in nomes_coroa])
                      for n, v in em_ordem('quadrupla', venceram)]
    d['circuitos'] = [dict(sigla=c[3], bandeira=c[1], nome=c[0]) for c in coroa]
    monaco = agrupar([r for r in vitorias if circuito_de(r) == 'Mônaco'], lambda r: r['piloto'])
    d['monaco'] = [dict(piloto=n, vitorias=len(v), anos=[r['ano'] for r in v]) for n, v in sorted(em_ordem('monaco', monaco), key=lambda x: -len(x[1]))]

    numero_de = lambda r: inscritos[r['ano'], r['piloto']]['numero']
    com_numero = agrupar([r for r in largadas if str(numero_de(r)).isdigit()], lambda r: int(numero_de(r)))
    d['numeros'] = [dict(numero=n, pilotos=list(dict.fromkeys(r['piloto'] for r in g)), vitorias=v, corridas=c)
                    for n, v, c, g in ranking('numeros', com_numero, distintas)]

    saida = ['// GERADO A PARTIR DO BANCO DE DADOS (banco/gerar_site.py). Não edite à mão.',
             '// Porcentagens e médias são calculadas pelo site.js.', 'const DADOS = {']
    for chave, valor in d.items():
        if isinstance(valor, list) and valor and isinstance(valor[0], dict):
            saida += [f'  {chave}: ['] + ['    ' + j(x) + ',' for x in valor] + ['  ],']
        else:
            saida.append(f'  {chave}: {j(valor)},')
    saida += ['};', '']
    (JS / 'dados.js').write_text('\n'.join(saida), encoding='utf-8')

    # ---------- circuitos e recordes ----------
    pistas = []
    for nome, pais, aposentado, _, _, previsoes in banco['circuitos']:
        ganhas = [r for r in vitorias if circuito_de(r) == nome]
        disputados = {r['ano'] for r in ganhas}
        pista = dict(nome=nome, bandeira=pais)
        if aposentado:
            pista['antigo'] = True
        pista['previstas'] = [a for a in previsoes or [] if a not in disputados]
        pista['vencedores'] = [dict(ano=r['ano'], piloto=r['piloto'], equipe=r['equipe']) for r in ganhas]
        pistas.append(pista)

    recordes = []
    for nome, pais, tempo, ano, desde, pilotos in banco['tracados']:
        r = dict(circuito=nome, bandeira=pais)
        if tempo:
            s = float(tempo)
            r['tempo'] = f'{int(s // 60)}:{s % 60:06.3f}' if s >= 60 else f'{s:.3f}'
            r['pilotos'] = pilotos or []
            r['ano'] = ano
        if desde:
            r['desde'] = desde
        recordes.append(r)

    saida = ['// GERADO A PARTIR DO BANCO DE DADOS (banco/gerar_site.py). Não edite à mão.',
             '// "antigo": true põe o circuito na parte "aposentados". O site mostra só a primeira data prevista.',
             'const PISTAS = [']
    saida += ['  ' + j(p) + ',' for p in pistas] + ['];', '', 'const RECORDES = [']
    saida += ['  ' + j(r) + ',' for r in recordes] + ['];', '']
    (JS / 'circuitos.js').write_text('\n'.join(saida), encoding='utf-8')


if __name__ == '__main__':
    gerar(ler_exportacao(sys.argv[1]))
    print('Arquivos do site gerados em', JS)
