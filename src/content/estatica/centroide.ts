import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "centroide",
  title: "Centro geométrico e momento estático",
  summary:
    "O centroide é o ponto de equilíbrio geométrico de uma figura; o momento estático Q = A·d é a ferramenta para achá-lo, inclusive em figuras compostas e com furos.",
  objectives: [
    "Distinguir centro geométrico (centroide), centro de massa e centro de gravidade",
    "Calcular o momento estático de uma área em relação a um eixo (Q = A·d) e interpretar o seu sinal",
    "Usar simetria e as formas básicas para localizar o centroide sem integrar",
    "Achar o centroide de figuras compostas pela tabela A · x · y, tratando furos como área negativa",
    "Reconhecer que o centroide pode cair fora do material (L, U, anel)",
  ],
  prerequisites: ["momento"],
  antes: [
    { tema: "Média ponderada", lembrete: "(p₁x₁ + p₂x₂)/(p₁ + p₂). Quem pesa mais puxa a média para perto de si." },
    { tema: "Áreas", lembrete: "Retângulo b·h; triângulo b·h/2; círculo π·r²; semicírculo π·r²/2." },
    { tema: "Momento", lembrete: "Força vezes distância. O momento estático é a mesma conta com área no lugar da força." },
  ],
  hook: {
    question: `Um perfil em L tem duas abas iguais: 10 cm de lado externo e 2 cm de espessura. Você quer equilibrá-lo na ponta de um alfinete. O ponto de equilíbrio cai **dentro do material** ou **no vazio** do L? E a que distância dos lados externos, mais ou menos?`,
    answer: `Cai **no vazio**, a cerca de **3,2 cm** de cada lado externo: (3,22; 3,22) cm.

O centroide é uma **média das posições da área**. Ao longo de x, uma aba tem o centro a 5 cm do canto e a outra a 1 cm; a média ponderada pelas áreas (20 e 16 cm²) dá 3,22 cm. Como a espessura é só 2 cm, esse ponto já está além do material, na "dobra" do L. Você vai refazer a conta no primeiro exemplo resolvido.`,
  },
  sections: [
    {
      title: "Centroide, centro de massa e centro de gravidade",
      body: `O **centroide** (ou **centro geométrico**) é a posição média de uma figura: o ponto onde uma chapa uniforme com aquele formato ficaria em equilíbrio na ponta de um alfinete. Nos livros aparece como x̄ e ȳ; aqui usamos **x_C** e **y_C**.

$$ x_C = \\dfrac{\\int x\\,dA}{A}

$$ y_C = \\dfrac{\\int y\\,dA}{A}

- **Centro de massa:** média das posições ponderada pela **massa**.
- **Centro de gravidade:** ponto de aplicação do **peso** (num campo gravitacional uniforme, coincide com o centro de massa).
- **Centroide:** média ponderada só pela **forma** (área, comprimento ou volume); não depende do material.

Se o corpo é **homogêneo**, os três coincidem. Num martelo (cabeça de aço, cabo de madeira) o centro de massa fica perto da cabeça, bem longe do centroide do desenho.

> Tudo o que vem a seguir é geometria pura: a densidade nunca aparece. Por isso o nome "centro geométrico".`,
      pausa: { pergunta: "Uma chapa é metade aço e metade alumínio, em pedaços iguais. O centro de massa coincide com o centroide?", resposta: "Não. O centroide só vê a forma e fica no meio; o centro de massa vai para o lado do aço, que pesa mais. Os dois coincidem quando o corpo é homogêneo." },
    },
    {
      title: "Momento estático (1º momento de área)",
      body: `O **momento estático** de uma área em relação a um eixo soma (área × distância ao eixo) sobre todos os pedacinhos da figura:

$$ Q_x = \\int y\\,dA = A\\,y_C

$$ Q_y = \\int x\\,dA = A\\,x_C

- Cuidado com a troca: **Q_x usa y**, a distância ao eixo x. Q_y usa x.
- Unidade: comprimento³ (m³, cm³, mm³). Pode ser **positivo, negativo ou zero**, conforme o lado do eixo em que a área está.
- Em qualquer eixo **que passa pelo centroide**, Q = 0. É a definição de centroide: o ponto onde os momentos estáticos se anulam, a versão matemática do "equilíbrio no alfinete".
- É **aditivo**: o Q de uma figura composta é a soma dos Q das partes. É por isso que o método da tabela funciona.

> O mesmo Q reaparece em Resistência dos Materiais, na tensão de cisalhamento de uma viga, τ = V·Q / (I·b), onde Q é o momento estático da área acima da fibra que se analisa.`,
    },
    {
      title: "Simetria e formas básicas",
      body: `Se a figura tem um **eixo de simetria**, o centroide está sobre ele: para cada pedacinho de um lado existe outro igual do outro lado, e os momentos estáticos se cancelam. Com **dois eixos**, o centroide está no cruzamento; com um **centro de simetria**, está nele.

Formas básicas (distâncias medidas a partir do lado indicado):

- Retângulo b × h: no centro, a b/2 e h/2 dos lados.
- Triângulo de altura h: a **h/3 da base** (encontro das medianas).
- Semicírculo de raio r: a **4r/(3π) ≈ 0,424·r** do diâmetro.
- Quarto de círculo de raio r: a 4r/(3π) de **cada** lado reto.
- Setor circular de ângulo total 2α (em rad): a 2r·sen α / (3α) do vértice, sobre o eixo de simetria. Com α = π/2 volta o semicírculo.

> Pensar "fica no meio" só vale quando a figura é simétrica nas duas direções. O centroide de um triângulo não está a h/2.`,
      pausa: { pergunta: "O centroide de um triângulo fica na metade da altura?", resposta: "Não, fica a um terço dela, do lado da base, porque é lá que está a maior parte da área. Na metade da altura fica o do retângulo." },
    },
    {
      title: "Figuras compostas: o método da tabela",
      body: `Divida a figura em partes cujo centroide você já conhece. Para cada parte, anote a área A_i e as coordenadas (x_i, y_i) do **centroide da parte**, todas medidas **do mesmo par de eixos**. Como Q é aditivo:

$$ x_C = \\dfrac{\\sum A_i\\,x_i}{\\sum A_i}

$$ y_C = \\dfrac{\\sum A_i\\,y_i}{\\sum A_i}

1. Escolha eixos convenientes: de preferência com todas as coordenadas positivas e, se houver simetria, com um eixo sobre ela.
2. Divida em partes simples e numere.
3. Monte a tabela com A_i, x_i, y_i, A_i·x_i e A_i·y_i.
4. Some as colunas e divida.
5. **Furos e recortes entram com área negativa**, na posição do centro do furo.
6. Confira: o resultado cai dentro da caixa que envolve a figura? Está do lado esperado da simetria? Numa figura sem furo, x_C fica entre o menor e o maior x_i.

> Mudar os eixos muda os números x_C e y_C, mas não o ponto físico. Bom teste: refaça com outra origem e veja se o ponto continua o mesmo.`,
      pausa: { pergunta: "Um furo é aberto à direita do centro de uma placa. Para que lado o centroide anda?", resposta: "Para a esquerda. Tirar material de um lado faz o outro pesar mais na média. Na tabela isso sai sozinho, porque o furo entra com área negativa." },
    },
    {
      title: "O centroide pode estar fora do material",
      body: `O centroide é uma **média de posições**, não um ponto do material. Ele cai no vazio no L, no U, no anel e no arco. No anel, por exemplo, está no centro, onde não há nada.

Isso não atrapalha nenhum cálculo: só precisamos das coordenadas. Mas serve de conferência: numa figura **convexa** (retângulo, círculo, triângulo, elipse) o centroide sempre está dentro dela. Se o seu resultado para uma chapa assim cai fora, a conta está errada.`,
    },
    {
      title: "Cargas distribuídas: o centroide do diagrama",
      body: `Uma carga distribuída w(x), em N/m, pode ser trocada por uma força concentrada **igual à área do diagrama de carga**, aplicada no **centroide desse diagrama**. É o centroide trabalhando em toda análise de vigas:

- Carga uniforme w sobre um vão L: R = w·L, no meio (a L/2).
- Carga triangular (de zero a w₀ em L): R = w₀·L/2, a **L/3 do lado da carga máxima**.
- Pressão da água sobre uma parede vertical de altura H: diagrama triangular; a resultante passa a **H/3 do fundo**.`,
    },
  ],
  workedExamples: [
    {
      statement: `Perfil em L com abas iguais de 10 cm de lado externo e 2 cm de espessura. Calcule a posição do centroide a partir do canto externo (a origem fica no vértice externo do L).`,
      steps: [
        `**Divisão:** ① aba horizontal, 10 × 2 cm, de x = 0 a 10 e y = 0 a 2. ② aba vertical, 2 × 8 cm, de x = 0 a 2 e y = 2 a 10. Sem sobreposição: a aba vertical só começa onde a horizontal termina.`,
        `**Áreas e centros:** ① A = 20 cm², (x, y) = (5; 1). ② A = 16 cm², (x, y) = (1; 6).`,
        `**ΣA** = 20 + 16 = 36 cm².`,
        `**Em x:** ΣA·x = 20·5 + 16·1 = 116 cm³, então x_C = 116/36 = 3,22 cm.`,
        `**Em y:** ΣA·y = 20·1 + 16·6 = 116 cm³, então y_C = 116/36 = 3,22 cm. Deu igual a x_C, como deve: o L de abas iguais é simétrico em relação à diagonal.`,
        `**Conferência:** (3,22; 3,22) está na diagonal e tem x > 2 e y > 2, portanto fora do material. O centroide cai no vazio do L, como a pergunta do início sugeria.`,
      ],
      answer: `(x_C, y_C) = (3,22; 3,22) cm do canto externo, fora do material.`,
      porque: { pergunta: "Por que a aba vertical foi contada com 8 cm, e não com 10 cm?", resposta: "Para não contar duas vezes o quadrado de 2 × 2 cm do canto, que já está na aba horizontal. Outra divisão também serve, desde que as partes não se sobreponham nem deixem buraco." },
    },
    {
      statement: `Placa retangular de 40 × 30 cm com um furo circular de raio 5 cm, centrado em (30; 15) cm. A origem fica no canto inferior esquerdo. Calcule o centroide da placa furada.`,
      steps: [
        `**Tabela, linha 1:** placa cheia, A₁ = 40·30 = 1200 cm², centro (20; 15).`,
        `**Linha 2:** o furo entra com **área negativa**: A₂ = −π·5² = −78,54 cm², centro (30; 15).`,
        `**ΣA** = 1200 − 78,54 = 1121,46 cm².`,
        `**Em x:** ΣA·x = 1200·20 + (−78,54)·30 = 24 000 − 2356,2 = 21 643,8 cm³, então x_C = 21 643,8/1121,46 = 19,30 cm.`,
        `**Em y:** os dois centros estão em y = 15, então y_C = 15 cm, sem conta nenhuma: o furo está sobre o eixo de simetria horizontal.`,
        `**Sentido:** tirou-se material à direita do centro (x = 30 > 20), então o centroide se deslocou para a **esquerda**: 19,30 < 20. Se a conta tivesse dado para a direita, o sinal do furo estaria errado.`,
      ],
      answer: `(x_C, y_C) = (19,30; 15,0) cm.`,
      porque: { pergunta: "Por que o furo entra com área negativa também em ΣA?", resposta: "Porque o denominador é a área que existe de verdade, 1200 − 78,54. Se o furo entrasse só no numerador, a média seria dividida por uma área que não está lá." },
    },
  ],
  simulation: {
    id: "centroide-composto",
    prompt: `Antes de mexer: a placa de 40 × 30 cm tem um furo circular à direita do centro. O centroide da placa **furada** fica à esquerda ou à direita do centro da placa cheia? Ele se desloca mais, menos ou o mesmo tanto que o furo está afastado do centro? E, se o furo crescer, o deslocamento aumenta ou diminui?

Depois mexa nos controles. Observe o resíduo Σ A·(x − x_C): ele é sempre zero, porque o centroide é exatamente o ponto onde os momentos estáticos se anulam. Por fim, troque "furo" por "reforço" e explique por que o centroide passa para o outro lado.`,
  },
  historia: {
    marcos: [
      { quando: "Século III a.C.", titulo: "Arquimedes equilibra figuras", texto: "Em *Sobre o equilíbrio dos planos*, Arquimedes acha o centro de gravidade do triângulo e do trapézio e dedica o livro II, com dez proposições, aos segmentos de parábola. A ferramenta é a lei da alavanca: ele pesa figuras em pensamento. O cálculo integral só viria quase dois mil anos depois." },
      { quando: "Século IV", titulo: "Papo define e avança", texto: "Papo de Alexandria descreve o centro de gravidade como o ponto por onde o corpo, pendurado, fica parado em qualquer posição. Também é dele o teorema que liga o centroide de uma figura ao volume que ela varre ao girar." },
      { quando: "Séculos XVI e XVII", titulo: "A redescoberta", texto: "Commandino traduz os antigos, e Maurolico, Stevin e Luca Valerio retomam o problema, agora para os sólidos. Cada figura pedia uma demonstração própria. A ideia de cortar a peça em partes conhecidas e tirar a média, a deste tópico, é o que sobreviveu na prática." },
      { quando: "1641", titulo: "Guldin e uma briga de autoria", texto: "O jesuíta Paul Guldin publica, na *Centrobaryca*, que o volume de um sólido de revolução é a área vezes o caminho do centroide. Kepler já conhecia o resultado em 1615, e o enunciado de Papo foi impresso em 1659. Se Guldin tinha lido Papo ainda é assunto de discussão." },
      { quando: "1814", titulo: "A palavra centroide", texto: "O termo *centroide* é criado para separar duas coisas que se confundiam. O centro de gravidade depende do peso; o centroide só depende da forma. Numa chapa homogênea os dois coincidem, e é por isso que dá para calcular um pelo outro." },
      { quando: "1968", titulo: "O centro que passa por baixo", texto: "Dick Fosbury ganha o ouro olímpico no salto em altura passando a barra de costas. Com o corpo arqueado, o centro de massa fica fora dele, na concavidade, e em teoria pode passar por baixo da barra. É o mesmo efeito de uma chapa em L." },
    ],
    alegorias: [
      { titulo: "A média das notas com pesos", texto: "Prova com peso 3 e trabalho com peso 1: a média fica mais perto da nota da prova. No centroide, o peso é a área de cada parte e a nota é a coordenada dela. $\\bar x = \\sum A_i x_i / \\sum A_i$ é uma média ponderada, e nada além disso.", ondeFalha: "nota não tem peso negativo, e área tem: um furo entra na conta com sinal de menos. É por isso que o centroide pode cair no vazio, enquanto a média das notas nunca sai do intervalo entre elas." },
      { titulo: "A bandeja na ponta do dedo", texto: "O garçom acha com o dedo o ponto em que a bandeja vazia fica parada. Se põe uma garrafa de um lado, o ponto anda para lá, e anda mais quanto mais pesada e mais longe ela estiver. Peso vezes distância: é o momento estático.", ondeFalha: "a bandeja tem de ser apoiada por dentro, e o centroide de um anel ou de um L pode ficar onde não há material. E o garçom equilibra peso, enquanto o centroide é de forma: com uma garrafa em cima, os dois se separam." },
    ],
  },
  mindmap: {
    label: "Centroide",
    note: "Posição média da área: o ponto onde os momentos estáticos se anulam.",
    children: [
      {
        label: "Momento estático Q",
        note: "Q_x = A·y_C e Q_y = A·x_C. É aditivo e vale zero em eixo pelo centroide.",
        children: [
          { label: "Q_x usa y", note: "A distância ao eixo x é a coordenada y." },
          { label: "Q = 0 pelo centroide", note: "Definição do ponto de equilíbrio." },
        ],
      },
      {
        label: "Simetria",
        note: "Eixo de simetria contém o centroide; dois eixos o fixam no cruzamento.",
        children: [
          { label: "Retângulo: b/2 e h/2" },
          { label: "Triângulo: h/3 da base", note: "Encontro das medianas." },
          { label: "Semicírculo: 4r/3π", note: "Cerca de 0,424·r do diâmetro." },
        ],
      },
      {
        label: "Figuras compostas",
        note: "x_C = Σ A·x / Σ A, parte por parte.",
        children: [
          { label: "Tabela A, x, y", note: "Todas as coordenadas do mesmo par de eixos." },
          { label: "Furo = área negativa", note: "Na posição do centro do furo." },
        ],
      },
      { label: "Pode cair fora", note: "L, U e anel: o centroide está no vazio. Em figura convexa, sempre dentro." },
      { label: "Cargas distribuídas", note: "Resultante = área do diagrama, aplicada no centroide dele." },
    ],
  },
  commonMistakes: [
    "Trocar Q_x e Q_y: Q_x = ∫ y dA usa a distância ao eixo x, que é a coordenada y.",
    "Tirar a média simples das posições, (x₁ + x₂)/2, sem ponderar pelas áreas.",
    "Somar a área do furo em vez de subtraí-la (o furo entra com área negativa).",
    "Medir as coordenadas de partes diferentes a partir de origens diferentes; todas precisam do mesmo par de eixos.",
    "Usar h/2 como centroide de um triângulo (é h/3 a partir da base) ou o raio como centroide do semicírculo (é 4r/3π).",
  ],
  curiosities: [
    "Arquimedes (século III a.C.) achou o centro de gravidade de triângulos, paralelogramos, trapézios e segmentos de parábola em 'Sobre o equilíbrio dos planos', usando a lei da alavanca: cerca de dois mil anos antes do cálculo integral.",
    "No salto em altura 'Fosbury flop' (Dick Fosbury, ouro nos Jogos Olímpicos de 1968), o atleta arqueia o corpo em torno da barra. Como o centro de massa fica fora do corpo, na concavidade do arco, em teoria ele pode passar por baixo da barra enquanto cada parte do corpo passa por cima.",
    "O Gömböc, construído em 2006 por Gábor Domokos e Péter Várkonyi (a existência dele tinha sido conjecturada por Arnold em 1995), é um corpo convexo e homogêneo com um único ponto de equilíbrio estável e um único instável. Apoiado numa superfície plana, rola sempre até a mesma posição, como um joão-bobo, mas sem lastro escondido: só a forma faz o trabalho.",
    "Em pé, o centro de gravidade de um adulto fica na região da pelve, entre 55 % e 57 % da altura. Numa criança pequena a cabeça é proporcionalmente maior e o centro de gravidade fica mais alto, o que ajuda a explicar por que ela perde o equilíbrio com mais facilidade.",
  ],
  applications: [
    {
      title: "Linha neutra de uma viga",
      text: `Numa viga em flexão elástica, a linha neutra (onde a tensão normal é nula) passa pelo **centroide da seção**. Antes de calcular tensões ou flechas em qualquer perfil (T, L, U, caixão), o primeiro passo é achar o centroide.`,
    },
    {
      title: "Comportas e barragens",
      text: `A pressão da água cresce linearmente com a profundidade, então o diagrama sobre uma comporta vertical de altura H é um triângulo. A força resultante é a área desse triângulo e passa pelo seu centroide, a H/3 do fundo. Esse ponto (centro de pressão) fixa o momento que a comporta e os apoios precisam resistir.`,
    },
    {
      title: "Peso e balanceamento de aeronaves",
      text: `Todo avião tem uma faixa permitida para o centro de gravidade no manual de peso e balanceamento. A posição do CG sai da mesma tabela deste tópico: soma de (peso × braço) dividida pelo peso total, com combustível, bagagem e passageiros como "partes" da tabela.`,
    },
  ],
  quiz: [
    {
      id: "centroide-q1",
      kind: "mcq",
      nivel: 1,
      prompt: `Uma chapa fina e homogênea tem a forma de uma figura plana. Qual afirmação sobre o centroide da figura está **correta**?`,
      options: [
        "É sempre um ponto do material da chapa",
        "Depende só da geometria; se a chapa é homogênea, coincide com o centro de massa",
        "Depende da densidade: chapa mais densa, centroide em outro lugar",
        "Fica sempre no centro do retângulo que envolve a figura",
      ],
      correct: 1,
      explanation: `O centroide é propriedade da **forma**. Numa chapa homogênea a densidade é a mesma em toda parte e some da média, sobrando só a razão entre áreas. Num L ou num anel ele cai no vazio (primeira opção falsa). E num triângulo ele fica a h/3 da base, não no centro da caixa que o envolve.`,
    },
    {
      id: "centroide-q3",
      kind: "mcq",
      nivel: 1,
      prompt: `O momento estático Q_x de uma área A em relação ao eixo x, sendo (x_C, y_C) o centroide da área, vale:`,
      options: ["A·y_C²", "A·x_C", "A·y_C", "A·(x_C + y_C)"],
      correct: 2,
      explanation: `Q_x = ∫ y dA = A·y_C: usa a distância **ao eixo x**, que é a coordenada y. A·x_C é o Q_y (eixos trocados). A·y_C² mistura com o momento de **inércia**, que tem a distância ao quadrado e é assunto dos próximos tópicos.`,
    },
    {
      id: "centroide-q5",
      kind: "mcq",
      nivel: 1,
      prompt: `No método da tabela, uma placa com um furo circular entra assim:`,
      options: [
        "Duas linhas: a placa cheia e o furo com área negativa, na posição do centro do furo",
        "Uma linha só, com a área já descontada, na posição do centro da placa",
        "Duas linhas, as duas com área positiva",
        "Duas linhas: o furo com área negativa, mas na posição do centro da placa",
      ],
      correct: 0,
      explanation: `O furo é uma "parte negativa": tira área **e** tira o momento estático que estava naquele lugar. Por isso a posição usada é a do centro do furo. Posição errada (última opção) subtrai o momento no lugar errado; área positiva soma material que não existe.`,
    },
    {
      id: "centroide-q2",
      kind: "num",
      nivel: 2,
      prompt: `Um triângulo retângulo tem catetos de 12 cm e 9 cm. A que distância do cateto de 12 cm fica o centroide?`,
      answer: 3,
      tolerance: 0.01,
      unit: "cm",
      explanation: `O centroide do triângulo fica a **1/3 da altura**, medida a partir da base. Com o cateto de 12 cm como base, a altura é o outro cateto: 9/3 = 3 cm. Responder 4,5 cm é usar a metade da altura; 6 cm é 2/3 da altura, que é a distância ao vértice oposto, e não à base.`,
    },
    {
      id: "centroide-q4",
      kind: "num",
      nivel: 2,
      prompt: `Uma seção T tem alma de 2 cm de largura por 10 cm de altura e, no topo da alma, uma mesa de 12 cm de largura por 2 cm de altura. Qual a altura y_C do centroide, medida a partir da base da alma?`,
      answer: 8.2727,
      tolerance: 0.01,
      unit: "cm",
      explanation: `Alma: A = 20 cm², centro em y = 5 cm. Mesa: A = 24 cm², centro em y = 11 cm. y_C = (20·5 + 24·11)/44 = 364/44 = 8,27 cm. A média simples (5 + 11)/2 = 8,0 esquece de ponderar pelas áreas: a mesa tem mais área e puxa o centroide para cima.`,
    },
    {
      id: "centroide-q7",
      kind: "mcq",
      nivel: 2,
      prompt: `Sobre o centroide de um anel (coroa circular), qual afirmação é verdadeira?`,
      options: [
        "Está a 4R/(3π) do centro",
        "Está sobre o anel, na metade da espessura",
        "Não existe, porque o anel é vazio no meio",
        "Está no centro do anel, onde não há material",
      ],
      correct: 3,
      explanation: `O anel tem centro de simetria (e infinitos eixos de simetria), então o centroide é o centro geométrico, um ponto sem material. O centroide é uma média e não precisa pertencer à figura. A distância 4R/(3π) é a do semicírculo.`,
    },
    {
      id: "centroide-q6",
      kind: "num",
      nivel: 3,
      prompt: `Uma placa quadrada de 20 cm de lado tem um furo circular de 8 cm de diâmetro, com centro em (14; 10) cm (origem no canto inferior esquerdo). Qual o x_C da placa furada?`,
      answer: 9.4251,
      tolerance: 0.01,
      unit: "cm",
      explanation: `Placa: A₁ = 400 cm², x₁ = 10. Furo: A₂ = −π·4² = −50,27 cm², x₂ = 14. x_C = (400·10 − 50,27·14)/(400 − 50,27) = 3296,3/349,73 = 9,43 cm. O furo está à direita do centro, então o centroide vai para a esquerda de 10. Somar a área do furo daria 10,45 (lado errado) e a média simples dos centros daria 12.`,
    },
    {
      id: "centroide-q8",
      kind: "num",
      nivel: 3,
      prompt: "Um quarto de círculo de raio 30 cm ocupa o 1º quadrante, com o centro na origem. Qual é o x_C?",
      answer: 12.7324,
      alternativas: ["40/π", "60/π", "20/π", "15"],
      unit: "cm",
      tolerance: 0.005,
      explanation:
        "x_C = 4R/(3π) = 120/(3π) = 40/π cm (≈ 12,7 cm). A distância do centroide a cada lado reto é a mesma do semicírculo ao diâmetro: juntar dois quartos espelhados não muda essa coordenada. Por simetria, y_C = x_C. A metade do raio, 15 cm, esquece que a figura é mais estreita longe do centro, e 60/π cm é o centroide do arco, só a linha.",
    },
    {
      id: "centroide-q9",
      kind: "num",
      nivel: 4,
      prompt: "Uma régua de 20 cm tem a metade esquerda de aço (7,85 g/cm³) e a direita de alumínio (2,70 g/cm³), com a mesma seção. A que distância da ponta de aço fica o centro de MASSA?",
      answer: 7.56,
      unit: "cm",
      tolerance: 0.005,
      explanation:
        "Pesos proporcionais às densidades: (7,85 × 5 + 2,70 × 15)/(7,85 + 2,70) = 7,56 cm. O centroide continua no meio, em 10 cm. Centroide é da forma; centro de massa é do material. Eles só coincidem numa peça homogênea.",
    },
    {
      id: "centroide-q10",
      kind: "mcq",
      nivel: 4,
      prompt: "Fura-se uma chapa homogênea num ponto qualquer, longe do centroide. Para onde vai o centroide da chapa furada?",
      options: [
        "Para perto do furo, sobre a mesma reta",
        "Para o lado oposto ao furo, sobre a reta que passa pelo centro do furo e pelo centroide antigo",
        "Para o meio do segmento entre o furo e o centroide antigo",
        "Não muda, se o furo for pequeno",
      ],
      correct: 1,
      explanation:
        "A chapa cheia é a furada mais a rodela retirada, e o centroide da cheia fica entre os dois, na reta que os liga. Se o antigo está entre o furo e o novo, o novo está do lado oposto. Num furo pequeno a mudança é pequena, mas existe.",
    },
    {
      id: "centroide-q11",
      kind: "num",
      nivel: 5,
      prompt: "De uma placa quadrada de 20 cm de lado corta-se um quadrado de lado a, num canto. Para que valor de a o centroide do que sobra cai exatamente no canto interno do recorte?",
      answer: 12.3607,
      alternativas: ["10(√5 − 1)", "10(3 − √5)", "10√2", "10"],
      unit: "cm",
      tolerance: 0.005,
      explanation:
        "Com lado 1 e origem no canto oposto ao corte: (½ − a²(1 − a/2))/(1 − a²) = 1 − a. Isso vira a³ − 2a + 1 = 0, ou (a − 1)(a² + a − 1) = 0, e a = (√5 − 1)/2. Em 20 cm, a = 10(√5 − 1) cm (≈ 12,4 cm): a razão áurea. Com um corte maior que esse, o centroide sai da peça. 10(3 − √5) cm é o que sobra do lado, não o corte.",
    },
    {
      id: "centroide-q12",
      kind: "num",
      nivel: 5,
      prompt: "Uma chapa homogênea é um retângulo de largura 20 cm sobre um semicírculo de raio 10 cm, como um joão-bobo. Qual é a maior altura do retângulo para que o centroide não passe da linha que separa os dois?",
      answer: 8.16497,
      alternativas: ["10√6/3", "80/(3π)", "5π/2", "10√3/3"],
      unit: "cm",
      tolerance: 0.005,
      explanation:
        "Momentos estáticos em relação à linha de separação: o retângulo dá 20h·(h/2) = 10h², e o semicírculo, (π·10²/2)·40/(3π) = 2000/3. Igualando, h² = 200/3 e h = 10√6/3 cm (≈ 8,2 cm). Igualar só as áreas dá 5π/2, e só as distâncias, 80/(3π): o que se equilibra é área × distância. Com o centroide abaixo dessa linha, que contém o centro do arco, a peça volta sozinha quando é inclinada.",
    },
  ],
  problemIds: ["estatica-centroide-composto", "estatica-cg-aeronave", "estatica-forca-comporta", "estatica-centroide-poligono", "estatica-centroide-figuras"],
};
