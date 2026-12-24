#!/usr/bin/env python3
"""Ajusta, em matrículas reais de alunos do C&T, as chances que a Party usa (src/lib/party-chances.ts) e gera
src/content/grade/chances.ts. Precisa de numpy. Só saem daqui números agregados: nenhum dado de aluno entra no site.

    python3 scripts/grade/ajustar-chances.py ALUNOS PET RANKING

ALUNOS   pasta datasets/ de github.com/celeron550/Dataset-Alunos-ECT: histórico anônimo de matrículas do C&T
PET      pasta databases/ de github.com/PETCC-UFRN/data-pet (2.0-dados-abertos-UFRN/1-limpeza-de-dados): turmas.csv e
         avaliacoes_Docentes_Turmas.csv
RANKING  banco SQLite de github.com/devarthurribeiro/ranking-docentes-ufrn (o mesmo de gerar-docentes.py), só para
         ligar o id do componente ao código dele
Os três são cópias tratadas dos dados abertos da UFRN (dados.ufrn.br).

1. MATÉRIA. Para cada aluno e semestre: as obrigatórias que ele já podia pagar e se pagou no semestre seguinte.
   Regressão logística com o que a party sabe da pessoa: quantos semestres a matéria está à frente da mais atrasada,
   quanto das obrigatórias já foi, se cabem no teto de horas e se ela acabou de ser liberada (o pré-requisito fechou
   agora). Só entram alunos de histórico coerente (o aproveitamento de matéria não aparece nos dados, e quem cursou
   Cálculo II sem Cálculo I aprovado atrapalharia) e os semestres de JANELA, depois da pandemia: com eles a conta
   acertou melhor as matrículas de 2024, já na grade nova (scripts/grade/conferir-chances.ts).
   O efeito de cada matéria foi testado e ficou de fora: melhora na grade antiga e piora na nova.
2. TURMA. Entre as turmas da mesma matéria no mesmo semestre, a parte dos pedidos de matrícula que cada uma recebeu,
   contra a nota que o professor tinha antes (logit condicional)."""
import collections, csv, math, os, re, sqlite3, sys
import numpy as np

JANELA = ("2021.2", "2023.2")
TURMAS_DESDE = "2021"
MIN_AVAL, SATURA, L2 = 20, 0.2, 1.0
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "src", "content", "grade", "chances.ts")
# semestres na ordem em que aconteceram; em 2020 o primeiro foi suspenso e voltou remoto como 2020.6
ORDEM = [s for a in range(2009, 2025) for s in (["2020.6", "2020.2"] if a == 2020 else [f"{a}.1", f"{a}.2"])]
IX = {s: i for i, s in enumerate(ORDEM)}
CURSOU = re.compile(r"APROVADO|REPROVADO|TRANCADO|DESISTENCIA")
PAGOU = re.compile(r"APROVADO|DISPENSADO|CUMPRIU")
# pré-requisitos da grade ECT2 (2015 a 2023), tirados dos próprios dados: sem eles quase ninguém cursa a matéria
PRE = {"ECT2201": ["ECT2103"], "ECT2202": ["ECT2102"], "ECT2204": ["ECT2103"], "ECT2205": ["ECT2105"], "ECT2207": ["ECT2103"], "ECT2301": ["ECT2201"], "ECT2303": ["ECT2203"], "ECT2304": ["ECT2204"], "ECT2307": ["ECT2204"], "ECT2401": ["ECT2303"], "ECT2402": ["ECT2304"], "ECT2403": ["ECT2307", "ECT2304"]}
HORAS = {**dict.fromkeys(["ECT2105", "ECT2106", "ECT2205", "ECT2302", "ECT2305", "ECT2307", "ECT2403"], 30), "ECT2103": 90}


