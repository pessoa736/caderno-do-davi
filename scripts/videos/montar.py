# Monta os vídeos de revisão: slides (HTML + KaTeX, foto pelo Chromium), narração (Piper, voz faber, CC0), legenda VTT e MP4.
# Preparo, uma vez, dentro de scripts/videos:
#   uv venv --python 3.11 .venv && uv pip install --python .venv/bin/python piper-tts
#   mkdir voz && cd voz && for f in pt_BR-faber-medium.onnx pt_BR-faber-medium.onnx.json MODEL_CARD; do
#     curl -sLO "https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/faber/medium/$f"; done
# Uso: .venv/bin/python montar.py [estatica|quimica|estatica-geral] [--so-slides]
# Sem acesso ao Hugging Face, a mesma voz está no GitHub: k2-fsa/sherpa-onnx, release tts-models, vits-piper-pt_BR-faber-medium.tar.bz2.
# data-p="k" num elemento do slide o esconde até a fala k da cena (a primeira é a 0).
# Sai em .videos/out; copie o .mp4, o .vtt e o .jpg para public/videos e a duração e os capítulos para src/content/videos.ts.
# conferir.py transcreve a narração com faster-whisper e lista as frases que soaram diferentes do roteiro.
import html, json, os, re, shutil, subprocess, sys, wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from roteiro import VIDEOS

AQUI = Path(__file__).parent
REPO = AQUI.parent.parent
SAIDA = REPO / ".videos"  # fora do git: quadros, áudios por frase e vídeos montados
KATEX = REPO / "node_modules/katex/dist"
PAUSA_FRASE = 0.35  # s entre frases
PAUSA_CENA = 0.8  # s no fim de cada cena
W, H = 1280, 720
FPS = 24
TRANSICAO = 0.25  # s da passagem entre dois estados do mesmo slide
CHROMIUM = next((c for c in ("chromium", "chromium-browser", "google-chrome") if shutil.which(c)), "chromium")
LIMITE = 615  # px: abaixo disso fica a legenda

CSS = f"""
@page {{ size: {W}px {H}px; margin: 0 }}
* {{ box-sizing: border-box }}
html, body {{ margin: 0; width: {W}px; height: {H}px; overflow: hidden; background: #ece3d2; color: #22201d;
  font-family: "Noto Sans", sans-serif; }}
.folha {{ position: absolute; inset: 0; padding: 44px 64px 0 64px }}
h1 {{ font-family: "Noto Serif", serif; font-size: 50px; margin: 0 0 18px; border-bottom: 3px solid #b0372a; padding-bottom: 10px }}
.corpo {{ font-size: 33px; line-height: 1.38 }}
.corpo p {{ margin: 8px 0 }}
.corpo ul, .corpo ol {{ margin: 6px 0; padding-left: 30px }}
.corpo li {{ margin: 5px 0 }}
.f {{ margin: 4px 0; font-size: 1.12em }}
.f .katex-display {{ margin: 6px 0 }}
.grande {{ font-size: 1.3em; font-family: "Noto Serif", serif }}
.nota {{ color: #655c4f; font-size: 0.72em; margin-top: 18px !important }}
table {{ border-collapse: collapse; margin: 8px 0; font-size: 0.9em }}
th, td {{ border: 1px solid #d2c4aa; padding: 4px 14px; text-align: left; background: #f5efe3 }}
th {{ background: #e3d7c1 }}
b {{ color: #b0372a }}
.lado {{ display: flex; gap: 32px; align-items: flex-start }}
.lado > div {{ flex: 1 }}
.lado > svg {{ flex: none; width: auto; height: auto; }}
.contas p {{ margin: 12px 0; font-size: 1.04em }}
.contas .katex {{ white-space: nowrap }}
.apoios td {{ padding: 4px 12px; font-size: 0.92em; vertical-align: middle }}
.apoios svg {{ display: block }}
[data-p].oculto {{ visibility: hidden }}
.rodape {{ position: absolute; left: 64px; right: 64px; top: 14px; font-size: 16px; color: #655c4f; display: flex; justify-content: space-between }}
"""


