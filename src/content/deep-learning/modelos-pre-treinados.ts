import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "modelos-pre-treinados",
  title: "Modelos Pré-treinados: DINOv2 e SAM",
  summary:
    "Em vez de treinar do zero, reaproveita-se uma rede já treinada em milhões de imagens: o DINOv2 entrega vetores que já separam o que é parecido, bons para classificar com poucos rótulos e buscar imagens; o SAM recorta o objeto de uma caixa ou de um ponto, e a qualidade da máscara se mede pelo IoU.",
  objectives: [
    "Escolher entre congelar um modelo pré-treinado e só usar as características, ou ajustá-lo, a partir de quantos dados há.",
    "Classificar uma imagem pelo vizinho mais próximo, com similaridade de cosseno entre vetores de características.",
    "Explicar o que o DINOv2 entrega (vetor da imagem e vetores dos patches) e os três usos: classificar, buscar e achar a mesma parte.",
    "Descrever a segmentação por prompt do SAM e transformar máscaras em rótulos de segmentação.",
    "Calcular IoU e Dice entre duas máscaras e relacionar um com o outro.",
  ],
  prerequisites: ["ativacao-perda-backprop"],
  antes: [
    { tema: "Vetor de características", lembrete: "Uma lista de números que resume a imagem. Fotos parecidas têm vetores parecidos." },
    { tema: "Cosseno entre vetores", lembrete: "a·b/(‖a‖‖b‖): 1 quando apontam para o mesmo lado, 0 quando são perpendiculares." },
    { tema: "Interseção e união", lembrete: "Interseção é o que está nos dois conjuntos; união, o que está em pelo menos um. A união é a soma das áreas menos a interseção." },
    { tema: "Congelar pesos", lembrete: "Usar uma rede sem mudar os pesos dela, e treinar só o que vem depois." },
  ],
  hook: {
    question:
      "Você tem só 5 fotos rotuladas de cada uma das 37 raças de cães e gatos do conjunto Oxford-IIIT Pet: 185 fotos. Treinar uma rede convolucional do zero com elas funciona?",
    answer:
      "Quase certamente não: com 185 fotos, a rede decora o treino e erra no resto. O jeito é **não treinar a parte difícil**. Um modelo como o **DINOv2** já aprendeu, com 142 milhões de imagens e sem nenhum rótulo, a transformar uma foto num vetor em que fotos parecidas ficam perto. Basta passar as 185 fotos por ele, guardar os vetores e, para uma foto nova, procurar o vetor rotulado mais parecido (o **vizinho mais próximo**, por cosseno). Sem treinar nada, esse classificador já acerta a maioria. Reaproveitar o que outra rede aprendeu é o que se faz na prática quase sempre.",
  },
  sections: [
    {
      title: "Por que reaproveitar, e como",
      body: `Treinar uma rede grande custa dados, energia e tempo que quase ninguém tem para cada problema. Mas as primeiras camadas de qualquer rede de visão aprendem coisas parecidas (bordas, texturas, partes de objetos), e um modelo treinado em muitas imagens variadas aprende **características gerais**. Há duas formas de reaproveitá-las:

- **Congelar e extrair:** os pesos do modelo não mudam. Cada imagem vira um vetor, e um classificador simples (vizinho mais próximo, ou uma única camada linear, o *linear probe*) trabalha sobre os vetores. Treina em segundos e quase não sobreajusta.
- **Ajuste fino:** os pesos do modelo continuam treinando no problema novo, com taxa de aprendizado pequena para não apagar o que já sabia. Muitas vezes só as últimas camadas são liberadas.

Regra prática: **poucos dados ou domínio parecido** → congelar. **Muitos dados e domínio diferente** (raio-X, imagem de satélite) → ajustar, ao menos o fim da rede.

> Comparar vetores se faz por **cosseno**: cos θ = (a·b)/(‖a‖‖b‖). Ele mede a direção e ignora o tamanho, que nesses vetores carrega pouca informação. Com vetores normalizados, o cosseno é só o produto escalar.`,
      pausa: { pergunta: "Você tem 200 fotos rotuladas. Ajusta a rede inteira ou só uma camada no fim?", resposta: "Só a camada do fim, com o resto congelado. Com poucos exemplos, mexer em milhões de pesos decora as fotos em vez de aprender." },
    },
    {
      title: "DINOv2: características sem rótulo",
      body: `O **DINOv2** (Meta, 2023) é um Vision Transformer (patches de 14 × 14) treinado de forma **autossupervisionada**: ninguém disse o que havia nas 142 milhões de imagens. O treino usa duas cópias da rede, um **aluno** e um **professor**. Cada uma vê um recorte diferente da mesma foto, e o aluno aprende a dar a mesma resposta que o professor; o professor é uma média móvel dos pesos do aluno. Para concordar sobre recortes diferentes, a rede tem de capturar o que a foto **é**, e não onde está cada pixel.

A saída tem dois tipos de vetor:

- o **vetor [CLS]**, um por imagem, que resume a foto inteira;
- um **vetor por patch** (16 × 16 = 256 a 224 × 224 pixels), que descreve aquela região.

Três usos, todos com o modelo congelado:

1. **Classificar com poucos rótulos:** vizinho mais próximo, por cosseno, entre os vetores [CLS] rotulados.
2. **Buscar imagens parecidas:** ordenar um acervo pelo cosseno com a foto de consulta.
3. **Achar a mesma parte em outra foto:** comparar os vetores de patch de duas imagens; o patch da orelha de um gato combina com o da orelha de outro gato.`,
    },
    {
      title: "SAM: recortar a partir de uma caixa ou de um ponto",
      body: `Segmentar é dizer, pixel a pixel, o que pertence a um objeto. Rotular máscaras à mão é lento. O **SAM** (*Segment Anything Model*, Meta, 2023) segmenta **por prompt**: recebe a imagem e uma indicação (um ou mais pontos, ou uma caixa) e devolve a máscara do objeto indicado.

Ele tem três partes:

- um **codificador de imagem** pesado (um ViT), rodado **uma vez** por imagem;
- um **codificador do prompt**, leve, para os pontos ou a caixa;
- um **decodificador de máscara** leve, que junta os dois. Como um ponto pode ser ambíguo (a camisa ou a pessoa inteira?), ele devolve algumas máscaras, cada uma com uma nota de qualidade estimada.

Foi treinado no **SA-1B**: 11 milhões de imagens e mais de 1 bilhão de máscaras. O **SAM 2** (2024) estende a ideia a vídeo, com uma memória que acompanha o objeto de quadro em quadro.

Um uso típico: um detector (ou uma pessoa) desenha caixas, o SAM transforma cada caixa numa máscara, e as máscaras viram **rótulos de segmentação** para treinar outro modelo, a uma fração do custo de pintar à mão.`,
      pausa: { pergunta: "O SAM devolve a máscara de um cachorro. Ele sabe que é um cachorro?", resposta: "Não. Ele recorta o que foi indicado, sem dizer o nome. Para o nome é preciso outro modelo." },
    },
    {
      title: "Medir uma máscara: IoU e Dice",
      body: `Para conferir uma máscara prevista B contra a verdadeira A, conta-se pixels:

$$ \\text{IoU} = \\dfrac{|A \\cap B|}{|A \\cup B|}, \\qquad \\text{Dice} = \\dfrac{2\\,|A \\cap B|}{|A| + |B|}

- IoU = 1: máscaras idênticas. IoU = 0: nenhum pixel em comum.
- O Dice é sempre maior ou igual ao IoU, e um se calcula pelo outro: **Dice = 2·IoU/(1 + IoU)**. IoU de 0,5 é Dice de 0,667.
- Em detecção, é comum contar um acerto quando o IoU passa de 0,5.

O IoU pune os dois erros: pixel que sobra (falso positivo) aumenta a união, pixel que falta (falso negativo) diminui a interseção. Uma máscara que cobre a imagem inteira tem toda a verdade dentro dela, mas IoU baixo.

> DINOv2 e SAM se completam: o primeiro diz **o que** é parecido com o quê; o segundo, **onde exatamente** está o objeto. Os próximos tópicos mostram o outro lado do capítulo: modelos de linguagem e modelos que juntam imagem e texto.`,
      pausa: { pergunta: "Uma máscara cobre o objeto inteiro e mais outro tanto igual de fundo. O IoU é 1, porque nada do objeto faltou?", resposta: "Não, é 1/2: a união ficou com o dobro do tamanho. O IoU castiga tanto o que faltou quanto o que sobrou." },
    },
  ],
  workedExamples: [
    {
      statement:
        "Vetores normalizados de três fotos rotuladas: gato a₁ = (1, 0), cachorro a₂ = (0,6; 0,8) e cachorro a₃ = (0, 1). Foto nova: q = (0,8; 0,6). Classifique pelo vizinho mais próximo (cosseno). E se a₂ não existisse?",
      steps: [
        "Os vetores já têm norma 1, então cosseno = produto escalar.",
        "q·a₁ = 0,8; q·a₂ = 0,48 + 0,48 = 0,96; q·a₃ = 0,6.",
        "O mais parecido é a₂ (0,96): a foto é classificada como cachorro.",
        "Sem a₂, o mais parecido vira a₁ (0,8 contra 0,6): gato.",
        "Com poucos rótulos, cada exemplo pesa muito: um único vizinho muda a resposta. Por isso a qualidade das características importa tanto, e por isso um k-NN com voto de vários vizinhos é mais estável.",
      ],
      answer: "Cachorro (cosseno 0,96 com a₂). Sem a₂, gato.",
      porque: { pergunta: "Por que dá para usar o produto escalar no lugar do cosseno?", resposta: "Porque os vetores já têm norma 1, e dividir por 1 não muda nada. Por isso se normaliza uma vez, ao guardar os vetores, e cada busca fica mais barata." },
    },
    {
      statement:
        "A caixa verdadeira de um objeto vai de (0, 0) a (10, 10) pixels; a prevista, de (2, 0) a (12, 10). Calcule IoU e Dice.",
      steps: [
        "Áreas: |A| = |B| = 10·10 = 100.",
        "Interseção: x de 2 a 10 (8 pixels) e y de 0 a 10: 8·10 = 80.",
        "União: 100 + 100 − 80 = 120.",
        "IoU = 80/120 ≈ 0,667.",
        "Dice = 2·80/(100 + 100) = 0,8. Confere: 2·0,667/1,667 = 0,8.",
      ],
      answer: "IoU ≈ 0,667 e Dice = 0,8.",
      porque: { pergunta: "Por que o Dice deu maior que o IoU, para as mesmas caixas?", resposta: "Porque ele conta a interseção duas vezes, em cima e embaixo da fração, e isso pesa mais o que foi acertado. Os dois põem as máscaras na mesma ordem." },
    },
  ],
  simulation: {
    id: "knn-poucos-rotulos",
    prompt:
      "Com características boas (pouco espalhamento), um exemplo por classe já basta. Espalhe as classes, como seriam os pixels crus, e veja o acerto despencar mesmo com mais rótulos.",
  },
  moreSimulations: [
    {
      id: "iou-mascara",
      prompt: "Desloque e encolha a máscara prevista. Antes de mexer, preveja: um deslocamento de 2 células derruba o IoU para quanto?",
    },
  ],
  historia: {
    marcos: [
      { quando: "1989", titulo: "Uma rede para uma tarefa", texto: "Yann LeCun e colegas treinam uma rede para ler códigos postais escritos à mão, e ela só sabe fazer isso. Durante muito tempo foi a regra: tarefa nova, rede nova, dados novos, rotulados um a um." },
      { quando: "2012", titulo: "As camadas servem para outras coisas", texto: "A AlexNet vence a competição do ImageNet, com um conjunto enorme de fotos rotuladas. As primeiras camadas de redes assim detectam bordas, cores e texturas, úteis para quase qualquer imagem. Aproveitar uma rede já treinada passa a ser o ponto de partida." },
      { quando: "2020–2021", titulo: "A imagem vira uma sequência", texto: "O ViT aplica o Transformer a imagens cortadas em pedaços de 16 × 16. Com dados suficientes, ele alcança as redes convolucionais. A arquitetura dos modelos de linguagem passa a servir também para a visão." },
      { quando: "2021", titulo: "Rótulo é uma frase", texto: "O CLIP aprende com 400 milhões de pares de imagem e texto da internet, sem uma lista fixa de classes. O trabalho de rotular à mão deixa de ser o gargalo: o que falta agora é escolher bem os dados." },
      { quando: "Abril de 2023", titulo: "Segmentar qualquer coisa", texto: "A Meta publica o SAM, treinado com 11 milhões de imagens e mais de 1 bilhão de máscaras, a maior parte gerada com ajuda do próprio modelo. Um clique basta para separar um objeto que ele nunca viu." },
      { quando: "Abril de 2023", titulo: "Aprender sem nenhum rótulo", texto: "No mesmo mês sai o DINOv2, que aprende com 142 milhões de imagens sem legenda, sem classe e sem máscara. Uma rede ensina a outra, e a professora é uma média da aluna. Congelado, ele já serve para classificar com uma camada linear em cima." },
      { quando: "2024", titulo: "Do quadro ao filme", texto: "O SAM 2 leva a segmentação ao vídeo, com uma memória que acompanha o objeto de um quadro para o outro. O padrão se repete: treinar uma vez, em escala, e usar em tarefas que ninguém previu." },
    ],
    alegorias: [
      { titulo: "Contratar quem já é formado", texto: "Você pode ensinar tudo a uma criança ou contratar alguém formado e ensinar só o que a sua empresa faz de diferente. O modelo pré-treinado é o profissional; a cabeça linear é o treinamento da primeira semana. Com 185 fotos, só a segunda opção existe.", ondeFalha: "o profissional pergunta quando não entende. O modelo responde sempre, mesmo fora do que viu no treino, e sem avisar. Se as suas imagens forem muito diferentes das dele, a formação ajuda pouco." },
      { titulo: "O recorte de revista", texto: "O DINOv2 é quem folheia a revista e diz *estas duas fotos se parecem*. O SAM é quem tem a tesoura e corta exatamente em volta do que você apontar. Um sabe descrever, o outro sabe contornar, e muitos projetos usam os dois.", ondeFalha: "a tesoura do SAM não sabe o nome do que cortou, e às vezes pergunta de volta: a camisa ou a pessoa inteira? Por isso ele devolve mais de uma máscara. E o DINOv2 também não dá nomes, só distâncias." },
    ],
  },
  mindmap: {
    label: "Modelos pré-treinados",
    note: "Reaproveitar o que outra rede aprendeu.",
    children: [
      {
        label: "Como reaproveitar",
        note: "Congelar ou ajustar.",
        children: [
          { label: "Congelar e extrair", note: "Vetores + classificador simples." },
          { label: "Ajuste fino", note: "Treina mais, com taxa pequena." },
        ],
      },
      {
        label: "DINOv2",
        note: "ViT autossupervisionado, aluno e professor.",
        children: [
          { label: "[CLS] e patches", note: "Um vetor da imagem, um por região." },
          { label: "Cosseno", note: "Classificar, buscar, achar a parte." },
        ],
      },
      {
        label: "SAM",
        note: "Máscara a partir de ponto ou caixa.",
        children: [
          { label: "Codificador uma vez", note: "Prompt e máscara são leves." },
          { label: "IoU e Dice", note: "Dice = 2·IoU/(1 + IoU)." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Ajustar todos os pesos de um modelo grande com poucas dezenas de imagens: ele sobreajusta e perde o que sabia. Com poucos dados, congele.",
    "Comparar vetores de características por distância sem normalizar: vetores longos parecem distantes de tudo. Use cosseno ou normalize antes.",
    "Achar que o DINOv2 precisa de rótulos para treinar: ele é autossupervisionado. Os rótulos só entram depois, para quem usa os vetores.",
    "Confundir IoU com acerto por pixel: uma máscara vazia sobre um objeto pequeno acerta quase todos os pixels da imagem, mas tem IoU zero.",
    "Somar as áreas na união sem tirar a interseção: |A ∪ B| = |A| + |B| − |A ∩ B|.",
    "Esperar que o SAM diga o que é o objeto: ele recorta, não classifica. A classe vem de outro modelo ou de quem deu a caixa.",
  ],
  curiosities: [
    "O nome DINO vem de *self-DIstillation with NO labels*: o aluno se destila do professor, que é ele mesmo de algumas atualizações atrás.",
    "O SA-1B, conjunto de treino do SAM, foi montado com o próprio SAM no meio do caminho: anotadores corrigiam máscaras sugeridas pelo modelo, o modelo era retreinado com elas, e no fim a maior parte das máscaras foi gerada automaticamente.",
    "Os vetores de patch do DINOv2 separam partes de objetos sem nunca terem visto um rótulo de parte: reduzidos a três componentes principais e pintados como cores, as mesmas partes de animais diferentes aparecem com a mesma cor.",
  ],
  applications: [
    {
      title: "Rotular dados de segmentação mais rápido",
      text: "Pintar a máscara de um objeto à mão leva minutos; desenhar uma caixa, segundos. Com o SAM, quem anota só desenha a caixa e corrige a máscara quando precisa. As máscaras viram o conjunto de treino de um modelo menor e mais rápido, que é o que vai rodar no celular ou no robô.",
    },
    {
      title: "Busca por imagem num acervo",
      text: "Uma loja, um museu ou um laboratório calcula uma vez o vetor de cada imagem do acervo e guarda num índice. Para buscar, calcula o vetor da foto de consulta e pede os de maior cosseno. Com milhões de imagens, usam-se índices aproximados que acham os vizinhos sem comparar com todos.",
    },
  ],
  quiz: [
    {
      id: "modelos-pre-treinados-q1",
      kind: "mcq",
      nivel: 1,
      prompt: "\"Congelar\" um modelo pré-treinado quer dizer:",
      options: [
        "treinar com taxa de aprendizado zero só na primeira época",
        "apagar as últimas camadas",
        "não atualizar os pesos dele e usar as saídas como características",
        "converter os pesos para inteiros",
      ],
      correct: 2,
      explanation:
        "Congelado, o modelo vira um extrator fixo; só o que vem depois (vizinho mais próximo, camada linear) é treinado. Tirar a cabeça de classificação é comum, mas não é congelar. Converter para inteiros é quantização.",
    },
    {
      id: "modelos-pre-treinados-q2",
      kind: "num",
      nivel: 1,
      prompt: "Qual é o cosseno entre os vetores (3, 4) e (4, 3)?",
      answer: 0.96,
      tolerance: 0.001,
      explanation: "a·b = 12 + 12 = 24; ‖a‖ = ‖b‖ = 5; cos = 24/25 = 0,96. Quem esquece de dividir pelas normas fica com 24.",
    },
    {
      id: "modelos-pre-treinados-q3",
      kind: "mcq",
      nivel: 2,
      prompt: "Como o DINOv2 aprende sem rótulos?",
      options: [
        "Aprende a prever a legenda de cada imagem.",
        "Um aluno vê recortes da imagem e aprende a dar a mesma resposta que um professor, que é uma média móvel do próprio aluno.",
        "Aprende a reconstruir os pixels apagados, e só isso.",
        "Usa os rótulos do ImageNet escondidos no nome dos arquivos.",
      ],
      correct: 1,
      explanation:
        "É autodestilação: concordar entre recortes diferentes da mesma foto obriga a capturar o conteúdo. Prever legenda é o caminho do CLIP. Reconstruir pixels é a ideia do MAE (que o codificador do SAM usou), não a principal do DINOv2.",
    },
    {
      id: "modelos-pre-treinados-q4",
      kind: "num",
      nivel: 2,
      prompt: "Duas caixas 10 × 10 iguais, uma deslocada 5 pixels na horizontal em relação à outra. Qual é o IoU?",
      answer: 0.333333,
      alternativas: ["1/3", "1/2", "1/4", "2/3"],
      tolerance: 0.002,
      explanation: "Interseção 5·10 = 50; união 100 + 100 − 50 = 150; IoU = 50/150 = 1/3. Quem divide pela área de uma caixa obtém 1/2: a união é maior que cada uma. Quem soma as áreas sem tirar a interseção obtém 1/4.",
    },
    {
      id: "modelos-pre-treinados-q5",
      kind: "mcq",
      nivel: 2,
      prompt: "Você deu ao SAM uma caixa em volta de um cachorro. O que ele devolve?",
      options: [
        "Um vetor de características da imagem inteira.",
        "A palavra \"cachorro\".",
        "Uma caixa mais apertada.",
        "Uma máscara (ou algumas, com notas de qualidade) com os pixels do objeto dentro da caixa.",
      ],
      correct: 3,
      explanation:
        "O SAM recorta; não nomeia. Ele não devolve caixa (isso é detecção) nem vetor de imagem (isso seria o DINOv2 ou o CLIP).",
    },
    {
      id: "modelos-pre-treinados-q6",
      kind: "num",
      nivel: 3,
      prompt: "Um classificador linear (linear probe) sobre vetores de 768 dimensões, para as 37 raças do Oxford-IIIT Pet. Quantos parâmetros, com viés?",
      answer: 28453,
      alternativas: ["769·37", "768·37", "768·37 + 1", "768·38"],
      tolerance: 0.0001,
      explanation: "Cada uma das 37 saídas tem 768 pesos e 1 viés: 769·37 = 28 453. Minúsculo perto do modelo congelado embaixo dele, e por isso treina com poucas fotos. 768·37 esquece os vieses, 768·37 + 1 põe um só, e 768·38 põe um por entrada.",
    },
    {
      id: "modelos-pre-treinados-q7",
      kind: "num",
      nivel: 3,
      prompt: "Uma máscara tem IoU = 0,5 com a verdadeira. Quanto vale o Dice?",
      answer: 0.666667,
      alternativas: ["2/3", "1/3", "3/4", "1"],
      tolerance: 0.002,
      explanation: "Dice = 2·IoU/(1 + IoU) = 1/(3/2) = 2/3. Quem dobra o IoU obtém 1, o que só aconteceria com máscaras idênticas. 1/3 é a conta ao contrário: o IoU de um Dice de 0,5.",
    },
    {
      id: "modelos-pre-treinados-q8",
      kind: "mcq",
      nivel: 3,
      prompt: "Quando o ajuste fino costuma valer mais que congelar o modelo?",
      options: [
        "Com 10 imagens por classe de fotos comuns.",
        "Com muitos dados rotulados e um domínio bem diferente das imagens do pré-treino, como raio-X.",
        "Sempre: ajustar nunca piora.",
        "Nunca: congelar é sempre melhor.",
      ],
      correct: 1,
      explanation:
        "Ajustar precisa de dados para não sobreajustar e compensa quando as características gerais não servem bem. Com 10 imagens de fotos comuns, congelar ganha. Ajustar pode piorar (sobreajuste, esquecer o que sabia).",
    },
    {
      id: "modelos-pre-treinados-q9",
      kind: "num",
      nivel: 4,
      prompt:
        "Um acervo de 1 milhão de imagens tem um vetor de 768 números de 4 bytes por imagem. Quantos GB (10⁹ bytes) ocupa o índice, sem compressão?",
      answer: 3.072,
      tolerance: 0.002,
      unit: "GB",
      explanation: "10⁶ · 768 · 4 = 3,072 · 10⁹ bytes = 3,072 GB. Cabe na memória de um computador comum. Quem esquece os 4 bytes chega a 0,768.",
    },
    {
      id: "modelos-pre-treinados-q10",
      kind: "mcq",
      nivel: 4,
      prompt:
        "Num conjunto em que o objeto ocupa 2 % da imagem, uma máscara prevista vazia acerta 98 % dos pixels. Qual é o IoU dela?",
      options: ["0", "0,98", "0,02", "0,5"],
      correct: 0,
      explanation:
        "A interseção com a máscara verdadeira é vazia, então IoU = 0. O acerto por pixel engana quando o fundo domina; o IoU olha só para o objeto e para o que foi previsto.",
    },
    {
      id: "modelos-pre-treinados-q11",
      kind: "num",
      nivel: 5,
      prompt: "Duas máscaras de 60 pixels cada têm IoU = 0,6. Quantos pixels elas têm em comum?",
      answer: 45,
      tolerance: 0.001,
      explanation:
        "IoU = I/(60 + 60 − I) = 0,6 → I = 72 − 0,6I → 1,6I = 72 → I = 45. Confere: união 75, 45/75 = 0,6. Quem faz 0,6·60 = 36 esqueceu que a união é maior que cada máscara.",
    },
    {
      id: "modelos-pre-treinados-q12",
      kind: "mcq",
      nivel: 5,
      prompt:
        "Para achar \"a orelha\" de um gato numa segunda foto a partir de um clique na primeira, qual saída do DINOv2 se usa, e como?",
      options: [
        "A máscara que o DINOv2 devolve para o clique.",
        "O vetor [CLS] das duas fotos, comparado por cosseno.",
        "O vetor do patch clicado, comparado por cosseno com os vetores de todos os patches da segunda foto; o maior cosseno indica a região correspondente.",
        "A probabilidade da classe \"orelha\".",
      ],
      correct: 2,
      explanation:
        "O [CLS] resume a imagem inteira e não localiza nada. O DINOv2 não devolve máscara (isso é o SAM) nem classe (não tem cabeça de classificação). A correspondência sai dos vetores de patch, que descrevem regiões.",
    },
  ],
  problemIds: ["dl-iou"],
};
