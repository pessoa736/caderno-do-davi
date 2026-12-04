#!/usr/bin/env python3
"""Procura trechos copiados ao pé da letra do material da turma.

Compara o texto do site (src/content) com os PDFs em <vault>/ufrn/semestre 3/**/sources e lista
sequências de 10 ou mais palavras iguais, ignorando acento, pontuação e caixa. Equações e dados
aparecem também: são fatos, não texto autoral, e podem ficar. Frase de autor fica entre aspas com
o nome de quem disse; o resto se reescreve. Só roda na máquina que tem o vault e o pdftotext.

    python3 scripts/check-sobreposicao.py [caminho do vault]
"""
import glob, re, subprocess, sys, unicodedata
from pathlib import Path

VAULT = Path(sys.argv[1] if len(sys.argv) > 1 else Path.home() / "Documents/obsidian/vault")
N, MINIMO = 8, 10  # n-grama base; tamanho mínimo da sequência reportada


def palavras(s: str) -> list[str]:
    s = unicodedata.normalize("NFKD", s.lower())
    return re.findall(r"[a-z0-9]+", "".join(c for c in s if not unicodedata.combining(c)))


grams: dict[str, str] = {}
for pdf in glob.glob(str(VAULT / "ufrn/semestre 3/**/sources/*.pdf"), recursive=True):
    w = palavras(subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, text=True).stdout)
    for i in range(len(w) - N + 1):
        grams.setdefault(" ".join(w[i : i + N]), Path(pdf).name)

raiz = Path(__file__).resolve().parent.parent / "src/content"
total = 0
for f in sorted(raiz.rglob("*.ts")):
    w, i = palavras(f.read_text()), 0
    while i < len(w) - N + 1:
        if " ".join(w[i : i + N]) not in grams:
            i += 1
            continue
        j = i
        while j < len(w) - N + 1 and " ".join(w[j : j + N]) in grams:
            j += 1
        tam = j - i + N - 1
        if tam >= MINIMO:
            total += 1
            print(f"{tam:3d} palavras  {f.relative_to(raiz)}  <- {grams[' '.join(w[i:i+N])]}\n      {' '.join(w[i:j+N-1])[:160]}")
        i = j
print(f"{total} trechos com {MINIMO}+ palavras iguais")