def slide_html(video, i, cena):
    n = len(video["cenas"])
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<link rel="stylesheet" href="{KATEX}/katex.min.css">
<script src="{KATEX}/katex.min.js"></script><script src="{KATEX}/contrib/mhchem.min.js"></script>
<script src="{KATEX}/contrib/auto-render.min.js"></script>
<style>{CSS}</style></head><body><div class="folha">
<h1>{html.escape(cena["titulo"])}</h1><div class="corpo">{cena["corpo"]}</div></div>
<div class="rodape"><span>Caderno do Davi · {html.escape(video["titulo"].split(":")[0])}</span><span>{i + 1}/{n}</span></div>
<script>renderMathInElement(document.body, {{delimiters: [{{left: "$$", right: "$$", display: true}}, {{left: "$", right: "$", display: false}}], throwOnError: true}});
// encolhe o corpo até caber acima da faixa da legenda, que o player desenha no pé do vídeo
// mede só com as fontes do KaTeX carregadas: com a fonte reserva a fórmula parece mais estreita e vaza
document.body.offsetHeight;
document.fonts.ready.then(() => {{
const c = document.querySelector(".corpo"); let fs = 33;
const cabe = () => c.getBoundingClientRect().bottom <= {LIMITE} && [...document.querySelectorAll(".katex, .katex .base, td, li, p, svg")].every((e) => e.getBoundingClientRect().right <= {W} - 40);
while (!cabe() && fs > 18) {{ fs -= 1; c.style.fontSize = fs + "px"; }}
document.title = "fs=" + fs + " bottom=" + Math.round(c.getBoundingClientRect().bottom);
// estado do slide: #k mostra o que já apareceu até a fala k; a medida acima é com tudo no lugar, então nada se mexe
const k = location.hash ? +location.hash.slice(1) : Infinity;
document.querySelectorAll("[data-p]").forEach((e) => {{ if (+e.dataset.p > k) e.classList.add("oculto"); }});
document.body.dataset.pronto = "1";
}});</script></body></html>"""


def estados(cena):
    """Falas em que o slide muda: 0 e cada data-p do corpo."""
    ks = sorted({0} | {int(k) for k in re.findall(r'data-p="(\d+)"', cena["corpo"])})
    assert ks[-1] < len(cena["falas"]), f'{cena["titulo"]}: data-p depois da última fala'
    return ks


def render_slides(video, pasta):
    raiz = ["--no-sandbox"] if hasattr(os, "geteuid") and os.geteuid() == 0 else []
    for i, cena in enumerate(video["cenas"]):
        h = pasta / f"cena{i:02d}.html"
        h.write_text(slide_html(video, i, cena), encoding="utf-8")
        for k in estados(cena):
            subprocess.run([CHROMIUM, "--headless", *raiz, "--disable-gpu", "--hide-scrollbars", f"--window-size={W},{H}", "--virtual-time-budget=3000",
                            "--allow-file-access-from-files", f"--screenshot={pasta / f'cena{i:02d}e{k:02d}.png'}", f"{h.as_uri()}#{k}"], check=True, capture_output=True)


# A legenda mostra o texto do roteiro; a voz recebe as letras soletradas como se falam em sala: sozinho, o Piper lê
# "I x" como uma palavra só e "K c" como "kc".
TROCAS = [
    ("I x y", "i xis ípsilon"), ("I x", "i xis"), ("I y", "i ípsilon"), ("Q x", "quê xis"), ("Q y", "quê ípsilon"), ("k x", "cá xis"),
    ("d x", "dê xis"), ("d y", "dê ípsilon"), ("K c", "cá cê"), ("K p", "cá pê"), ("K a", "cá á"), ("K b", "cá bê"), ("K w", "cá dáblio"),
    ("p O H", "pê ó agá"), ("p H", "pê agá"), ("O H", "ó agá"), ("H mais", "agá mais"), ("R T", "érre tê"), ("b h", "bê agá"), ("pi r", "pi érre"),
    ("A d", "a dê"), ("n F E zero", "ene, efe, ê zero"), ("n E zero", "ene, ê zero"), ("E zero", "ê zero"), ("E é", "ê é"), ("E chega", "ê chega"),
    ("C zero", "cê zero"), ("theta p", "teta pê"), ("delta G", "delta gê"), ("Delta G", "delta gê"), ("delta n", "delta ene"), ("seção T", "seção tê"), ("sobre A.", "sobre á."),
    ("em L", "em éle"), ("o L", "o éle"), ("do L", "do éle"), ("atan2", "atan dois"), ("Steiner", "Stáiner"), ("ICE", "í cê é"),
    ("A x", "á xis"), ("A y", "á ípsilon"), ("R A", "érre á"), ("R B", "érre bê"), ("M A", "eme á"), ("N p", "ene pê"), ("em A", "em á"), ("de A", "de á"),
    ("apoio A", "apoio á"), ("Entre A", "Entre á"), ("sobre A", "sobre á"), ("vezes L", "vezes éle"), ("w", "dáblio"), ("h", "agá"), ("T", "tê"), ("B", "bê"), ("N", "ene"),
    ("x", "xis"), ("y", "ípsilon"), ("n", "ene"), ("d", "dê"), ("Q", "quê"), ("K", "cá"), ("R", "érre"), ("I", "i"), ("r", "érre"),
]


def falar(frase):
    for a, b in TROCAS:
        frase = re.sub(rf"(?<![\wÀ-ú]){re.escape(a)}(?![\wÀ-ú])", b, frase)
    return frase


def narrar(video, pasta):
    try:
        from piper_tts import PiperVoice
    except ImportError:  # piper-tts anterior à mudança de nome do pacote
        from piper import PiperVoice
    voz = PiperVoice.load(str(AQUI / "voz/pt_BR-faber-medium.onnx"))
    cues, t = [], 0.0
    inicios = []  # por cena: instante de cada fala, contado do início da cena
    duracoes = []
    for i, cena in enumerate(video["cenas"]):
        partes = []
        inicio_cena = t
        inicios.append([])
        for j, frase in enumerate(cena["falas"]):
            f = pasta / f"c{i:02d}f{j:02d}.wav"
            with wave.open(str(f), "wb") as w:
                voz.synthesize_wav(falar(frase), w)
            with wave.open(str(f)) as r:
                d = r.getnframes() / r.getframerate()
            cues.append((t, t + d, frase))
            inicios[-1].append(t - inicio_cena)
            partes.append((f, d))
            t += d + PAUSA_FRASE
        t += PAUSA_CENA - PAUSA_FRASE
        duracoes.append(t - inicio_cena)
        # wav da cena: frases com pausas, completando a duração exata da cena
        lista = pasta / f"c{i:02d}.txt"
        filtro, entradas = [], []
        for k, (f, d) in enumerate(partes):
            entradas += ["-i", str(f)]
            pausa = PAUSA_FRASE if k < len(partes) - 1 else PAUSA_CENA
            filtro.append(f"[{k}:a]apad=pad_dur={pausa}[a{k}]")
        filtro.append("".join(f"[a{k}]" for k in range(len(partes))) + f"concat=n={len(partes)}:v=0:a=1[s]")
        subprocess.run(["ffmpeg", "-y", "-v", "error", *entradas, "-filter_complex", ";".join(filtro), "-map", "[s]", "-ar", "22050", "-ac", "1",
                        str(pasta / f"c{i:02d}.wav")], check=True)
        lista.unlink(missing_ok=True)
    return cues, duracoes, inicios


def vtt(cues):
    def ts(s):
        h, s = divmod(s, 3600)
        m, s = divmod(s, 60)
        return f"{int(h):02d}:{int(m):02d}:{s:06.3f}"
    linhas = ["WEBVTT", ""]
    for k, (a, b, txt) in enumerate(cues, 1):
        linhas += [str(k), f"{ts(a)} --> {ts(b)}", txt, ""]
    return "\n".join(linhas)


def montar(video, pasta, saida, inicios):
    n = len(video["cenas"])
    # duração real de cada wav de cena, para imagem e som baterem
    durs = [float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(pasta / f"c{i:02d}.wav")],
                                 capture_output=True, text=True).stdout) for i in range(n)]
    partes = []
    for i, d in enumerate(durs):
        clip = pasta / f"v{i:02d}.mp4"
        # um quadro parado por estado do slide, com passagem curta de um para o outro no começo da fala
        ks = estados(video["cenas"][i])
        marcos = [inicios[i][k] for k in ks[1:]]
        entradas, filtro = [], []
        for n_e, k in enumerate(ks):
            entradas += ["-framerate", str(FPS), "-i", str(pasta / f"cena{i:02d}e{k:02d}.png")]
            filtro.append(f"[{n_e}:v]scale={W}:{H},format=yuv420p,loop=-1:1,trim=duration={d + 1:.3f},setpts=PTS-STARTPTS[e{n_e}]")
        atual = "e0"
        for n_e, m in enumerate(marcos, 1):
            filtro.append(f"[{atual}][e{n_e}]xfade=transition=fade:duration={TRANSICAO}:offset={m:.3f}[m{n_e}]")
            atual = f"m{n_e}"
        filtro.append(f"[{atual}]fade=t=in:st=0:d=0.3:color=0xece3d2,format=yuv420p[v]")
        subprocess.run(["ffmpeg", "-y", "-v", "error", *entradas, "-i", str(pasta / f"c{i:02d}.wav"), "-filter_complex", ";".join(filtro), "-map", "[v]", "-map", f"{len(ks)}:a",
                        "-t", f"{d:.3f}", "-c:v", "libx264", "-tune", "stillimage", "-crf", "24", "-preset", "medium", "-r", str(FPS),
                        "-c:a", "aac", "-b:a", "64k", "-ac", "1", "-ar", "44100", str(clip)], check=True)
        partes.append(clip)
    lista = pasta / "lista.txt"
    lista.write_text("".join(f"file '{p}'\n" for p in partes))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lista), "-c", "copy", "-movflags", "+faststart", str(saida)], check=True)
    return durs


def main():
    alvos = [a for a in sys.argv[1:] if not a.startswith("--")]
    alvo = alvos[0] if alvos else None
    so_slides = "--so-slides" in sys.argv
    for video in VIDEOS:
        if alvo and video["id"] != alvo:
            continue
        pasta = SAIDA / "build" / video["id"]
        pasta.mkdir(parents=True, exist_ok=True)
        render_slides(video, pasta)
        if so_slides:
            continue
        cues, durs_previstas, inicios = narrar(video, pasta)
        saida = SAIDA / "out" / f"{video['id']}-revisao.mp4"
        saida.parent.mkdir(exist_ok=True)
        durs = montar(video, pasta, saida, inicios)
        # as legendas usam os tempos previstos; corrige o acúmulo se a duração real de cada cena diferir
        desloc, fix, acum_prev, acum_real, k = [], [], 0.0, 0.0, 0
        for i, cena in enumerate(video["cenas"]):
            delta = acum_real - acum_prev
            for _ in cena["falas"]:
                a, b, txt = cues[k]
                fix.append((a + delta, b + delta, txt))
                k += 1
            acum_prev += durs_previstas[i]
            acum_real += durs[i]
        (SAIDA / "out" / f"{video['id']}-revisao.vtt").write_text(vtt(fix), encoding="utf-8")
        capitulos = []
        acum = 0.0
        for i, cena in enumerate(video["cenas"]):
            capitulos.append({"t": round(acum, 2), "titulo": cena["titulo"]})
            acum += durs[i]
        (SAIDA / "out" / f"{video['id']}-capitulos.json").write_text(json.dumps({"duracao": round(acum, 2), "capitulos": capitulos}, ensure_ascii=False, indent=1))
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(pasta / f"cena00e{estados(video['cenas'][0])[-1]:02d}.png"), "-q:v", "4", str(SAIDA / "out" / f"{video['id']}-revisao.jpg")], check=True)
        print(video["id"], "ok", round(acum, 1), "s", os.path.getsize(saida) // 1024, "KiB")


if __name__ == "__main__":
    main()
