import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "equilibrio-corpo-rigido",
  title: "Equilíbrio de corpo rígido",
  summary: "Um corpo rígido está em equilíbrio quando a resultante das forças e o momento resultante são nulos; em 2D isso dá três equações para achar as reações de apoio.",
  objectives: [
    "Identificar as reações de cada tipo de apoio (rolete, pino, engaste, cabo) e desenhá-las no DCL",
    "Substituir cargas distribuídas por forças concentradas equivalentes",
    "Calcular reações de apoio com ΣFx = 0, ΣFy = 0 e ΣM = 0, escolhendo o ponto de momento que elimina incógnitas",
    "Reconhecer membros de duas forças e usar a direção conhecida da força neles",
    "Classificar uma estrutura plana como isostática, hiperestática ou hipostática/mal vinculada",
    "Traçar o diagrama de momento fletor de uma viga biapoiada com cargas pontuais",
  ],
  prerequisites: ["equilibrio-particula", "momento"],
  antes: [
    { tema: "Equilíbrio de uma partícula", lembrete: "ΣFx = 0 e ΣFy = 0. No corpo que pode girar entra mais uma equação, ΣM = 0." },
    { tema: "Momento", lembrete: "M = força × braço, com o braço medido na perpendicular. Força que passa pelo ponto não dá momento." },
    { tema: "Diagrama de corpo livre", lembrete: "Desenhe o corpo solto e troque cada apoio pela força que ele faz." },
    { tema: "Área de retângulo e de triângulo", lembrete: "b·h e b·h/2. A área do diagrama dá a força de uma carga distribuída." },
  ],
  hook: {
    question: `Uma tábua de 4 m está apoiada em dois cavaletes: A na extremidade esquerda (x = 0) e B em x = 3 m. Uma pessoa de 600 N fica de pé na ponta livre, em x = 4 m (despreze o peso da tábua). Quanto cada cavalete sustenta? Algum deles poderia **puxar a tábua para baixo**?`,
    answer: `Somando momentos em A: R_B·3 − 600·4 = 0 ⇒ **R_B = 800 N**, mais que o peso da pessoa. Da soma vertical: R_A = 600 − 800 = **−200 N**. O sinal negativo diz que A precisaria puxar a tábua para baixo; um cavalete simples não puxa, então a tábua gira em torno de B e a pessoa cai.

> Reação negativa não é erro de conta: é informação física. Por isso apoios de balanço são ancorados ou recebem contrapeso.`,
  },
  sections: [
    {
      title: "Equações de equilíbrio do corpo rígido",
      body: `Um **corpo rígido** não se deforma, mas pode transladar **e girar**. Por isso não basta ΣF = 0: é preciso também momento resultante nulo em relação a qualquer ponto.

$$ \\sum \\mathbf F = 0 \\qquad \\sum M_O = 0

Em 2D (forças no plano xy) isso dá **três** equações escalares independentes:

$$ \\sum F_x = 0 \\qquad \\sum F_y = 0 \\qquad \\sum M_O = 0

Logo, um corpo plano admite no máximo **três incógnitas** só com a estática. Em 3D são seis equações (três de força e três de momento).

Formas alternativas válidas em 2D: ΣFx = 0, ΣM_A = 0, ΣM_B = 0 (desde que AB não seja perpendicular a x), ou ΣM_A = ΣM_B = ΣM_C = 0 com A, B, C não colineares.

> Uma quarta equação (ex.: ΣM em outro ponto) não traz informação nova, mas serve para **verificar** a resposta.`,
    },
    {
      title: "Apoios e reações",
      body: `Regra geral: **se o apoio impede uma translação, surge uma força nessa direção; se impede rotação, surge um momento.**

- **Rolete / superfície lisa / patim:** 1 incógnita — força perpendicular à superfície de apoio.
- **Cabo ou haste articulada:** 1 incógnita — força ao longo do cabo (cabo só traciona).
- **Pino (articulação fixa):** 2 incógnitas — Ax e Ay (ou módulo e direção).
- **Engaste (apoio fixo):** 3 incógnitas — Ax, Ay e o momento M_A.

No DCL, substitua cada apoio pelas suas reações, com sentidos arbitrados. Inclua o peso do corpo no centro de gravidade e todas as cargas aplicadas.

> Esquecer a componente horizontal do pino (Ax) é comum. Ela costuma valer zero quando só há cargas verticais, mas precisa aparecer no DCL e ser determinada por ΣFx = 0.`,
      pausa: { pergunta: "Um rolete apoia a ponta de uma viga sobre uma rampa de 20°. Para onde aponta a reação dele?", resposta: "Perpendicular à rampa, a 20° da vertical. O rolete desliza ao longo da superfície, então só empurra na direção que ela impede. A reação só é vertical quando a superfície é horizontal." },
    },
    {
      title: "Cargas distribuídas",
      body: `Cargas como peso próprio, neve ou pressão de água são distribuídas: w(x), em N/m. Para as **reações**, substitua a carga pela força resultante equivalente:

$$ F_R = \\text{área sob } w(x), \\quad \\text{atuando no centroide dessa área}

- **Uniforme** w em comprimento L: F_R = w·L, no meio do trecho.
- **Triangular** de 0 a w em L: F_R = w·L/2, a L/3 do lado de maior intensidade.
- Trapézio: divida em retângulo + triângulo.

Essa substituição vale para o equilíbrio externo do corpo inteiro. Para esforços internos (momento fletor numa seção), a carga deve ser recortada até a seção e só depois substituída.

> Unidades: w em kN/m vezes L em m dá kN. Trocar w·L por w é um erro de unidade que a análise dimensional pega.`,
      pausa: { pergunta: "Uma carga triangular vai de 0, na ponta esquerda, a 6 kN/m, na direita, em 3 m de viga. Qual é a resultante, e perto de que lado ela fica?", resposta: "9 kN, a área do triângulo: 3 × 6/2. Fica a 1 m da direita, L/3 do lado mais carregado, porque é lá que a carga se concentra." },
    },
    {
      title: "Estratégia de solução",
      body: `1. **DCL** completo: corpo isolado, reações, cargas, cotas e eixos.
2. Conte incógnitas: em 2D, se forem 3, o problema é resolvível.
3. **Some momentos num ponto por onde passam duas incógnitas** (tipicamente o pino): sobra uma equação com uma incógnita.
4. Use ΣFx = 0 e ΣFy = 0 para as restantes.
5. **Verifique** com ΣM em outro ponto.

**Membro de duas forças:** se um corpo (sem peso) recebe forças em apenas dois pontos, essas forças são iguais, opostas e **colineares**, ao longo da reta que une os pontos. Isso reduz duas incógnitas a uma (o módulo). Barras de treliça e escoras articuladas nas pontas são exemplos.

**Membro de três forças:** se está em equilíbrio sob três forças não paralelas, elas são concorrentes em um ponto.`,
      pausa: { pergunta: "Por que somar momentos no pino, e não no meio da viga?", resposta: "Porque as duas reações do pino passam por ele e somem da equação: sobra só a do outro apoio. No meio da viga a conta também vale, mas aparecem todas as reações de uma vez." },
    },
    {
      title: "Estaticidade e vinculação",
      body: `Compare o número r de reações incógnitas com as equações disponíveis (3 em 2D):

- **r < 3:** hipostática — o corpo é mecanismo, pode se mover.
- **r = 3 e bem vinculada:** **isostática** — reações determinadas só pela estática.
- **r > 3:** **hiperestática** — sobram incógnitas; é preciso considerar deformações (Resistência dos Materiais).

Contar não basta. A vinculação é **imprópria** quando:

- todas as reações são **paralelas** (ex.: três roletes verticais não resistem a carga horizontal);
- todas as reações são **concorrentes** num ponto (não resistem a momento em torno dele).

Nesses casos o sistema de equações é singular, mesmo com r ≥ 3.

> Viga biapoiada clássica (pino + rolete) e viga em balanço (engaste) são isostáticas. Viga com dois pinos é hiperestática.`,
    },
    {
      title: "Momento fletor em vigas",
      body: `Cortando a viga numa seção x e aplicando equilíbrio ao trecho da esquerda, surge o **momento fletor interno** M(x). Convenção usual: M positivo quando a viga fica côncava para cima (tracionada embaixo).

Viga biapoiada (pino em A, x = 0; rolete em B, x = L) com cargas pontuais P_i para baixo em a_i:

$$ M(x) = R_A\\,x - \\sum P_i\\,(x - a_i) \\quad (\\text{somando só cargas com } a_i < x)

Características do diagrama:

- M = 0 nos apoios A e B (pino e rolete não transmitem momento).
- Entre cargas pontuais o diagrama é **linear**; sob cada carga há um "bico".
- Com só cargas pontuais, o **máximo ocorre sob uma das cargas**.
- Com carga uniforme w, o diagrama vira parábola; o máximo fica onde o esforço cortante é zero (para w sozinha: wL²/8 no meio).`,
    },
  ],
  workedExamples: [
    {
      statement: `Uma viga biapoiada de 6 m tem pino em A (x = 0) e rolete em B (x = 6 m). Atuam P₁ = 10 kN em x = 2 m e P₂ = 5 kN em x = 4,5 m, ambas para baixo. Despreze o peso da viga. Determine as reações e o momento fletor máximo.`,
      steps: [
        `**DCL da viga:** em A, Ax (horizontal) e R_A (vertical para cima); em B, R_B vertical para cima; setas de 10 kN em x = 2 m e 5 kN em x = 4,5 m, para baixo. São 3 incógnitas: isostática.`,
        `ΣFx = 0: Ax = 0 (não há carga horizontal).`,
        `ΣM_A = 0 (elimina Ax e R_A), anti-horário positivo: R_B·6 − 10·2 − 5·4,5 = 0 ⇒ R_B = 42,5/6 = 7,083 kN.`,
        `ΣFy = 0: R_A + 7,083 − 10 − 5 = 0 ⇒ R_A = 7,917 kN.`,
        `Verificação com ΣM_B = 0: −R_A·6 + 10·4 + 5·1,5 = 0 ⇒ R_A = 47,5/6 = 7,917 kN. Confere.`,
        `Momento sob P₁: M(2) = 7,917·2 = 15,83 kN·m.`,
        `Momento sob P₂: M(4,5) = 7,917·4,5 − 10·2,5 = 10,63 kN·m (ou, pela direita, R_B·1,5 = 10,63 kN·m).`,
        `Com só cargas pontuais o máximo está sob uma carga: M_máx = 15,83 kN·m em x = 2 m.`,
      ],
      answer: `Ax = 0, R_A ≈ 7,92 kN, R_B ≈ 7,08 kN; M_máx ≈ 15,8 kN·m sob P₁.`,
      porque: { pergunta: "Por que R_A saiu maior que R_B?", resposta: "Porque a carga maior, de 10 kN, está mais perto de A, e quem está mais perto segura mais. Se as duas cargas estivessem no meio do vão, cada apoio ficaria com 7,5 kN." },
    },
    {
      statement: `Uma viga em balanço de 3 m está engastada na parede em A (x = 0). Ela recebe carga uniforme w = 2 kN/m em todo o comprimento e uma força concentrada de 4 kN para baixo na extremidade livre. Determine as reações no engaste.`,
      steps: [
        `**DCL da viga:** em A, Ax, Ay (para cima) e o momento M_A (arbitrado anti-horário); carga distribuída de 2 kN/m; seta de 4 kN em x = 3 m.`,
        `Resultante da distribuída: F = w·L = 2·3 = 6 kN, aplicada no meio, x = 1,5 m.`,
        `ΣFx = 0: Ax = 0.`,
        `ΣFy = 0: Ay − 6 − 4 = 0 ⇒ Ay = 10 kN.`,
        `ΣM_A = 0: M_A − 6·1,5 − 4·3 = 0 ⇒ M_A = 9 + 12 = 21 kN·m.`,
        `M_A saiu positivo, então o sentido arbitrado (anti-horário) está certo: a parede impede a viga de girar para baixo.`,
      ],
      answer: `Ax = 0, Ay = 10 kN (para cima), M_A = 21 kN·m (anti-horário).`,
      porque: { pergunta: "Por que o engaste precisa de um momento, e a viga biapoiada não?", resposta: "Porque o engaste segura a viga sozinho. As cargas a girariam para baixo em torno de A, e uma força em A não impede isso: o braço dela é zero. Na biapoiada, o segundo apoio faz esse serviço." },
    },
  ],
  simulation: {
    id: "viga-biapoiada",
    prompt: `Antes de mexer: com uma única carga P bem perto de A, qual reação fica maior, R_A ou R_B? Onde estará o momento fletor máximo? E se a carga ficar exatamente sobre o apoio B, qual será o momento fletor na viga? Anote, teste na simulação e explique cada resultado com ΣM_A = 0.`,
  },
  historia: {
    marcos: [
      { quando: "Século III a.C.", titulo: "O peso num ponto só", texto: "Arquimedes mostra que os pesos espalhados numa alavanca agem como se estivessem todos no centro de gravidade. Foi essa troca que tornou o corpo rígido tratável: milhões de pesos viram uma seta só no diagrama de corpo livre." },
      { quando: "1687", titulo: "Duas condições, não uma", texto: "No ano em que Newton publica as leis do movimento, Pierre Varignon apresenta o seu projeto de uma nova mecânica, com o teorema dos momentos. Juntas, as duas peças dão as condições deste tópico: soma das forças igual a zero, para não sair do lugar, e soma dos momentos igual a zero, para não girar." },
      { quando: "1765", titulo: "Euler e o corpo que não se deforma", texto: "Leonhard Euler publica *Theoria motus corporum solidorum seu rigidorum*, sobre o movimento dos corpos sólidos ou *rígidos*. Rígido é um corpo inventado: nenhum é. A invenção vale a pena, porque deixa calcular as reações sem saber de que material a viga é feita." },
      { quando: "1826", titulo: "Navier e o que a rigidez esconde", texto: "Claude-Louis Navier publica um tratado sobre o comportamento elástico das estruturas. Quando há apoios demais, as três equações do equilíbrio não bastam, e é preciso saber quanto a peça cede. É a fronteira entre a isostática, deste tópico, e a hiperestática." },
      { quando: "1887", titulo: "Dois homens e uma ponte", texto: "Para explicar a ponte Forth, na Escócia, os engenheiros sentam dois homens de braços abertos, com escoras, e penduram entre eles o engenheiro japonês Kaichi Watanabe. A foto é um diagrama de corpo livre com gente: braços puxam, escoras empurram, e os contrapesos impedem o giro." },
      { quando: "1940", titulo: "Equilíbrio não basta", texto: "A ponte de Tacoma Narrows, nos Estados Unidos, cai com o vento por instabilidade aeroelástica. As contas estáticas estavam certas. O equilíbrio é necessário, mas não garante nada quando a estrutura começa a oscilar." },
    ],
    alegorias: [
      { titulo: "O segurança na porta", texto: "Um apoio só faz força no sentido em que proíbe o movimento, como um segurança que só barra quem tenta entrar. O rolete proíbe descer: uma reação, vertical. O pino proíbe andar para os lados e descer: duas. O engaste proíbe isso e ainda o giro: duas forças e um momento.", ondeFalha: "o segurança decide quando agir. O apoio reage com exatamente o que falta para o equilíbrio, nem mais nem menos, e a força dele muda sozinha quando a carga muda de lugar." },
      { titulo: "Carregar a escada em dupla", texto: "Duas pessoas carregam uma escada, uma em cada ponta: metade do peso para cada uma. Pendure um balde perto da pessoa da frente, e ela sente quase todo o balde. É a viga biapoiada: a soma das reações dá a carga total, e o momento diz como ela se divide.", ondeFalha: "as pessoas se ajustam, cedem e trocam de mão. Na viga ideal nada cede. E, com três pessoas na mesma escada, já não dá para saber quanto cada uma carrega só com as equações do equilíbrio." },
    ],
  },
  mindmap: {
    label: "Equilíbrio corpo rígido",
    note: "Forças e momentos resultantes nulos.",
    children: [
      {
        label: "3 equações em 2D",
        note: "ΣFx = 0, ΣFy = 0, ΣM = 0.",
        children: [{ label: "ΣM no pino", note: "Elimine duas incógnitas de uma vez." }],
      },
      {
        label: "Apoios",
        note: "Impede translação gera força; impede rotação gera momento.",
        children: [
          { label: "Rolete: 1 reação", note: "Perpendicular à superfície." },
          { label: "Pino: 2 reações", note: "Ax e Ay." },
          { label: "Engaste: 3 reações", note: "Ax, Ay e M_A." },
        ],
      },
      {
        label: "Cargas distribuídas",
        note: "Área sob w(x) aplicada no centroide.",
      },
      {
        label: "Estaticidade",
        note: "Compare reações com equações e cheque a vinculação.",
        children: [
          { label: "Isostática: r = 3", note: "Resolvível só pela estática." },
          { label: "Vínculo impróprio", note: "Reações paralelas ou concorrentes." },
        ],
      },
      {
        label: "Momento fletor",
        note: "Zero nos apoios, linear entre cargas pontuais.",
      },
    ],
  },
  commonMistakes: [
    "Esquecer a componente horizontal do pino ou o momento do engaste no DCL.",
    "Somar momentos num ponto qualquer e ficar com várias incógnitas na mesma equação, em vez de escolher o pino.",
    "Usar a distância até a ponta da carga distribuída em vez do centroide, ou usar w em vez de w·L.",
    "Trocar R_A e R_B: a reação maior fica no apoio mais próximo da carga.",
    "Descartar uma reação negativa como erro de conta, quando ela indica que o apoio teria de puxar.",
  ],
  curiosities: [
    "Em 1887 os engenheiros da ponte Forth, na Escócia, fizeram uma demonstração viva do princípio do balanço: dois homens sentados com braços estendidos e escoras sustentavam, ao centro, o engenheiro japonês Kaichi Watanabe; a foto é usada até hoje para explicar a ponte.",
    "A ponte de Tacoma Narrows (EUA) caiu em 1940 por instabilidade aeroelástica causada pelo vento — um fenômeno dinâmico. Uma análise estática correta não basta quando há oscilação: equilíbrio estático é condição necessária, não suficiente.",
    "A ponte Rio–Niterói, inaugurada em 1974, tem cerca de 13 km; seu vão central de 300 m em viga contínua de aço está entre os maiores do mundo para pontes desse tipo.",
  ],
  applications: [
    {
      title: "Pontes e passarelas biapoiadas",
      text: `Vigas pré-moldadas de viadutos são frequentemente apoiadas em aparelhos de apoio de neoprene que permitem dilatação, comportando-se como pino + rolete. As reações calculadas por ΣM e ΣF dimensionam pilares e fundações; o momento fletor máximo dimensiona a viga.`,
    },
    {
      title: "Coberturas e marquises em balanço",
      text: `Marquises são vigas engastadas: todo o peso próprio, a água e eventuais cargas acidentais geram um momento no engaste igual à soma de força × braço. Desabamentos de marquises costumam estar ligados à corrosão da armadura justamente nessa região de momento máximo.`,
    },
    {
      title: "Lança de guindaste",
      text: `A lança de um guindaste é articulada na base (pino) e sustentada por cabos ou cilindros hidráulicos que funcionam como membros de duas forças. Com o DCL da lança e ΣM no pino, obtém-se a força no cilindro para cada carga e ângulo de operação.`,
    },
  ],
  quiz: [
    {
      id: "equilibrio-corpo-rigido-q1",
      kind: "mcq",
      nivel: 1,
      prompt: `Quantas componentes de reação um **pino** (articulação fixa) introduz num problema plano?`,
      options: ["1", "2", "3", "0"],
      correct: 1,
      explanation: `O pino impede translação em x e em y, mas deixa girar: Ax e Ay, duas incógnitas. 1 é o rolete (só impede a translação perpendicular à superfície). 3 é o engaste, que também impede rotação e gera momento.`,
    },
    {
      id: "equilibrio-corpo-rigido-q6",
      kind: "num",
      nivel: 1,
      prompt: `Uma viga em balanço de 2 m, engastada em A, recebe 500 N para baixo na extremidade livre. Qual o módulo do momento de reação no engaste?`,
      answer: 1000,
      tolerance: 0.01,
      unit: "N·m",
      explanation: `ΣM_A = 0: M_A − 500·2 = 0 ⇒ M_A = 1000 N·m (anti-horário, se a viga sai para a direita). Quem responde 500 N·m usa metade do braço, confundindo com carga distribuída; quem responde 0 esquece que o engaste resiste a rotação.`,
    },
    {
      id: "equilibrio-corpo-rigido-q2",
      kind: "num",
      nivel: 2,
      prompt: `Viga biapoiada de 5 m (pino em A, rolete em B). Uma carga de 20 kN atua a 2 m de A. Qual a reação **em B**?`,
      answer: 8,
      tolerance: 0.01,
      unit: "kN",
      explanation: `ΣM_A = 0: R_B·5 − 20·2 = 0 ⇒ R_B = 8 kN; R_A = 12 kN. Responder 12 kN é trocar as reações (a maior fica no apoio mais próximo da carga, A). Responder 10 kN é dividir igualmente sem calcular momento.`,
    },
    {
      id: "equilibrio-corpo-rigido-q3",
      kind: "num",
      nivel: 2,
      prompt: `Uma viga biapoiada de 8 m recebe carga uniformemente distribuída w = 3 kN/m em todo o vão. Qual a reação **em A**?`,
      answer: 12,
      tolerance: 0.01,
      unit: "kN",
      explanation: `Resultante: w·L = 24 kN no meio (x = 4 m). Por simetria (ou ΣM_B = 0: R_A·8 = 24·4), R_A = 12 kN. Responder 1,5 kN é dividir w por 2 sem multiplicar pelo comprimento; 24 kN é atribuir toda a carga a um apoio.`,
    },
    {
      id: "equilibrio-corpo-rigido-q5",
      kind: "mcq",
      nivel: 2,
      prompt: `Uma viga plana é apoiada por **dois pinos**, um em cada extremidade. Ela é:`,
      options: [
        "Isostática",
        "Hipostática",
        "Hiperestática (4 incógnitas, 3 equações)",
        "Impossível de estar em equilíbrio",
      ],
      correct: 2,
      explanation: `Cada pino tem 2 reações: 4 incógnitas contra 3 equações. A estática determina as verticais, mas não como Ax e Bx se dividem; isso depende da deformação da viga. Hipostática seria com menos de 3 reações. Ela está em equilíbrio, só não é determinável pela estática.`,
    },
    {
      id: "equilibrio-corpo-rigido-q4",
      kind: "mcq",
      nivel: 3,
      prompt: `Uma barra tem pino em A (reações Ax, Ay) e é sustentada por um cabo em B com tração T desconhecida. Qual equação dá T diretamente, numa só incógnita?`,
      options: ["ΣM_A = 0", "ΣFy = 0", "ΣFx = 0", "ΣM_B = 0"],
      correct: 0,
      explanation: `Ax e Ay passam por A e têm momento zero em relação a A, então ΣM_A = 0 envolve só T e as cargas conhecidas. ΣFx e ΣFy misturam T com Ax ou Ay. ΣM_B elimina T e deixa as reações do pino, o oposto do que se quer.`,
    },
    {
      id: "equilibrio-corpo-rigido-q7",
      kind: "num",
      nivel: 3,
      prompt: `Uma viga tem apoio de pino em A (x = 0) e rolete em B (x = 4 m), com balanço até x = 5 m. Uma carga de 1000 N para baixo atua em x = 5 m. Qual a reação vertical em A, **com sinal** (para cima positivo)?`,
      answer: -250,
      tolerance: 0.01,
      unit: "N",
      explanation: `ΣM_A = 0: R_B·4 − 1000·5 = 0 ⇒ R_B = 1250 N. ΣFy = 0: R_A = 1000 − 1250 = −250 N, ou seja, A puxa a viga para baixo. Responder +250 N é ignorar o sinal; responder 1250 N é confundir os apoios; responder 500 N é dividir a carga igualmente.`,
    },
    {
      id: "equilibrio-corpo-rigido-q8",
      kind: "num",
      nivel: 3,
      prompt: "Uma viga tem carga trapezoidal: 2 kN/m em A, crescendo até 6 kN/m em B, a 3 m de A. A que distância de A age a resultante?",
      answer: 1.75,
      unit: "m",
      tolerance: 0.003,
      explanation:
        "Separe em um retângulo, 2 × 3 = 6 kN a 1,5 m, e um triângulo, 4 × 3/2 = 6 kN a 2 m de A. Resultante 12 kN em (6 × 1,5 + 6 × 2)/12 = 1,75 m. Ela fica do lado da carga maior, e nunca no meio.",
    },
    {
      id: "equilibrio-corpo-rigido-q9",
      kind: "num",
      nivel: 4,
      prompt: "Uma barra horizontal de 4 m tem pino em A, na parede, e carga de 1200 N no meio. Um cabo liga a ponta livre a um ponto da parede 3 m acima de A. Qual é o módulo da reação no pino?",
      answer: 1000,
      unit: "N",
      tolerance: 0.003,
      explanation:
        "ΣM_A = 0: o cabo faz sen θ = 3/5, e T × 0,6 × 4 = 1200 × 2, então T = 1000 N. No pino: A_x = 1000 × 0,8 = 800 N e A_y = 1200 − 600 = 600 N. Módulo: √(800² + 600²) = 1000 N. Quem esquece A_x responde 600: o cabo empurra a barra contra a parede.",
    },
    {
      id: "equilibrio-corpo-rigido-q10",
      kind: "num",
      nivel: 4,
      prompt: "Uma viga biapoiada de 6 m recebe 2 kN/m em todo o vão e 6 kN a 2 m de A. Qual é o maior momento fletor?",
      answer: 16,
      unit: "kN·m",
      tolerance: 0.003,
      explanation:
        "R_A = 6 + 4 = 10 kN. A força cortante é 10 − 2x até x = 2 e cai 6 kN ali: passa de +6 a 0. O momento é máximo onde a cortante troca de sinal, em x = 2 m: M = 10·2 − 2·2·1 = 16 kN·m. No meio do vão, onde muita gente olha primeiro, são só 15 kN·m.",
    },
    {
      id: "equilibrio-corpo-rigido-q11",
      kind: "num",
      nivel: 5,
      prompt: "Uma caixa de 600 N, com 1,0 m de base e 2,0 m de altura, está num chão com coeficiente de atrito 0,40. Uma força horizontal P é aplicada a 1,5 m do chão. Qual é o menor P que tira a caixa do repouso?",
      answer: 200,
      unit: "N",
      tolerance: 0.003,
      explanation:
        "Há dois jeitos de sair do repouso. Escorregar: P = 0,40 × 600 = 240 N. Tombar em torno da quina: P × 1,5 = 600 × 0,5, P = 200 N. Acontece o que pede menos força: ela tomba com 200 N. Empurrada abaixo de 1,25 m, ela escorregaria antes.",
    },
    {
      id: "equilibrio-corpo-rigido-q12",
      kind: "mcq",
      nivel: 5,
      prompt: "Uma viga tem pino em A e um rolete inclinado em B, montado de um jeito que a reação dele aponta exatamente para A. São 3 reações e 3 equações. A viga:",
      options: [
        "é estável, mas só para cargas verticais",
        "é isostática, porque 3 incógnitas pedem 3 equações",
        "é hiperestática, porque o rolete inclinado conta como dois",
        "é instável: as três reações passam por A, e nenhuma resiste a um momento em torno de A",
      ],
      correct: 3,
      explanation:
        "Contar incógnitas não basta. ΣM_A não tem nenhuma reação: qualquer carga com momento em torno de A gira a viga até a geometria mudar. Nas equações isso aparece como um sistema sem solução. É a vinculação imprópria por reações concorrentes.",
    },
  ],
  problemIds: ["estatica-reacoes-viga", "estatica-momento-fletor-max", "estatica-engaste", "estatica-carga-trapezoidal", "estatica-estaticidade", "estatica-viga-balanco", "estatica-esforcos-secao"],
};
