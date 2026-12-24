#!/usr/bin/env python3
"""Raspa as turmas de um semestre do curso de C&T (UFRN) no portal público do curso no SIGAA e gera
src/content/grade/turmas.ts.

    python3 scripts/grade/raspar-turmas.py 2027.1              # consulta o SIGAA (um pedido só)
    python3 scripts/grade/raspar-turmas.py 2027.1 --html f.html  # relê uma página salva, sem rede

O portal do curso (curso/turmas.jsf) é o único público que traz o horário no formato do SIGAA (35T12) e as vagas
reservadas ao curso; a consulta geral de turmas (turmas/listar.jsf) só traz turma e docente.
Os docentes de cada turma vão para scripts/grade/docentes-turmas.json. Depois deste, rode gerar-docentes.py, que junta
as avaliações e gera src/content/grade/docentes.ts (o nome só aparece na Grade e na Party; decisão de 24/12/2026)."""
import datetime, html, http.cookiejar, json, os, re, socket, sys, time, urllib.parse, urllib.request

# a rede do celular anuncia IPv6 mas não roteia: sem isto cada pedido espera o timeout inteiro
_gai = socket.getaddrinfo
socket.getaddrinfo = lambda h, p, f=0, *a, **k: _gai(h, p, socket.AF_INET, *a, **k)

CURSO = "10320810"  # Ciências e Tecnologia, Natal (o mesmo id da lista de currículos em raspar-sigaa.py)
URL = f"https://sigaa.ufrn.br/sigaa/public/curso/turmas.jsf?lc=pt_BR&id={CURSO}"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "src", "content", "grade", "turmas.ts")
OUT_DOC = os.path.join(ROOT, "scripts", "grade", "docentes-turmas.json")
# um código de horário: dias 2 a 7, turno M/T/N e as aulas; depois do grupo vem o período "(dd/mm/aaaa - dd/mm/aaaa)"
TOKEN = re.compile(r"^[2-7]+[MTN][1-6]+$")
PERIODO = re.compile(r"^((?:[2-7]+[MTN][1-6]+ ?)+)\((\d\d/\d\d/\d{4}) - (\d\d/\d\d/\d{4})\)$")


def baixar(ano, periodo):
    cj = http.cookiejar.CookieJar()
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
    op.addheaders = [("User-Agent", "Mozilla/5.0 (caderno-do-davi; grade curricular)")]
    for tent in range(4):
        try:
            primeira = op.open(URL, timeout=40).read().decode("latin-1")
            vs = re.search(r'name="javax.faces.ViewState" id="javax.faces.ViewState" value="([^"]+)"', primeira).group(1)
            codigo = re.search(r'<input type="text" name="(form:j_id_[^"]+)"', primeira).group(1)
            dados = {
                "form": "form", "form:inputAno": ano, "form:inputPeriodo": periodo, codigo: "",
                "form:id": CURSO, "form:lc": "pt_BR", "form:buscar": "Buscar", "javax.faces.ViewState": vs,
            }
            body = urllib.parse.urlencode(dados).encode()
            return op.open("https://sigaa.ufrn.br/sigaa/public/curso/turmas.jsf", body, timeout=90).read().decode("latin-1")
        except Exception as e:  # rede instável no celular
            print("retry", tent, e, file=sys.stderr)
            time.sleep(3 * (tent + 1))
    raise RuntimeError("falhou: " + URL)


def limpar(x):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", x))).strip()


def ler(pagina, semestre):
    turmas = []
    for bloco in pagina.split('<div id="listagem_tabela"')[1:]:
        m = re.search(r"outDescricaoResumida[^>]*>([^<]*)</span>", bloco)
        if not m:
            continue
        code, nome = (s.strip() for s in html.unescape(m.group(1)).split(" - ", 1))
        for tr in re.findall(r'<tr class="linha_(?:par|impar)">(.*?)</tr>', bloco, re.S):
            tds = [limpar(t) for t in re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)]
            if len(tds) != 5:
                raise SystemExit(f"{code}: linha com {len(tds)} colunas (o SIGAA mudou a tabela?): {tds}")
            per, turma, docente, vagas, horario = tds
            if per != semestre:
                raise SystemExit(f"{code} {turma}: período {per}, esperado {semestre}")
            partes = [p.strip() for p in horario.split(", ")] if horario else []
            for p in partes:
                if not PERIODO.match(p):
                    raise SystemExit(f"{code} {turma}: horário que o leitor não entende: {horario!r}")
            turmas.append({"code": code, "nome": nome, "turma": turma, "vagas": int(vagas or 0), "horario": horario,
                           "docentes": [d.strip() for d in docente.split(" , ") if d.strip()]})
    total = re.search(r'id="foot_lt">\s*(\d+)\s*Turmas', pagina)
    if not total:
        raise SystemExit("sem o total de turmas no rodapé (o SIGAA mudou a página?)")
    if int(total.group(1)) != len(turmas):
        raise SystemExit(f"o SIGAA diz {total.group(1)} turmas e o leitor achou {len(turmas)}")
    if not turmas:
        raise SystemExit("nenhuma turma: o semestre ainda não foi publicado?")
    turmas.sort(key=lambda t: (t["code"], t["turma"]))
    return turmas


def main():
    args = sys.argv[1:]
    if not args or not re.fullmatch(r"\d{4}\.[1-6]", args[0]):
        raise SystemExit(__doc__)
    semestre = args[0]
    ano, periodo = semestre.split(".")
    if "--html" in args:
        pagina = open(args[args.index("--html") + 1], encoding="latin-1").read()
    else:
        pagina = baixar(ano, periodo)
    turmas = ler(pagina, semestre)
    hoje = datetime.date.today().isoformat()
    docentes = {f"{t['code']}/{t['turma']}": t.pop("docentes") for t in turmas}
    with open(OUT_DOC, "w", encoding="utf-8") as f:
        corpo = ",\n".join(f"  {json.dumps(k)}: {json.dumps(docentes[k], ensure_ascii=False)}" for k in sorted(docentes))
        f.write(f'{{\n "semestre": "{semestre}",\n "data": "{hoje}",\n "turmas": {{\n{corpo}\n }}\n}}\n')
    linhas = ",\n".join("  " + json.dumps(t, ensure_ascii=False) for t in turmas)
    ts = f"""// GERADO por scripts/grade/raspar-turmas.py a partir do SIGAA público. Não edite à mão: rode o script de novo.
// O nome do docente fica em docentes.ts (scripts/grade/gerar-docentes.py).
import type {{ Turma }} from "./tipos.ts";

export const turmasConsulta = {{ data: "{hoje}", semestre: "{semestre}", fonte: "{URL}" }};

export const turmas: Turma[] = [
{linhas},
];
"""
    open(OUT, "w", encoding="utf-8").write(ts)
    codigos = len({t["code"] for t in turmas})
    print(f"{len(turmas)} turmas de {codigos} componentes em {semestre} → {os.path.relpath(OUT, ROOT)}")
    print("agora rode scripts/grade/gerar-docentes.py para atualizar os professores")


if __name__ == "__main__":
    main()
