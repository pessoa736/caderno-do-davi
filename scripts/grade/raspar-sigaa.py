#!/usr/bin/env python3
"""Raspa as estruturas curriculares ativas do C&T (UFRN) no SIGAA público: generalista (diurno e noturno) e todas as ênfases.
Saída: raw.json com estruturas (níveis, natureza) e detalhes de cada componente.
Se raw.json já existe, aproveita os componentes que ele tem e só pede os que faltam (dá para retomar depois de cair)."""
import html, http.cookiejar, json, os, re, socket, sys, time, urllib.parse, urllib.request

# a rede do celular anuncia IPv6 mas não roteia: sem isto cada pedido espera o timeout inteiro
_gai = socket.getaddrinfo
socket.getaddrinfo = lambda h, p, f=0, *a, **k: _gai(h, p, socket.AF_INET, *a, **k)

BASE = "https://sigaa.ufrn.br"
LIST = BASE + "/sigaa/public/curso/curriculo.jsf?id=10320810&lc=pt_BR"
# id de cada estrutura ativa na lista de currículos (LIST); conferido em 15/12/2026
ESTRUTURAS = {
    "generalista": "172204947",
    "generalista-noturno": "172246031",
    "computacao": "172224513",
    "computacao-aplicada": "172221856",
    "aeroespacial": "172220692",
    "negocios": "172222309",
    "neurociencias": "172222801",
    "sustentaveis": "172223234",
    "ambiental": "172223732",
    "biomedica": "172246750",
    "materiais": "172226236",
    "materiais-noturno": "172245505",
    "mecanica": "172227436",
    "mecatronica": "172227985",
    "petroleo": "172228576",
    "telecomunicacoes": "172229074",
    "energias-renovaveis": "189330397",
}

def opener():
    cj = http.cookiejar.CookieJar()
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
    op.addheaders = [("User-Agent", "Mozilla/5.0 (caderno-do-davi; grade curricular)")]
    return op

def get(op, url, data=None):
    for tent in range(4):
        try:
            body = urllib.parse.urlencode(data).encode() if data else None
            with op.open(url, body, timeout=40) as r:
                return r.read().decode("latin-1")
        except Exception as e:  # rede instável no celular
            print("retry", tent, e, file=sys.stderr)
            time.sleep(3 * (tent + 1))
    raise RuntimeError("falhou: " + url)

def text(s):
    t = re.sub(r"<(script|style).*?</\1>", "", s, flags=re.S)
    t = re.sub(r"</t[dh]>", " | ", t)
    t = re.sub(r"</tr>|<br\s*/?>", "\n", t)
    t = re.sub(r"<[^>]+>", "", t)
    t = html.unescape(t)
    t = "\n".join(re.sub(r"\s+", " ", l).strip() for l in t.split("\n"))
    return re.sub(r"\n\s*\n+", "\n", t)

def open_struct(op, sid):
    lst = get(op, LIST)
    m = re.search(r"'(formCurriculosCurso:j_id_jsp_\d+_32(?:j_id_\d+)?)':'[^']+','id':'%s'" % sid, lst)
    vs = re.search(r'ViewState" value="([^"]*)"', lst).group(1)
    page = get(op, BASE + "/sigaa/public/curso/curriculo.jsf", {
        "formCurriculosCurso": "formCurriculosCurso",
        "javax.faces.ViewState": vs,
        m.group(1): m.group(1),
        "id": sid,
    })
    return page

