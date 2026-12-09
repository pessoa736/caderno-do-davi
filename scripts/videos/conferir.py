# Transcreve a narração e compara frase a frase com o roteiro: frases com pouca semelhança indicam pronúncia ruim.
import difflib, re, sys, unicodedata, wave, glob
from pathlib import Path
from faster_whisper import WhisperModel

sys.path.insert(0, str(Path(__file__).parent))
from roteiro import VIDEOS

def norm(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.findall(r"[a-z0-9]+", t)

m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=12)
AQUI = Path(__file__).parent
for v in VIDEOS:
    ruins = []
    for i, cena in enumerate(v["cenas"]):
        for j, frase in enumerate(cena["falas"]):
            f = AQUI.parent.parent / ".videos" / "build" / v["id"] / f"c{i:02d}f{j:02d}.wav"
            segs, _ = m.transcribe(str(f), language="pt", beam_size=1)
            txt = " ".join(s.text for s in segs)
            r = difflib.SequenceMatcher(None, norm(frase), norm(txt)).ratio()
            if r < 0.8:
                ruins.append((round(r, 2), f"c{i:02d}f{j:02d}", frase, txt))
    print("=====", v["id"], len(ruins), "frases abaixo de 0,8")
    for x in sorted(ruins):
        print(x[0], x[1], "\n   ROTEIRO:", x[2], "\n   OUVIDO :", x[3])
