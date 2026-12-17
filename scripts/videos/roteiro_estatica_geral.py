# Roteiro do vídeo que junta propriedades geométricas e equilíbrio de corpos rígidos (Estática).
# Mesmo formato de roteiro.py, com uma coisa a mais: data-p="k" esconde o elemento até a fala k (a primeira é a 0),
# então o diagrama e a conta aparecem junto da narração.
# Os exemplos são os dos tópicos e exercícios do site, com os mesmos números; não repetem os do vídeo da unidade 2,
# fora a cantoneira, que aqui vai até os eixos principais.
import math
import re

INK, CARGA, REACAO, COTA, AREA = "#22201d", "#b0372a", "#3f6145", "#8f6219", "#d2c4aa"


def txt(x, y, s, cor=INK, tam=21, anc="start"):
    """Texto de figura. "R_A" vira R com A subscrito."""
    s = re.sub(r"_(\w)", r'<tspan dy="5" font-size="75%">\1</tspan><tspan dy="-5">&#8203;</tspan>', s)
    return f'<text x="{x}" y="{y}" font-size="{tam}" fill="{cor}" text-anchor="{anc}">{s}</text>'


def seta(x1, y1, x2, y2, cor=CARGA, esp=3.5):
    c = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / c, (y2 - y1) / c
    p, q = 13, 6.5  # comprimento e meia largura da ponta
    bx, by = x2 - ux * p, y2 - uy * p
    return (f'<line x1="{x1}" y1="{y1}" x2="{bx:.1f}" y2="{by:.1f}" stroke="{cor}" stroke-width="{esp}"/>'
            f'<polygon points="{x2},{y2} {bx - uy * q:.1f},{by + ux * q:.1f} {bx + uy * q:.1f},{by - ux * q:.1f}" fill="{cor}"/>')


def linha(x1, y1, x2, y2, cor=INK, esp=2, tr=""):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{cor}" stroke-width="{esp}"' + (f' stroke-dasharray="{tr}"' if tr else "") + "/>"


def cota(x1, x2, y, s):
    return linha(x1, y, x2, y, COTA, 1.6) + linha(x1, y - 6, x1, y + 6, COTA, 1.6) + linha(x2, y - 6, x2, y + 6, COTA, 1.6) + txt((x1 + x2) / 2, y - 6, s, COTA, 19, "middle")


def viga(x1, x2, y):
    return f'<rect x="{x1}" y="{y}" width="{x2 - x1}" height="16" fill="{AREA}" stroke="{INK}" stroke-width="2"/>'


def chao(x, y, m=26):
    return linha(x - m, y, x + m, y) + "".join(linha(x + k, y, x + k - 8, y + 8, INK, 1.3) for k in range(-m + 8, m + 1, 9))


def pino(x, y):
    return f'<polygon points="{x},{y} {x - 16},{y + 26} {x + 16},{y + 26}" fill="#f5efe3" stroke="{INK}" stroke-width="2"/>' + chao(x, y + 26)


def rolete(x, y):
    return f'<circle cx="{x}" cy="{y + 13}" r="12" fill="#f5efe3" stroke="{INK}" stroke-width="2"/>' + chao(x, y + 26)


def parede(x, y1, y2, lado=-1):
    """Parede vertical; a hachura fica do lado dado (-1 esquerda, 1 direita)."""
    return linha(x, y1, x, y2, INK, 3) + "".join(linha(x, yy, x + 10 * lado, yy + 10, INK, 1.3) for yy in range(int(y1), int(y2) - 6, 11))


def carga_uniforme(x1, x2, y, alt, n=9):
    xs = [x1 + (x2 - x1) * i / (n - 1) for i in range(n)]
    return linha(x1, y - alt, x2, y - alt, CARGA, 2.5) + "".join(seta(x, y - alt, x, y - 2, CARGA, 2) for x in xs)


def carga_triangular(x1, x2, y, alt, n=10):
    r = linha(x1, y - 2, x2, y - alt, CARGA, 2.5)
    for i in range(2, n):
        f = i / (n - 1)
        r += seta(x1 + (x2 - x1) * f, y - alt * f, x1 + (x2 - x1) * f, y - 2, CARGA, 2)
    return r


def g(p, *partes):
    return f'<g data-p="{p}">' + "".join(partes) + "</g>"


def svg(w, h, *partes, esc=1.0):
    return f'<svg viewBox="0 0 {w} {h}" width="{w * esc:.0f}" height="{h * esc:.0f}">' + "".join(partes) + "</svg>"


def eq(p, tex):
    return f'<div class="f" data-p="{p}">$${tex}$$</div>'


def contas(*itens):
    """Contas alinhadas à esquerda, uma por linha: (fala, TeX)."""
    return '<div class="contas">' + "".join(f'<p data-p="{p}">${t}$</p>' for p, t in itens) + "</div>"


# ---------- figuras ----------
def _parabola():
    X, Y = (lambda x: 50 + x * 95), (lambda y: 350 - y * 34)
    pts = " ".join(f"{X(i / 20):.1f},{Y((i / 20) ** 2):.1f}" for i in range(61))
    xf = 2.1
    return svg(420, 390,
               f'<polygon points="{X(0)},{Y(0)} {pts} {X(3)},{Y(0)}" fill="{AREA}" stroke="{INK}" stroke-width="2.5"/>',
               seta(30, Y(0), 400, Y(0), INK, 2), seta(X(0), 372, X(0), 22, INK, 2), txt(402, 372, "x", INK, 21, "end"), txt(60, 34, "y"),
               txt(150, 110, "y = x²", INK, 24), txt(X(3), 374, "3 m", INK, 20, "middle"),
               g(1, f'<rect x="{X(xf) - 7:.1f}" y="{Y(xf ** 2):.1f}" width="14" height="{34 * xf ** 2:.1f}" fill="{COTA}" stroke="{INK}"/>',
                 f'<circle cx="{X(xf):.1f}" cy="{Y(xf ** 2 / 2):.1f}" r="5" fill="{INK}"/>', linha(X(1.25) + 4, 222, X(xf) - 4, Y(xf ** 2 / 2) - 3, INK, 1.4), txt(X(1.25), 224, "(x; y/2)", INK, 20, "end"), txt(X(xf), 374, "dx", COTA, 20, "middle")),
               g(5, f'<circle cx="{X(2.25):.1f}" cy="{Y(2.7):.1f}" r="8" fill="{CARGA}"/>', txt(X(2.25) + 10, Y(2.7) + 28, "C", CARGA, 24)))


