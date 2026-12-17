# Roteiro dos vídeos de revisão (o que junta as duas partes de Estática fica em roteiro_estatica_geral.py). Cada cena: título, corpo em HTML com TeX entre $ (renderizado pelo KaTeX)
# e as falas, uma frase por item. As falas viram a narração e a legenda; por isso vão escritas como se fala:
# sem símbolos, com expoentes e fórmulas químicas por extenso.
# Todos os números saem dos exemplos resolvidos do site, recalculados em Python antes de entrar aqui.

L_SVG = """<svg viewBox="-1 -1 13 12" width="420" height="386">
<path d="M0 10 L0 0 L10 0 L10 2 L2 2 L2 10 Z" transform="translate(0,10) scale(1,-1)" fill="#d2c4aa" stroke="#22201d" stroke-width="0.12"/>
<circle cx="3.22" cy="6.78" r="0.28" fill="#b0372a"/>
<line x1="3.22" y1="10" x2="3.22" y2="6.78" stroke="#b0372a" stroke-width="0.06" stroke-dasharray="0.25 0.2"/>
<line x1="0" y1="6.78" x2="3.22" y2="6.78" stroke="#b0372a" stroke-width="0.06" stroke-dasharray="0.25 0.2"/>
<text x="3.6" y="6.6" font-size="0.75" fill="#b0372a">C (3,22; 3,22)</text>
<text x="4.2" y="9.4" font-size="0.6" fill="#22201d">① 10 × 2</text>
<text x="0.25" y="3.2" font-size="0.6" fill="#22201d" transform="rotate(-90 0.9 3.2)">② 2 × 8</text>
</svg>"""

T_SVG = """<svg viewBox="-10 -10 140 140" width="380" height="380">
<rect x="10" y="0" width="100" height="20" fill="#d2c4aa" stroke="#22201d" stroke-width="1.2"/>
<rect x="50" y="20" width="20" height="100" fill="#d2c4aa" stroke="#22201d" stroke-width="1.2"/>
<line x1="0" y1="40" x2="120" y2="40" stroke="#b0372a" stroke-width="1" stroke-dasharray="4 3"/>
<text x="74" y="37" font-size="8" fill="#b0372a">eixo centroidal, y = 80</text>
<text x="74" y="80" font-size="8" fill="#22201d">alma 20 × 100</text>
<text x="25" y="13" font-size="8" fill="#22201d">mesa 100 × 20</text>
</svg>"""

MOHR_SVG = """<svg viewBox="-10 -60 130 120" width="400" height="368">
<line x1="-5" y1="0" x2="115" y2="0" stroke="#22201d" stroke-width="0.6"/>
<line x1="0" y1="-55" x2="0" y2="55" stroke="#22201d" stroke-width="0.6"/>
<circle cx="50" cy="0" r="42.43" fill="none" stroke="#22201d" stroke-width="1"/>
<line x1="80" y1="30" x2="20" y2="-30" stroke="#8f6219" stroke-width="0.8"/>
<circle cx="80" cy="30" r="1.8" fill="#b0372a"/><text x="82" y="40" font-size="6" fill="#b0372a">(80; 30)</text>
<circle cx="20" cy="-30" r="1.8" fill="#b0372a"/><text x="4" y="-34" font-size="6" fill="#b0372a">(20; −30)</text>
<circle cx="92.43" cy="0" r="1.8" fill="#4e6851"/><text x="94" y="-3" font-size="6" fill="#4e6851">Imáx 92,43</text>
<circle cx="7.57" cy="0" r="1.8" fill="#4e6851"/><text x="9" y="8" font-size="6" fill="#4e6851">Imín 7,57</text>
<circle cx="50" cy="0" r="1.2" fill="#22201d"/><text x="46" y="8" font-size="6">50</text>
<text x="103" y="-4" font-size="6">I</text><text x="3" y="-50" font-size="6">Ixy</text>
</svg>"""

PILHA_SVG = """<svg viewBox="0 0 220 120" width="430" height="235">
<rect x="10" y="50" width="70" height="60" fill="#f5efe3" stroke="#22201d"/>
<rect x="140" y="50" width="70" height="60" fill="#f5efe3" stroke="#22201d"/>
<rect x="35" y="30" width="10" height="65" fill="#8a8a8a"/><rect x="175" y="30" width="10" height="65" fill="#b87333"/>
<path d="M60 60 L60 40 L160 40 L160 60" fill="none" stroke="#8f6219" stroke-width="6"/>
<text x="92" y="35" font-size="8" fill="#8f6219">ponte salina</text>
<path d="M40 30 L40 10 L180 10 L180 30" fill="none" stroke="#22201d"/>
<text x="85" y="7" font-size="8" fill="#b0372a">elétrons →</text>
<text x="14" y="118" font-size="8">ânodo: Cr oxida (−)</text><text x="138" y="118" font-size="8">cátodo: Cu²⁺ reduz (+)</text>
<text x="22" y="80" font-size="8">Cr³⁺</text><text x="190" y="80" font-size="8">Cu²⁺</text>
</svg>"""

