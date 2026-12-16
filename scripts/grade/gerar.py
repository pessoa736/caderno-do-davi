#!/usr/bin/env python3
"""Gera src/content/grade/dados.ts e ementas.ts a partir do raw.json do raspar-sigaa.py.

Uso (na raiz do repositório):
    python3 scripts/grade/raspar-sigaa.py      # escreve raw.json na pasta atual (~10 min, 1 pedido por vez)
    python3 scripts/grade/gerar.py raw.json
"""
import json, re, sys

# nome na página e turno como a lista de currículos do SIGAA escreve; a ordem é a de tipos.ts (ESTRUTURA_IDS)
NOMES = {
    "generalista": ("Generalista diurno", "Matutino e Vespertino"),
    "generalista-noturno": ("Generalista noturno", "Noturno"),
    "computacao": ("Tecnologia de Computação", "Matutino e Vespertino"),
    "computacao-aplicada": ("Computação Aplicada", "Matutino, Vespertino e Noturno"),
    "aeroespacial": ("Aeroespacial e Astronomia", "Matutino, Vespertino e Noturno"),
    "negocios": ("Negócios Tecnológicos", "Matutino, Vespertino e Noturno"),
    "neurociencias": ("Neurociências", "Matutino, Vespertino e Noturno"),
    "sustentaveis": ("Soluções e Tecnologias Sustentáveis", "Matutino, Vespertino e Noturno"),
    "ambiental": ("Tecnologia Ambiental", "Matutino e Vespertino"),
    "biomedica": ("Tecnologia Biomédica", "Noturno"),
    "materiais": ("Tecnologia de Materiais diurno", "Matutino e Vespertino"),
    "materiais-noturno": ("Tecnologia de Materiais noturno", "Noturno"),
    "mecanica": ("Tecnologia Mecânica", "Matutino e Vespertino"),
    "mecatronica": ("Tecnologia Mecatrônica", "Matutino e Vespertino"),
    "petroleo": ("Tecnologia de Petróleo", "Matutino, Vespertino e Noturno"),
    "telecomunicacoes": ("Tecnologia de Telecomunicações", "Noturno"),
    "energias-renovaveis": ("Tecnologia de Energias Renováveis", "Matutino, Vespertino e Noturno"),
}
MINUSCULAS = {"de", "da", "do", "das", "dos", "e", "em", "para", "a", "o", "à", "às", "com", "na", "no", "nas", "nos", "por", "ao", "aos", "ou", "sem"}
ROMANOS = re.compile(r"^(I|II|III|IV|V|VI|VII|VIII|IX|X)$")
# Erros do próprio cadastro do SIGAA, corrigidos aqui e avisados na página (campo `obs`).
CORRECOES = {
    "ECT3651": {
        "pre": "( ECT3621 E ECT3626 )",
        "obs": "No SIGAA, os pré-requisitos aparecem como \"ECT3621 ECT3626\", sem E nem OU. Aqui valem os dois (E), a leitura mais exigente: confirme com a coordenação.",
    },
}
SIGLAS = {"TCC", "CAD", "BIM", "SIG", "UFRN", "ECT", "C&T", "CT&I", "TI", "IA", "VHDL", "FPGA", "GPS", "PCB", "LIBRAS", "EAD", "UML", "API", "3D", "2D"}


def titulo(s: str) -> str:
    out = []
    for i, w in enumerate(s.split()):
        nu = w.upper()
        pre = re.match(r"^[(\"']*", w).group(0)
        core = w[len(pre):]
        if ROMANOS.match(core.strip(",.:;)")) or core.strip(",.:;)") in SIGLAS or any(ch.isdigit() for ch in core):
            out.append(w)
            continue
        low = w.lower()
        if i > 0 and low in MINUSCULAS:
            out.append(low)
        else:
            out.append(pre + core[:1].upper() + core[1:].lower())
    s = " ".join(out)
    # depois de dois-pontos ou hífen, a palavra seguinte volta a ser maiúscula
    return re.sub(r"([:\-–] )([a-zà-ú])", lambda m: m.group(1) + m.group(2).upper(), s)


