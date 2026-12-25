import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "momento-inercia",
  title: "Momento de inércia de área",
  summary:
    "O momento de inércia (2º momento de área) mede o quanto a área está longe de um eixo, I = ∫ y² dA. Governa a rigidez à flexão e se transfere entre eixos paralelos pelo teorema de Steiner.",
  objectives: [
    "Calcular I_x e I_y de retângulo, triângulo e círculo pelas fórmulas básicas e por integração",
    "Aplicar o teorema dos eixos paralelos (Steiner) a partir do eixo centroidal",
    "Calcular o momento de inércia de figuras compostas, inclusive com furos",
    "Obter o momento de inércia de regiões sob y = f(x) por integração",
    "Calcular o momento de inércia polar e o raio de giração, e explicar por que o perfil I é eficiente",
  ],
  prerequisites: ["centroide", "centroide-integracao"],
  antes: [
    { tema: "Centroide", lembrete: "x_C = ΣA·x/ΣA. É dele que se mede a distância d do teorema de Steiner." },
    { tema: "Unidade na quarta potência", lembrete: "1 cm = 10 mm, então 1 cm⁴ = 10⁴ mm⁴." },
    { tema: "Integral de potência", lembrete: "∫ y² dy = y³/3." },
  ],
  hook: {
    question: `Uma régua plástica tem seção de 3 cm × 2 mm. Apoiada nas duas pontas e empurrada no meio, ela pode ficar **deitada** (face larga para cima) ou **de cutelo** (face estreita para cima, com 3 cm de altura). Com o mesmo material e o mesmo vão, quantas vezes ela fica mais rígida de cutelo: 2 vezes, 15 vezes ou mais de 200?`,
    answer: `**225 vezes**. A rigidez à flexão é proporcional a E·I, e no retângulo I = b·h³/12, com h a dimensão **na direção da flexão**. Deitada: b = 3 cm e h = 0,2 cm. De cutelo: b = 0,2 cm e h = 3 cm. A razão é (3/0,2)² = 15² = 225. A altura entra ao **cubo**, e é isso que a intuição costuma subestimar.`,
  },
  sections: [
    {
      title: "Segundo momento de área",
      body: `O **momento de inércia de área** (ou segundo momento de área) de uma figura em relação a um eixo soma (área × distância ao **quadrado**) sobre todos os pedacinhos:

$$ I_x = \\int y^2\\,dA

$$ I_y = \\int x^2\\,dA

- I_x usa a distância **ao eixo x**, que é y. Mede a resistência da seção à flexão em torno do eixo x.
- Unidade: comprimento⁴ (m⁴, cm⁴, mm⁴). É **sempre positivo**.
- Por causa do quadrado, o que está longe do eixo pesa muito mais: um pedaço a 10 cm do eixo conta 100 vezes mais que o mesmo pedaço a 1 cm.
- Não confunda com o momento de inércia de **massa** (kg·m²), da dinâmica de rotação. O nome é parecido, mas este aqui é só geometria da seção, e a unidade é outra.`,
      pausa: { pergunta: "Dois pedaços iguais de área estão a 2 cm e a 6 cm do eixo. Quantas vezes o segundo contribui mais para I?", resposta: "9 vezes. A distância entra ao quadrado: (6/2)² = 9. É por isso que pouco material longe do eixo vale mais que muito material perto." },
    },
    {
      title: "Formas básicas, em torno do centroide",
      body: `Para o eixo que passa pelo centroide (e com h medido perpendicularmente ao eixo):

- Retângulo b × h: Ī_x = b·h³/12 e Ī_y = h·b³/12.
- Triângulo (base b, altura h), eixo centroidal paralelo à base: Ī_x = b·h³/36. Em torno da **base**: b·h³/12.
- Círculo de raio r (diâmetro d): Ī_x = Ī_y = π·r⁴/4 = π·d⁴/64.
- Semicírculo, em torno do diâmetro: π·r⁴/8. Em torno do eixo centroidal paralelo: (π/8 − 8/(9π))·r⁴ ≈ 0,110·r⁴.
- Quarto de círculo, em torno de cada lado reto: π·r⁴/16.
- Anel (tubo) de raios R e r: π·(R⁴ − r⁴)/4.

> A barra sobre o I (Ī) indica o eixo que passa pelo centroide. Em alguns livros aparece como I_x'.`,
    },
    {
      title: "Momento de inércia polar e raio de giração",
      body: `O momento de inércia **polar** em relação a um ponto O usa a distância ρ até O:

$$ J_O = \\int \\rho^2\\,dA = I_x + I_y

Como ρ² = x² + y², o polar é a soma dos momentos em torno de **quaisquer dois eixos perpendiculares** que passam por O. No círculo, J = 2·π·r⁴/4 = π·r⁴/2, o termo da torção de eixos circulares.

O **raio de giração** é a distância a que a área inteira, concentrada num ponto, teria o mesmo I:

$$ k_x = \\sqrt{I_x / A}

No retângulo, k_x = h/√12 ≈ 0,289·h. O raio de giração aparece na flambagem de colunas, no índice de esbeltez L/k.`,
    },
    {
      title: "Teorema dos eixos paralelos (Steiner)",
      body: `Para um eixo paralelo ao centroidal, a uma distância d dele:

$$ I = \\bar I + A\\,d^2

- Ī é o momento em relação ao eixo **que passa pelo centroide**; I, em relação ao eixo paralelo.
- Consequência: de todos os eixos paralelos, o que passa pelo centroide é o de **menor** I.
- **Só vale com um dos dois eixos centroidal.** Para ir de um eixo não centroidal a outro, desça ao centroide (I − A·d₁²) e depois suba (+ A·d₂²).

Por que funciona: com y = y' + d, ∫(y' + d)² dA = ∫y'² dA + 2d·∫y' dA + d²·A. O termo do meio é o momento estático em relação ao eixo centroidal, que vale zero. Fora do centroide ele não zera, e a fórmula falha.`,
      pausa: { pergunta: "Você tem o I de um retângulo em torno da base e quer em torno do topo. Pode somar A·h²?", resposta: "Não. Steiner só vale saindo do centroide ou chegando nele. Desça ao centroide, I − A·(h/2)², e depois suba até o topo, + A·(h/2)². Aqui os dois se cancelam: base e topo têm o mesmo I." },
    },
    {
      title: "Figuras compostas",
      body: `Passo a passo:

1. Ache o centroide da figura composta (tópico anterior).
2. Para cada parte i, calcule a inércia própria Ī_i e a distância d_i entre o centroide da parte e o da **figura composta**.
3. Aplique Steiner em cada parte e some.
4. **Furos subtraem**: Ī e A·d² do furo entram com sinal negativo.

$$ I = \\sum \\left(\\bar I_i + A_i\\,d_i^2\\right)

Variante de uma passada só, boa para programar: calcule Σ(Ī_i + A_i·y_i²) em relação a uma **base** qualquer e depois "desça" ao centroide, Ī_x = I_base − A·y_C². É Steiner duas vezes (é o que o problema da aba Lua faz).

> O d_i é medido a partir do centroide da **figura composta**, não da base nem de outro eixo qualquer. Esse é o erro mais comum. Nas mesas de um perfil I o termo A·d² domina o resultado, e é por isso que o perfil funciona.`,
    },
    {
      title: "Por integração: regiões sob uma curva",
      body: `Para a região sob y = f(x), de 0 a b, escolha a faixa conforme o eixo. Se a faixa é **paralela** ao eixo, todos os seus pontos estão à mesma distância dele e dI = (distância)²·dA. Se é **perpendicular**, use o momento do próprio retângulo da faixa.

- Em torno do eixo y, a faixa vertical é paralela a ele: dI_y = x²·dA = x²·f dx.
- Em torno do eixo x (a base), a faixa vertical é perpendicular a ele: ela é um retângulo de largura dx e altura f, com momento dx·f³/3 em torno da sua base.

$$ I_y = \\int x^2 f(x)\\,dx

$$ I_x = \\int \\dfrac{f(x)^3}{3}\\,dx

Para y = h·(x/b)ⁿ:

$$ I_y = \\dfrac{h\\,b^3}{n+3}

$$ I_x = \\dfrac{b\\,h^3}{3(3n+1)}

Confira: n = 0 dá h·b³/3 e b·h³/3 (retângulo em torno de dois lados); n = 1 dá h·b³/4 e b·h³/12 (triângulo em torno do lado vertical e da base).`,
    },
    {
      title: "Por que importa: flexão e rigidez",
      body: `Numa viga em flexão elástica, com y medido a partir da linha neutra:

$$ \\sigma = \\dfrac{M\\,y}{I}

$$ \\text{curvatura} = \\dfrac{M}{E\\,I}

A tensão máxima cai com I, e a curvatura (a flecha) também. O produto **E·I** é a rigidez à flexão. Como I = b·h³/12:

- Dobrar a altura h multiplica I por **8**, e a área só por 2.
- O material perto da linha neutra trabalha pouco (σ ≈ 0), então tirá-lo custa pouco em I. Por isso o **perfil I**, o caixão e o tubo põem o material longe do eixo.`,
      pausa: { pergunta: "A altura de uma viga retangular dobra e a largura cai pela metade: a área não muda. E o I?", resposta: "Fica 4 vezes maior: em b·h³/12, a largura divide por 2 e a altura ao cubo multiplica por 8. Mesmo peso, 4 vezes mais rígida." },
    },
  ],
  workedExamples: [
    {
      statement: `Seção T com alma de 20 × 100 mm (embaixo) e mesa de 100 × 20 mm no topo (altura total 120 mm). Calcule o centroide e o momento de inércia I_x em relação ao eixo horizontal centroidal.`,
      steps: [
        `**Centroide** (a partir da base da alma): alma A = 2000 mm², y = 50 mm; mesa A = 2000 mm², y = 110 mm. y_C = (2000·50 + 2000·110)/4000 = **80 mm**.`,
        `**Distâncias ao centroide:** alma d = 50 − 80 = −30 mm; mesa d = 110 − 80 = +30 mm. O sinal some ao elevar ao quadrado.`,
        `**Alma:** Ī = b·h³/12 = 20·100³/12 = 1,667·10⁶ mm⁴ e A·d² = 2000·30² = 1,800·10⁶ mm⁴.`,
        `**Mesa:** Ī = 100·20³/12 = 0,067·10⁶ mm⁴ e A·d² = 2000·30² = 1,800·10⁶ mm⁴.`,
        `**Soma:** I_x = (1,667 + 1,800 + 0,067 + 1,800)·10⁶ = 5,333·10⁶ mm⁴ = 533,3 cm⁴.`,
        `**Conferência:** somando só os Ī das partes (sem Steiner) daria 1,73·10⁶, três vezes menos. E medir d até a base daria 30,9·10⁶ mm⁴, que é o I em relação à base, não o centroidal.`,
      ],
      answer: `y_C = 80 mm; I_x = 5,33·10⁶ mm⁴ (533 cm⁴).`,
      porque: { pergunta: "Por que foi preciso calcular o centroide antes do momento de inércia?", resposta: "Porque as distâncias d da alma e da mesa são medidas até o centroide da seção inteira, e o T não é simétrico na vertical: ele fica a 80 mm da base, mais perto da mesa. Com d medido até outro lugar, sairia o I de outro eixo." },
    },
    {
      statement: `Perfil I simétrico: mesas de 100 × 10 mm e alma de 10 × 80 mm (altura total 100 mm). Calcule I_x de duas maneiras e compare com um retângulo maciço de mesma área e mesma altura.`,
      steps: [
        `**Simetria:** o centroide está a meia altura, y_C = 50 mm.`,
        `**Soma das partes, mesas:** Ī = 100·10³/12 = 8333 mm⁴ e d = 45 mm (40 mm da alma + 5 mm de meia mesa), então A·d² = 1000·45² = 2,025·10⁶ mm⁴. As duas mesas: 2·(8333 + 2 025 000) = 4,067·10⁶ mm⁴.`,
        `**Alma:** Ī = 10·80³/12 = 0,427·10⁶ mm⁴, com d = 0. Total: I_x = 4,067·10⁶ + 0,427·10⁶ = **4,493·10⁶ mm⁴**.`,
        `**Retângulo menos vazios:** o retângulo externo 100 × 100 menos dois vazios de 45 × 80: I_x = 100·100³/12 − 2·(45·80³/12) = 8,333·10⁶ − 3,840·10⁶ = **4,493·10⁶ mm⁴**. Mesmo resultado, por outro caminho.`,
        `**Comparação:** a área é 2·1000 + 800 = 2800 mm². Um retângulo maciço com essa área e 100 mm de altura tem 28 mm de largura e I_x = 28·100³/12 = 2,333·10⁶ mm⁴. O perfil I é **1,93 vez** mais rígido com a mesma quantidade de aço.`,
        `**Fraqueza:** em torno do eixo vertical o mesmo perfil tem I_y = 1,673·10⁶ mm⁴, 2,7 vezes menor. O perfil I é feito para flexionar em torno do eixo forte.`,
      ],
      answer: `I_x = 4,49·10⁶ mm⁴, ou 1,93 vez o do retângulo maciço de mesma área e altura.`,
      porque: { pergunta: "Por que as mesas contribuem tanto mais que a alma, se a área de cada uma é parecida com a dela?", resposta: "Porque estão longe do eixo. Cada mesa tem 1000 mm² a 45 mm do centro, e só o termo A·d² dá 2,0 × 10⁶ mm⁴. A alma, com 800 mm², fica em volta do eixo e dá 0,43 × 10⁶." },
    },
  ],
  simulation: {
    id: "perfil-i",
    prompt: `Antes de mexer: no perfil I de mesas 100 × 10 mm e alma 10 × 80 mm, o que aumenta mais o I_x: **dobrar a espessura da alma** (de 10 para 20 mm) ou **dobrar a espessura das mesas** (de 10 para 20 mm)? Dê um palpite em porcentagem e depois teste. Observe que parcela do I_x vem do termo de Steiner A·d² das mesas.

Depois compare a barra do perfil com a do retângulo de mesma área e mesma altura. Atenção: mudar a espessura das mesas muda a altura total, e o retângulo equivalente já leva isso em conta.`,
  },
  historia: {
    marcos: [
      { quando: "1493", titulo: "Leonardo desenha a viga dobrada", texto: "Num caderno, Leonardo da Vinci nota que, ao curvar uma viga, as fibras de um lado se esticam, as do outro encolhem e as do meio ficam como estavam. A linha neutra estava ali. Faltavam a ele a lei de Hooke e o cálculo para transformar o desenho em conta." },
      { quando: "1638", titulo: "Galileu e os tubos", texto: "Nas *Duas novas ciências*, Galileu compara um tubo oco com uma barra maciça de mesma massa e conclui que o tubo resiste mais. Ele não tinha o momento de inércia de área, mas já tinha a ideia que ele mede: material longe do centro trabalha mais." },
      { quando: "1673", titulo: "Huygens e o pêndulo que é um corpo", texto: "Christiaan Huygens estuda o pêndulo composto, um corpo inteiro que balança, e precisa de uma grandeza que some cada massa vezes a distância ao quadrado. É o $r^2$ que aparece neste tópico, ali com massa no lugar de área." },
      { quando: "c. 1750", titulo: "Euler e Bernoulli dobram a viga", texto: "Leonhard Euler e Daniel Bernoulli chegam à equação que liga a curvatura de uma viga ao momento que a dobra. No meio dela está o produto $E\\,I$: o $E$ vem do material, o $I$ vem só da forma da seção." },
      { quando: "1765", titulo: "O nome", texto: "Euler batiza a grandeza de Huygens de *momentum inertiae*, no livro sobre o movimento dos corpos rígidos. O nome fala de massa e de giro. Na engenharia ele foi emprestado para a área, e a confusão entre os dois momentos de inércia dura até hoje." },
      { quando: "Fim do século XIX", titulo: "A torre e a roda-gigante", texto: "A teoria das vigas ficou mais de cem anos vista com desconfiança. Foi com obras como a Torre Eiffel e a roda-gigante que ela passou a ser usada em grande escala. Perfis com quase todo o material nas mesas são essa conta virando aço." },
    ],
    alegorias: [
      { titulo: "Folhas soltas e folhas coladas", texto: "Um bloco de papel solto se curva com um dedo. Cole as folhas, e ele vira uma tábua. O papel é o mesmo. Solta, cada folha resiste só com a própria espessura, que é quase nada. Colada, a folha de cima fica longe do eixo do conjunto, e o termo $A\\,d^2$ do teorema dos eixos paralelos domina tudo.", ondeFalha: "o que muda no bloco é a cola, que impede as folhas de escorregarem. O teorema não vê isso: ele supõe que a seção já trabalha unida. Somar $A\\,d^2$ de peças só encostadas dá um número bonito e falso." },
      { titulo: "A patinadora", texto: "Braços abertos, ela gira devagar; braços fechados, gira depressa. A massa é a mesma, e o que mudou foi a distância ao eixo, que entra ao quadrado. Na viga é parecido: a mesma área, posta longe da linha neutra, resiste muito mais.", ondeFalha: "são dois momentos de inércia diferentes. O da patinadora soma massa e resiste a *girar*, em kg·m². O deste tópico soma área e resiste a *dobrar*, em m⁴. Ninguém gira a viga." },
    ],
  },
  mindmap: {
    label: "Momento de inércia",
    note: "Segundo momento de área, I = ∫ d² dA: mede quanto a área está longe do eixo.",
    children: [
      {
        label: "Definição",
        note: "I_x = ∫ y² dA e I_y = ∫ x² dA.",
        children: [
          { label: "Sempre positivo", note: "A distância entra ao quadrado." },
          { label: "Unidade: comprimento⁴" },
        ],
      },
      {
        label: "Formas básicas",
        note: "Em torno do eixo centroidal.",
        children: [{ label: "Retângulo: b·h³/12" }, { label: "Triângulo: b·h³/36" }, { label: "Círculo: π·r⁴/4" }],
      },
      {
        label: "Steiner",
        note: "I = Ī + A·d²: só a partir do eixo centroidal.",
        children: [
          { label: "Centroidal é o mínimo", note: "A·d² nunca é negativo." },
          { label: "d até o centroide da figura", note: "Não até a base." },
        ],
      },
      { label: "Compostas", note: "Σ(Ī_i + A_i·d_i²); furos entram com sinal negativo." },
      {
        label: "Polar e giração",
        children: [{ label: "J = I_x + I_y" }, { label: "k = √(I/A)" }],
      },
      { label: "Por quê: flexão", note: "σ = M·y/I e flecha ∝ 1/(E·I). A altura entra ao cubo." },
    ],
  },
  commonMistakes: [
    "Usar a dimensão errada: em Ī_x = b·h³/12, h é a medida perpendicular ao eixo (para o eixo horizontal, a altura).",
    "Aplicar Steiner entre dois eixos não centroidais, sem descer antes ao centroide.",
    "Medir d até a base (ou outro eixo) em vez de até o centroide da figura composta.",
    "Esquecer de elevar d ao quadrado, ou esquecer a inércia própria Ī da parte e somar só A·d².",
    "Somar o furo em vez de subtraí-lo; ou confundir o momento de inércia de área (m⁴) com o de massa (kg·m²).",
  ],
  curiosities: [
    "Galileu, em 'Duas Novas Ciências' (1638), já discutia a resistência das vigas e a vantagem dos tubos ocos sobre as barras maciças de mesma massa. O conceito de momento de inércia de área só foi formalizado depois, mas a ideia de afastar o material do centro já estava lá.",
    "Os ossos longos são ocos (canal medular): para a mesma massa, um tubo resiste mais à flexão do que uma barra maciça. A natureza chegou ao tubo e ao perfil I muito antes dos engenheiros.",
    "Em navios, o raio metacêntrico BM = I/V (I é o momento de inércia da área de flutuação e V o volume deslocado) ajuda a decidir se o casco volta à posição vertical. Como o I do retângulo cresce com a largura ao cubo, cascos largos têm mais estabilidade inicial.",
    "Quadros de bicicleta e estruturas tubulares usam tubos de grande diâmetro e parede fina. Numa parede fina, I ≈ A·r²/2: com a mesma massa (mesma A), dobrar o raio quadruplica o momento de inércia.",
  ],
  applications: [
    {
      title: "Madeira de cutelo",
      text: `Tábuas e caibros trabalham de cutelo: uma tábua de 5 × 20 cm tem Ī = 3333 cm⁴ de cutelo e 208 cm⁴ deitada, 16 vezes menos. É o mesmo efeito da régua do início, e vale para vigas de piso e de telhado.`,
    },
    {
      title: "Colunas e flambagem",
      text: `A carga crítica de flambagem de Euler, P = π²·E·I/(K·L)², usa o menor momento de inércia da seção, porque a coluna flamba em torno do eixo mais fraco. As tabelas de perfis trazem o raio de giração r = √(I/A) de cada eixo para calcular o índice de esbeltez.`,
    },
    {
      title: "Eixos de transmissão",
      text: `O momento de inércia polar J = π·r⁴/2 (ou π·(R⁴ − r⁴)/2 num tubo) aparece na tensão de torção, τ = T·ρ/J, e no ângulo de torção. Um eixo vazado transmite quase o mesmo torque de um maciço com bem menos material.`,
    },
  ],
  quiz: [
    {
      id: "momento-inercia-q2",
      kind: "num",
      nivel: 1,
      prompt: `Retângulo de 6 cm de largura por 10 cm de altura. Qual o Ī_x, em relação ao eixo horizontal que passa pelo centroide?`,
      answer: 500,
      tolerance: 0.01,
      unit: "cm⁴",
      explanation: `Ī_x = b·h³/12 = 6·10³/12 = 500 cm⁴. Trocar b e h (h·b³/12 = 180) dá o Ī_y; usar b·h³/3 = 2000 é o momento em relação à base, e não ao eixo centroidal.`,
    },
    {
      id: "momento-inercia-q4",
      kind: "mcq",
      nivel: 1,
      prompt: `O teorema dos eixos paralelos, I = Ī + A·d², vale:`,
      options: [
        "Entre quaisquer dois eixos paralelos",
        "Quando um dos dois eixos passa pelo centroide",
        "Somente para retângulos",
        "Somente entre eixos perpendiculares",
      ],
      correct: 1,
      explanation: `Na dedução, o termo 2d·∫y' dA é o momento estático em relação ao eixo centroidal, que vale zero. Se nenhum dos dois eixos for centroidal, esse termo não some. Entre dois eixos não centroidais: desça ao centroide e suba de novo.`,
    },
    {
      id: "momento-inercia-q1",
      kind: "mcq",
      nivel: 2,
      prompt: `Dobrando a altura h de uma seção retangular (mesma largura b), o momento de inércia em relação ao eixo horizontal centroidal fica multiplicado por:`,
      options: ["2", "4", "8", "16"],
      correct: 2,
      explanation: `Ī = b·h³/12, então h dobrado dá 2³ = 8. A área só dobra. Por isso aumentar a altura é a forma mais barata de ganhar rigidez à flexão. Responder 4 é usar h² por engano; 2 é achar que I acompanha a área.`,
    },
    {
      id: "momento-inercia-q3",
      kind: "num",
      nivel: 2,
      prompt: `No mesmo retângulo de 6 × 10 cm, qual o I_x em relação ao eixo horizontal que passa pela **base**?`,
      answer: 2000,
      tolerance: 0.01,
      unit: "cm⁴",
      explanation: `Steiner: I = Ī + A·d² = 500 + 60·5² = 2000 cm⁴ (que é também b·h³/3). O erro clássico é esquecer de elevar d ao quadrado: 500 + 60·5 = 800.`,
    },
    {
      id: "momento-inercia-q5",
      kind: "num",
      nivel: 2,
      prompt: `Um retângulo de 4 cm de largura por 8 cm de altura tem Ī_x = 170,67 cm⁴. Qual o I_x em torno de um eixo horizontal paralelo, a 5 cm do centroide?`,
      answer: 970.67,
      tolerance: 0.01,
      unit: "cm⁴",
      explanation: `I = Ī + A·d² = 170,67 + 32·5² = 970,67 cm⁴. Sem elevar d ao quadrado dá 170,67 + 160 = 330,67; esquecendo o Ī dá só 800.`,
    },
    {
      id: "momento-inercia-q6",
      kind: "mcq",
      nivel: 2,
      prompt: `Duas vigas têm a mesma altura e a mesma área de seção: uma é retangular maciça e a outra é um perfil I. Qual tem maior momento de inércia em relação ao eixo horizontal?`,
      options: [
        "O perfil I, porque o material está mais longe do eixo",
        "O retângulo, porque tem mais material junto ao centro",
        "São iguais: I só depende da área",
        "Depende apenas do material de cada uma",
      ],
      correct: 0,
      explanation: `I pesa a distância ao quadrado: levar a área para as mesas aumenta muito o I. No exemplo do tópico (100 mm de altura, 2800 mm² de área) o perfil I tem 1,93 vez o I do retângulo. O material (módulo E) entra na rigidez E·I, mas o I em si é só geometria.`,
    },
    {
      id: "momento-inercia-q7",
      kind: "num",
      nivel: 3,
      prompt: `Qual o raio de giração k_x do retângulo de 6 × 10 cm (altura de 10 cm), em relação ao eixo horizontal centroidal?`,
      answer: 2.88675,
      alternativas: ["5√3/3", "10√3/3", "√3", "5"],
      tolerance: 0.01,
      unit: "cm",
      explanation: "k = √(Ī/A) = √(500/60) = h/√12 = 5√3/3 cm (≈ 2,9 cm). Responder 5 cm (h/2) confunde o raio de giração com a posição da fibra mais afastada. √3 cm usa a largura no lugar da altura, e 10√3/3 cm é em relação à base, não ao centroide.",
    },
    {
      id: "momento-inercia-q8",
      kind: "num",
      nivel: 3,
      prompt: "Uma tábua de 5 × 20 cm vence um vão. Apoiada em pé (altura de 20 cm), quantas vezes ela é mais rígida que deitada (altura de 5 cm)?",
      answer: 16,
      unit: "vezes",
      tolerance: 0.002,
      explanation:
        "I = bh³/12. Em pé: 5·20³/12; deitada: 20·5³/12. A razão é (20/5)² = 16, com a mesma madeira. A área é igual, então quem responde 1 está pensando em peso, e não em flexão.",
    },
    {
      id: "momento-inercia-q9",
      kind: "num",
      nivel: 4,
      prompt: "Uma área de 40 cm² tem I = 1000 cm⁴ num eixo a 3 cm do centroide. Qual é o I num eixo paralelo a esse, a 5 cm do centroide, do mesmo lado?",
      answer: 1640,
      unit: "cm⁴",
      tolerance: 0.002,
      explanation:
        "Steiner só liga um eixo qualquer ao centroidal. Volte ao centroide: Ī = 1000 − 40·3² = 640. Depois saia: 640 + 40·5² = 1640 cm⁴. Somar direto 40·2² = 160, pela distância entre os dois eixos, dá 1160 e usa o teorema onde ele não vale.",
    },
    {
      id: "momento-inercia-q10",
      kind: "num",
      nivel: 4,
      prompt: "Um eixo maciço tem 10 cm de diâmetro. Um tubo com 20 cm de diâmetro externo é feito com a mesma área de aço. Quantas vezes o Ī do tubo é maior?",
      answer: 7,
      unit: "vezes",
      tolerance: 0.003,
      explanation:
        "Área igual: 5² = 10² − r², e r² = 75. Ī = π(R⁴ − r⁴)/4: maciço, 625; tubo, 10 000 − 5625 = 4375, sem o π/4. A razão é 7. Mesmo peso, 7 vezes mais rígido: é por isso que quadro de bicicleta é tubo. O limite é a parede ficar fina demais e amassar.",
    },
    {
      id: "momento-inercia-q11",
      kind: "num",
      nivel: 5,
      prompt: "De uma tora de 20 cm de diâmetro corta-se uma viga retangular. Que altura h dá o maior momento de inércia Ī = bh³/12?",
      answer: 17.3205,
      alternativas: ["10√3", "10√2", "20√6/3", "10"],
      unit: "cm",
      tolerance: 0.003,
      explanation:
        "b² + h² = 20², então b = √(400 − h²). Maximizar b²·h⁶ = (400 − h²)·h⁶: com u = h², 1200u² − 4u³ = 0 e u = 300. h = √300 = 10√3 cm (≈ 17,3 cm) e b = 10 cm. O quadrado inscrito, de lado 10√2 cm, tem mais área e menos inércia: vale trocar largura por altura. Já 20√6/3 cm maximiza bh², que é outra conta.",
    },
    {
      id: "momento-inercia-q12",
      kind: "mcq",
      nivel: 5,
      prompt: "Num quadrado, compare o Ī em relação a um eixo paralelo ao lado com o Ī em relação à diagonal.",
      options: [
        "Só dá para comparar conhecendo o lado",
        "O da diagonal é maior, porque há material mais longe dela",
        "O da diagonal é menor, porque ela passa pelos cantos",
        "São iguais, e iguais ao de qualquer eixo pelo centro",
      ],
      correct: 3,
      explanation:
        "Ī_x = Ī_y = a⁴/12 e Ī_xy = 0, por simetria. O círculo de Mohr vira um ponto: girar os eixos não muda nada. Na diagonal há pontos mais longe do eixo, mas são poucos, e a conta fecha exata. O mesmo vale para o triângulo equilátero e o hexágono regular.",
    },
  ],
  problemIds: ["estatica-inercia-composta", "estatica-eixo-tubular", "estatica-perfil-i", "estatica-flambagem", "estatica-inercia-curva"],
};