ESTATICA = {
    "id": "estatica",
    "titulo": "Estática, unidade 2: centroide, momento de inércia e eixos principais",
    "cenas": [
        {
            "titulo": "Estática, unidade 2",
            "corpo": """<p class="grande">Propriedades geométricas de áreas</p>
<ol><li>Momento estático e centroide</li><li>Momento de inércia e teorema de Steiner</li><li>Momento polar e raio de giração</li><li>Produto de inércia, eixos principais e círculo de Mohr</li></ol>
<p class="nota">Revisão com os exemplos resolvidos do Caderno do Davi. Narração em voz sintética.</p>""",
            "falas": [
                "Esta é uma revisão da unidade dois de Estática: as propriedades geométricas de áreas.",
                "São quatro blocos: momento estático e centroide, momento de inércia com o teorema de Steiner, momento polar e raio de giração, e por fim produto de inércia, eixos principais e o círculo de Mohr.",
                "Cada bloco tem a ideia, a fórmula e um exemplo resolvido com números. Vale pausar e refazer a conta junto.",
            ],
        },
        {
            "titulo": "Momento estático e centroide",
            "corpo": """<div class="f">$$Q_x=\\int y\\,dA=A\\,\\bar y \\qquad Q_y=\\int x\\,dA=A\\,\\bar x$$</div>
<div class="f">$$\\bar x=\\dfrac{\\sum A_i\\,x_i}{\\sum A_i}\\qquad \\bar y=\\dfrac{\\sum A_i\\,y_i}{\\sum A_i}$$</div>
<ul><li>$Q_x$ usa a distância ao eixo $x$, que é a coordenada $y$.</li><li>Eixo de simetria: o centroide está nele, e o momento estático em relação a ele é zero.</li><li>Furo entra com <b>área negativa</b>.</li></ul>""",
            "falas": [
                "O momento estático, ou primeiro momento de área, é a integral da distância vezes o elemento de área.",
                "Atenção à troca mais comum: Q x usa a distância ao eixo x, que é a coordenada y. Por isso Q x é igual à área vezes y barra.",
                "Para figuras compostas, o centroide é uma média ponderada pelas áreas: soma de área vezes posição, dividida pela soma das áreas.",
                "Se a figura tem um eixo de simetria, o centroide está nele, e o momento estático em relação a esse eixo é zero.",
                "E um furo entra na tabela com área negativa.",
            ],
        },
        {
            "titulo": "Exemplo: cantoneira em L",
            "corpo": """<div class="lado"><div>
<p>Abas iguais, 10 cm de lado e 2 cm de espessura. Origem no canto externo.</p>
<table><tr><th>parte</th><th>A (cm²)</th><th>x</th><th>y</th></tr>
<tr><td>① 10 × 2</td><td>20</td><td>5</td><td>1</td></tr><tr><td>② 2 × 8</td><td>16</td><td>1</td><td>6</td></tr></table>
<div class="f">$$\\bar x=\\dfrac{20\\cdot5+16\\cdot1}{36}=\\dfrac{116}{36}=3{,}22\\ \\text{cm}=\\bar y$$</div>
<p>O centroide cai <b>fora do material</b>.</p></div>""" + L_SVG + "</div>",
            "falas": [
                "Primeiro exemplo: uma cantoneira em L com abas iguais de dez centímetros e espessura de dois centímetros.",
                "Divida sem sobrepor: a aba de baixo tem dez por dois, área vinte, com centro em cinco e um.",
                "A aba vertical começa onde a outra termina: dois por oito, área dezesseis, com centro em um e seis.",
                "A área total é trinta e seis. Em x, vinte vezes cinco mais dezesseis vezes um dá cento e dezesseis. Dividindo por trinta e seis, x barra é 3,22 centímetros.",
                "Em y dá o mesmo valor, como tinha de ser: o L de abas iguais é simétrico em relação à diagonal.",
                "Repare que o ponto três vírgula vinte e dois, três vírgula vinte e dois cai no vazio do L. O centroide pode ficar fora do material.",
            ],
        },
        {
            "titulo": "Exemplo: placa com furo",
            "corpo": """<p>Placa de 40 × 30 cm com furo circular de raio 5 cm centrado em (30; 15).</p>
<table><tr><th>parte</th><th>A (cm²)</th><th>x</th></tr><tr><td>placa cheia</td><td>1200</td><td>20</td></tr><tr><td>furo</td><td>−78,54</td><td>30</td></tr></table>
<div class="f">$$\\bar x=\\dfrac{1200\\cdot20-78{,}54\\cdot30}{1121{,}46}=19{,}30\\ \\text{cm}\\qquad \\bar y=15\\ \\text{cm}$$</div>
<p>Tirou material à direita: o centroide foi para a <b>esquerda</b>. Confira sempre o sentido.</p>""",
            "falas": [
                "Agora uma placa de quarenta por trinta centímetros com um furo de raio cinco, centrado em trinta e quinze.",
                "A placa cheia tem área mil e duzentos, com centro em vinte. O furo entra com área negativa: menos pi vezes cinco ao quadrado, menos 78,54.",
                "x barra fica mil e duzentos vezes vinte, menos 78,54 vezes trinta, tudo dividido por 1121,46. Dá 19,30 centímetros.",
                "Em y nem precisa de conta: o furo está sobre o eixo de simetria horizontal, então y barra continua quinze.",
                "Use o sentido como conferência. Tirou material à direita do centro, o centroide tem de ir para a esquerda. Se foi para a direita, o sinal do furo está errado.",
            ],
        },
        {
            "titulo": "Momento de inércia de área",
            "corpo": """<div class="f">$$I_x=\\int y^2\\,dA \\qquad I_y=\\int x^2\\,dA \\qquad [\\text{m}^4]$$</div>
<table><tr><th>forma</th><th>em torno do centroide</th><th>em torno da base</th></tr>
<tr><td>retângulo</td><td>$\\bar I_x=\\dfrac{b\\,h^3}{12}$</td><td>$\\dfrac{b\\,h^3}{3}$</td></tr>
<tr><td>triângulo</td><td>$\\dfrac{b\\,h^3}{36}$</td><td>$\\dfrac{b\\,h^3}{12}$</td></tr>
<tr><td>círculo</td><td>$\\dfrac{\\pi r^4}{4}$</td><td></td></tr></table>
<p>$h$ é a medida <b>perpendicular ao eixo</b>. Régua de 3 cm × 2 mm: de cutelo é $15^2=225$ vezes mais rígida.</p>""",
            "falas": [
                "O momento de inércia de área, ou segundo momento, é a integral da distância ao quadrado vezes o elemento de área. A unidade é comprimento à quarta.",
                "Ele mede o quanto a área está longe do eixo, e governa a rigidez de uma viga à flexão.",
                "No retângulo, em torno do eixo centroidal, vale b h ao cubo sobre doze. Em torno da base, b h ao cubo sobre três.",
                "No triângulo, b h ao cubo sobre trinta e seis no centroide, e sobre doze na base. No círculo, pi r à quarta sobre quatro.",
                "O erro clássico é trocar as dimensões: h é sempre a medida perpendicular ao eixo.",
                "Por isso uma régua de três centímetros por dois milímetros fica duzentas e vinte e cinco vezes mais rígida de cutelo do que deitada. A altura entra ao cubo.",
            ],
        },
        {
            "titulo": "Teorema dos eixos paralelos (Steiner)",
            "corpo": """<div class="f">$$I = \\bar I + A\\,d^2 \\qquad I_{\\text{composta}}=\\sum\\left(\\bar I_i + A_i\\,d_i^2\\right)$$</div>
<ul><li>$\\bar I$ é sempre em torno do eixo que passa pelo <b>centroide da própria parte</b>.</li>
<li>$d$ vai do centroide da parte até o eixo desejado, em geral o <b>centroide da figura toda</b>.</li>
<li>Entre dois eixos não centroidais: desça antes ao centroide.</li>
<li>O menor $I$ de uma direção é sempre o do eixo centroidal.</li></ul>""",
            "falas": [
                "O teorema de Steiner transfere o momento de inércia para um eixo paralelo: I é igual a I barra mais a área vezes d ao quadrado.",
                "Duas regras. I barra é sempre em torno do eixo que passa pelo centroide da própria parte. E d é medido até o eixo desejado, que na prova costuma ser o eixo centroidal da figura inteira.",
                "Steiner não pula de um eixo qualquer para outro eixo qualquer. Se nenhum dos dois é centroidal, desça primeiro ao centroide e depois suba.",
                "Uma consequência útil: entre todos os eixos paralelos, o de menor momento de inércia é o que passa pelo centroide.",
            ],
        },
        {
            "titulo": "Exemplo: seção T",
            "corpo": """<div class="lado"><div>
<p>Alma 20 × 100 mm embaixo, mesa 100 × 20 mm em cima.</p>
<div class="f">$$\\bar y=\\dfrac{2000\\cdot50+2000\\cdot110}{4000}=80\\ \\text{mm}$$</div>
<table><tr><th></th><th>$\\bar I$ (10⁶ mm⁴)</th><th>$A\\,d^2$ (10⁶ mm⁴)</th></tr>
<tr><td>alma, d = −30</td><td>1,667</td><td>1,800</td></tr><tr><td>mesa, d = +30</td><td>0,067</td><td>1,800</td></tr></table>
<div class="f">$$I_x=5{,}333\\cdot10^6\\ \\text{mm}^4=533\\ \\text{cm}^4$$</div></div>""" + T_SVG + "</div>",
            "falas": [
                "Exemplo com Steiner: uma seção T com alma de vinte por cem milímetros embaixo e mesa de cem por vinte em cima.",
                "Primeiro o centroide, medido da base. As duas partes têm área dois mil. A alma tem centro em cinquenta e a mesa em cento e dez. O centroide fica em oitenta milímetros.",
                "As distâncias ao centroide são menos trinta para a alma e mais trinta para a mesa. O sinal some ao elevar ao quadrado.",
                "Alma: I barra é vinte vezes cem ao cubo sobre doze, 1,667 milhão de milímetros à quarta, e A d ao quadrado dá 1,8 milhão.",
                "Mesa: I barra é cem vezes vinte ao cubo sobre doze, só 0,067 milhão, e A d ao quadrado de novo 1,8 milhão.",
                "Somando tudo, I x é 5,333 milhões de milímetros à quarta, ou 533 centímetros à quarta.",
                "Sem Steiner daria três vezes menos. E medindo d até a base, você calcularia o momento em relação à base, que não é o pedido.",
            ],
        },
        {
            "titulo": "Momento polar e raio de giração",
            "corpo": """<div class="f">$$J_O=\\int r^2\\,dA = I_x + I_y$$</div>
<div class="f">$$k_x=\\sqrt{\\dfrac{I_x}{A}} \\qquad k_y=\\sqrt{\\dfrac{I_y}{A}} \\qquad k_O^2=k_x^2+k_y^2$$</div>
<p>Seção T: $k_x=\\sqrt{5{,}333\\cdot10^6/4000}=36{,}5$ mm.</p>
<p>O raio de giração é a distância em que <b>toda a área concentrada</b> daria o mesmo $I$. Não é a distância até o centroide.</p>""",
            "falas": [
                "O momento polar em torno de um ponto é a integral de r ao quadrado, e é igual à soma de I x com I y para eixos que se cruzam nesse ponto.",
                "O raio de giração é a raiz quadrada de I sobre A. É a distância em que a área inteira, concentrada numa faixa, daria o mesmo momento de inércia.",
                "Na seção T do exemplo, k x é a raiz de 5,333 milhões sobre quatro mil, cerca de 36,5 milímetros.",
                "Cuidado: o raio de giração não é a distância ao centroide. Ele aparece de novo mais tarde, na flambagem de colunas.",
            ],
        },
        {
            "titulo": "Produto de inércia",
            "corpo": """<div class="f">$$I_{xy}=\\int x\\,y\\,dA \\qquad I_{xy}=\\bar I_{x'y'} + A\\,d_x\\,d_y$$</div>
<ul><li>Pode ser <b>positivo, negativo ou zero</b>.</li>
<li>Se $x$ ou $y$ é eixo de simetria, $I_{xy}=0$. Retângulo nos seus eixos centroidais: zero.</li>
<li>Em Steiner, $d_x$ e $d_y$ entram <b>com sinal</b>.</li></ul>
<p>Cantoneira L, centroidal: $\\bar I_x=\\bar I_y=314{,}2$ cm⁴ e $\\bar I_{xy}=20(1{,}78)(-2{,}22)+16(-2{,}22)(2{,}78)=-177{,}8$ cm⁴.</p>""",
            "falas": [
                "O produto de inércia é a integral de x vezes y vezes o elemento de área. Diferente de I x e I y, ele pode ser positivo, negativo ou zero.",
                "Se um dos eixos é de simetria, o produto de inércia é zero, porque cada pedaço de um lado cancela o seu espelho. Um retângulo nos próprios eixos centroidais tem produto zero.",
                "O teorema dos eixos paralelos também vale: soma-se a área vezes d x vezes d y. E aqui os sinais das distâncias importam.",
                "Na cantoneira, em relação ao centroide, cada retângulo tem produto próprio zero e sobram só os termos de transferência. O resultado é menos 177,8 centímetros à quarta.",
                "Negativo porque, vista do centroide, a área está nos quadrantes dois e quatro.",
            ],
        },
        {
            "titulo": "Eixos principais",
            "corpo": """<div class="f">$$\\tan 2\\theta_p=\\dfrac{-2\\,I_{xy}}{I_x-I_y}\\quad\\text{(use atan2)}$$</div>
<div class="f">$$I_{\\text{máx,mín}}=\\dfrac{I_x+I_y}{2}\\pm R,\\qquad R=\\sqrt{\\left(\\dfrac{I_x-I_y}{2}\\right)^2+I_{xy}^2}$$</div>
<p>$I_x=80,\\ I_y=20,\\ I_{xy}=30$ cm⁴: média 50, $R=42{,}43$.</p>
<p>$I_{\\text{máx}}=92{,}43$, $I_{\\text{mín}}=7{,}57$ cm⁴, $\\theta_p=-22{,}5^\\circ$ para o máximo. Nos eixos principais, $I_{uv}=0$.</p>""",
            "falas": [
                "Girando os eixos, I x, I y e o produto mudam. Os eixos principais são os de momento máximo e mínimo, e neles o produto de inércia é zero.",
                "O ângulo vem de tangente de dois theta p igual a menos dois I x y sobre I x menos I y. Use a função atan2 para não perder o quadrante, e lembre de dividir por dois no final.",
                "Os momentos principais são a média de I x e I y, mais ou menos R, a raiz de meia diferença ao quadrado mais I x y ao quadrado.",
                "Exemplo: I x oitenta, I y vinte e I x y trinta. A média é cinquenta, e R é a raiz de trinta ao quadrado mais trinta ao quadrado, 42,43.",
                "Então I máximo é 92,43 e I mínimo é 7,57 centímetros à quarta. Duas conferências: a soma dá cem, igual a I x mais I y, e o produto dá setecentos, igual a I x vezes I y menos I x y ao quadrado.",
                "O ângulo: atan2 de menos sessenta e sessenta dá menos quarenta e cinco graus, então theta p é menos 22,5 graus para o eixo do máximo.",
                "Na cantoneira, como I x é igual a I y, o ângulo é quarenta e cinco graus, e os principais são 492 e 136,4 centímetros à quarta.",
            ],
        },
        {
            "titulo": "Círculo de Mohr de inércia",
            "corpo": """<div class="lado"><div>
<ul><li>Centro em $\\left(\\dfrac{I_x+I_y}{2};\\,0\\right)$, raio $R$.</li>
<li>Pontos $(I_x;\\,I_{xy})$ e $(I_y;\\,-I_{xy})$ são diametralmente opostos.</li>
<li>Girar os eixos de $\\theta$ = girar $2\\theta$ no círculo.</li>
<li>Os cruzamentos com o eixo horizontal são $I_{\\text{máx}}$ e $I_{\\text{mín}}$.</li></ul></div>""" + MOHR_SVG + "</div>",
            "falas": [
                "O círculo de Mohr resume tudo isso num desenho. O centro fica no eixo horizontal, na média de I x e I y, e o raio é o mesmo R.",
                "Os pontos I x com I x y e I y com menos I x y ficam em lados opostos de um diâmetro.",
                "Girar os eixos de um ângulo theta na figura corresponde a girar dois theta no círculo.",
                "E onde o círculo corta o eixo horizontal o produto é zero: são o I máximo e o I mínimo. No nosso exemplo, 92,43 e 7,57.",
            ],
        },
        {
            "titulo": "Erros que mais custam ponto",
            "corpo": """<ol><li>Trocar $Q_x$ e $Q_y$, ou tirar média sem ponderar pelas áreas.</li>
<li>Somar o furo em vez de subtrair.</li>
<li>Usar $h$ paralelo ao eixo em $b\\,h^3/12$.</li>
<li>Steiner entre dois eixos não centroidais; $d$ medido até a base.</li>
<li>Esquecer $\\bar I$ da parte, ou o quadrado de $d$.</li>
<li>Perder o sinal de $d_x$, $d_y$ no produto de inércia; esquecer de dividir $2\\theta_p$ por 2.</li></ol>
<p class="nota">Exercícios com resposta conferida e simulações: tópicos da unidade 2 no Caderno do Davi.</p>""",
            "falas": [
                "Para fechar, os erros que mais custam ponto.",
                "Trocar Q x com Q y, ou tirar a média das posições sem ponderar pelas áreas.",
                "Somar a área do furo em vez de subtrair.",
                "Usar no b h ao cubo sobre doze a dimensão paralela ao eixo, em vez da perpendicular.",
                "Aplicar Steiner entre dois eixos que não passam pelo centroide, ou medir d até a base.",
                "Esquecer o I barra da própria parte, ou esquecer de elevar d ao quadrado.",
                "E no produto de inércia, perder o sinal das distâncias, ou esquecer de dividir dois theta p por dois.",
                "Os exercícios com resposta conferida estão nos tópicos da unidade dois do caderno. Boa prova.",
            ],
        },
    ],
}

