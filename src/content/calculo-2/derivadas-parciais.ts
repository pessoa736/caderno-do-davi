import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "derivadas-parciais",
  title: "Funções de várias variáveis, limites e derivadas parciais",
  summary:
    "Uma função f(x, y) é uma superfície; o limite só existe se todo caminho der o mesmo valor; a derivada parcial congela uma variável e deriva na outra; e a regra da cadeia soma os caminhos da árvore de dependência.",
  objectives: [
    "Determinar o domínio de f(x, y) e desenhar curvas de nível.",
    "Mostrar que um limite não existe comparando dois caminhos.",
    "Calcular derivadas parciais de 1ª e 2ª ordem e usar o teorema de Clairaut.",
    "Aplicar a regra da cadeia com uma e com duas variáveis independentes.",
    "Derivar implicitamente uma superfície F(x, y, z) = 0.",
  ],
  antes: [
    { tema: "Derivada de uma variável", lembrete: "(xⁿ)′ = n·xⁿ⁻¹, (sen x)′ = cos x, (eˣ)′ = eˣ, (ln x)′ = 1/x. É a inclinação da reta tangente." },
    { tema: "Produto, quociente e cadeia", lembrete: "(uv)′ = u′v + uv′; (u/v)′ = (u′v − uv′)/v²; a derivada de f(g(x)) é f′(g(x))·g′(x)." },
    { tema: "Limite de uma variável", lembrete: "Na reta só há dois jeitos de chegar a um ponto, pela esquerda e pela direita. O limite existe quando os dois dão o mesmo número." },
    { tema: "Domínio", lembrete: "Raiz quadrada pede número ≥ 0, logaritmo pede número > 0, e denominador não pode ser 0." },
  ],
  hook: {
    question:
      "Calcule o limite de f(x, y) = xy/(x² + y²) quando (x, y) → (0, 0) chegando pelo eixo x (y = 0). Depois chegue pela reta y = x. O limite existe?",
    answer:
      "Pelo eixo x: f(x, 0) = 0/x² = 0, então o limite é 0. Pela reta y = x: f(x, x) = x²/(2x²) = 1/2. Dois caminhos, dois valores: **o limite não existe**. Em uma variável só há dois lados para chegar ao ponto; no plano há infinitos caminhos, e todos precisam concordar. Essa é a primeira coisa que muda de Cálculo I para Cálculo II.",
  },
  sections: [
    {
      title: "Funções de várias variáveis",
      body: `Uma função de duas variáveis associa a cada par (x, y) de um conjunto D ⊂ ℝ² um número z = f(x, y). D é o **domínio**: o maior conjunto onde a fórmula faz sentido (raiz de número ≥ 0, logaritmo de número > 0, denominador ≠ 0).

O **gráfico** é a superfície z = f(x, y) no espaço. Ex.: $z = x^2 + y^2$ é um paraboloide; $z = \\sqrt{9 - x^2 - y^2}$ é a metade de cima de uma esfera de raio 3, com domínio o disco $x^2 + y^2 \\le 9$.

Uma **curva de nível** é o conjunto dos pontos do plano onde f vale uma constante k: f(x, y) = k. É o mapa topográfico da superfície. Curvas de nível próximas umas das outras indicam subida íngreme; afastadas, terreno plano.

> Para três variáveis, w = f(x, y, z), o gráfico mora em ℝ⁴ e não dá para desenhar. O que se desenha são as **superfícies de nível** f(x, y, z) = k.`,
      pausa: { pergunta: "No mapa de um morro, duas curvas de nível com cotas diferentes podem se cruzar?", resposta: "Não. No cruzamento, f teria duas alturas ao mesmo tempo, e uma função dá um valor só para cada (x, y). Elas podem chegar muito perto uma da outra, e aí o terreno é íngreme." },
    },
    {
      title: "Limites e continuidade",
      body: `$$ \\lim_{(x,y)\\to(a,b)} f(x,y) = L

quer dizer: f(x, y) fica tão perto de L quanto se queira para todo (x, y) suficientemente perto de (a, b), **por qualquer caminho**.

Isso dá o teste prático para mostrar que um limite **não existe**: ache dois caminhos que levem a valores diferentes. Os caminhos usuais são os eixos (x = 0, y = 0), as retas y = mx e as parábolas y = mx². Se o resultado depender de m, o limite não existe.

O contrário não vale: vários caminhos darem o mesmo valor **não prova** que o limite existe. Para provar, use as regras de limite (soma, produto, quociente com denominador ≠ 0), coordenadas polares ou o confronto: se |f(x, y) − L| ≤ g(x, y) e g → 0, então f → L.

f é **contínua** em (a, b) se o limite existe e vale f(a, b). Polinômios são contínuos em todo ℝ²; quocientes de polinômios, onde o denominador não zera; composições de contínuas são contínuas.`,
      pausa: { pergunta: "Você testou os eixos e todas as retas y = mx, e o limite deu 0 em todas. Já pode dizer que o limite é 0?", resposta: "Não. Faltam as curvas: x²y/(x⁴ + y²) dá 0 em toda reta e 1/2 na parábola y = x². Testar caminhos só serve para mostrar que o limite não existe; para provar que existe, use confronto ou coordenadas polares." },
    },
    {
      title: "Derivadas parciais",
      body: `A derivada parcial em relação a x **congela y** e deriva como em Cálculo I:

$$ f_x(a,b) = \\dfrac{\\partial f}{\\partial x}(a,b) = \\lim_{h\\to 0} \\dfrac{f(a+h,b) - f(a,b)}{h}

Geometricamente, é a inclinação da curva obtida cortando a superfície pelo plano y = b. $f_y$ é o mesmo com x congelado.

Ex.: $f = x^3y^2 - 4xy + y$ dá $f_x = 3x^2y^2 - 4y$ (y é constante) e $f_y = 2x^3y - 4x + 1$ (x é constante).

As **derivadas de 2ª ordem** são quatro: $f_{xx}$, $f_{yy}$ e as mistas $f_{xy} = (f_x)_y$ e $f_{yx} = (f_y)_x$.

**Teorema de Clairaut (ou de Schwarz):** se $f_{xy}$ e $f_{yx}$ são contínuas numa vizinhança de (a, b), então $f_{xy}(a,b) = f_{yx}(a,b)$. Na prática, a ordem das derivadas mistas não importa para as funções da prova; ela serve de **conferência** das contas.

> Ter derivadas parciais não garante continuidade: xy/(x² + y²) com f(0, 0) = 0 tem $f_x(0,0) = f_y(0,0) = 0$ e não é contínua na origem. Em várias variáveis, a hipótese que funciona é ser **diferenciável**, o que vale quando as parciais existem e são contínuas.`,
      pausa: { pergunta: "Para f = x³y², alguém achou f_xy = 6x²y e f_yx = 6xy². O que isso diz?", resposta: "Que uma das contas está errada: as parciais de f são contínuas, e por Clairaut as mistas têm de ser iguais. Como f_y = 2x³y, a derivada em x é 6x²y. A segunda estava errada." },
    },
    {
      title: "Regra da cadeia",
      body: `**Caso 1, uma variável independente.** Se z = f(x, y) com x = x(t) e y = y(t):

$$ \\dfrac{dz}{dt} = \\dfrac{\\partial f}{\\partial x}\\dfrac{dx}{dt} + \\dfrac{\\partial f}{\\partial y}\\dfrac{dy}{dt}

**Caso 2, duas variáveis independentes.** Se x = x(s, t) e y = y(s, t):

$$ \\dfrac{\\partial z}{\\partial s} = \\dfrac{\\partial f}{\\partial x}\\dfrac{\\partial x}{\\partial s} + \\dfrac{\\partial f}{\\partial y}\\dfrac{\\partial y}{\\partial s}

e o análogo para t.

O jeito que não falha é a **árvore de dependência**: z no topo, x e y no meio, s e t embaixo. Para ∂z/∂s, percorra **todos os caminhos** de z até s, multiplique as derivadas ao longo de cada caminho e some os caminhos.

**Derivação implícita.** Se F(x, y, z) = 0 define z como função de x e y, então

$$ \\dfrac{\\partial z}{\\partial x} = -\\dfrac{F_x}{F_z}, \\qquad \\dfrac{\\partial z}{\\partial y} = -\\dfrac{F_y}{F_z} \\qquad (F_z \\ne 0)

O sinal de menos é o que mais se esquece.`,
    },
  ],
  workedExamples: [
    {
      statement: "Mostre que o limite de f(x, y) = x²y/(x⁴ + y²) quando (x, y) → (0, 0) não existe.",
      steps: [
        "Pelas retas y = mx: f = x²·mx/(x⁴ + m²x²) = mx/(x² + m²). Quando x → 0, isso vai a 0 para todo m. Todas as retas dão 0, mas isso não prova nada.",
        "Tente a parábola y = x², que equilibra os graus do denominador: x⁴ + y² = 2x⁴.",
        "f(x, x²) = x²·x²/(x⁴ + x⁴) = 1/2, constante.",
        "Pelas retas o valor é 0; pela parábola, 1/2. Dois caminhos com valores diferentes.",
      ],
      answer: "O limite não existe. Todas as retas pela origem dão 0, mas a parábola y = x² dá 1/2.",
      porque: { pergunta: "Por que a parábola y = x² foi escolhida, e não outra curva qualquer?", resposta: "Porque ela iguala os graus do denominador: com y = x², o y² vira x⁴, do mesmo tamanho do outro termo. Quando todos os termos têm o mesmo grau, o x se cancela e sobra um número, 1/2, que não some quando x → 0." },
    },
    {
      statement: "Seja z = x²y, com x = cos t e y = sen t. Calcule dz/dt em t = π/4 pela regra da cadeia.",
      steps: [
        "Parciais: ∂z/∂x = 2xy e ∂z/∂y = x².",
        "Derivadas das funções internas: dx/dt = −sen t e dy/dt = cos t.",
        "dz/dt = 2xy·(−sen t) + x²·cos t.",
        "Em t = π/4: x = y = sen t = cos t = √2/2, então xy = 1/2 e x² = 1/2.",
        "dz/dt = 2·(1/2)·(−√2/2) + (1/2)(√2/2) = −√2/2 + √2/4 = −√2/4.",
        "Conferência direta: z(t) = cos²t·sen t, z′ = −2cos t·sen²t + cos³t, que em π/4 dá o mesmo −√2/4 ≈ −0,3536.",
      ],
      answer: "dz/dt = −√2/4 ≈ −0,354 em t = π/4.",
      porque: { pergunta: "Por que a conta tem duas parcelas somadas, e não uma só?", resposta: "Porque t mexe em z por dois caminhos ao mesmo tempo: muda x, que muda z, e muda y, que muda z. Cada caminho contribui com um produto de derivadas, e as contribuições se somam." },
    },
  ],
  simulation: { id: "fatias-parciais", prompt: "Preveja: na sela z = x² − y², no ponto (1, 1), que sinais têm f_x e f_y? Depois mova o ponto e troque a superfície: cada parcial é a inclinação de um corte só." },
  moreSimulations: [{ id: "regra-cadeia", prompt: "Um ponto andando num círculo sobre o mapa de f. **Preveja** o sinal de dz/dt na sela x² − y² com t = 30°; depois confira as duas parcelas f_x·x′ e f_y·y′ e ache os tempos em que dz/dt = 0." }],
  mindmap: {
    label: "f(x, y)",
    note: "Funções de duas ou mais variáveis.",
    children: [
      {
        label: "Domínio e gráfico",
        note: "Onde a fórmula faz sentido; a superfície z = f(x, y).",
        children: [{ label: "Curvas de nível", note: "f(x, y) = k: o mapa topográfico." }],
      },
      {
        label: "Limite",
        note: "Mesmo valor por todos os caminhos.",
        children: [
          { label: "Dois caminhos ≠", note: "Valores diferentes: o limite não existe." },
          { label: "Confronto, polares", note: "Para provar que existe." },
        ],
      },
      {
        label: "Parciais",
        note: "Congela uma variável e deriva na outra.",
        children: [
          { label: "fxx, fxy, fyy", note: "Derivadas de 2ª ordem." },
          { label: "Clairaut", note: "fxy = fyx se forem contínuas." },
        ],
      },
      {
        label: "Regra da cadeia",
        note: "Soma sobre todos os caminhos da árvore.",
        children: [{ label: "Implícita", note: "∂z/∂x = −Fx/Fz." }],
      },
    ],
  },
  historia: {
    marcos: [
      { quando: "1740", titulo: "Euler e Clairaut e a ordem das derivadas", texto: "Leonhard Euler e Alexis Clairaut publicam, no mesmo ano, tentativas de provar que a ordem não importa nas derivadas mistas:\n$$\\frac{\\partial^2 f}{\\partial x\\, \\partial y} = \\frac{\\partial^2 f}{\\partial y\\, \\partial x}$$\nAs duas provas tinham falhas. O resultado só ganhou uma prova com as condições certas bem depois, e hoje é chamado de teorema de Schwarz, de Clairaut ou de Young." },
      { quando: "1747", titulo: "D'Alembert e a corda vibrante", texto: "Jean le Rond d'Alembert publica um artigo sobre cordas vibrantes que traz, pela primeira vez impressa, a equação da onda. O deslocamento da corda depende da posição e do tempo ao mesmo tempo, e a equação liga as derivadas parciais nas duas variáveis. Ele foi um dos pioneiros das equações com derivadas parciais na física." },
      { quando: "1770", titulo: "Condorcet e um d torto", texto: "O símbolo $\\partial$ aparece numa obra de Condorcet, usado para diferenças parciais. Ainda não era a derivada parcial como a conhecemos: era um símbolo para diferenças, e não para derivadas." },
      { quando: "1786", titulo: "Legendre cria a notação e desiste", texto: "Adrien-Marie Legendre cria a notação moderna da derivada parcial, com $\\partial$ no lugar do $d$ da derivada comum. Depois ele mesmo abandona a ideia." },
      { quando: "1841", titulo: "Jacobi traz o símbolo de volta", texto: "Carl Gustav Jacob Jacobi reintroduz o $\\partial$ e, dessa vez, a notação pega. É a que você usa hoje, como em\n$$\\frac{\\partial f}{\\partial x}$$\ne o símbolo virou marca do assunto: ver um $\\partial$ já avisa que há mais de uma variável na história." },
    ],
    alegorias: [
      { titulo: "A mesa de som", texto: "Uma função de várias variáveis é como o som que sai de uma mesa de som com vários botões. A derivada parcial em $x$ responde: girando só o botão $x$ um pouquinho, com todos os outros parados, quanto o som muda?", ondeFalha: "saber o efeito de cada botão sozinho não garante saber o efeito de girar dois juntos. Existe até função com as duas parciais definidas na origem e que nem é contínua ali, como $\\frac{xy}{x^2+y^2}$ com valor 0 na origem." },
      { titulo: "Andar no morro só pelas ruas retas", texto: "Imagine um morro cortado por ruas que só vão de leste a oeste e de norte a sul. A parcial em $x$ é a inclinação que você sente andando para o leste; a parcial em $y$, andando para o norte. Cada uma é uma derivada comum, só que de uma fatia do morro.", ondeFalha: "o morro tem inclinação em todas as direções, não só nas duas das ruas. Para andar na diagonal é preciso juntar as parciais na derivada direcional, que é o assunto do próximo tópico." },
    ],
  },
  commonMistakes: [
    "Concluir que o limite existe porque os eixos e as retas y = mx deram o mesmo valor. Isso só serve para mostrar que NÃO existe.",
    "Derivar y como se fosse função de x ao calcular f_x. Em f_x, y é uma constante.",
    "Esquecer um caminho na árvore da regra da cadeia quando a mesma variável aparece em dois ramos.",
    "Perder o sinal de menos em ∂z/∂x = −F_x/F_z.",
    "Achar que ter f_x e f_y num ponto garante continuidade ali. Em várias variáveis, não garante.",
  ],
  curiosities: [
    "A igualdade das derivadas mistas tem uma história de provas erradas: Euler e Clairaut publicaram tentativas em 1740, e em 1867 Lindelöf mostrou um contraexemplo que derrubava as provas anteriores. A primeira prova rigorosa veio de Schwarz, seis anos depois. Por isso o mesmo teorema aparece com os dois nomes.",
    "Curvas de nível são a mesma ideia das isóbaras de um mapa do tempo e das curvas de cota de um mapa topográfico: uma função de duas variáveis desenhada no plano.",
  ],
  applications: [
    {
      title: "Sensibilidade de um projeto",
      text: "Se a tensão numa viga depende da carga P e da altura h, σ(P, h), então ∂σ/∂h diz quanto a tensão muda por milímetro de altura com a carga fixa. É assim que se decide qual dimensão vale a pena mudar primeiro.",
    },
    {
      title: "Termodinâmica",
      text: "Em PV = nRT, a pressão é função de V e T. A derivada parcial (∂P/∂T) com V constante é a variação da pressão num recipiente rígido aquecido: nR/V. A notação com o índice da variável congelada vem daí.",
    },
    {
      title: "Redes neurais",
      text: "O backpropagation é a regra da cadeia aplicada à árvore de dependência da rede: a derivada da perda em relação a cada peso é a soma, sobre todos os caminhos até a saída, dos produtos das derivadas locais.",
    },
  ],
  quiz: [
    {
      id: "derivadas-parciais-q3",
      kind: "num",
      nivel: 1,
      prompt: "f(x, y) = x³y² − 4xy + y. Calcule f_x(1, 2).",
      answer: 4,
      tolerance: 0.01,
      explanation: "f_x = 3x²y² − 4y, com y constante. Em (1, 2): 3·1·4 − 8 = 4.",
    },
    {
      id: "derivadas-parciais-q4",
      kind: "mcq",
      nivel: 1,
      prompt: "f(x, y) = sen(xy). Quanto vale f_y?",
      options: ["x·cos(xy)", "y·cos(xy)", "cos(xy)", "xy·cos(xy)"],
      correct: 0,
      explanation:
        "Com x constante, a derivada de dentro (xy) em relação a y é x. Daí x·cos(xy). A alternativa y·cos(xy) é f_x; cos(xy) esquece a regra da cadeia.",
    },
    {
      id: "derivadas-parciais-q13",
      kind: "mcq",
      nivel: 1,
      prompt: "O que a derivada parcial f_x(a, b) mede?",
      options: [
        "O valor de f no ponto (a, b) dividido por a.",
        "A taxa de variação de f em qualquer direção a partir de (a, b).",
        "A taxa de variação de f quando x varia e y fica fixo em b.",
        "A inclinação da reta que liga (0, 0) a (a, b).",
      ],
      correct: 2,
      explanation:
        "f_x(a, b) é a derivada de g(x) = f(x, b): congela y = b e varia só x. No gráfico, é a inclinação da curva que o plano y = b corta na superfície. As outras direções são assunto da derivada direcional.",
    },
    {
      id: "derivadas-parciais-q1",
      kind: "mcq",
      nivel: 2,
      prompt: "Para f(x, y) = (x² − y²)/(x² + y²), o limite em (0, 0) pelo eixo x vale 1 e pelo eixo y vale −1. O que se conclui?",
      options: [
        "O limite é 0, a média dos dois.",
        "O limite não existe.",
        "É preciso testar as retas y = mx antes de concluir qualquer coisa.",
        "O limite existe, mas f não é contínua em (0, 0).",
      ],
      correct: 1,
      explanation:
        "Dois caminhos com valores diferentes já bastam: o limite não existe. Não há média de caminhos. Testar mais caminhos só seria necessário se os dois tivessem dado o mesmo valor.",
    },
    {
      id: "derivadas-parciais-q5",
      kind: "mcq",
      nivel: 2,
      prompt: "Uma função tem f_xy = 6x e f_yx = 6x em todo o plano. Isso:",
      options: [
        "Mostra que f_xx = f_yy.",
        "É coincidência: em geral f_xy e f_yx são diferentes para polinômios.",
        "Prova que f é um polinômio de grau 2.",
        "Confere com o teorema de Clairaut, já que as mistas são contínuas.",
      ],
      correct: 3,
      explanation:
        "Com as mistas contínuas, Clairaut garante a igualdade. Para polinômios isso vale sempre. Isso não diz nada sobre f_xx e f_yy.",
    },
    {
      id: "derivadas-parciais-q6",
      kind: "mcq",
      nivel: 2,
      prompt: "z = f(x, y), x = g(s, t), y = h(s, t). Qual é ∂z/∂t?",
      options: [
        "f_x·∂x/∂t + f_y·∂y/∂t",
        "f_x·∂x/∂t · f_y·∂y/∂t",
        "f_x + f_y",
        "f_x·∂x/∂s + f_y·∂y/∂t",
      ],
      correct: 0,
      explanation:
        "Dois caminhos de z até t (por x e por y): multiplica ao longo de cada caminho e soma os caminhos. Multiplicar os caminhos entre si, ou misturar s com t, é o erro.",
    },
    {
      id: "derivadas-parciais-q8",
      kind: "num",
      nivel: 2,
      prompt: "f(x, y) = x·eʸ. Calcule f_y(2, 0).",
      answer: 2,
      tolerance: 0.005,
      explanation: "Derivando em y, x é constante: f_y = x·eʸ. Em (2, 0): 2·e⁰ = 2.",
    },
    {
      id: "derivadas-parciais-q2",
      kind: "mcq",
      nivel: 3,
      prompt: "Todas as retas y = mx levam f ao valor 0 quando (x, y) → (0, 0). Então:",
      options: [
        "O limite existe e vale 0.",
        "O limite pode ainda não existir: outro caminho, como uma parábola, pode dar outro valor.",
        "f é contínua na origem.",
        "f tem derivadas parciais nulas na origem.",
      ],
      correct: 1,
      explanation:
        "Concordar em infinitas retas não basta: x²y/(x⁴ + y²) dá 0 em todas as retas e 1/2 na parábola y = x². Provar que o limite existe exige confronto, polares ou as regras de limite.",
    },
    {
      id: "derivadas-parciais-q7",
      kind: "num",
      nivel: 3,
      prompt: "A esfera x² + y² + z² = 9 define z(x, y) perto de (1, 2, 2). Calcule ∂z/∂x nesse ponto.",
      answer: -0.5,
      tolerance: 0.01,
      explanation: "F = x² + y² + z² − 9: F_x = 2x e F_z = 2z. ∂z/∂x = −F_x/F_z = −x/z = −1/2.",
    },
    {
      id: "derivadas-parciais-q9",
      kind: "mcq",
      nivel: 3,
      prompt: "f_x e f_y existem em (0, 0). Então f é contínua em (0, 0)?",
      options: [
        "sim: derivável implica contínua",
        "sim, desde que f_x(0, 0) = f_y(0, 0)",
        "não necessariamente: xy/(x² + y²), com f(0, 0) = 0, tem as duas parciais nulas na origem e não é contínua ali",
        "não: uma função com parciais nunca é contínua",
      ],
      correct: 2,
      explanation: "As parciais só olham as duas retas dos eixos, onde essa f vale 0. Pela reta y = x ela vale 1/2 perto da origem, então não há limite. \"Derivável implica contínua\" vale para a diferenciabilidade de verdade, a do plano tangente, e não para a mera existência das parciais.",
    },
    {
      id: "derivadas-parciais-q14",
      kind: "mcq",
      nivel: 3,
      prompt: "u(x, y) = e⁻ˣ·cos y. Quanto vale u_xx + u_yy?",
      options: [
        "e⁻ˣ·(cos y − sen y)",
        "2e⁻ˣ·cos y",
        "−2e⁻ˣ·cos y",
        "0 em todo o plano.",
      ],
      correct: 3,
      explanation:
        "u_x = −e⁻ˣ·cos y e u_xx = e⁻ˣ·cos y; u_y = −e⁻ˣ·sen y e u_yy = −e⁻ˣ·cos y. A soma zera: u satisfaz a equação de Laplace, a mesma do potencial elétrico e da temperatura em equilíbrio.",
    },
    {
      id: "derivadas-parciais-q10",
      kind: "num",
      nivel: 4,
      prompt: "z = x²y, com x = st e y = s + t. Calcule ∂z/∂s em (s, t) = (1, 2).",
      answer: 28,
      tolerance: 0.005,
      explanation: "Em (1, 2): x = 2 e y = 3. z_x = 2xy = 12, z_y = x² = 4, x_s = t = 2, y_s = 1. Regra da cadeia: ∂z/∂s = z_x·x_s + z_y·y_s = 12·2 + 4·1 = 28. Esquecer o caminho por y dá 24.",
    },
    {
      id: "derivadas-parciais-q15",
      kind: "num",
      nivel: 4,
      prompt: "O raio de um cilindro cresce 0,2 cm/s e a altura diminui 0,5 cm/s. Quando r = 5 cm e h = 10 cm, a que taxa o volume V = πr²h varia?",
      answer: 23.5619,
      alternativas: ["15π/2", "65π/2", "20π", "−5π/2"],
      unit: "cm³/s",
      tolerance: 0.002,
      explanation: "Regra da cadeia: dV/dt = V_r·r′ + V_h·h′ = 2πrh·r′ + πr²·h′ = 100π·0,2 + 25π·(−0,5) = 20π − 25π/2 = 15π/2 cm³/s (≈ 24 cm³/s). O volume cresce mesmo com a altura caindo, porque o raio entra ao quadrado. Esquecer que a altura diminui dá 65π/2, e esquecer o 2 de 2πrh dá −5π/2.",
    },
    {
      id: "derivadas-parciais-q11",
      kind: "mcq",
      nivel: 5,
      prompt: "f(x, y) = x²y/(x⁴ + y²), com f(0, 0) = 0, tende a 0 ao longo de toda reta y = mx. Ao longo da parábola y = x², f vale:",
      options: [
        "1/2, então o limite na origem não existe",
        "0, como nas retas, então o limite na origem é 0",
        "1, então o limite na origem é 1",
        "não está definida na parábola",
      ],
      correct: 0,
      explanation: "Com y = x²: x²·x²/(x⁴ + x⁴) = 1/2 para todo x ≠ 0. Dois caminhos com valores diferentes, 0 e 1/2, provam que não há limite. Testar todas as retas não basta: o caminho que denuncia pode ser curvo.",
    },
    {
      id: "derivadas-parciais-q12",
      kind: "num",
      nivel: 5,
      prompt: "f(x, y) = xy(x² − y²)/(x² + y²), com f(0, 0) = 0. Calcule (f_x)_y(0, 0): primeiro a parcial em x, depois em y, na origem.",
      answer: -1,
      tolerance: 0.005,
      explanation: "Para y fixo, f_x(0, y) = lim [f(h, y) − f(0, y)]/h = lim y(h² − y²)/(h² + y²) = −y. Derivando em y: −1. Na ordem contrária, f_y(x, 0) = x e (f_y)_x(0, 0) = +1. As mistas diferem porque não são contínuas na origem: a hipótese do teorema de Schwarz falha.",
    },
  ],
  problemIds: [],
};