def matriculas(pasta, ch_de):
    """(aluno, semestre, matéria) → linhas da regressão, e a chance de cada matéria no 1º semestre."""
    nivel, grupos, ajuda = {}, {}, collections.defaultdict(set)
    for r in csv.DictReader(open(os.path.join(pasta, "mapeamento_niveis_equivalencias.csv"), encoding="utf-8")):
        k = r["Código"]
        nivel[k] = int(r["Nível"][0])
        grupos[k] = [[k]] + [re.split(r"\s+E\s+", g.strip()) for g in re.split(r"\s+OU\s+", r["equivalencia"])]
        for g in grupos[k]:
            for x in g:
                ajuda[x].add(k)
    arq = next(f for f in os.listdir(pasta) if f.startswith("matriculas_"))
    hist = collections.defaultdict(list)
    with open(os.path.join(pasta, arq), encoding="utf-8") as f:
        # só quatro colunas: as socioeconômicas do arquivo não são usadas
        sep = ";" if ";" in f.readline() else ","
        f.seek(0)
        for r in csv.DictReader(f, delimiter=sep):
            s = IX.get(f"{r['ano_turma']}.{r['periodo_turma']}")
            if s is not None:
                hist[r["id_discente"]].append((s, r["codigo"], bool(CURSOU.match(r["descricao"])), bool(PAGOU.match(r["descricao"]))))
    linhas, inicio, n_inicio = [], collections.Counter(), 0
    for aluno, ls in hist.items():
        sems = sorted({s for s, *_ in ls})
        if sems[0] < IX["2014.1"]:
            continue
        h = []
        for s in sems:
            pagos = {c for t, c, _, p in ls if t < s and p}
            feitas = {k for k, gs in grupos.items() if any(all(x in pagos for x in g) for g in gs)}
            cods = [c for t, c, cur, _ in ls if t == s and cur]
            h.append((s, feitas, {k for c in cods for k in ajuda.get(c, ())}, cods))
        if any(d not in fe for _, fe, cs, _ in h for c in cs - fe for d in PRE.get(c, [])):
            continue
        if sems[0] >= IX["2015.1"]:
            n_inicio += 1
            inicio.update(h[0][2])
        for (s0, fe0, _, _), (s, fe, cs, cods) in zip(h, h[1:]):
            teto = sum(min(120, ch_de.get(c, 60)) for c in cods)
            if s0 != s - 1 or not teto or not IX[JANELA[0]] <= s <= IX[JANELA[1]]:
                continue
            falta = [c for c in nivel if c not in fe]
            pode = [c for c in falta if all(d in fe for d in PRE.get(c, []))]
            horas = sum(HORAS.get(c, 60) for c in pode)
            for c in pode:
                frente = nivel[c] - min(nivel[x] for x in falta)
                recente = not all(d in fe0 for d in PRE.get(c, []))
                linhas.append((aluno, [frente == 1, frente >= 2, 1 - len(falta) / len(nivel), min(SATURA, math.log(min(480, max(60, teto)) / horas)), recente], c in cs))
    primeiro = [inicio[c] / n_inicio for c, n in nivel.items() if n == 1]
    return linhas, sum(primeiro) / len(primeiro)


def logistica(X, y):
    X1 = np.column_stack([np.ones(len(X)), X])
    pen = np.diag([0.0] + [L2] * X.shape[1])
    b = np.zeros(X1.shape[1])
    for _ in range(50):
        p = 1 / (1 + np.exp(-X1 @ b))
        d = np.linalg.solve((X1.T * (p * (1 - p))) @ X1 + pen, X1.T @ (y - p) - pen @ b)
        b += d
        if abs(d).max() < 1e-10:
            break
    return b


def auc(y, p):
    ordem = np.argsort(p, kind="mergesort")
    posto = np.empty(len(p))
    posto[ordem] = np.arange(1, len(p) + 1)
    for v in np.unique(p[np.concatenate([[False], np.diff(p[ordem]) == 0])[np.argsort(ordem)]]):
        posto[p == v] = posto[p == v].mean()  # empate vale meio
    n1 = y.sum()
    return (posto[y == 1].sum() - n1 * (n1 + 1) / 2) / (n1 * (len(y) - n1))