QUIMICA = {
    "id": "quimica",
    "titulo": "Química Geral, unidade 3: equilíbrio, ácido-base, oxirredução e eletroquímica",
    "cenas": [
        {
            "titulo": "Química Geral, unidade 3",
            "corpo": """<ol><li>Equilíbrio químico: K, Q, tabela ICE e Le Chatelier</li><li>Equilíbrio ácido-base: pH, Ka e Kb</li><li>Oxirredução: Nox e balanceamento</li><li>Eletroquímica: pilhas, Nernst e eletrólise</li></ol>
<p class="nota">Revisão com os exemplos resolvidos do Caderno do Davi. Narração em voz sintética.</p>""",
            "falas": [
                "Esta é uma revisão da unidade três de Química Geral.",
                "São quatro blocos: equilíbrio químico, equilíbrio ácido-base, oxirredução e eletroquímica.",
                "Cada um traz a regra, as fórmulas e um exemplo resolvido. Pause e refaça as contas junto.",
            ],
        },
        {
            "titulo": "A constante de equilíbrio",
            "corpo": """<div class="f">$$a\\,A + b\\,B \\rightleftharpoons c\\,C + d\\,D \\qquad K_c=\\dfrac{[C]^c\\,[D]^d}{[A]^a\\,[B]^b}$$</div>
<div class="f">$$K_p = K_c\\,(RT)^{\\Delta n}\\qquad \\Delta n = \\text{mols de gás produtos} - \\text{reagentes}$$</div>
<ul><li>Sólidos e líquidos puros <b>não entram</b> em K; a água solvente também não.</li>
<li>Inverter a equação: $1/K$. Multiplicar por $n$: $K^n$. Somar equações: multiplicar os K.</li>
<li>$T$ em kelvin; $R = 0{,}082057$ L·atm/(mol·K).</li></ul>""",
            "falas": [
                "No equilíbrio, as reações direta e inversa continuam acontecendo, com a mesma velocidade. Por isso as concentrações param de mudar.",
                "A constante K c é produtos sobre reagentes, cada concentração elevada ao seu coeficiente.",
                "Sólidos e líquidos puros não entram na expressão, e a água, quando é o solvente, também não.",
                "Para gases, K p é igual a K c vezes R T elevado a delta n, a diferença entre os mols de gás dos produtos e dos reagentes. A temperatura vai em kelvin.",
                "Se você inverte a equação, a constante vira um sobre K. Se multiplica a equação por n, a constante vai à potência n. E somar equações multiplica as constantes.",
            ],
        },
        {
            "titulo": "Q contra K: para onde vai a reação",
            "corpo": """<div class="f">$$Q=\\dfrac{[C]^c\\,[D]^d}{[A]^a\\,[B]^b}\\ \\text{(concentrações do instante)}$$</div>
<table><tr><th>comparação</th><th>a reação anda</th></tr><tr><td>$Q &lt; K$</td><td>para a direita, forma produto</td></tr>
<tr><td>$Q = K$</td><td>já está em equilíbrio</td></tr><tr><td>$Q &gt; K$</td><td>para a esquerda, forma reagente</td></tr></table>
<div class="f">$$\\Delta G = \\Delta G^\\circ + RT\\ln Q \\qquad \\Delta G^\\circ = -RT\\ln K$$</div>""",
            "falas": [
                "O quociente de reação Q tem a mesma forma de K, mas usa as concentrações daquele instante, e não as de equilíbrio.",
                "Se Q é menor que K, falta produto: a reação anda para a direita. Se Q é maior que K, sobra produto: ela anda para a esquerda. Se Q é igual a K, já está em equilíbrio.",
                "A mesma ideia aparece na energia livre: delta G padrão é menos R T vezes o logaritmo natural de K. K maior que um significa delta G padrão negativo.",
            ],
        },
        {
            "titulo": "Tabela ICE: hidrogênio e iodo",
            "corpo": """<p>$\\ce{H2(g) + I2(g) <=> 2HI(g)}$, $K_c = 50{,}5$, início 0,500 mol/L de cada reagente.</p>
<table><tr><th></th><th>H₂</th><th>I₂</th><th>HI</th></tr><tr><td>I</td><td>0,500</td><td>0,500</td><td>0</td></tr><tr><td>C</td><td>−x</td><td>−x</td><td>+2x</td></tr><tr><td>E</td><td>0,500 − x</td><td>0,500 − x</td><td>2x</td></tr></table>
<div class="f">$$\\dfrac{(2x)^2}{(0{,}500-x)^2}=50{,}5 \\Rightarrow \\dfrac{2x}{0{,}500-x}=7{,}106 \\Rightarrow x=0{,}390$$</div>
<p>$[\\ce{H2}]=[\\ce{I2}]=0{,}110$ mol/L e $[\\ce{HI}]=0{,}780$ mol/L.</p>""",
            "falas": [
                "Exemplo de tabela ICE: hidrogênio mais iodo formando iodeto de hidrogênio, com K c igual a 50,5. Começam 0,500 mol por litro de cada reagente.",
                "Na linha de variação, os reagentes perdem x e o produto ganha dois x, por causa do coeficiente dois.",
                "A expressão fica dois x ao quadrado sobre zero vírgula quinhentos menos x, ao quadrado, igual a 50,5.",
                "Os dois lados são quadrados perfeitos, então tire a raiz: dois x sobre zero vírgula quinhentos menos x é igual a 7,106. Isolando, x é 0,390.",
                "No equilíbrio, hidrogênio e iodo ficam com 0,110 mol por litro e o iodeto de hidrogênio com 0,780. Conferindo, 0,780 ao quadrado sobre 0,110 ao quadrado volta a dar 50,5.",
            ],
        },
        {
            "titulo": "Quando a aproximação falha",
            "corpo": """<p>$\\ce{PCl5 <=> PCl3 + Cl2}$, $K_c = 0{,}0245$ a 523 K, início 0,100 mol/L.</p>
<div class="f">$$\\dfrac{x^2}{0{,}100-x}=0{,}0245$$</div>
<p>Aproximando: $x\\approx0{,}0495$, ou 49,5 % de 0,100. Passa de 5 %: <b>não vale</b>.</p>
<div class="f">$$x^2+0{,}0245\\,x-0{,}00245=0\\Rightarrow x=0{,}0387$$</div>
<p>38,7 % dissociado. $\\Delta n=+1$: $K_p=0{,}0245\\cdot0{,}082057\\cdot523=1{,}05$.</p>""",
            "falas": [
                "Segundo exemplo: o pentacloreto de fósforo se decompõe em tricloreto e cloro, com K c de 0,0245 a 523 kelvin, partindo de 0,100 mol por litro.",
                "A tabela dá x ao quadrado sobre zero vírgula cem menos x, igual a 0,0245.",
                "Se você desprezar o x no denominador, acha x perto de 0,0495. Isso é quase metade da concentração inicial, muito acima do limite de cinco por cento. A aproximação não vale.",
                "Resolvendo a equação do segundo grau, x é 0,0387. A outra raiz é negativa e é descartada.",
                "Então 38,7 por cento do reagente se dissocia. E como delta n é mais um, K p é K c vezes R T, cerca de 1,05.",
            ],
        },
        {
            "titulo": "Princípio de Le Chatelier",
            "corpo": """<table><tr><th>perturbação</th><th>o equilíbrio</th><th>K muda?</th></tr>
<tr><td>adicionar reagente</td><td>desloca para os produtos</td><td>não</td></tr>
<tr><td>comprimir, gás</td><td>vai para o lado com <b>menos mols de gás</b>; se $\\Delta n=0$, nada</td><td>não</td></tr>
<tr><td>aquecer</td><td>favorece o sentido <b>endotérmico</b></td><td><b>sim</b></td></tr>
<tr><td>catalisador</td><td>chega mais rápido, não desloca</td><td>não</td></tr></table>""",
            "falas": [
                "O princípio de Le Chatelier diz que o sistema reage contra a perturbação.",
                "Acrescentar um reagente desloca o equilíbrio para os produtos, sem mudar K: muda Q, e a reação anda até Q voltar a K.",
                "Comprimir um sistema gasoso desloca para o lado com menos mols de gás. Se os dois lados têm o mesmo número, nada acontece.",
                "A temperatura é a única que muda o valor de K. Aquecer favorece o sentido endotérmico.",
                "E o catalisador não desloca nada: só faz o equilíbrio chegar mais rápido.",
            ],
        },
        {
            "titulo": "Equilíbrio ácido-base",
            "corpo": """<div class="f">$$K_w=[\\ce{H+}][\\ce{OH-}]=1{,}0\\cdot10^{-14}\\ (25\\,^\\circ\\text{C}) \\qquad pH+pOH=14$$</div>
<ul><li>Ácido forte: $[\\ce{H+}]=C$. Base forte com 2 OH⁻ por fórmula: $[\\ce{OH-}]=2C$.</li>
<li>Ácido fraco: $K_a=\\dfrac{x^2}{C_0-x}$, e se $x/C_0&lt;5\\%$, $x\\approx\\sqrt{K_a\\,C_0}$.</li>
<li>Par conjugado: $K_a\\cdot K_b=K_w$.</li></ul>
<p>Ácido acético 0,20 mol/L, $K_a=1{,}8\\cdot10^{-5}$: $x=1{,}9\\cdot10^{-3}$, $x/C_0=0{,}95\\%$, $pH=2{,}72$.</p>""",
            "falas": [
                "No equilíbrio ácido-base, a água tem K w igual a um vezes dez elevado a menos catorze, a vinte e cinco graus. Por isso p H mais p O H dá catorze.",
                "Ácido forte ioniza por completo, então a concentração de H mais é a própria concentração do ácido. Uma base com dois hidróxidos por fórmula, como o hidróxido de cálcio, dá o dobro de O H menos.",
                "Ácido fraco pede tabela ICE: K a é x ao quadrado sobre C zero menos x. Se x fica abaixo de cinco por cento de C zero, x é aproximadamente a raiz de K a vezes C zero.",
                "Exemplo: ácido acético 0,20 mol por litro, com K a de 1,8 vezes dez elevado a menos cinco. x dá 1,9 vezes dez elevado a menos três, só 0,95 por cento da concentração. A aproximação vale, e o p H é 2,72.",
                "E num par conjugado, K a vezes K b é igual a K w. Ácido forte tem base conjugada fraca.",
            ],
        },
        {
            "titulo": "Oxirredução: Nox",
            "corpo": """<ul><li><b>Oxidação</b>: perde elétrons, Nox sobe. <b>Redução</b>: ganha elétrons, Nox desce.</li>
<li>Agente <b>oxidante</b> é o que se <b>reduz</b>; agente <b>redutor</b> é o que se <b>oxida</b>.</li>
<li>Regras: substância simples 0; O é −2, mas −1 em peróxidos; H é +1; soma = carga.</li></ul>
<div class="f">$$\\ce{Cr2O7^2-}:\\ 2x+7(-2)=-2\\Rightarrow x=+6$$</div>
<p>Nox é por átomo, e não é a carga do íon.</p>""",
            "falas": [
                "Agora oxirredução. Oxidar é perder elétrons, e o número de oxidação sobe. Reduzir é ganhar elétrons, e o número de oxidação desce.",
                "Os nomes dos agentes são cruzados: o agente oxidante é a espécie que se reduz, e o agente redutor é a que se oxida.",
                "Regras do Nox: substância simples tem zero. O oxigênio vale menos dois, mas menos um em peróxidos. O hidrogênio vale mais um. E a soma dá a carga da espécie.",
                "No dicromato, dois cromos mais sete oxigênios de menos dois dão a carga menos dois. Então cada cromo tem Nox mais seis. O Nox é por átomo, não é a carga do íon.",
            ],
        },
        {
            "titulo": "Balanceamento em meio ácido",
            "corpo": """<ol><li>Separe as semirreações.</li><li>Balanceie os átomos que não são O nem H.</li><li>O com $\\ce{H2O}$; H com $\\ce{H+}$.</li><li>Carga com elétrons.</li><li>Iguale os elétrons pelo mmc e some.</li><li>Simplifique e confira massa e carga.</li></ol>
<div class="f">$$\\ce{H2O2 -> O2 + 2H+ + 2e-}\\quad (\\times5)$$</div>
<div class="f">$$\\ce{MnO4- + 8H+ + 5e- -> Mn^2+ + 4H2O}\\quad (\\times2)$$</div>
<div class="f">$$\\ce{5H2O2 + 2MnO4- + 6H+ -> 5O2 + 2Mn^2+ + 8H2O}$$</div>""",
            "falas": [
                "O balanceamento em meio ácido segue seis passos.",
                "Separe as semirreações. Balanceie os átomos que não são oxigênio nem hidrogênio. Acerte o oxigênio com água e o hidrogênio com H mais. Acerte a carga com elétrons. Iguale os elétrons pelo mínimo múltiplo comum e some. E por fim simplifique e confira.",
                "Exemplo: água oxigenada com permanganato. A água oxigenada se oxida a oxigênio, liberando dois H mais e dois elétrons.",
                "O permanganato se reduz a manganês dois mais, ganhando cinco elétrons, com oito H mais e saindo quatro águas.",
                "O mínimo múltiplo comum de dois e cinco é dez. Multiplique a oxidação por cinco e a redução por dois.",
                "Somando e cancelando dez H mais dos dois lados, fica: cinco água oxigenada, mais dois permanganato, mais seis H mais, formando cinco oxigênio, dois manganês dois mais e oito águas. A carga confere: mais quatro dos dois lados.",
            ],
        },
        {
            "titulo": "Meio básico e estequiometria redox",
            "corpo": """<p>Balanceie como em meio ácido e, no fim, some $\\ce{OH-}$ <b>aos dois lados</b> na quantidade de $\\ce{H+}$.</p>
<div class="f">$$\\ce{2CrO4^2- + 3S^2- + 8H2O -> 2Cr(OH)3 + 3S + 10OH-}$$</div>
<p>Estequiometria com a equação balanceada: 0,790 g de $\\ce{KMnO4}$ consomem quanto $\\ce{H2O2}$?</p>
<div class="f">$$n=\\dfrac{0{,}790}{158{,}03}=0{,}004999\\ \\text{mol}\\ \\Rightarrow\\ \\tfrac52\\cdot n\\cdot34{,}01=0{,}425\\ \\text{g}$$</div>""",
            "falas": [
                "Em meio básico, o truque é balancear como se fosse ácido e, no fim, somar O H menos aos dois lados, na mesma quantidade de H mais. Cada par H mais e O H menos vira uma água.",
                "Com cromato e sulfeto, o resultado é: dois cromato mais três sulfeto mais oito águas, formando dois hidróxido de cromo três, três enxofre e dez O H menos.",
                "E a estequiometria usa a equação balanceada. Se 0,790 grama de permanganato de potássio reage, são 0,004999 mol.",
                "Pela proporção de cinco para dois, a água oxigenada consumida é 0,0125 mol, ou 0,425 grama.",
            ],
        },
        {
            "titulo": "Pilhas: potencial padrão",
            "corpo": """<div class="lado"><div>
<ul><li>Ânodo: <b>oxidação</b>. Cátodo: <b>redução</b>. Elétrons vão do ânodo ao cátodo.</li>
<li>$E^\\circ_{\\text{cel}} = E^\\circ_{\\text{cátodo}} - E^\\circ_{\\text{ânodo}}$, os dois de redução.</li>
<li>$E^\\circ$ não se multiplica pelos coeficientes.</li></ul>
<div class="f">$$E^\\circ=0{,}34-(-0{,}74)=+1{,}08\\ \\text{V}$$</div>
<div class="f">$$\\Delta G^\\circ=-nFE^\\circ=-6\\cdot96\\,500\\cdot1{,}08=-625\\ \\text{kJ/mol}$$</div>
<p>$\\ce{Cr(s) | Cr^3+(aq) || Cu^2+(aq) | Cu(s)}$</p></div>""" + PILHA_SVG + "</div>",
            "falas": [
                "Eletroquímica. Numa pilha, o ânodo é onde acontece a oxidação, e o cátodo é onde acontece a redução. Os elétrons andam pelo fio do ânodo para o cátodo.",
                "O potencial da pilha é o potencial de redução do cátodo menos o do ânodo. O ânodo é o de menor potencial de redução.",
                "Exemplo: cromo e cobre. O cromo tem menos 0,74 volt e o cobre mais 0,34. O cromo oxida, o cobre dois mais reduz.",
                "E zero é 0,34 menos menos 0,74, mais 1,08 volt. Positivo, então a pilha é espontânea.",
                "Na equação global, dois cromos cedem seis elétrons a três íons de cobre. O potencial não é multiplicado por nada. Quem depende de n é a energia livre.",
                "Delta G padrão é menos n F E zero: menos seis vezes 96500 vezes 1,08, cerca de menos 625 quilojoules por mol.",
            ],
        },
        {
            "titulo": "Equação de Nernst",
            "corpo": """<div class="f">$$E = E^\\circ - \\dfrac{0{,}0592}{n}\\log Q \\quad (298\\ \\text{K})\\qquad \\log K=\\dfrac{n\\,E^\\circ}{0{,}0592}$$</div>
<p>$\\ce{2Al + 3Ni^2+ -> 2Al^3+ + 3Ni}$, $E^\\circ=1{,}38$ V, $n=6$, $[\\ce{Al^3+}]=0{,}20$, $[\\ce{Ni^2+}]=0{,}010$.</p>
<div class="f">$$Q=\\dfrac{0{,}20^2}{0{,}010^3}=4{,}0\\cdot10^4 \\qquad E=1{,}38-\\dfrac{0{,}0592}{6}\\cdot4{,}60=1{,}33\\ \\text{V}$$</div>
<p>Q sem os sólidos. Pilha "descarregada": $E=0$ e $Q=K$.</p>""",
            "falas": [
                "Fora das condições padrão, use a equação de Nernst: E é igual a E zero menos 0,0592 sobre n, vezes o logaritmo decimal de Q, a vinte e cinco graus.",
                "Exemplo: alumínio e níquel, com E zero de 1,38 volt e n igual a seis.",
                "Q leva só os íons, sem os metais sólidos: alumínio três mais ao quadrado sobre níquel dois mais ao cubo. Dá 0,20 ao quadrado sobre 0,010 ao cubo, quatro vezes dez à quarta.",
                "O logaritmo de Q é 4,60. Então E é 1,38 menos 0,0592 sobre seis vezes 4,60, cerca de 1,33 volt.",
                "Faz sentido: com muito produto e pouco reagente, Q é maior que um e a pilha fica abaixo do padrão.",
                "Quando a pilha descarrega, E chega a zero e Q fica igual a K. Daí sai o logaritmo de K igual a n E zero sobre 0,0592.",
            ],
        },
        {
            "titulo": "Eletrólise e leis de Faraday",
            "corpo": """<div class="f">$$Q = I\\,t \\qquad n(e^-)=\\dfrac{Q}{F} \\qquad m=\\dfrac{n(e^-)}{z}\\,M \\qquad F=96\\,500\\ \\text{C/mol}$$</div>
<p>NaCl fundido, $\\ce{Na+ + e- -> Na}$, 15,0 A por 3000 s:</p>
<div class="f">$$Q=4{,}50\\cdot10^4\\ \\text{C}\\ \\Rightarrow\\ n(e^-)=0{,}4663\\ \\text{mol}$$</div>
<div class="f">$$m=0{,}4663\\cdot22{,}99=10{,}7\\ \\text{g de Na}$$</div>
<ul><li>Na célula eletrolítica o ânodo, ainda de oxidação, é o polo <b>positivo</b>.</li><li>Tempo sempre em segundos.</li></ul>""",
            "falas": [
                "Na eletrólise, uma fonte externa força a reação não espontânea. O ânodo continua sendo o da oxidação, mas agora é o polo positivo.",
                "A conta de Faraday tem três passos: a carga é corrente vezes tempo; os mols de elétrons são a carga dividida pela constante de Faraday, 96500 coulombs por mol; e a massa vem da proporção de elétrons por íon.",
                "Exemplo: cloreto de sódio fundido, com quinze ampères durante três mil segundos. A carga é 4,5 vezes dez à quarta coulombs, ou 0,4663 mol de elétrons.",
                "Cada íon de sódio pega um elétron, então formam-se 0,4663 mol de sódio, cerca de 10,7 gramas.",
                "E converta o tempo para segundos. Ampère vezes segundo é coulomb.",
            ],
        },
        {
            "titulo": "Erros que mais custam ponto",
            "corpo": """<ol><li>Pôr sólidos e líquidos puros em K ou em Q.</li><li>Esquecer $1/K$ ao inverter, ou $K^n$ ao multiplicar.</li>
<li>Aproximar sem conferir os 5 %.</li><li>Dizer que catalisador desloca o equilíbrio.</li>
<li>Calcular pH com $[\\ce{OH-}]$: isso é o pOH.</li><li>Trocar agente oxidante e redutor.</li>
<li>Multiplicar $E^\\circ$ pelos coeficientes; usar o $n$ de uma semirreação só.</li><li>Tempo em minutos na lei de Faraday.</li></ol>
<p class="nota">Exercícios com resposta conferida e simulações: tópicos da unidade 3 no Caderno do Davi.</p>""",
            "falas": [
                "Para fechar, os erros que mais custam ponto.",
                "Colocar sólidos e líquidos puros na expressão de K ou de Q.",
                "Esquecer de inverter K quando a equação é invertida, ou de elevar à potência quando ela é multiplicada.",
                "Aproximar na tabela ICE sem conferir o limite de cinco por cento.",
                "Dizer que o catalisador desloca o equilíbrio.",
                "Tirar o p H direto da concentração de O H menos. Isso dá o p O H.",
                "Trocar agente oxidante com agente redutor.",
                "Multiplicar o potencial padrão pelos coeficientes, ou usar em delta G o n de uma semirreação só.",
                "E deixar o tempo em minutos na lei de Faraday.",
                "Os exercícios com resposta conferida estão nos tópicos da unidade três do caderno. Boa prova.",
            ],
        },
    ],
}

from roteiro_estatica_geral import ESTATICA_GERAL  # noqa: E402

VIDEOS = [ESTATICA, QUIMICA, ESTATICA_GERAL]