def _perfil_i():
    e = 3.1
    def ret(x, y, w, h, f=AREA, extra=""):
        return f'<rect x="{30 + x * e:.1f}" y="{30 + y * e:.1f}" width="{w * e:.1f}" height="{h * e:.1f}" fill="{f}" stroke="{INK}" stroke-width="2" {extra}/>'
    c = 30 + 50 * e
    return svg(440, 370, ret(0, 0, 100, 10), ret(0, 90, 100, 10), ret(45, 10, 10, 80),
               linha(10, c, 365, c, CARGA, 2, "9 6"), txt(372, c + 7, "x", CARGA, 22),
               txt(30 + 50 * e, 20, "100 × 10 mm", INK, 20, "middle"), txt(207, 250, "10 × 80 mm", INK, 20),
               g(2, linha(362, 30 + 5 * e, 362, c, COTA, 2), linha(355, 30 + 5 * e, 369, 30 + 5 * e, COTA, 2), linha(355, c, 369, c, COTA, 2), txt(370, 125, "45", COTA, 21)),
               g(5, ret(0, 10, 45, 80, "#b0372a", 'fill-opacity="0.18" stroke-dasharray="7 5"'), ret(55, 10, 45, 80, "#b0372a", 'fill-opacity="0.18" stroke-dasharray="7 5"'),
                 txt(30 + 22.5 * e, 120, "vazio", CARGA, 20, "middle"), txt(30 + 22.5 * e, 144, "45 × 80", CARGA, 20, "middle")))


def _cantoneira():
    e = 29
    X, Y = (lambda x: 60 + x * e), (lambda y: 350 - y * e)
    c = 3.2222
    def ponto(x, y, cor):
        return f'<circle cx="{X(x):.1f}" cy="{Y(y):.1f}" r="6" fill="{cor}"/>'
    d = 3.6
    return svg(400, 385, f'<path d="M{X(0)} {Y(0)} L{X(10)} {Y(0)} L{X(10)} {Y(2)} L{X(2)} {Y(2)} L{X(2)} {Y(10)} L{X(0)} {Y(10)} Z" fill="{AREA}" stroke="{INK}" stroke-width="2.5"/>',
               linha(X(0), Y(2), X(2), Y(2), INK, 1.5, "5 4"), txt(X(8.6), Y(0.65), "①", INK, 26, "middle"), txt(X(1), Y(8.6), "②", INK, 26, "middle"),
               linha(X(-1), Y(c), X(10.3), Y(c), INK, 1.6, "8 5"), linha(X(c), Y(-1), X(c), Y(10.3), INK, 1.6, "8 5"), txt(X(10.2), Y(c) - 6, "x", INK, 21, "end"), txt(X(c) + 8, Y(9.6), "y"),
               ponto(c, c, CARGA), txt(X(c) + 36, Y(c) + 21, "C", CARGA, 22),
               g(1, ponto(5, 1, COTA), ponto(1, 6, COTA), linha(X(c), Y(c), X(5), Y(1), COTA, 2), linha(X(c), Y(c), X(1), Y(6), COTA, 2)),
               g(5, linha(X(c - d), Y(c - d), X(c + 5.6), Y(c + 5.6), REACAO, 3), txt(X(c + 4.1), Y(c + 5.4), "máx", REACAO, 21, "end"), linha(X(c - 3.6), Y(c + 3.6), X(c + d), Y(c - d), REACAO, 3), txt(X(c + d) + 8, Y(-0.75), "mín", REACAO, 21)))


def _apoio(tipo):
    if tipo == "rolete":
        return svg(230, 100, viga(40, 190, 18), rolete(115, 34), seta(115, 100, 115, 64, REACAO), esc=0.95)
    if tipo == "cabo":
        return svg(230, 100, viga(40, 160, 72), linha(150, 72, 205, 12, INK, 3), seta(150, 72, 182, 37, REACAO), txt(140, 42, "T", REACAO), esc=0.95)
    if tipo == "pino":
        return svg(230, 100, viga(70, 210, 18), pino(85, 34), seta(20, 26, 66, 26, REACAO), seta(85, 100, 85, 64, REACAO), esc=0.95)
    return svg(230, 100, parede(80, 5, 85), viga(80, 215, 36), seta(22, 44, 68, 44, REACAO), seta(96, 98, 96, 56, REACAO),
               f'<path d="M118 78 A 30 30 0 0 0 122 14" fill="none" stroke="{REACAO}" stroke-width="3.5"/><polygon points="108,11 125,6 121,22" fill="{REACAO}"/>', txt(152, 26, "M_A", REACAO, 20), esc=0.95)


def _cargas():
    a = svg(530, 175, viga(30, 490, 110), carga_uniforme(30, 490, 110, 50), txt(30, 48, "w", CARGA, 24),
            g(1, seta(260, 20, 260, 108, REACAO, 5), txt(272, 34, "F = w·L", REACAO, 24), cota(30, 260, 165, "L/2"), cota(260, 490, 165, "L/2")))
    b = svg(530, 175, viga(30, 490, 110), carga_triangular(30, 490, 110, 62), txt(497, 52, "w", CARGA, 24),
            g(2, seta(30 + 460 * 2 / 3, 8, 30 + 460 * 2 / 3, 108, REACAO, 5), txt(322, 26, "F = w·L/2", REACAO, 24, "end"), cota(30, 336.7, 165, "2L/3"), cota(336.7, 490, 165, "L/3")))
    return f'<div class="lado"><div>{a}</div><div>{b}</div></div>'