def pedidos(pet, codigo):
    """Quanto +1 na nota do professor multiplica os pedidos de matrícula, em log, com o intervalo de 95%."""
    profs, turmas = collections.defaultdict(set), {}
    for x in csv.DictReader(open(os.path.join(pet, "turmas.csv"), encoding="utf-8")):
        if x["siape"]:
            profs[x["id_turma"]].add(x["siape"].split(".")[0])
        k = codigo.get(int(float(x["id_componente_curricular"] or 0)), "")
        if re.match(r"ECT[123]", k) and x["situacao_turma"] in ("CONSOLIDADA", "ABERTA") and x["ano"] >= TURMAS_DESDE:
            turmas[x["id_turma"]] = (k, f"{x['ano']}.{x['periodo']}", x["descricao_horario"], float(x["total_solicitacoes"] or 0))
    aval = collections.defaultdict(list)
    for x in csv.DictReader(open(os.path.join(pet, "avaliacoes_Docentes_Turmas.csv"), encoding="utf-8"), delimiter=";"):
        if x["postura_profissional_media"] and x["atuacao_profissional_media"]:
            nota = (float(x["postura_profissional_media"]) + float(x["atuacao_profissional_media"])) / 2
            for p in profs.get(x["id_turma"], ()):
                aval[p].append((f"{x['ano']}.{x['periodo']}", float(x["qtd_discentes"]), nota))
    grupos = collections.defaultdict(list)
    for t, (k, s, hor, sol) in turmas.items():
        # só o que o aluno podia ver na hora de escolher: as avaliações dos 4 anos anteriores
        antes = [(n, v) for p in profs[t] for a, n, v in aval[p] if str(int(s[:4]) - 4) <= a < s]
        n = sum(n for n, _ in antes)
        if n >= MIN_AVAL and sol > 0:
            grupos[(k, s)].append(([sum(n * v for n, v in antes) / n, "M" in hor, "N" in hor], sol, frozenset(profs[t])))
    G = [(np.array([x for x, *_ in ts], float), np.array([y for _, y, _ in ts])) for ts in grupos.values() if len({p for *_, p in ts}) > 1 and sum(y for _, y, _ in ts) >= 20]

    def ajusta(idx, b):
        for _ in range(25):
            g, H = np.zeros(3), np.eye(3) * 1e-3
            for i in idx:
                x, y = G[i]
                p = np.exp(x @ b - (x @ b).max())
                p /= p.sum()
                g += x.T @ (y - y.sum() * p)
                H += y.sum() * ((x.T * p) @ x - np.outer(x.T @ p, x.T @ p))
            d = np.linalg.solve(H, g)
            b = b + d
            if abs(d).max() < 1e-9:
                break
        return b

    b = ajusta(range(len(G)), np.zeros(3))
    rng = np.random.default_rng(0)
    reamostras = [ajusta(rng.integers(0, len(G), len(G)), b)[0] for _ in range(200)]
    return b[0], np.percentile(reamostras, [2.5, 97.5]), len(G)


def main():
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    db = sqlite3.connect(sys.argv[3])
    codigo = dict(db.execute("select id_componente, codigo from dim_componente"))
    ch_de = dict(db.execute("select codigo, max(ch_total) from dim_componente where ch_total > 0 group by codigo"))
    linhas, calouro = matriculas(sys.argv[1], ch_de)
    X, y = np.array([x for _, x, _ in linhas], float), np.array([v for *_, v in linhas], float)
    alunos = sorted({a for a, *_ in linhas})
    b = logistica(X, y)
    # validação cruzada por aluno: quem está no teste não esteve no ajuste
    dobra = {a: i % 5 for i, a in enumerate(np.random.default_rng(0).permutation(alunos))}
    d = np.array([dobra[a] for a, *_ in linhas])
    p = np.zeros(len(y))
    for k in range(5):
        c = logistica(X[d != k], y[d != k])
        p[d == k] = 1 / (1 + np.exp(-(c[0] + X[d == k] @ c[1:])))
    print(f"{len(y)} decisões de {len(alunos)} alunos, {JANELA[0]} a {JANELA[1]}; AUC {auc(y, p):.3f}; no 1º semestre {calouro:.2f}")
    for a, z in zip(np.arange(0, 1, 0.2), np.arange(0.2, 1.01, 0.2)):
        m = (p > a) & (p <= z)
        if m.any():
            print(f"  disse {p[m].mean():.2f}, aconteceu {y[m].mean():.2f} ({m.sum()})")
    e, ic, grupos = pedidos(sys.argv[2], codigo)
    print(f"+1 na nota: x{math.exp(e):.2f} pedidos (IC95 {math.exp(ic[0]):.2f} a {math.exp(ic[1]):.2f}), {grupos} matérias-semestre")
    nomes = ["base", "frente1", "frente2", "feito", "folga", "recente"]
    campos = {**{n: round(float(v), 3) for n, v in zip(nomes, b)}, "satura": SATURA, "mediaRecente": round(float(X[:, 4].mean()), 3), "calouro": round(calouro, 3), "nota": round(float(e), 3)}
    info = {"de": JANELA[0], "ate": JANELA[1], "alunos": len(alunos), "decisoes": len(y), "auc": round(float(auc(y, p)), 2), "notaVezes": round(math.exp(e), 1), "notaDesde": TURMAS_DESDE, "notaGrupos": grupos}
    lit = lambda o: "{ " + ", ".join(f"{k}: " + (f'"{v}"' if isinstance(v, str) else str(v)) for k, v in o.items()) + " }"
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("// GERADO por scripts/grade/ajustar-chances.py a partir dos dados abertos da UFRN. Não edite à mão: rode o script de novo.\n")
        f.write('import type { ModeloChances } from "../../lib/party-chances.ts";\n\n')
        f.write(f"export const chances: ModeloChances = {lit(campos)};\n\n// de onde saiu, para o texto do site\nexport const chancesFonte = {lit(info)};\n")
    print("gravado em", os.path.relpath(OUT, ROOT))


if __name__ == "__main__":
    main()
