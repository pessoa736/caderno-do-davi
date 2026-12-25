import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "centroide-integracao",
  title: "Centroide por integração e formas irregulares",
  summary:
    "Quando a fronteira é uma função y = f(x) integra-se com um elemento dA (a faixa); quando não há função, mede-se a forma e soma-se faixas. É o método da tabela com infinitas partes.",
  objectives: [
    "Escolher o elemento diferencial (faixa vertical ou horizontal) e escrever dA e o centroide do elemento",
    "Calcular A, x_C e y_C de regiões sob y = h·(x/b)ⁿ e entre duas curvas, por integração",
    "Verificar um resultado em casos-limite (n = 0 retângulo, n = 1 triângulo)",
    "Aproximar o centroide de uma forma irregular por faixas (regra dos trapézios) e estimar o erro",
    "Descrever métodos experimentais (fio de prumo) e quando usá-los",
  ],
  prerequisites: ["centroide"],
  antes: [
    { tema: "Integral de potência", lembrete: "∫ xⁿ dx = xⁿ⁺¹/(n + 1), para n ≠ −1." },
    { tema: "Integral como área", lembrete: "∫ f(x) dx, de a até b, soma faixas de altura f(x) e largura dx." },
    { tema: "Centroide por tabela", lembrete: "x_C = ΣA·x/ΣA. Aqui a soma vira integral, e a parte vira faixa." },
  ],
  hook: {
    question: `A região sob a reta y = h·x/b (de x = 0 a x = b) é um triângulo, com o centroide horizontal em x = 2b/3 ≈ 0,667·b. Agora curve a fronteira para baixo, y = h·(x/b)² (uma parábola): a região tem menos área, e o que sobra se concentra perto de x = b. O centroide horizontal da parábola fica **antes** de 0,667·b, **no mesmo ponto** ou **depois**?`,
    answer: `**Depois**: em x = **3b/4 = 0,75·b**. A parábola é mais baixa perto da origem, então sobra menos área à esquerda e a média das posições (o centroide) corre para a direita. Com expoente 3 sobe para 0,80·b, e tende a b quando o expoente cresce. Você vai ver isso integrando, no primeiro exemplo.`,
  },
  sections: [
    {
      title: "Quando integrar",
      body: `Se a fronteira da figura é uma função, como y = x² ou y = sen x, não dá para dividir em retângulos e triângulos. A saída é a mesma da figura composta com **infinitas partes infinitesimais**: a soma Σ vira integral ∫, a parte A_i vira dA e o centroide da parte vira o **centroide do elemento**, (x_el, y_el):

$$ A = \\int dA

$$ x_C = \\dfrac{\\int x_{el}\\,dA}{A}

$$ y_C = \\dfrac{\\int y_{el}\\,dA}{A}

O trabalho está em escolher o elemento dA de modo que (x_el, y_el) seja fácil de escrever.`,
    },
    {
      title: "Faixa vertical",
      body: `Para a região entre a curva y = f(x) e o eixo x, de x = a até x = b, use faixas verticais de largura dx:

- a altura é f(x), logo **dA = f(x) dx**;
- o centroide da faixa está em **x_el = x** e **y_el = f(x)/2** (metade da altura).

$$ A = \\int f(x)\\,dx

$$ x_C\\,A = \\int x\\,f(x)\\,dx

$$ y_C\\,A = \\int \\tfrac12\\,f(x)^2\\,dx

Entre **duas curvas** (y_sup acima de y_inf): dA = (y_sup − y_inf) dx e y_el = (y_sup + y_inf)/2.

> Regra prática: escolha a faixa de modo que todos os pontos dela estejam à mesma distância do eixo que interessa (a faixa vertical tem x constante; a horizontal, y constante). Se a curva vem como x = g(y), use faixa horizontal: dA = g(y) dy, com x_el = g(y)/2 e y_el = y.`,
      pausa: { pergunta: "Na faixa vertical, por que y_el é f(x)/2, e não f(x)?", resposta: "Porque o centroide de cada faixa fica na metade da altura dela, como em qualquer retângulo. Usar f(x) poria a faixa inteira no topo da curva, e y_C sairia o dobro." },
    },
    {
      title: "Caso clássico: y = h·(x/b)ⁿ",
      body: `A região sob a curva y = h·(x/b)ⁿ, de x = 0 a x = b, aparece o tempo todo. Integrando como acima:

$$ A = \\dfrac{b\\,h}{n+1}

$$ x_C = \\dfrac{n+1}{n+2}\\,b

$$ y_C = \\dfrac{n+1}{2(2n+1)}\\,h

Confira com os casos que você já conhece:

- n = 0 (y = h, retângulo): A = b·h, x_C = b/2, y_C = h/2.
- n = 1 (reta, triângulo): A = b·h/2, x_C = 2b/3, y_C = h/3.
- n = 2 (parábola): A = b·h/3, x_C = 3b/4, y_C = 3h/10.

Quanto maior o n, mais a área se **encosta no lado direito**: x_C/b = (n+1)/(n+2) tende a 1.`,
      pausa: { pergunta: "Em y = h·(x/b)ⁿ, quanto maior o n, mais o centroide vai para a direita. E y_C, sobe ou desce?", resposta: "Desce, mas não até zero: (n + 1)/(2(2n + 1)) sai de 1/2, no retângulo, e se aproxima de 1/4. A área some à esquerda e sobra uma faixa alta e fina encostada na direita." },
    },
    {
      title: "O complemento",
      body: `A região **acima** da curva, dentro do retângulo b × h, é o **complemento**. Não precisa integrar de novo: use a tabela do tópico anterior, com o retângulo (área positiva) e a região sob a curva (área **negativa**).

Para a parábola (n = 2) o resultado é A' = 2·b·h/3, x_C' = 3b/8 e y_C' = 3h/5.`,
    },
    {
      title: "Formas irregulares: a soma no lugar da integral",
      body: `Quando o contorno foi desenhado, medido ou fotografado e não há fórmula, a integral vira soma de verdade. Meça as alturas h_0, h_1, …, h_N nos pontos x_0, x_1, …, x_N (faixas de largura Δx) e use o **método das faixas**:

- Cada faixa vira um retângulo de altura hm_i = (h_i + h_(i+1))/2 e área ΔA_i = hm_i·Δx.
- O centroide de cada faixa fica a meia largura e a meia altura.

$$ A \\approx \\sum \\Delta A_i

$$ x_C \\approx \\dfrac{\\sum \\Delta A_i\\,x_{\\text{meio},i}}{A}

$$ y_C \\approx \\dfrac{\\sum \\Delta A_i\\,(hm_i/2)}{A}

Com Δx constante, A ≈ Δx·(h_0/2 + h_1 + … + h_(N−1) + h_N/2): é a **regra dos trapézios**, e as pontas entram com **meio peso**.`,
      pausa: { pergunta: "A borda de cima é um arco, como o de uma ponte. O método das faixas dá área maior ou menor que a verdadeira?", resposta: "Menor. Os topos retos das faixas passam por baixo do arco. Com mais faixas a diferença cai depressa: dobrar o número reduz o erro cerca de 4 vezes." },
    },
    {
      title: "Quão bom é? Erro e regra de Simpson",
      body: `A soma é uma aproximação, e dá para estimar o quanto erra:

- Para curvas suaves, a regra dos trapézios erra proporcionalmente a Δx². **Dobrar N reduz o erro cerca de 4 vezes.** Em y = x² com 4 faixas a área sai 3,1 % maior; com 8 faixas, 0,8 % maior.
- Curva **convexa** (concavidade para cima): o trapézio **superestima** a área. Curva **côncava**: **subestima**.
- A **regra de Simpson** (N par) ajusta parábolas a trios de pontos: A ≈ (Δx/3)·(h_0 + 4h_1 + 2h_2 + 4h_3 + … + 4h_(N−1) + h_N). O erro cai com Δx⁴ (dobrar N reduz cerca de 16 vezes) e ela é **exata** para parábolas e cúbicas.
- Use faixas mais finas onde a curva muda depressa (junto à origem em y = x^0,5, por exemplo).`,
    },
    {
      title: "Sem fórmula e sem régua: métodos experimentais",
      body: `- **Fio de prumo:** pendure uma chapa fina por um furinho A e trace a vertical que passa por A. Repita com outro furo B. O centroide está no **cruzamento das duas retas**; um terceiro furo serve de conferência.
- **Equilíbrio:** a chapa fica parada na ponta de um lápis exatamente no centroide.
- **Planímetro e software:** o planímetro polar mede a área de um contorno percorrendo-o com a ponta; programas de CAD fazem a soma por faixas finíssimas.
- **Imagem:** cada pixel é uma faixa minúscula. A média das coordenadas dos pixels da figura é o centroide.`,
    },
  ],
  workedExamples: [
    {
      statement: `Calcule a área e o centroide da região sob a parábola y = x² (em m), de x = 0 até x = 3 m, e confira com as fórmulas de y = h·(x/b)ⁿ.`,
      steps: [
        `**Elemento:** faixa vertical em x, de largura dx e altura y = x². Então dA = x² dx, e o centroide da faixa está em (x_el, y_el) = (x, x²/2).`,
        `**Área:** A = ∫₀³ x² dx = 3³/3 = 9 m².`,
        `**Em x:** ∫ x_el dA = ∫₀³ x·x² dx = 3⁴/4 = 20,25 m³, então x_C = 20,25/9 = 2,25 m.`,
        `**Em y:** ∫ y_el dA = ∫₀³ (x²/2)·x² dx = ∫₀³ x⁴/2 dx = 3⁵/10 = 24,3 m³, então y_C = 24,3/9 = 2,70 m.`,
        `**Conferência com a fórmula** (b = 3, h = 9, n = 2): x_C = 3b/4 = 2,25 m e y_C = 3h/10 = 2,70 m. Batem.`,
        `**Sentido:** x_C = 2,25 > 2b/3 = 2 (o do triângulo). A parábola concentra a área perto de x = b, como a pergunta do início previa.`,
      ],
      answer: `A = 9 m²; (x_C, y_C) = (2,25; 2,70) m.`,
      porque: { pergunta: "Por que o centroide da parábola fica à direita do centroide do triângulo?", resposta: "Porque a curva cresce devagar no começo e depressa no fim: perto de x = 0 quase não há área, e perto de x = b há muita. A média das posições vai para onde a área está." },
    },
    {
      statement: `Uma chapa tem a borda superior medida a cada 1 m: ordenadas 0; 1,5; 2,598; 3; 2,598; 1,5; 0 m (x de 0 a 6 m), e a borda inferior no eixo x. Use o método das faixas para estimar a área e o centroide. (Os valores vêm de y = 3·sen(πx/6), mas finja que você não conhece a função.)`,
      steps: [
        `**Faixas:** 6 faixas de largura Δx = 1 m. Alturas médias: 0,750; 2,049; 2,799; 2,799; 2,049; 0,750 m.`,
        `**Áreas:** ΔA_i = hm_i·1, os mesmos números em m². Soma: **A ≈ 11,196 m²**.`,
        `**Em x:** a figura é simétrica em relação a x = 3 m, então x_C = 3,00 m sem conta.`,
        `**Em y:** cada faixa tem y_el = hm_i/2. Σ ΔA_i·y_el = 12,595 m³, então y_C = 12,595/11,196 = **1,125 m**.`,
        `**Conferência** (só possível porque conhecemos a função): exato, A = 36/π = 11,459 m² e y_C = 3π/8 = 1,178 m. Erros de −2,3 % na área e −4,5 % em y_C. A curva é côncava, então o trapézio subestima.`,
        `**Melhorando:** com 12 faixas os erros caem para −0,6 % e −1,1 %; com 24 faixas, para −0,14 % e −0,29 %.`,
      ],
      answer: `A ≈ 11,20 m²; (x_C, y_C) ≈ (3,00; 1,13) m.`,
      porque: { pergunta: "Por que dá para escrever x_C = 3 m sem fazer conta?", resposta: "Porque as alturas se repetem de trás para a frente: 0; 1,5; 2,598; 3; 2,598; 1,5; 0. A figura é simétrica em relação a x = 3 m, e o centroide sempre fica sobre o eixo de simetria." },
    },
  ],
  simulation: {
    id: "faixas-centroide",
    prompt: `Antes de mexer: para y = h·(x/b)² com N = 4 faixas, a soma por faixas **superestima** ou **subestima** a área? E, ao dobrar N para 8, o erro cai pela metade ou para um quarto? Preveja.

Depois varie o expoente n e veja x_C/b se aproximar de 1 quando a curva "encosta" no lado direito. Por fim, troque para o meio-seno: a curva agora é côncava, e a soma erra para o lado oposto. Explique por quê.`,
  },
  historia: {
    marcos: [
      { quando: "Século III a.C.", titulo: "Somar sem ter integral", texto: "Arquimedes calcula áreas e centros de gravidade de segmentos de parábola cortando a figura em pedaços cada vez menores e mostrando que o erro pode ser tão pequeno quanto se queira. É a ideia da integral, aplicada a uma figura de cada vez." },
      { quando: "1615", titulo: "Kepler e os barris", texto: "Johannes Kepler vê os comerciantes medirem barris de vinho com uma regra prática e a deduz: volume a partir de três medidas, nas duas pontas e no meio, com o meio valendo por quatro. Em alemão ela ainda se chama *Keplersche Fassregel*, a regra do barril de Kepler." },
      { quando: "1641", titulo: "O caminho do centroide", texto: "Paul Guldin publica, na *Centrobaryca*, que girar uma figura gera um volume igual à área vezes o caminho do centroide dela. Lido ao contrário, é um atalho deste tópico: quem conhece o volume da esfera descobre o centroide do semicírculo sem integrar." },
      { quando: "Século XVII", titulo: "O elemento dA", texto: "Com o cálculo de Newton e de Leibniz, a soma de infinitos pedacinhos ganha regras. O problema muda de lugar: a dificuldade já não é inventar uma demonstração para cada figura, e sim escolher bem a faixa e os limites. O resto é a mesma integral para todas." },
      { quando: "Século XVIII", titulo: "Simpson leva a fama", texto: "A regra dos barris passa a ter o nome do inglês Thomas Simpson, cerca de cem anos depois de Kepler. Ela troca a curva por arcos de parábola e é exata até para polinômios de terceiro grau. Serve para o que não tem fórmula: um casco medido em balizas, um terreno medido em campo." },
      { quando: "2016", titulo: "Um trapézio da Babilônia", texto: "O historiador Mathieu Ossendrijver mostra que uma tábua de argila babilônica, de entre 350 e 50 a.C., calcula o deslocamento de Júpiter como a área de um trapézio sob um gráfico de velocidade. Medir área por trapézios é bem mais antigo do que se pensava." },
    ],
    alegorias: [
      { titulo: "O pão fatiado", texto: "Quer saber onde está o meio do peso de um pão torto? Fatie. Cada fatia é simples: tem um tamanho e uma posição. Multiplique um pelo outro, some tudo e divida pelo tamanho do pão. Quanto mais finas as fatias, melhor. A integral é o pão com fatias de espessura $dx$.", ondeFalha: "fatia de pão tem espessura, e $dx$ não tem: a integral é o limite, e não uma soma muito grande. Outra diferença: o centroide da faixa vertical fica no *meio* dela, em $y/2$, e quem usa $y$ erra por um fator 2." },
      { titulo: "Contar quadradinhos", texto: "Num papel quadriculado, some as posições de todos os quadradinhos dentro da figura e divida pela quantidade. Dá o centroide, e é assim que um programa acha o centro de um objeto numa foto: cada pixel é um voto. A regra dos trapézios é o mesmo voto, com faixas mais espertas.", ondeFalha: "o quadradinho cortado pela borda conta inteiro ou não conta, e isso dá um erro que só some com quadradinhos menores. A integral trata a borda exatamente, desde que ela tenha uma equação." },
    ],
  },
  mindmap: {
    label: "Centroide por integração",
    note: "Σ vira ∫: escolha um elemento dA cujo centroide seja fácil de escrever.",
    children: [
      {
        label: "Faixa vertical",
        note: "dA = f dx; o centroide da faixa está em (x, f/2).",
        children: [
          { label: "A = ∫ f dx" },
          { label: "x_C·A = ∫ x f dx" },
          { label: "y_C·A = ∫ ½ f² dx", note: "O ½ vem do centroide da faixa, a f/2." },
        ],
      },
      {
        label: "y = h·(x/b)ⁿ",
        note: "Família que cobre retângulo (n = 0), triângulo (n = 1) e parábola (n = 2).",
        children: [{ label: "A = b·h/(n+1)" }, { label: "x_C = (n+1)/(n+2)·b" }, { label: "y_C = (n+1)/(2(2n+1))·h" }],
      },
      { label: "Complemento", note: "Retângulo menos a região sob a curva (área negativa)." },
      {
        label: "Forma irregular",
        note: "Sem função: some faixas medidas.",
        children: [
          { label: "Trapézios: pontas ½ peso", note: "A ≈ Δx·(h₀/2 + h₁ + … + h_N/2)." },
          { label: "Simpson: 1-4-2-4-…-1", note: "Exata para parábolas e cúbicas." },
          { label: "Dobrar N: erro ÷ 4", note: "Para trapézios em curvas suaves." },
        ],
      },
      { label: "Experimental", note: "Fio de prumo: o centroide é o cruzamento de duas verticais." },
    ],
  },
  commonMistakes: [
    "Usar f(x) em vez de f(x)/2 como y do centroide da faixa vertical.",
    "Esquecer o meio peso das pontas na regra dos trapézios, ou esquecer o fator Δx.",
    "Misturar as fórmulas: x_C/b = (n+1)/(n+2) não é a mesma de y_C/h.",
    "Escolher a faixa errada: faixa vertical para uma curva dada como x = g(y) obriga a inverter a função sem necessidade.",
    "Esperar que a soma por faixas dê o valor exato: sempre há erro, e ele tem sinal (convexa superestima, côncava subestima).",
  ],
  curiosities: [
    "Uma tábua babilônica (entre 350 e 50 a.C.), estudada por Mathieu Ossendrijver em 2016, calcula o deslocamento de Júpiter como a área de um trapézio sob um gráfico velocidade × tempo: medir área sob um gráfico com trapézios é bem mais antigo que o cálculo integral.",
    "A regra de Simpson tem o nome de Thomas Simpson (século XVIII), mas Kepler já usava uma fórmula equivalente em 1615 para medir o volume de barris de vinho.",
    "Arquitetos navais fazem esta conta desde muito antes dos computadores: o casco é medido em balizas (seções transversais) igualmente espaçadas, e a regra de Simpson dá áreas, volumes e a posição do centro de carena a partir das ordenadas.",
    "Em visão computacional, o centroide de um objeto numa imagem binária é a média das coordenadas dos seus pixels (os momentos de imagem m10/m00 e m01/m00). Cada pixel é uma faixa minúscula, e é assim que muitos robôs seguem uma bola ou uma linha no chão.",
  ],
  applications: [
    {
      title: "Cargas de vento e de água",
      text: `A pressão do vento ou da água varia com a altura. O diagrama de pressão é uma figura limitada por uma função (reta, parábola, exponencial), e a força resultante e o ponto em que ela atua saem de A e x_C desse diagrama, calculados por integração.`,
    },
    {
      title: "Perfis de asa e cascos de navio",
      text: `O contorno de um perfil de asa ou de um casco é levantado em pontos (ordenadas). Áreas, centroides e momentos de inércia dessas seções vêm da soma por faixas, a mesma do método deste tópico.`,
    },
    {
      title: "Terrenos e topografia",
      text: `A área de um terreno irregular sai das coordenadas dos vértices do contorno. A fórmula de Gauss (ou "dos agrimensores") nada mais é do que uma soma de trapézios com sinal, e o centro geométrico do terreno sai da mesma soma ponderada.`,
    },
  ],
  quiz: [
    {
      id: "centroide-integracao-q1",
      kind: "mcq",
      nivel: 1,
      prompt: `Na região sob y = f(x), o centroide de uma faixa vertical de largura dx está em:`,
      options: ["(x + dx, f(x)/2)", "(x, f(x))", "(x/2, f(x))", "(x, f(x)/2)"],
      correct: 3,
      explanation: `A faixa vai do eixo x até a curva: tem altura f(x) e o centroide fica no meio dela, a f(x)/2. Na horizontal a faixa é finíssima, então x_el = x. Usar f(x) é confundir o centroide da faixa com o ponto da curva: é o erro que faz o fator ½ sumir de ∫ ½ f² dx.`,
    },
    {
      id: "centroide-integracao-q7",
      kind: "mcq",
      nivel: 1,
      prompt: `Você pendura uma chapa fina e irregular por dois furos diferentes e marca, em cada caso, a vertical que passa pelo furo (fio de prumo). O centroide está:`,
      options: [
        "No meio do segmento entre os dois furos",
        "No cruzamento das duas retas",
        "No furo mais alto",
        "No ponto mais baixo da chapa",
      ],
      correct: 1,
      explanation: `Em repouso, o peso (aplicado no centroide) e a força do pino ficam na mesma vertical, então o centroide está sobre a vertical do furo. Duas verticais de furos diferentes só se cruzam num ponto: o centroide. Um terceiro furo serve de conferência.`,
    },
    {
      id: "centroide-integracao-q2",
      kind: "mcq",
      nivel: 2,
      prompt: `Para a região sob y = h·(x/b)ⁿ, quanto vale x_C/b nos casos n = 0 (retângulo) e n = 1 (triângulo)?`,
      options: ["1/2 e 2/3", "1/2 e 1/3", "0 e 1/2", "1/3 e 2/3"],
      correct: 0,
      explanation: `x_C/b = (n+1)/(n+2): com n = 0 dá 1/2 e com n = 1 dá 2/3. Vale como conferência de qualquer fórmula nova: se ela não reproduz os casos conhecidos, algo está errado. O valor 1/3 que aparece nas outras opções é o y_C/h do triângulo (h/3), não o x_C/b.`,
    },
    {
      id: "centroide-integracao-q3",
      kind: "num",
      nivel: 2,
      prompt: `Região sob y = h·(x/b)³ com b = 2 m e h = 8 m, de x = 0 a x = b. Qual a área?`,
      answer: 4,
      tolerance: 0.01,
      unit: "m²",
      explanation: `A = ∫₀² 8·(x/2)³ dx = ∫₀² x³ dx = 2⁴/4 = 4 m², igual a b·h/(n+1) = 16/4. Responder 5,33 é usar n = 2 (parábola); responder 16 é a área do retângulo b·h.`,
    },
    {
      id: "centroide-integracao-q4",
      kind: "num",
      nivel: 2,
      prompt: `Ordenadas medidas a cada 2 m: 2; 3; 5; 4; 2 m (quatro faixas, borda inferior no eixo x). Qual a área pela regra dos trapézios?`,
      answer: 28,
      tolerance: 0.01,
      unit: "m²",
      explanation: `A = Δx·(h₀/2 + h₁ + h₂ + h₃ + h₄/2) = 2·(1 + 3 + 5 + 4 + 1) = 28 m². Esquecer o meio peso das pontas dá 2·(2+3+5+4+2) = 32, e esquecer o Δx dá 14.`,
    },
    {
      id: "centroide-integracao-q5",
      kind: "mcq",
      nivel: 2,
      prompt: `Ao dobrar o número de faixas da regra dos trapézios numa curva suave, o erro cai aproximadamente:`,
      options: ["Pela metade", "16 vezes", "4 vezes", "Não muda"],
      correct: 2,
      explanation: `O erro dos trapézios é proporcional a Δx². Δx pela metade divide o erro por 4: em y = x², 4 faixas dão +3,1 % e 8 faixas dão +0,8 %. A queda de 16 vezes é da regra de Simpson, cujo erro vai com Δx⁴.`,
    },
    {
      id: "centroide-integracao-q6",
      kind: "mcq",
      nivel: 3,
      prompt: `Como achar o centroide do complemento da parábola, ou seja, da parte do retângulo b × h que fica **acima** da curva?`,
      options: [
        "Só integrando de novo; não há atalho",
        "Tabela com o retângulo e a região sob a curva, as duas com área positiva",
        "Com as mesmas fórmulas da região sob a curva",
        "Tabela com o retângulo (área positiva) e a região sob a curva (área negativa)",
      ],
      correct: 3,
      explanation: `O complemento é o retângulo menos a região sob a curva, exatamente a ideia do furo: parte negativa na tabela. Resulta A' = 2bh/3, x_C' = 3b/8 e y_C' = 3h/5. Somar as duas áreas daria o retângulo todo; reaproveitar as fórmulas da região sob a curva dá o centroide da outra região.`,
    },
    {
      id: "centroide-integracao-q8",
      kind: "num",
      nivel: 3,
      prompt: "Região sob y = h·(x/b)², com h = 6 m, de x = 0 a x = b. Qual é o y_C?",
      answer: 1.8,
      unit: "m",
      tolerance: 0.003,
      explanation:
        "y_C = h·(n + 1)/(2(2n + 1)) = 6 × 3/10 = 1,8 m. Metade da altura, 3 m, seria o retângulo, e um terço, 2 m, o triângulo. A parábola tem ainda mais área perto do eixo, e o centroide desce mais um pouco.",
    },
    {
      id: "centroide-integracao-q9",
      kind: "num",
      nivel: 4,
      prompt: "Qual é o y_C da região sob y = sen x, de x = 0 a x = π?",
      answer: 0.392699,
      alternativas: ["π/8", "π/4", "π/2", "1/2"],
      tolerance: 0.003,
      explanation:
        "A = ∫ sen x dx = 2. O momento estático é ∫ ½·sen² x dx = π/4. y_C = π/8 (≈ 0,39). Esquecer o ½ do centroide da faixa dá π/4, alto demais para uma curva de altura 1, e π/2 é o x_C.",
    },
    {
      id: "centroide-integracao-q10",
      kind: "mcq",
      nivel: 4,
      prompt: "A regra de Simpson ajusta parábolas à borda. Qual é o erro dela na área sob y = x³, de 0 a 2, com só 2 faixas?",
      options: [
        "Pequeno, mas não nulo: a curva é cúbica, e a regra é parabólica",
        "Cerca de 25 %, como nos trapézios",
        "Zero",
        "Impossível dizer sem calcular com mais faixas",
      ],
      correct: 2,
      explanation:
        "Simpson: (1/3)·(0 + 4·1 + 8) = 4, igual à integral, 2⁴/4 = 4. Ela erra para cima numa metade e para baixo na outra, na mesma medida, e por isso é exata até o 3º grau. Os trapézios com 2 faixas dão 5, 25 % a mais.",
    },
    {
      id: "centroide-integracao-q11",
      kind: "mcq",
      nivel: 5,
      prompt: "Na região sob y = h·(x/b)ⁿ, de 0 a b, o que acontece com o centroide quando n cresce sem limite?",
      options: ["x_C → b e y_C → h/4", "x_C → b e y_C → h/2", "x_C → b e y_C → 0", "x_C → b/2 e y_C → h/4"],
      correct: 0,
      explanation:
        "x_C = b·(n + 1)/(n + 2) → b, porque a área se concentra na ponta direita. y_C = h·(n + 1)/(2(2n + 1)) → h/4, e não h/2: a ponta é fina, mas dentro dela a altura ainda cai de h a quase 0, e as faixas baixas são muitas. Zero parece natural, mas onde a curva é baixa também não há área.",
    },
    {
      id: "centroide-integracao-q12",
      kind: "num",
      nivel: 5,
      prompt: "Qual é o y_C da região sob y = e⁻ˣ, de x = 0 até o infinito?",
      answer: 0.25,
      tolerance: 0.003,
      explanation:
        "A = ∫₀^∞ e⁻ˣ dx = 1. Momento estático: ∫₀^∞ ½·e⁻²ˣ dx = ¼. y_C = 0,25, e x_C = 1. Uma figura de comprimento infinito pode ter área finita e um centroide bem definido: as integrais impróprias convergem.",
    },
  ],
  problemIds: ["estatica-centroide-faixas", "estatica-centroide-potencia", "estatica-complemento", "estatica-centroide-simpson"],
};
