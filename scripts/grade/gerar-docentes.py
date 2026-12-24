#!/usr/bin/env python3
"""Junta os docentes das turmas (scripts/grade/docentes-turmas.json, de raspar-turmas.py) com a avaliação que os alunos
fazem deles no SIGAA e gera src/content/grade/docentes.ts.

    python3 scripts/grade/gerar-docentes.py ranking_docentes_ufrn.db

A avaliação é a do conjunto aberto "Avaliações de Docentes" (dados.ufrn.br/dataset/avaliacoes-de-docencia), lida do
banco SQLite de github.com/devarthurribeiro/ranking-docentes-ufrn (data/gold/ranking_docentes_ufrn.db.gz; descompacte
antes), que já liga cada avaliação ao docente. Só a avaliação dos alunos entra; o ranking daquele projeto, que soma
pesquisa e extensão, não.

Nota = média de "postura profissional" e "atuação profissional" (0 a 10), pesada pelo número de avaliações, desde
DESDE. Com menos de MINIMO avaliações o docente aparece sem nota."""
import collections, json, os, re, sqlite3, statistics, sys, unicodedata

DESDE = 2022
MINIMO = 20
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ENTRADA = os.path.join(ROOT, "scripts", "grade", "docentes-turmas.json")
OUT = os.path.join(ROOT, "src", "content", "grade", "docentes.ts")
MINUSCULAS = {"da", "das", "de", "do", "dos", "e"}


def simples(s):
    s = "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c))
    return re.sub(r"\s+", " ", s).strip().lower()


def bonito(s):
    return " ".join(p if i and p in MINUSCULAS else p[:1].upper() + p[1:] for i, p in enumerate(s.lower().split()))


def main():
    if len(sys.argv) != 2 or not os.path.isfile(sys.argv[1]):
        raise SystemExit(__doc__)
    dados = json.load(open(ENTRADA, encoding="utf-8"))
    db = sqlite3.connect(sys.argv[1])
    siapes = collections.defaultdict(list)
    for siape, nome in db.execute("select siape, nome from dim_docente"):
        siapes[simples(nome)].append(siape)
    docentes, por_turma, ate = {}, {}, 0
    for chave, nomes in sorted(dados["turmas"].items()):
        ids = []
        for nome in nomes:
            slug = simples(nome).replace(" ", "-")
            if not re.fullmatch(r"[a-z][a-z'-]+", slug):
                raise SystemExit(f"{chave}: nome estranho: {nome!r}")
            if slug not in docentes:
                d = {"nome": bonito(nome)}
                achados = siapes.get(simples(nome), [])
                if len(achados) == 1:  # dois com o mesmo nome: melhor sem nota do que com a nota do outro
                    n, nota, fim = db.execute(
                        "select sum(qtd_discentes), sum(qtd_discentes * (postura_media_pond + atuacao_media_pond) / 2)"
                        " / sum(qtd_discentes), max(ano * 10 + periodo) from fato_avaliacao_semestral where siape = ?"
                        " and ano >= ? and qtd_discentes > 0 and postura_media_pond is not null and atuacao_media_pond is not null",
                        (achados[0], DESDE),
                    ).fetchone()
                    if n and n >= MINIMO:
                        d["nota"], d["n"] = round(nota, 2), n
                        ate = max(ate, fim)
                docentes[slug] = d
            ids.append(slug)
        if ids:
            por_turma[chave] = ids
    media = round(statistics.median(d["nota"] for d in docentes.values() if "nota" in d), 2)
    consulta = {
        "semestre": dados["semestre"], "data": dados["data"], "de": f"{DESDE}.1", "ate": f"{ate // 10}.{ate % 10}",
        "minimo": MINIMO, "media": media, "fonte": "https://dados.ufrn.br/dataset/avaliacoes-de-docencia",
    }
    j = lambda v: json.dumps(v, ensure_ascii=False)
    l1 = "\n".join(f"  {j(k)}: {j(docentes[k])}," for k in sorted(docentes))
    l2 = "\n".join(f"  {j(k)}: {j(v)}," for k, v in por_turma.items())
    open(OUT, "w", encoding="utf-8").write(f"""// GERADO por scripts/grade/gerar-docentes.py a partir do SIGAA público e dos dados abertos da UFRN. Não edite à mão.
import type {{ Docente }} from "./tipos.ts";

export const docentesConsulta = {j(consulta)};

export const docentes: Record<string, Docente> = {{
{l1}
}};

/** Docentes de cada turma, por "código/turma". Turma sem docente definido no SIGAA não aparece. */
export const docentesDaTurma: Record<string, string[]> = {{
{l2}
}};
""")
    com = sum("nota" in d for d in docentes.values())
    print(f"{len(docentes)} docentes ({com} com nota, mediana {media}) em {len(por_turma)} de {len(dados['turmas'])} turmas → {os.path.relpath(OUT, ROOT)}")


if __name__ == "__main__":
    main()
