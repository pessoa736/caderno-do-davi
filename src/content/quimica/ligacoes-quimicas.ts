import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "ligacoes-quimicas",
  title: "Ligações Químicas e Geometria Molecular",
  summary:
    "Como a diferença de eletronegatividade, as estruturas de Lewis e a repulsão entre pares de elétrons determinam o tipo de ligação, a forma e a polaridade das moléculas.",
  objectives: [
    "Classificar uma ligação como covalente apolar, covalente polar ou iônica a partir da diferença de eletronegatividade, reconhecendo os limites da classificação.",
    "Desenhar estruturas de Lewis e calcular cargas formais.",
    "Prever a geometria molecular e os ângulos aproximados pelo modelo VSEPR.",
    "Determinar se uma molécula é polar somando vetorialmente os dipolos de ligação.",
    "Atribuir hibridização (sp, sp², sp³) e contar ligações σ e π.",
    "Explicar diferenças de ponto de ebulição usando forças intermoleculares.",
  ],
  prerequisites: ["estrutura-atomica"],
  antes: [
    { tema: "Elétrons de valência", lembrete: "São os da última camada, e nos grupos 13 a 18 saem do último algarismo do grupo: C tem 4, N 5, O 6, Cl 7." },
    { tema: "Regra do octeto", lembrete: "Muitos átomos ficam estáveis com 8 elétrons na última camada; o H, com 2." },
    { tema: "Vetores se somam", lembrete: "Duas setas iguais e opostas se cancelam. É assim que os dipolos das ligações se somam na molécula." },
  ],
  hook: {
    question:
      "CO₂ e H₂O têm três átomos cada, e as ligações C=O e O–H são bastante polares. Qual das duas moléculas é polar: as duas, só uma ou nenhuma?",
    answer:
      "Só a **H₂O**. O CO₂ é linear (O=C=O, 180°): os dois dipolos de ligação têm o mesmo módulo e sentidos opostos, e a soma vetorial é zero. A água é angular (≈ 104,5°) por causa dos dois pares de elétrons não ligantes no O; os dipolos não se cancelam e o momento de dipolo resultante é de cerca de 1,85 D. Ligações polares não garantem molécula polar: a geometria decide.",
  },
  sections: [
    {
      title: "Por que os átomos se ligam",
      body: `Uma ligação se forma quando o arranjo ligado tem energia menor que os átomos separados. Três modelos limite:

- **Iônica:** transferência de elétrons e atração eletrostática entre íons em um retículo cristalino. A estabilidade vem da **energia reticular** (≈ 787 kJ/mol para o NaCl), que compensa o custo de ionizar o Na e supera com folga a energia liberada pela afinidade eletrônica do Cl (ciclo de Born–Haber).
- **Covalente:** compartilhamento de pares de elétrons entre núcleos; há uma distância de equilíbrio onde atração e repulsão se balanceiam (comprimento de ligação).
- **Metálica:** cátions em um "mar" de elétrons deslocalizados, o que explica condutividade e ductilidade.

Ligações reais ficam entre esses extremos. A grandeza que posiciona uma ligação nesse espectro é a eletronegatividade.`,
    },
    {
      title: "Eletronegatividade: um contínuo",
      body: `Eletronegatividade (χ) é a tendência de um átomo atrair o par de elétrons de uma ligação. Na escala de Pauling: F 3,98; O 3,44; N 3,04; Cl 3,16; C 2,55; H 2,20; Na 0,93.

Classificação usual pela diferença Δχ:

- Δχ < 0,4: covalente apolar (C–H: 0,35)
- 0,4 ≤ Δχ ≤ 1,7: covalente polar (H–Cl: 0,96)
- Δχ > 1,7: predominantemente iônica (Na–Cl: 2,23)

> Os cortes são convenções, não leis. O caráter iônico cresce de forma contínua com Δχ. O HF tem Δχ = 1,78, mas é uma substância molecular (líquido que ferve a 19,5 °C), não um sólido iônico. Já compostos com metais e Δχ < 1,7, como o AlCl₃, mostram comportamento intermediário.

A ligação polar tem cargas parciais δ+ e δ− e um momento de dipolo μ = q·d, medido em debye (D).`,
      pausa: { pergunta: "Qual ligação é mais polar: O–H (3,44 e 2,20) ou N–H (3,04 e 2,20)?", resposta: "O–H: a diferença é 1,24, contra 0,84 do N–H. Quanto maior a diferença, mais o par de elétrons fica de um lado só." },
    },
    {
      title: "Estruturas de Lewis e carga formal",
      body: `Roteiro para moléculas simples:

1. Some os elétrons de valência (some 1 por carga negativa, subtraia 1 por carga positiva).
2. Coloque o átomo menos eletronegativo no centro (H nunca é central) e ligue os demais por ligações simples.
3. Complete os octetos dos átomos externos e coloque os elétrons restantes no átomo central.
4. Se o central ficar sem octeto, converta pares não ligantes vizinhos em ligações múltiplas.

A **carga formal** escolhe entre estruturas possíveis:

$$ \\text{CF} = V - L - \\dfrac{B}{2}

(V = elétrons de valência do átomo livre, L = elétrons não ligantes, B = elétrons nas ligações). Prefira a estrutura com cargas formais mais próximas de zero e com carga negativa no átomo mais eletronegativo.

Exceções ao octeto: BF₃ (B com 6 elétrons), radicais como NO (número ímpar) e espécies como SF₆, com mais de 8 elétrons em torno do central.`,
    },
    {
      title: "VSEPR: geometria a partir da repulsão",
      body: `Pares de elétrons em torno do átomo central (ligações e pares livres) se afastam ao máximo. Conte **domínios eletrônicos**: cada ligação, simples ou múltipla, conta 1; cada par livre conta 1.

- 2 domínios: linear, 180° (CO₂)
- 3 domínios: trigonal plana, 120° (BF₃); com 1 par livre, angular (SO₂)
- 4 domínios: tetraédrica, 109,5° (CH₄); com 1 par livre, piramidal trigonal (NH₃, 107°); com 2 pares livres, angular (H₂O, 104,5°)
- 5 domínios: bipirâmide trigonal (PCl₅); 6 domínios: octaédrica (SF₆)

Distinga **geometria eletrônica** (todos os domínios) de **geometria molecular** (só as posições dos átomos). Pares livres ocupam mais espaço que pares ligantes e comprimem os ângulos, por isso 109,5° → 107° → 104,5° de CH₄ para H₂O.`,
      pausa: { pergunta: "NH₃ e BF₃ têm três ligações cada. Por que um é piramidal e o outro é plano?", resposta: "Porque o N ainda tem um par livre, que ocupa espaço e empurra as ligações: são 4 domínios. O B não tem par livre, fica com 3 domínios, e a forma que mais os afasta é plana, a 120°." },
    },
    {
      title: "Polaridade e forças intermoleculares",
      body: `O momento de dipolo da molécula é a **soma vetorial** dos dipolos de ligação. Moléculas simétricas com ligantes iguais (CO₂, BF₃, CCl₄) são apolares; trocar um ligante quebra a simetria (CHCl₃ é polar).

A polaridade define as forças entre moléculas, que controlam ponto de ebulição e solubilidade:

- **London (dispersão):** presentes em todas; crescem com o número de elétrons e a área de contato.
- **Dipolo–dipolo:** entre moléculas polares.
- **Ligação de hidrogênio:** H ligado a N, O ou F interagindo com um par livre de N, O ou F vizinho; é a mais forte das três.

Exemplo: H₂O (18 g/mol) ferve a 100 °C e H₂S (34 g/mol) a cerca de −60 °C. A água forma ligações de hidrogênio; o H₂S não forma de modo significativo.

> Ferver separa moléculas, não quebra ligações covalentes internas.`,
      pausa: { pergunta: "O CCl₄ tem quatro ligações polares. A molécula é polar?", resposta: "Não. As quatro apontam para os vértices de um tetraedro regular, e os dipolos se cancelam. Se um Cl virar H, como no CHCl₃, a soma deixa de dar zero." },
    },
    {
      title: "Hibridização e ligações σ e π",
      body: `Para descrever as geometrias do VSEPR com orbitais, combinam-se orbitais atômicos do átomo central em **orbitais híbridos** equivalentes:

- 4 domínios → sp³ (109,5°)
- 3 domínios → sp² (120°), sobra 1 orbital p puro
- 2 domínios → sp (180°), sobram 2 orbitais p puros

A sobreposição frontal (no eixo internuclear) forma a ligação **σ**; a sobreposição lateral de orbitais p forma a ligação **π**. Ligação simples = 1σ; dupla = 1σ + 1π; tripla = 1σ + 2π.

Exemplos: no etano (C₂H₆) os C são sp³; no eteno (C₂H₄), sp², molécula plana; no etino (C₂H₂), sp, molécula linear. A ligação π impede a rotação em torno da ligação dupla, o que dá origem à isomeria cis/trans.`,
    },
  ],
  workedExamples: [
    {
      statement:
        "Determine a estrutura de Lewis, as cargas formais, a geometria, o ângulo aproximado, a hibridização do carbono e a polaridade do formaldeído, H₂CO.",
      steps: [
        "Elétrons de valência: C 4 + 2 × H 1 + O 6 = 12 elétrons (6 pares).",
        "Esqueleto: C no centro (H não é central; C é menos eletronegativo que O). Ligações simples C–H, C–H, C–O usam 3 pares; sobram 3 pares.",
        "Os 3 pares restantes vão para o O, que fica com octeto; o C fica com só 6 elétrons.",
        "Converta um par livre do O em ligação: C=O. Agora C e O têm octeto. Estrutura: H₂C=O com 2 pares livres no O.",
        "Cargas formais: C = 4 − 0 − 8/2 = 0; O = 6 − 4 − 4/2 = 0; H = 1 − 0 − 2/2 = 0. Estrutura adequada.",
        "Domínios no C: 3 (duas C–H e uma C=O; a dupla conta 1) e nenhum par livre → trigonal plana, ≈ 120°, C sp².",
        "Polaridade: o dipolo C=O (Δχ = 3,44 − 2,55 = 0,89) não é cancelado pelos dipolos C–H, pequenos e em outra direção → molécula polar.",
      ],
      answer:
        "H₂C=O: trigonal plana, ≈ 120°, C sp² (3 ligações σ e 1 π), todas as cargas formais nulas, molécula polar.",
      porque: { pergunta: "Por que um par livre do O virou a segunda ligação da dupla?", resposta: "Porque o C tinha ficado com 6 elétrons, e faltava um par para o octeto dele. Dividindo mais um par do O, os dois ficam com 8, e as cargas formais dão zero." },
    },
    {
      statement:
        "Classifique pela diferença de eletronegatividade (Pauling) as ligações em NaCl, HCl, CH₄ e HF. Dados: Na 0,93; H 2,20; C 2,55; Cl 3,16; F 3,98.",
      steps: [
        "Na–Cl: Δχ = 3,16 − 0,93 = 2,23 > 1,7 → iônica. De fato, o NaCl é um sólido cristalino que conduz quando fundido.",
        "H–Cl: Δχ = 3,16 − 2,20 = 0,96 → covalente polar.",
        "C–H: Δχ = 2,55 − 2,20 = 0,35 < 0,4 → covalente apolar (praticamente).",
        "H–F: Δχ = 3,98 − 2,20 = 1,78 > 1,7 → o critério diria 'iônica'.",
        "Confronte com o experimento: o HF é molecular (gás à temperatura ambiente, ferve a 19,5 °C) e não forma retículo iônico. A ligação é covalente muito polar.",
      ],
      answer:
        "NaCl iônica (2,23); HCl covalente polar (0,96); C–H covalente apolar (0,35); H–F covalente fortemente polar (1,78), um caso que mostra que o corte em 1,7 é só uma convenção.",
      porque: { pergunta: "Por que o critério de 1,7 errou no HF?", resposta: "Porque o corte é uma convenção, e não uma lei. O caráter iônico cresce aos poucos com Δχ, sem degrau em 1,7. Quem decide é a substância: o HF é formado por moléculas e ferve a 19,5 °C." },
    },
  ],
  simulation: {
    id: "eletronegatividade",
    prompt:
      "Antes de mexer, preveja a classificação de C–O, de H–F e de Na–Cl e anote. Agora selecione cada par e compare. Depois procure um par com Δχ perto de 1,7 e responda: faz sentido uma ligação mudar de 'polar' para 'iônica' quando Δχ passa de 1,69 para 1,71? Explique por que o HF, classificado como iônico pelo número, é uma substância molecular.",
  },
  historia: {
    marcos: [
      { quando: "1857–1858", titulo: "Kekulé dá quatro mãos ao carbono", texto: "August Kekulé publica a ideia de que o carbono faz sempre quatro ligações e pode se ligar a outros carbonos, em cadeia. De repente dava para desenhar a estrutura de uma molécula orgânica, e não só contar os átomos dela. O que era a ligação, ninguém sabia dizer." },
      { quando: "1865", titulo: "O anel do benzeno", texto: "Kekulé propõe para o benzeno um anel de seis carbonos, com ligações simples e duplas alternadas. A figura resolvia a fórmula $\\ce{C6H6}$ e criava outro problema: as seis ligações são iguais, nem simples nem duplas. A saída veio mais de sessenta anos depois, com a ressonância." },
      { quando: "1916", titulo: "Lewis desenha os pontinhos", texto: "Gilbert N. Lewis publica *The Atom and the Molecule* e representa a ligação como um par de elétrons compartilhado. As estruturas de pontos que se usam até hoje são dele. Pela primeira vez a ligação tinha um mecanismo: os dois átomos usam os mesmos elétrons." },
      { quando: "1919", titulo: "A palavra covalente", texto: "Irving Langmuir divulga e amplia a ideia de Lewis e cria o termo *covalência*. Ele também descreve a ligação em que os dois elétrons do par vêm do mesmo átomo, a coordenada, que reaparece no tópico de ácidos e bases de Lewis." },
      { quando: "1927", titulo: "A mecânica quântica entra na química", texto: "Walter Heitler e Fritz London aplicam a equação de Schrödinger à molécula de hidrogênio e mostram por que dois átomos de H ficam mais estáveis juntos. A ligação covalente deixa de ser uma regra de desenho e vira resultado de conta. Costuma ser apontado como o primeiro marco da química quântica." },
      { quando: "1928–1934", titulo: "Pauling e Mulliken medem a atração", texto: "Linus Pauling parte do trabalho de Heitler para descrever moléculas maiores e propõe a ressonância. Entre 1932 e 1934, ele e Robert Mulliken criam, cada um a sua, uma escala de eletronegatividade. A de Pauling é a da tabela deste tópico, com o flúor em 3,98." },
    ],
    alegorias: [
      { titulo: "Cabo de guerra", texto: "O par de elétrons é a corda, e os átomos puxam com forças diferentes. Forças iguais: a corda fica no meio, ligação apolar. Forças pouco diferentes: ela pende para um lado, ligação polar. Diferença enorme: um dos lados leva a corda, ligação iônica.", ondeFalha: "no cabo de guerra alguém ganha e o jogo acaba. Na ligação os dois lados ficam, e é a disputa parada que os mantém juntos. E não há um ponto exato em que polar vira iônica: o caráter muda aos poucos." },
      { titulo: "Balões amarrados", texto: "Amarre balões pelo bico: com 2, eles apontam para lados opostos; com 3, abrem um triângulo; com 4, formam um tetraedro. Ninguém mandou: cada um só quer espaço. É o VSEPR, em que os balões são os pares de elétrons em volta do átomo central.", ondeFalha: "os balões são todos iguais, e os pares não. Um par livre ocupa mais espaço que um par ligante e aperta os vizinhos: é por isso que a água tem 104,5°, e não os 109,5° do tetraedro perfeito." },
    ],
  },
  mindmap: {
    label: "Ligações Químicas",
    note: "Tipo de ligação, forma e polaridade decidem as propriedades das substâncias.",
    children: [
      {
        label: "Tipos de ligação",
        note: "Iônica, covalente e metálica são extremos de um contínuo.",
        children: [
          { label: "Δχ e caráter iônico", note: "Quanto maior Δχ, maior o caráter iônico." },
          { label: "Energia reticular", note: "Estabiliza os sólidos iônicos." },
        ],
      },
      {
        label: "Lewis e carga formal",
        note: "CF = V − L − B/2 escolhe a melhor estrutura.",
      },
      {
        label: "VSEPR",
        note: "Domínios eletrônicos se afastam ao máximo.",
        children: [
          { label: "Geometria eletrônica", note: "Conta ligações e pares livres." },
          { label: "Geometria molecular", note: "Considera só a posição dos átomos." },
        ],
      },
      {
        label: "Polaridade",
        note: "Soma vetorial dos dipolos de ligação.",
        children: [
          { label: "Forças intermoleculares", note: "London, dipolo–dipolo e ligação de H." },
        ],
      },
      {
        label: "Hibridização",
        note: "sp, sp² e sp³ explicam ângulos e ligações σ e π.",
      },
    ],
  },
  commonMistakes: [
    "Concluir que uma molécula é polar só porque tem ligações polares. CO₂, BF₃ e CCl₄ têm ligações polares e são apolares.",
    "Esquecer os pares livres do átomo central no VSEPR, o que leva a chamar a H₂O de linear e a NH₃ de trigonal plana.",
    "Contar uma ligação dupla ou tripla como dois ou três domínios eletrônicos. Cada ligação múltipla conta como um domínio.",
    "Tratar os cortes 0,4 e 1,7 de Δχ como fronteiras rígidas. A transição do caráter covalente para o iônico é contínua.",
    "Explicar ponto de ebulição pela força das ligações covalentes internas. Na ebulição, quem é vencido são as forças intermoleculares.",
  ],
  curiosities: [
    "Linus Pauling, que propôs a escala de eletronegatividade, recebeu o Nobel de Química em 1954 (natureza da ligação química) e o Nobel da Paz em 1962. É a única pessoa a ganhar dois prêmios Nobel não compartilhados.",
    "Diamante e grafite são carbono puro. No diamante, cada C é sp³ e forma uma rede tridimensional rígida e isolante. No grafite, os C são sp² em camadas, e os elétrons π deslocalizados tornam o material condutor ao longo das camadas.",
    "Até 1962 acreditava-se que gases nobres não formavam compostos. Neil Bartlett sintetizou naquele ano o primeiro deles, um composto de xenônio com PtF₆; pouco depois foi obtido o XeF₄.",
    "As lagartixas sobem por paredes lisas graças a forças de van der Waals entre milhões de cerdas microscópicas nas patas e a superfície, sem cola nem sucção (Autumn et al., PNAS, 2002).",
  ],
  applications: [
    {
      title: "Forno de micro-ondas",
      text: "A água é polar. O campo elétrico de cerca de 2,45 GHz faz os dipolos tentarem se alinhar com o campo, que inverte de sentido continuamente. A energia é dissipada como calor por atrito molecular. Por isso, alimentos com mais água aquecem mais rápido, e o gelo, com as moléculas presas no retículo, aquece pouco.",
    },
    {
      title: "Detergentes e surfactantes",
      text: "Um surfactante tem uma cauda apolar (hidrocarboneto) e uma cabeça polar ou iônica. As caudas envolvem a gordura e as cabeças ficam voltadas para a água, formando micelas que permitem remover óleo com água. O mesmo princípio aparece em emulsões industriais, fluidos de corte e na recuperação de petróleo.",
    },
    {
      title: "Materiais de carbono em engenharia",
      text: "A hibridização define o material. Diamante (sp³) é usado em ferramentas de corte e como dissipador térmico. Grafite (sp²) serve de lubrificante sólido, eletrodo e ânodo das baterias de íon-lítio, onde os íons Li⁺ se intercalam entre as camadas. Grafeno e nanotubos (sp²) combinam alta resistência mecânica e alta condutividade.",
    },
  ],
  quiz: [
    {
      id: "ligacoes-quimicas-q1",
      kind: "mcq",
      nivel: 1,
      prompt: "Qual é a geometria molecular da água, H₂O?",
      options: ["Linear", "Trigonal plana", "Tetraédrica", "Angular"],
      correct: 3,
      explanation:
        "O O tem 4 domínios (2 ligações e 2 pares livres): a geometria eletrônica é tetraédrica e a molecular, considerando só os átomos, é angular (≈ 104,5°). 'Linear' vem de ignorar os pares livres. 'Tetraédrica' confunde geometria eletrônica com molecular. 'Trigonal plana' conta só 3 domínios.",
    },
    {
      id: "ligacoes-quimicas-q2",
      kind: "num",
      nivel: 1,
      prompt: "Calcule a diferença de eletronegatividade (Pauling) da ligação C–O. Dados: χ(C) = 2,55; χ(O) = 3,44.",
      answer: 0.89,
      tolerance: 0.01,
      explanation:
        "Δχ = |3,44 − 2,55| = 0,89, na faixa covalente polar (0,4 a 1,7), com δ− no O. Somar os valores (5,99) ou usar a razão (1,35) não tem significado na escala de Pauling: o que importa é a diferença.",
    },
    {
      id: "ligacoes-quimicas-q3",
      kind: "mcq",
      nivel: 2,
      prompt: "Qual molécula tem ligações polares, mas é **apolar**?",
      options: ["CHCl₃", "NH₃", "CCl₄", "H₂O"],
      correct: 2,
      explanation:
        "No CCl₄ tetraédrico, os quatro dipolos C–Cl iguais se cancelam por simetria. No CHCl₃, um ligante diferente (H) quebra a simetria e há dipolo resultante; quem marca CHCl₃ supõe que 'tetraédrico' basta. NH₃ (piramidal) e H₂O (angular) são polares porque os pares livres tornam a geometria assimétrica.",
    },
    {
      id: "ligacoes-quimicas-q4",
      kind: "num",
      nivel: 2,
      prompt: "Qual é a carga formal do átomo de nitrogênio no íon amônio, NH₄⁺?",
      answer: 1,
      tolerance: 0.001,
      explanation:
        "CF = V − L − B/2 = 5 − 0 − 8/2 = +1. O N faz 4 ligações e não tem pares livres. Quem responde 0 confunde com a NH₃ (5 − 2 − 3 = 0). Quem responde −3 usa o número de oxidação, que é outra contabilidade: atribui todos os elétrons de ligação ao átomo mais eletronegativo.",
    },
    {
      id: "ligacoes-quimicas-q5",
      kind: "mcq",
      nivel: 2,
      prompt: "Qual é a hibridização do carbono no CO₂?",
      options: ["sp", "sp²", "sp³", "sp³d"],
      correct: 0,
      explanation:
        "O C do CO₂ tem 2 domínios (duas ligações duplas, cada uma conta 1) e nenhum par livre → linear, 180°, sp. Os dois orbitais p restantes formam as duas ligações π. 'sp²' vem de pensar nas ligações duplas (como no eteno) sem contar domínios. 'sp³' vem de contar os 4 pares ligantes como 4 domínios.",
    },
    {
      id: "ligacoes-quimicas-q7",
      kind: "mcq",
      nivel: 2,
      prompt: "Por que a água (18 g/mol) ferve a 100 °C e o H₂S (34 g/mol) a cerca de −60 °C?",
      options: [
        "A ligação covalente O–H é mais forte que a S–H",
        "A água forma ligações de hidrogênio entre as moléculas",
        "O H₂S tem massa molar maior e por isso forças de London mais fracas",
        "A água é um composto iônico",
      ],
      correct: 1,
      explanation:
        "As ligações de hidrogênio O–H···O exigem muito mais energia para separar as moléculas. A primeira alternativa é falsa como explicação: na ebulição, as ligações O–H não se rompem. A terceira inverte a relação: massa maior aumenta as forças de London (por isso, se não fosse a ligação de H, a água ferveria abaixo do H₂S). A água é molecular, não iônica.",
    },
    {
      id: "ligacoes-quimicas-q6",
      kind: "num",
      nivel: 3,
      prompt: "Quantas ligações π há na molécula de vinilacetileno, HC≡C–CH=CH₂?",
      answer: 3,
      tolerance: 0.001,
      explanation:
        "A tripla C≡C tem 1σ + 2π e a dupla C=C tem 1σ + 1π: total de 3 π. As ligações simples (C–H e C–C) são só σ. Quem responde 2 esquece que a tripla tem duas π. Quem responde 5 conta as ligações múltiplas inteiras (3 + 2) como π.",
    },
    {
      id: "ligacoes-quimicas-q8",
      kind: "num",
      nivel: 3,
      prompt: "No ozônio, O=O–O, o átomo central tem uma ligação dupla, uma simples e um par livre. Qual é a carga formal dele?",
      answer: 1,
      unit: "(carga)",
      tolerance: 0.001,
      explanation:
        "CF = V − L − B/2 = 6 − 2 − 6/2 = +1. O oxigênio da ligação simples fica com −1, e a soma dá zero. Como as duas estruturas de ressonância são iguais, as ligações do O₃ têm o mesmo comprimento, entre a simples e a dupla.",
    },
    {
      id: "ligacoes-quimicas-q9",
      kind: "mcq",
      nivel: 3,
      prompt: "CO₂ e SO₂ têm a fórmula AO₂ e ligações polares, mas o CO₂ é apolar e o SO₂ é polar. Por quê?",
      options: [
        "O C faz ligações duplas, e ligação dupla não tem dipolo",
        "A ligação S–O é mais polar que a C–O",
        "O SO₂ tem massa molar maior",
        "O S tem um par livre: a molécula é angular, e os dipolos das ligações não se cancelam",
      ],
      correct: 3,
      explanation:
        "Ligação polar não basta: conta a soma vetorial. No CO₂, linear, os dois dipolos são opostos e somam zero. No SO₂, com 3 domínios e 1 par livre, eles formam um ângulo de cerca de 119° e sobra uma resultante. Ligação dupla entre átomos diferentes tem dipolo, sim.",
    },
    {
      id: "ligacoes-quimicas-q10",
      kind: "num",
      nivel: 4,
      prompt: "Estime o ΔH de N₂ + 3 H₂ → 2 NH₃ pelas energias de ligação: N≡N 945, H–H 436 e N–H 391 kJ/mol.",
      answer: -93,
      unit: "kJ",
      tolerance: 0.01,
      explanation:
        "Quebram-se 1 N≡N e 3 H–H: 945 + 1308 = 2253 kJ. Formam-se 6 N–H: 6 × 391 = 2346 kJ. ΔH ≈ 2253 − 2346 = −93 kJ. Quebrar custa, formar devolve. Quem conta só 3 ligações N–H esquece que são duas moléculas de NH₃.",
    },
    {
      id: "ligacoes-quimicas-q11",
      kind: "mcq",
      nivel: 4,
      prompt: "Qual é a ordem crescente do comprimento da ligação C–O em CO, CO₂, CO₃²⁻ e CH₃OH?",
      options: ["CO < CO₂ < CH₃OH < CO₃²⁻", "CH₃OH < CO₃²⁻ < CO₂ < CO", "CO < CO₂ < CO₃²⁻ < CH₃OH", "CO₂ < CO < CO₃²⁻ < CH₃OH"],
      correct: 2,
      explanation:
        "Quanto maior a ordem de ligação, mais curta. CO: 3; CO₂: 2; CO₃²⁻: 4/3, porque 4 pares se dividem por 3 ligações iguais na ressonância; CH₃OH: 1. O erro comum é tratar o carbonato como se tivesse só ligações simples e colocá-lo depois do álcool.",
    },
    {
      id: "ligacoes-quimicas-q12",
      kind: "mcq",
      nivel: 4,
      prompt: "O ClF₃ tem 3 ligações e 2 pares livres no cloro. Qual é a geometria molecular?",
      options: ["Em T", "Trigonal plana", "Piramidal trigonal", "Bipirâmide trigonal"],
      correct: 0,
      explanation:
        "São 5 domínios, e a geometria eletrônica é a bipirâmide trigonal. Os pares livres ocupam mais espaço e ficam no equador, a 120° um do outro. Sobram 1 posição equatorial e 2 axiais para os F: um T. Trigonal plana seria a resposta se os pares livres não contassem.",
    },
    {
      id: "ligacoes-quimicas-q13",
      kind: "mcq",
      nivel: 5,
      prompt: "NH₃ tem momento de dipolo de 1,47 D, e NF₃, só 0,23 D. As duas são piramidais, e a diferença de eletronegatividade é parecida nas ligações N–H (0,84) e N–F (0,94). O que explica?",
      options: [
        "O NF₃ é quase plano, e os dipolos se cancelam por simetria",
        "No NH₃ os dipolos das ligações somam com o do par livre; no NF₃ eles apontam para o outro lado e quase o cancelam",
        "A ligação N–F é quase apolar, e a N–H é muito polar",
        "O par livre do NF₃ participa de uma ligação π com os F",
      ],
      correct: 1,
      explanation:
        "Em N–H o lado negativo é o N, então os dipolos apontam para o mesmo lado que o par livre. Em N–F o negativo é o F, e eles apontam contra o par livre. O tamanho dos dipolos é parecido; o que muda é o sentido. É um caso em que o par livre não pode ficar fora da soma vetorial.",
    },
    {
      id: "ligacoes-quimicas-q14",
      kind: "num",
      nivel: 5,
      prompt: "Calcule a energia reticular do NaCl (valor positivo) pelo ciclo de Born–Haber. Em kJ/mol: sublimação do Na, 107; ionização do Na, 496; ½ Cl₂ → Cl, 121; Cl + e⁻ → Cl⁻, −349; Na(s) + ½ Cl₂ → NaCl(s), −411.",
      answer: 786,
      unit: "kJ/mol",
      tolerance: 0.005,
      explanation:
        "O caminho direto (−411) tem de ser igual ao longo: 107 + 496 + 121 − 349 − U = −411. Então U = 411 + 375 = 786 kJ/mol. Sem a energia reticular, formar os íons custaria 375 kJ/mol: quem paga a conta da ligação iônica é o cristal, e não a transferência do elétron.",
    },
  ],
  problemIds: ["quimica-classificar-ligacao", "quimica-geometria-vsepr"],
};