E6 = lambda x: 90 + x * 150  # escala das vigas largas, em px por metro


def _viga_pontual():
    return svg(1120, 250, viga(E6(0), E6(6), 120), pino(E6(0), 136), rolete(E6(6), 136), txt(E6(0) - 50, 160, "A", INK, 24), txt(E6(6) + 36, 160, "B", INK, 24),
               carga_uniforme(E6(0), E6(6), 120, 38, 13), txt(E6(5), 72, "2 kN/m", CARGA, 22, "middle"), seta(E6(2), 14, E6(2), 118, CARGA, 4.5), txt(E6(2) + 10, 32, "6 kN", CARGA, 23),
               cota(E6(0), E6(2), 215, "2 m"), cota(E6(2), E6(6), 215, "4 m"),
               g(1, seta(E6(0), 248, E6(0), 172, REACAO, 4.5), txt(E6(0) - 12, 240, "R_A", REACAO, 24, "end"), seta(E6(6), 248, E6(6), 172, REACAO, 4.5), txt(E6(6) + 12, 240, "R_B", REACAO, 24), seta(18, 128, 82, 128, REACAO, 4.5), txt(22, 112, "A_x", REACAO, 24)),
               g(2, seta(E6(3), 6, E6(3), 118, REACAO, 5), txt(E6(3) + 10, 26, "12 kN em x = 3 m", REACAO, 23)))


def _viga_triangular():
    return svg(1120, 250, viga(E6(0), E6(6), 120), pino(E6(0), 136), rolete(E6(6), 136), txt(E6(0) - 50, 160, "A", INK, 24), txt(E6(6) + 36, 160, "B", INK, 24),
               carga_triangular(E6(0), E6(6), 120, 80, 13), txt(E6(6) + 10, 50, "9 kN/m", CARGA, 23), cota(E6(0), E6(6), 238, "6 m"),
               g(1, seta(E6(4), 4, E6(4), 118, REACAO, 5), txt(E6(4) - 12, 26, "27 kN", REACAO, 24, "end")),
               g(2, cota(E6(0), E6(4), 196, "2/3 · 6 = 4 m"), cota(E6(4), E6(6), 196, "2 m")))


def _engaste():
    X = lambda x: 190 + x * 240
    return svg(1120, 235, parede(X(0), 70, 200), viga(X(0), X(3), 120), txt(X(0) - 40, 100, "A", INK, 24),
               carga_uniforme(X(0), X(3), 120, 38, 13), txt(X(0.75), 72, "2 kN/m", CARGA, 22, "middle"), seta(X(3), 14, X(3), 118, CARGA, 4.5), txt(X(3) + 12, 34, "4 kN", CARGA, 23), cota(X(0), X(3), 215, "3 m"),
               g(1, seta(80, 128, 172, 128, REACAO, 4.5), txt(88, 114, "A_x", REACAO, 24), seta(X(0) + 20, 206, X(0) + 20, 138, REACAO, 4.5), txt(X(0) + 30, 182, "A_y", REACAO, 24),
                 f'<path d="M{X(0) + 88} 176 A 46 46 0 0 0 {X(0) + 92} 88" fill="none" stroke="{REACAO}" stroke-width="4"/><polygon points="{X(0) + 78},82 {X(0) + 97},79 {X(0) + 91},97" fill="{REACAO}"/>', txt(X(0) + 136, 172, "M_A", REACAO, 24)),
               g(2, seta(X(1.5), 8, X(1.5), 118, REACAO, 5), txt(X(1.5) + 12, 28, "6 kN em x = 1,5 m", REACAO, 23)))


def _balanco():
    return svg(1120, 250, viga(E6(0), E6(6), 120), pino(E6(0), 136), rolete(E6(4), 136), txt(E6(0) - 50, 160, "A", INK, 24), txt(E6(4) + 36, 160, "B", INK, 24),
               carga_uniforme(E6(0), E6(4), 120, 38, 10), txt(E6(3), 72, "2 kN/m", CARGA, 22, "middle"), seta(E6(6), 14, E6(6), 118, CARGA, 4.5), txt(E6(6) + 12, 34, "10 kN", CARGA, 23),
               cota(E6(0), E6(4), 215, "4 m"), cota(E6(4), E6(6), 215, "2 m"),
               g(1, seta(E6(2), 8, E6(2), 118, REACAO, 5), txt(E6(2) + 12, 28, "8 kN em x = 2 m", REACAO, 23)),
               g(2, seta(E6(4), 248, E6(4), 172, REACAO, 4.5), txt(E6(4) + 12, 242, "R_B", REACAO, 24)),
               g(3, seta(E6(0), 172, E6(0), 248, CARGA, 4.5), txt(E6(0) - 12, 236, "R_A", CARGA, 24, "end")))


def _cabo():
    X, Y = (lambda x: 70 + x * 115), 262
    yt = Y - 3 * 115 * math.tan(math.radians(30))
    return svg(480, 370, parede(X(0), 30, 330), viga(X(0), X(3), Y - 8), linha(X(0), yt, X(3), Y - 8, INK, 3), f'<circle cx="{X(0)}" cy="{Y}" r="7" fill="#f5efe3" stroke="{INK}" stroke-width="2.5"/>',
               txt(X(0) - 20, Y + 34, "A", INK, 24, "end"), txt(X(2.05), Y - 17, "30°", INK, 21),
               seta(X(1.5), Y + 8, X(1.5), Y + 70, CARGA, 4), txt(X(1.5) + 10, Y + 62, "200 N", CARGA, 22), seta(X(3), Y + 8, X(3), Y + 90, CARGA, 4), txt(X(3) - 10, Y + 92, "500 N", CARGA, 22, "end"),
               cota(X(0), X(3), 20, "3 m"),
               g(1, seta(X(3), Y - 8, X(3) - 115 * math.cos(math.radians(30)), Y - 8 - 115 * 0.5, REACAO, 5), txt(X(2.35), Y - 88, "T", REACAO, 26),
                 seta(X(0) + 12, Y, X(0) + 75, Y, REACAO, 4.5), txt(X(0) + 48, Y + 38, "A_x", REACAO, 23), seta(X(0), Y - 8, X(0), Y - 72, REACAO, 4.5), txt(X(0) + 10, Y - 54, "A_y", REACAO, 23)))