def parse_struct(page):
    t = text(page)
    head = {}
    for k, rx in {
        "codigo": r"Código: \|\n(\S+)",
        "matriz": r"Matriz Curricular: \|\n([^|\n]+)",
        "vigor": r"Entrada em Vigor: \|\n([^|\n]+)",
        "chTotal": r"Total Mínima: \|\n(\d+)h",
        "chOptMin": r"Carga Horária Optativa Mínima: \|\n(\d+)h",
        "chCompl": r"Carga Horária Complementar Mínima: \|\n(\d+)h",
        "chEletMax": r"Máxima de Componentes Eletivos: \|\n(\d+)h",
        "chMaxPeriodo": r"Máxima por Período Letivo: \|\n(\d+)h",
        "prazoMin": r"Mínimo: \|\n(\d+)",
        "prazoMed": r"Médio: \|\n(\d+)",
        "prazoMax": r"Máximo: \|\n(\d+)",
    }.items():
        mm = re.search(rx, t)
        head[k] = mm.group(1).strip() if mm else None
    m = re.search(r"Mínima: \|\n(\d+)h\s*\|?\s*\n?Carga Horária Máxima por", t)
    # componentes: linha de tabela com código, natureza e link de detalhe (id)
    comps = []
    secao = None
    for row in re.finditer(r"<caption>(.*?)</caption>|<tr[^>]*>(.*?)</tr>", page, flags=re.S):
        if row.group(1) is not None:
            cap = html.unescape(row.group(1)).strip()
            ms = re.match(r"^(\d+)º Nível|^(Optativas|Complementares)", cap)
            secao = (ms.group(1) or ms.group(2)) if ms else cap
            continue
        r = row.group(2)
        mc = re.search(r"<td>\s*([A-Z]{3}\d{4}(?:\.\d)?) - (.*?) - (\d+)h\s*</td>", r, flags=re.S)
        mid = re.search(r"'id':'(\d+)','publico'", r)
        if mc and mid:
            nat = re.search(r"<i>\s*(.*?)\s*</i>", r, flags=re.S)
            comps.append({
                "code": mc.group(1),
                "name": html.unescape(re.sub(r"\s+", " ", mc.group(2))).strip(),
                "ch": int(mc.group(3)),
                "secao": secao,
                "natureza": html.unescape(nat.group(1)).strip() if nat else None,
                "sid": mid.group(1),
            })
    return head, comps

def detail(op, page_vs, btn, cid):
    p = get(op, BASE + "/sigaa/public/curso/resumo_curriculo.jsf", {
        "formulario": "formulario",
        "javax.faces.ViewState": page_vs,
        btn: btn,
        "id": cid,
        "publico": "public",
    })
    t = text(p)
    def f(label):
        m = re.search(label + r": \|\n(.*?)\s*\|", t, flags=re.S)
        return re.sub(r"\s+", " ", m.group(1)).strip() if m else None
    return {
        "code": f("Código"), "name": f("Nome"),
        "pre": f("Pré-Requisitos"), "co": f("Co-Requisitos"),
        "equiv": f("Equivalências"), "ementa": f("Ementa/Descrição"),
        "tipo": f("Tipo do Componente Curricular") or f("Tipo"),
    }

def main():
    out = {"fonte": LIST, "consulta": time.strftime("%Y-%m-%d"), "estruturas": {}, "componentes": {}}
    if os.path.exists("raw.json"):
        antigo = json.load(open("raw.json"))
        out["componentes"] = antigo.get("componentes", {})
        out["estruturas"] = antigo.get("estruturas", {})
    for nome, sid in ESTRUTURAS.items():
        if nome in out["estruturas"] and all(c["code"] in out["componentes"] for c in out["estruturas"][nome]["componentes"]):
            continue
        for tent in range(5):  # o SIGAA às vezes devolve a página vazia (reinício, sessão perdida)
            op = opener()
            page = open_struct(op, sid)
            head, comps = parse_struct(page)
            if comps:
                break
            print("vazia, tentando de novo", nome, file=sys.stderr)
            time.sleep(60)
        else:
            raise RuntimeError("estrutura sem componentes: " + nome)
        print(nome, head, len(comps), file=sys.stderr)
        out["estruturas"][nome] = {"sigaaId": sid, **head, "componentes": [
            {k: c[k] for k in ("code", "name", "ch", "secao", "natureza")} for c in comps]}
        vs = re.search(r'ViewState" value="([^"]*)"', page).group(1)
        btn = re.search(r"'(formulario:j_id_jsp_\d+_66(?:j_id_\d+)?)':'[^']+','id':'\d+','publico'", page).group(1)
        for i, c in enumerate(comps):
            if c["code"] in out["componentes"]:
                continue
            d = detail(op, vs, btn, c["sid"])
            if d["code"] != c["code"]:
                print("MISMATCH", c["code"], d["code"], file=sys.stderr)
                d["code"] = c["code"]
            out["componentes"][c["code"]] = d
            if i % 25 == 0:
                print(nome, i, len(comps), c["code"], d["pre"], file=sys.stderr)
                json.dump(out, open("raw.json", "w"), ensure_ascii=False, indent=1)
            time.sleep(0.25)
        json.dump(out, open("raw.json", "w"), ensure_ascii=False, indent=1)
    json.dump(out, open("raw.json", "w"), ensure_ascii=False, indent=1)
    print("ok", len(out["componentes"]), file=sys.stderr)

if __name__ == "__main__":
    main()