def limpa(v):
    if v is None:
        return None
    v = re.sub(r"\s+", " ", v).strip()
    return None if v in ("", "-") else v


def ts(v) -> str:
    return json.dumps(v, ensure_ascii=False)


def main(path: str):
    raw = json.load(open(path))
    comps = {}
    for code, d in raw["componentes"].items():
        ch = None
        for e in raw["estruturas"].values():
            for c in e["componentes"]:
                if c["code"] == code:
                    ch = c["ch"]
                    nome = c["name"]
        comps[code] = {
            "code": code,
            "name": titulo(nome),
            "ch": ch,
            "pre": limpa(d.get("pre")),
            "co": limpa(d.get("co")),
            "equiv": limpa(d.get("equiv")),
        }
        if code in CORRECOES:
            comps[code].update(CORRECOES[code])
    ids = re.findall(r'^  "([a-z-]+)",$', open("src/content/grade/tipos.ts").read(), flags=re.M)
    if ids != list(NOMES) or set(ids) != set(raw["estruturas"]):
        sys.exit(f"ids diferentes: tipos.ts {ids}, NOMES {list(NOMES)}, raw.json {list(raw['estruturas'])}")
    estruturas = {}
    for eid in ids:
        e = raw["estruturas"][eid]
        obrig = [{"code": c["code"], "nivel": int(c["secao"])} for c in e["componentes"] if c["natureza"] == "Obrigatória"]
        opt = sorted({c["code"] for c in e["componentes"] if c["natureza"] != "Obrigatória"} - {o["code"] for o in obrig})
        estruturas[eid] = {
            "id": eid,
            "nome": NOMES[eid][0],
            "turno": NOMES[eid][1],
            "matriz": e["matriz"],
            "codigo": e["codigo"],
            "vigor": e["vigor"],
            "chTotal": int(e["chTotal"]),
            "chOptMin": int(e["chOptMin"]),
            "chCompl": int(e["chCompl"]),
            "chEletMax": int(e["chEletMax"]),
            "chMaxPeriodo": int(e["chMaxPeriodo"]),
            "prazoMin": int(e["prazoMin"]),
            "prazoPadrao": int(e["prazoMed"]),
            "prazoMax": int(e["prazoMax"]),
            "obrigatorias": obrig,
            "optativas": opt,
        }
    linhas = [
        "// GERADO por scripts/grade/gerar.py a partir do SIGAA público. Não edite à mão: rode o script de novo.",
        'import type { Componente, Estrutura, EstruturaId } from "./tipos.ts";',
        "",
        f"export const consulta = {{ data: {ts(raw['consulta'])}, fonte: {ts(raw['fonte'])} }};",
        "",
        "export const estruturas: Record<EstruturaId, Estrutura> = {",
    ]
    for eid, e in estruturas.items():
        linhas.append(f"  {ts(eid)}: {ts(e)},")
    linhas += ["};", "", "export const componentes: Record<string, Componente> = {"]
    for code in sorted(comps):
        linhas.append(f"  {ts(code)}: {ts(comps[code])},")
    linhas += ["};", ""]
    open("src/content/grade/dados.ts", "w").write("\n".join(linhas))

    em = ["// GERADO por scripts/grade/gerar.py: ementas do SIGAA, carregadas só quando a pessoa abre uma matéria.",
          "export const ementas: Record<string, string> = {"]
    for code in sorted(raw["componentes"]):
        e = limpa(raw["componentes"][code].get("ementa"))
        if e:
            em.append(f"  {ts(code)}: {ts(e)},")
    em += ["};", ""]
    open("src/content/grade/ementas.ts", "w").write("\n".join(em))
    print("componentes", len(comps), {k: (len(v["obrigatorias"]), len(v["optativas"])) for k, v in estruturas.items()})


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "raw.json")