def _escada():
    X, Y = (lambda x: 60 + x * 82), (lambda y: 345 - y * 70)
    return svg(430, 400, linha(20, Y(0), X(3) + 10, Y(0), INK, 3), "".join(linha(x, Y(0), x - 9, Y(0) + 9, INK, 1.3) for x in range(30, int(X(3)) + 8, 11)), parede(X(3), 25, int(Y(0)), 1),
               linha(X(0), Y(0), X(3), Y(4), AREA, 13), linha(X(0), Y(0), X(3), Y(4), INK, 2), seta(X(1.5), Y(2), X(1.5), Y(0.55), CARGA, 4.5), txt(X(1.5) + 10, Y(0.75), "300 N", CARGA, 23),
               txt(X(0.95), Y(2.5), "5 m", INK, 22, "end"), cota(X(0), X(3), 390, "3 m"),
               g(1, seta(X(3), Y(4), X(3) - 85, Y(4), REACAO, 4.5), txt(X(3) - 90, Y(4) - 6, "N_p", REACAO, 24, "end"),
                 seta(X(0), Y(0), X(0), Y(0) - 88, REACAO, 4.5), txt(X(0) - 10, Y(0) - 70, "N", REACAO, 24, "end"), seta(X(0), Y(0) - 3, X(0) + 78, Y(0) - 3, REACAO, 4.5), txt(X(0) + 62, Y(0) - 14, "F_a", REACAO, 24)),
               g(2, linha(X(3) + 34, Y(0), X(3) + 34, Y(4), COTA, 2), linha(X(3) + 27, Y(4), X(3) + 41, Y(4), COTA, 2), linha(X(3) + 27, Y(0), X(3) + 41, Y(0), COTA, 2), txt(X(3) + 44, Y(2) + 6, "4 m", COTA, 22)))


def lado(esq, dir_):
    return f'<div class="lado"><div>{esq}</div>{dir_}</div>'


ESTATICA_GERAL = {
    "id": "estatica-geral",
    "titulo": "Estática, revisão em duas partes: propriedades geométricas e equilíbrio de corpos rígidos",
    "cenas": [
        {
            "titulo": "Estática: revisão em duas partes",
            "corpo": """<div data-p="1"><p class="grande"><b>1.</b> Propriedades geométricas</p><ul><li>Centroide, inclusive por integração</li><li>Momento de inércia e Steiner</li><li>Produto de inércia e eixos principais</li></ul></div>
<div data-p="2"><p class="grande"><b>2.</b> Equilíbrio de corpos rígidos</p><ul><li>Apoios, reações e diagrama de corpo livre</li><li>Cargas distribuídas: onde a parte 1 reaparece</li><li>Seis problemas resolvidos</li></ul></div>
<p class="nota">Exemplos do Caderno do Davi. Narração em voz sintética.</p>""",
            "falas": [
                "Esta revisão de Estática junta dois assuntos.",
                "Na primeira parte, as propriedades geométricas de áreas: centroide, momento de inércia, teorema de Steiner, produto de inércia e eixos principais.",
                "Na segunda, o equilíbrio de corpos rígidos: apoios, reações, cargas distribuídas e seis problemas resolvidos.",
                "Em cada exemplo, pause quando o enunciado aparecer, tente sozinho e depois compare.",
            ],
        },
        {
            "titulo": "Parte 1: centroide",
            "corpo": eq(0, r"\bar x=\dfrac{\sum A_i\,x_i}{\sum A_i}\qquad \bar y=\dfrac{\sum A_i\,y_i}{\sum A_i}\qquad Q_x=A\,\bar y\quad Q_y=A\,\bar x")
            + eq(3, r"\bar x=\dfrac{\int x_{el}\,dA}{\int dA}\qquad \bar y=\dfrac{\int y_{el}\,dA}{\int dA}")
            + """<table data-p="4"><tr><th>forma</th><th>onde fica o centroide</th></tr><tr><td>triângulo</td><td>a $h/3$ da base</td></tr><tr><td>semicírculo</td><td>a $\\dfrac{4r}{3\\pi}$ do diâmetro</td></tr></table>
<p data-p="1">Furo: <b>área negativa</b>. <span data-p="2">Eixo de simetria: o centroide está nele.</span></p>""",
            "falas": [
                "O centroide é a média das posições, ponderada pelas áreas. Numa figura composta, some área vezes posição e divida pela área total.",
                "Um furo entra na soma com área negativa.",
                "E, se existe um eixo de simetria, o centroide está nele. Isso poupa metade da conta.",
                "Quando a borda é uma curva, a soma vira integral, e a posição usada é a do centroide da faixa.",
                "Dois valores que vale saber de cor: no triângulo, o centroide fica a um terço da altura a partir da base. No semicírculo, a quatro r sobre três pi do diâmetro.",
            ],
        },
        {
            "titulo": "Exemplo: área sob uma parábola",
            "corpo": lado("""<p>Região sob $y=x^2$, de $x=0$ a $3$ m.</p>"""
                          + contas((1, r"dA=x^2\,dx,\quad (x_{el};\,y_{el})=(x;\ x^2/2)"), (2, r"A=\int_0^3 x^2\,dx=9\ \text{m}^2"),
                                   (3, r"\bar x=\dfrac{1}{9}\int_0^3 x\cdot x^2\,dx=\dfrac{20{,}25}{9}=2{,}25\ \text{m}"),
                                   (4, r"\bar y=\dfrac{1}{9}\int_0^3 \dfrac{x^2}{2}\cdot x^2\,dx=\dfrac{24{,}3}{9}=2{,}70\ \text{m}")), _parabola()),
            "falas": [
                "Primeiro exemplo: a região sob a parábola y igual a x ao quadrado, de zero a três metros. Queremos a área e o centroide.",
                "Pegue uma faixa vertical de largura d x. A altura dela é x ao quadrado, e o centroide da faixa fica na metade da altura. Esse meio é o que mais se esquece.",
                "A área é a integral de x ao quadrado, de zero a três: nove metros quadrados.",
                "Para x barra, integre x vezes x ao quadrado. Dá 20,25, e dividindo por nove, 2,25 metros.",
                "Para y barra, integre x ao quadrado sobre dois, vezes x ao quadrado. Dá 24,3, e dividindo por nove, 2,70 metros.",
                "Confira no desenho: a área se concentra à direita, então o centroide tinha mesmo de passar da metade da base.",
            ],
        },
        {
            "titulo": "Momento de inércia e Steiner",
            "corpo": eq(0, r"I_x=\int y^2\,dA\qquad J_O=I_x+I_y\qquad k_x=\sqrt{I_x/A}")
            + """<table data-p="1"><tr><th>forma</th><th>eixo no centroide</th><th>eixo na base</th></tr><tr><td>retângulo</td><td>$b\\,h^3/12$</td><td>$b\\,h^3/3$</td></tr><tr><td>triângulo</td><td>$b\\,h^3/36$</td><td>$b\\,h^3/12$</td></tr><tr><td>círculo</td><td>$\\pi r^4/4$</td><td></td></tr></table>"""
            + eq(3, r"I=\bar I+A\,d^2") + """<p data-p="4">$d$: do centroide <b>da parte</b> até o eixo pedido. $\\bar I$: sempre o da própria parte.</p>""",
            "falas": [
                "O momento de inércia mede o quanto a área está longe do eixo, com a distância ao quadrado. A soma de I x com I y é o momento polar, e a raiz de I sobre A é o raio de giração.",
                "Para o retângulo, b h ao cubo sobre doze no centroide, e sobre três na base. Para o triângulo, sobre trinta e seis e sobre doze.",
                "Nessas fórmulas, h é a medida perpendicular ao eixo.",
                "Para mudar de eixo, use Steiner: I é igual a I barra mais a área vezes d ao quadrado.",
                "I barra é o da própria parte, em torno do centroide dela, e d vai desse centroide até o eixo pedido. Steiner só funciona saindo do centroide.",
            ],
        },
        {
            "titulo": "Exemplo: perfil I por dois caminhos",
            "corpo": lado(contas((1, r"\text{alma: } \dfrac{10\cdot80^3}{12}=0{,}427\cdot10^6"), (2, r"\text{mesa: } \dfrac{100\cdot10^3}{12}+1000\cdot45^2=2{,}033\cdot10^6"),
                                 (3, r"I_x=0{,}427+2\cdot2{,}033=4{,}493\cdot10^6\ \text{mm}^4"),
                                 (5, r"\dfrac{100\cdot100^3}{12}-2\cdot\dfrac{45\cdot80^3}{12}=4{,}493\cdot10^6"), (6, r"k_x=\sqrt{4{,}493\cdot10^6/2800}=40{,}1\ \text{mm}")), _perfil_i()),
            "falas": [
                "Perfil I simétrico: duas mesas de cem por dez milímetros e uma alma de dez por oitenta. Queremos I x. Pela simetria, o centroide está a meia altura.",
                "A alma já tem o centroide no eixo, então não precisa de Steiner: dez vezes oitenta ao cubo sobre doze, 0,427 milhão.",
                "Cada mesa tem o centro a quarenta e cinco milímetros do eixo. O I barra dela é pequeno, e o termo de Steiner é quase tudo: 2,033 milhões.",
                "Somando a alma e as duas mesas, I x é 4,493 milhões de milímetros à quarta.",
                "Agora a conferência, por outro caminho.",
                "Pegue o retângulo cheio, de cem por cem, e subtraia os dois vazios de quarenta e cinco por oitenta. Dá o mesmo resultado. Aqui pode subtrair direto porque todos têm o centroide no mesmo eixo.",
                "E o raio de giração é a raiz de I x sobre a área, 40,1 milímetros.",
            ],
        },
        {
            "titulo": "Produto de inércia e eixos principais",
            "corpo": eq(0, r"I_{xy}=\int x\,y\,dA=\sum\left(\bar I_{xy,i}+A_i\,d_x\,d_y\right)")
            + """<p data-p="1">Eixo de simetria: $I_{xy}=0$. <span data-p="2">As distâncias entram <b>com sinal</b>.</span></p>"""
            + eq(3, r"I_{\text{máx,mín}}=\dfrac{I_x+I_y}{2}\pm R,\qquad R=\sqrt{\left(\dfrac{I_x-I_y}{2}\right)^2+I_{xy}^2}")
            + eq(4, r"\tan 2\theta_p=\dfrac{-2\,I_{xy}}{I_x-I_y}") + """<p data-p="5">Conferência: $I_{\\text{máx}}+I_{\\text{mín}}=I_x+I_y$. Nos eixos principais, o produto é zero.</p>""",
            "falas": [
                "O produto de inércia é a integral de x vezes y. Pode ser positivo, negativo ou zero.",
                "Se algum dos eixos é de simetria, ele é zero. Por isso, cada retângulo, nos próprios eixos, tem produto zero.",
                "Na transferência de eixos, entra a área vezes d x vezes d y, cada distância com o seu sinal.",
                "Os momentos principais são a média de I x e I y, mais ou menos o raio R do círculo de Mohr.",
                "O ângulo sai da tangente de dois theta p. No fim, lembre de dividir por dois.",
                "Para conferir, a soma dos momentos principais tem de ser igual à soma de I x com I y.",
            ],
        },
        {
            "titulo": "Exemplo: cantoneira até o fim",
            "corpo": lado("""<p>L de 10 cm, espessura 2 cm, $C=(3{,}22;\\,3{,}22)$.</p>
<table data-p="1"><tr><th>parte</th><th>A</th><th>$d_x$</th><th>$d_y$</th></tr><tr><td>① 10 × 2</td><td>20</td><td>+1,78</td><td>−2,22</td></tr><tr><td>② 2 × 8</td><td>16</td><td>−2,22</td><td>+2,78</td></tr></table>"""
                          + contas((2, r"\bar I_x=(6{,}67+98{,}8)+(85{,}3+123{,}5)=314{,}2"), (3, r"\bar I_y=314{,}2\ \text{cm}^4\ \text{(simetria)}"), (4, r"\bar I_{xy}=-79{,}0-98{,}8=-177{,}8\ \text{cm}^4"),
                                   (5, r"\theta_p=45^\circ,\quad R=177{,}8"), (6, r"I_{\text{máx}}=492{,}0\quad I_{\text{mín}}=136{,}4\ \text{cm}^4")), _cantoneira()),
            "falas": [
                "Agora um exemplo que usa tudo: a cantoneira de abas iguais, com dez centímetros de lado e dois de espessura. O centroide dela fica a 3,22 centímetros de cada lado externo.",
                "Monte a tabela com as áreas e as distâncias do centroide de cada parte ao centroide da figura, com sinal.",
                "I x: para cada retângulo, b h ao cubo sobre doze mais a área vezes d y ao quadrado. A soma dá 314,2 centímetros à quarta.",
                "I y dá o mesmo, porque a figura é simétrica em relação à diagonal.",
                "No produto de inércia sobram só os termos de transferência. Os dois são negativos, e o total é menos 177,8.",
                "Como I x é igual a I y, os eixos principais estão a quarenta e cinco graus, e o raio R é o próprio módulo do produto, 177,8.",
                "Somando e subtraindo da média: I máximo de 492 e I mínimo de 136,4 centímetros à quarta. A soma dá 628,4, igual a I x mais I y.",
            ],
        },
        {
            "titulo": "Parte 2: equilíbrio de corpos rígidos",
            "corpo": eq(0, r"\sum F_x=0\qquad \sum F_y=0\qquad \sum M_O=0")
            + """<ol><li data-p="2"><b>DCL</b>: isole o corpo, desenhe cargas e reações.</li><li data-p="3">Troque carga distribuída pela resultante.</li><li data-p="4">Faça $\\sum M$ no ponto por onde passam <b>mais incógnitas</b>, em geral o pino.</li><li data-p="5">Complete com $\\sum F_x$ e $\\sum F_y$.</li><li data-p="6">Confira com $\\sum M$ em outro ponto.</li></ol>
<p data-p="1" class="nota">No plano: 3 equações independentes, até 3 incógnitas. No espaço: 6.</p>""",
            "falas": [
                "Parte dois. Um corpo rígido pode transladar e girar, então o equilíbrio pede força resultante zero e momento resultante zero em relação a qualquer ponto.",
                "No plano, são três equações independentes, e portanto no máximo três incógnitas.",
                "O método é sempre o mesmo. Primeiro, o diagrama de corpo livre: tire os apoios e coloque no lugar as reações.",
                "Segundo, troque cada carga distribuída pela força resultante.",
                "Terceiro, some momentos no ponto por onde passa o maior número de incógnitas. Elas não têm braço ali, e sobra uma equação com uma incógnita.",
                "Quarto, feche com a soma das forças em x e em y.",
                "E quinto, confira com o momento em outro ponto. Leva dez segundos e pega quase todo erro de sinal.",
            ],
        },
        {
            "titulo": "Apoios e reações",
            "corpo": """<p data-p="0">Impede <b>translação</b> → força. Impede <b>rotação</b> → momento.</p><table class="apoios">"""
            + f"""<tr><td data-p="1">{_apoio("rolete")}</td><td data-p="1"><b>Rolete</b>: 1 incógnita<br>perpendicular à superfície</td><td data-p="3">{_apoio("pino")}</td><td data-p="3"><b>Pino</b>: 2 incógnitas<br>$A_x$ e $A_y$</td></tr>"""
            + f"""<tr><td data-p="2">{_apoio("cabo")}</td><td data-p="2"><b>Cabo</b>: 1 incógnita<br>ao longo dele, só puxa</td><td data-p="4">{_apoio("engaste")}</td><td data-p="4"><b>Engaste</b>: 3 incógnitas<br>$A_x$, $A_y$ e $M_A$</td></tr></table>
<p data-p="5">Os dois que mais somem do DCL: o $A_x$ do pino e o $M_A$ do engaste.</p>""",
            "falas": [
                "A regra dos apoios é uma só: se o apoio impede um deslocamento, aparece uma força naquela direção. Se impede o giro, aparece um momento.",
                "O rolete, ou uma superfície lisa, tem uma incógnita: a força perpendicular à superfície.",
                "O cabo também tem uma, ao longo dele, e só sabe puxar.",
                "O pino segura nas duas direções, mas deixa girar: duas incógnitas.",
                "O engaste segura tudo: duas forças e um momento, três incógnitas.",
                "Dois esquecimentos comuns: a componente horizontal do pino e o momento do engaste.",
            ],
        },
        {
            "titulo": "Cargas distribuídas: a parte 1 de volta",
            "corpo": """<p>$F_R=$ <b>área</b> sob $w(x)$, aplicada no <b>centroide</b> dessa área.</p>""" + _cargas()
            + """<p data-p="3">Trapézio: retângulo mais triângulo, duas forças.</p><p data-p="4">kN/m vezes m dá kN: se a unidade não fechou, faltou multiplicar por $L$.</p>""",
            "falas": [
                "Aqui os dois assuntos se encontram. A resultante de uma carga distribuída é a área do diagrama de carga, e ela atua no centroide dessa área.",
                "Carga uniforme: a força é w vezes L, no meio do trecho.",
                "Carga triangular: w vezes L sobre dois, a um terço do lado mais carregado, ou dois terços do lado que começa em zero.",
                "Se for um trapézio, separe em um retângulo e um triângulo, cada um com a sua força.",
                "E olhe a unidade: quilonewton por metro, vezes metro, dá quilonewton.",
            ],
        },
        {
            "titulo": "Problema 1: viga biapoiada",
            "corpo": _viga_pontual() + contas((3, r"\sum M_A=0:\ 6R_B-12\cdot3-6\cdot2=0\ \Rightarrow\ R_B=8\ \text{kN}"), (4, r"\sum F_y=0:\ R_A=12+6-8=10\ \text{kN}\qquad \sum F_x=0:\ A_x=0"),
                                              (5, r"\sum M_B=0:\ -10\cdot6+12\cdot3+6\cdot4=0\ \checkmark")),
            "falas": [
                "Problema um: viga de seis metros, pino em A e rolete em B, com dois quilonewtons por metro no vão todo e seis quilonewtons a dois metros de A. Ache as reações.",
                "No diagrama de corpo livre entram A x e R A no pino, e R B no rolete. Três incógnitas, três equações.",
                "A carga distribuída vira doze quilonewtons no meio da viga, a três metros de A.",
                "Momento em A: seis R B, menos doze vezes três, menos seis vezes dois, igual a zero. R B é oito quilonewtons.",
                "Na vertical, R A é doze mais seis menos oito, dez quilonewtons. Na horizontal não há carga, então A x é zero.",
                "Conferindo com o momento em B: menos sessenta, mais trinta e seis, mais vinte e quatro, dá zero. Fechou.",
            ],
        },
        {
            "titulo": "Problema 2: carga triangular",
            "corpo": _viga_triangular() + contas((1, r"F_R=\tfrac12\cdot6\cdot9=27\ \text{kN},\quad x=4\ \text{m}"), (3, r"\sum M_A=0:\ 6R_B-27\cdot4=0\ \Rightarrow\ R_B=18\ \text{kN}"),
                                                 (4, r"\sum F_y=0:\ R_A=27-18=9\ \text{kN}")),
            "falas": [
                "Problema dois: a mesma viga de seis metros, agora com carga triangular, de zero em A até nove quilonewtons por metro em B.",
                "A resultante é a área do triângulo: seis vezes nove sobre dois, vinte e sete quilonewtons.",
                "Ela passa pelo centroide do triângulo, a dois terços do vão a partir do lado que começa em zero. São quatro metros de A.",
                "Momento em A: seis R B menos vinte e sete vezes quatro, igual a zero. R B é dezoito quilonewtons.",
                "E R A é o que falta: nove quilonewtons. Faz sentido, porque o apoio perto da parte mais carregada segura o dobro.",
                "Quem põe a resultante no meio do vão encontra 13,5 para cada lado. É o erro que essa questão procura.",
            ],
        },
        {
            "titulo": "Problema 3: viga engastada",
            "corpo": _engaste() + contas((2, r"F_R=2\cdot3=6\ \text{kN em } x=1{,}5\ \text{m}"), (3, r"\sum F_x=0:\ A_x=0\qquad \sum F_y=0:\ A_y=6+4=10\ \text{kN}"),
                                         (4, r"\sum M_A=0:\ M_A-6\cdot1{,}5-4\cdot3=0\ \Rightarrow\ M_A=21\ \text{kN·m}")),
            "falas": [
                "Problema três: viga em balanço de três metros, engastada em A, com dois quilonewtons por metro e mais quatro quilonewtons na ponta.",
                "O engaste tem três reações: A x, A y e o momento M A, que arbitramos no sentido anti-horário.",
                "A carga distribuída vira seis quilonewtons a um metro e meio da parede.",
                "Nas forças, A x é zero e A y é seis mais quatro, dez quilonewtons.",
                "No momento em A: M A, menos seis vezes um e meio, menos quatro vezes três, igual a zero. M A é vinte e um quilonewtons metro.",
                "Deu positivo, então o sentido arbitrado está certo: a parede impede a viga de girar para baixo.",
            ],
        },
        {
            "titulo": "Problema 4: balanço e reação negativa",
            "corpo": _balanco() + contas((2, r"\sum M_A=0:\ 4R_B-8\cdot2-10\cdot6=0\ \Rightarrow\ R_B=19\ \text{kN}"), (3, r"\sum F_y=0:\ R_A=8+10-19=-1\ \text{kN}"))
            + """<p data-p="4">Sinal negativo: o apoio A <b>puxa a viga para baixo</b>. Não é erro de conta.</p>""",
            "falas": [
                "Problema quatro: os apoios estão em zero e em quatro metros, e a viga continua dois metros além de B, com dez quilonewtons na ponta. Entre A e B há dois quilonewtons por metro.",
                "A distribuída vale oito quilonewtons, a dois metros de A.",
                "Momento em A: quatro R B, menos oito vezes dois, menos dez vezes seis, igual a zero. R B é dezenove quilonewtons.",
                "Na vertical, R A é oito mais dez menos dezenove: menos um quilonewton.",
                "O negativo quer dizer que o sentido é o contrário do arbitrado: o apoio A puxa a viga para baixo, porque a carga no balanço tenta levantar aquele lado.",
                "Deixe o sinal na resposta e escreva o sentido. Se o apoio fosse um cavalete simples, que não puxa, a viga tombaria.",
            ],
        },
        {
            "titulo": "Problema 5: barra com cabo",
            "corpo": lado("""<p>Barra de 3 m e 200 N, carga de 500 N na ponta, cabo a 30°.</p>""" + contas((2, r"\sum M_A=0:\ 3\,T\,\mathrm{sen}\,30^\circ-300-1500=0"), (3, r"1{,}5\,T=1800\ \Rightarrow\ T=1200\ \text{N}"),
                                 (4, r"A_x=1200\cos30^\circ=1039\ \text{N}"), (5, r"A_y=700-1200\,\mathrm{sen}\,30^\circ=100\ \text{N}")), _cabo()),
            "falas": [
                "Problema cinco: barra de três metros e duzentos newtons, articulada na parede em A. A ponta segura quinhentos newtons e é sustentada por um cabo a trinta graus.",
                "No diagrama entram A x e A y no pino, a tração T ao longo do cabo, o peso no meio da barra e a carga na ponta.",
                "Momento em A elimina o pino. Do cabo, só a componente vertical tem braço: T seno de trinta, vezes três, menos duzentos vezes um e meio, menos quinhentos vezes três, igual a zero.",
                "Um e meio T é igual a mil e oitocentos, e a tração é mil e duzentos newtons.",
                "Na horizontal, o cabo puxa a barra contra a parede, e o pino responde com T cosseno de trinta, cerca de mil e trinta e nove newtons.",
                "Na vertical, as cargas somam setecentos e o cabo já segura seiscentos. Sobram cem newtons para o pino.",
            ],
        },
        {
            "titulo": "Problema 6: escada na parede lisa",
            "corpo": lado("""<p>Escada de 5 m e 300 N; pé a 3 m da parede lisa, chão áspero.</p>"""
                          + contas((2, r"\text{altura}=\sqrt{5^2-3^2}=4\ \text{m}"), (3, r"\sum M_{\text{pé}}=0:\ 4N_p-300\cdot1{,}5=0"), (4, r"N_p=112{,}5\ \text{N}"),
                                   (5, r"N=300\ \text{N}\qquad F_a=112{,}5\ \text{N}")), _escada()),
            "falas": [
                "Problema seis, um clássico: escada de cinco metros e trezentos newtons, com o pé a três metros de uma parede lisa, sobre chão áspero. Que força a parede faz?",
                "Parede lisa só empurra na perpendicular, então a força N p é horizontal. No chão há duas: a normal N e o atrito.",
                "Por Pitágoras, a escada encosta na parede a quatro metros de altura.",
                "Faça o momento no pé da escada, que elimina as duas forças do chão. O braço da força horizontal é a altura, quatro metros. O braço do peso é metade da base, um metro e meio.",
                "Quatro N p é igual a quatrocentos e cinquenta, e N p é 112,5 newtons.",
                "As forças fecham o resto: a normal é trezentos, e o atrito vale 112,5 newtons, apontando para a parede.",
                "Guarde isto: braço é a distância perpendicular à linha da força, e não o comprimento da escada.",
            ],
        },
        {
            "titulo": "Dá para resolver só com a estática?",
            "corpo": """<table><tr><th>reações</th><th>classificação</th><th>exemplo</th></tr><tr data-p="1"><td>$r&lt;3$</td><td>hipostática: pode se mover</td><td>dois roletes</td></tr><tr data-p="0"><td>$r=3$, bem vinculada</td><td><b>isostática</b>: resolve</td><td>pino + rolete; engaste</td></tr><tr data-p="2"><td>$r&gt;3$</td><td>hiperestática: faltam equações</td><td>dois pinos</td></tr></table>
<p data-p="3">Contar não basta: reações todas <b>paralelas</b> ou todas <b>concorrentes</b> não seguram o corpo.</p>
<p data-p="4"><b>Membro de duas forças</b>: forças iguais, opostas, na reta que une os dois pontos.</p>
<p data-p="5"><b>Três forças</b> não paralelas: concorrem em um ponto.</p>""",
            "falas": [
                "Antes de resolver, conte as reações. No plano, três reações bem colocadas fazem uma estrutura isostática: a estática resolve sozinha.",
                "Com menos de três, ela é hipostática e pode se mover.",
                "Com mais de três, é hiperestática: faltam equações, e é preciso considerar deformações.",
                "Mas contar não basta. Se todas as reações são paralelas, ou todas passam pelo mesmo ponto, o corpo ainda pode se mover, mesmo com três.",
                "Um atalho: se uma barra sem peso recebe força em só dois pontos, as forças são iguais, opostas e ficam na reta que une esses pontos.",
                "E três forças não paralelas em equilíbrio sempre se cruzam em um ponto.",
            ],
        },
        {
            "titulo": "Lista de conferência",
            "corpo": """<div class="lado"><div><p><b>Propriedades geométricas</b></p><ul><li data-p="1">Furo com área negativa</li><li data-p="2">$y_{el}$ da faixa vertical é $y/2$</li><li data-p="3">$h$ perpendicular ao eixo</li><li data-p="4">Steiner sai do centroide</li><li data-p="5">$d_x$ e $d_y$ com sinal em $I_{xy}$</li></ul></div>
<div><p><b>Corpo rígido</b></p><ul><li data-p="6">$A_x$ do pino, $M_A$ do engaste</li><li data-p="7">Resultante no centroide da carga</li><li data-p="8">$\\sum M$ no pino</li><li data-p="9">Negativo: sentido contrário</li><li data-p="10">Conferir em outro ponto</li></ul></div></div>
<p class="nota" data-p="11">Mais exercícios com resposta conferida nos tópicos de Estática do Caderno do Davi.</p>""",
            "falas": [
                "Para fechar, uma lista para passar o olho antes de entregar.",
                "Furo entra com área negativa.",
                "Na integração, o y da faixa vertical é a metade da altura.",
                "No b h ao cubo, h é perpendicular ao eixo.",
                "Steiner sempre parte do centroide da própria parte.",
                "No produto de inércia, as distâncias levam sinal.",
                "No diagrama, não esqueça A x no pino nem o momento no engaste.",
                "A resultante da carga distribuída passa pelo centroide da carga.",
                "Comece pelo momento no ponto com mais incógnitas.",
                "Reação negativa é sentido contrário, não erro.",
                "E confira com o momento em outro ponto.",
                "Os exercícios com resposta conferida estão nos tópicos do caderno. Bons estudos.",
            ],
        },
    ],
}
