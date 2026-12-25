import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "vlms",
  title: "Modelos de Visão e Linguagem (VLMs)",
  summary:
    "Um VLM põe imagem e texto no mesmo espaço de vetores: o ViT corta a imagem em patches e os trata como tokens, o CLIP aprende a aproximar cada imagem da sua legenda, e um projetor leva os tokens da imagem para dentro de um modelo de linguagem que responde sobre ela.",
  objectives: [
    "Calcular quantos tokens um ViT gera para uma imagem e quantos parâmetros tem a projeção dos patches.",
    "Explicar o treino contrastivo do CLIP: a matriz de similaridades do lote, a diagonal certa e o papel da temperatura.",
    "Fazer à mão uma classificação zero-shot a partir dos cossenos entre imagem e frases.",
    "Descrever a arquitetura codificador de visão + projetor + modelo de linguagem, e o que cada parte faz.",
    "Reconhecer limitações típicas: dependência das classes oferecidas, alucinação e vieses dos dados da web.",
  ],
  prerequisites: ["modelos-pre-treinados", "transformer-e-atencao"],
  antes: [
    { tema: "Softmax com temperatura", lembrete: "Dividir os escores por um τ pequeno aumenta as diferenças, e a softmax fica mais confiante." },
    { tema: "Cosseno entre vetores", lembrete: "a·b/(‖a‖‖b‖): 1 quando apontam para o mesmo lado, 0 quando são perpendiculares." },
    { tema: "Atenção", lembrete: "Cada token junta informação dos outros, com pesos que vêm da semelhança entre consulta e chave." },
    { tema: "Canais de cor", lembrete: "Uma imagem RGB tem três números por pixel." },
  ],
  hook: {
    question:
      "Um modelo nunca viu nenhuma foto rotulada \"ornitorrinco\" durante o treino. Mesmo assim, diante da foto de um, ele acerta que é um ornitorrinco entre mil opções. Como?",
    answer:
      "Ele foi treinado em pares de **imagem e legenda** tirados da internet, e aprendeu a pôr a imagem e o texto que a descreve **perto** um do outro num mesmo espaço de vetores. Para classificar, basta escrever as opções como frases (\"uma foto de um ornitorrinco\", \"uma foto de um pato\"…), passar cada uma pelo codificador de texto e ver qual vetor fica mais perto do vetor da foto. Isso é a classificação **zero-shot** do CLIP: as classes não precisam existir no treino como rótulo, só como linguagem.",
  },
  sections: [
    {
      title: "Imagem vira sequência de tokens: o ViT",
      body: `O Transformer recebe uma sequência de vetores. O **Vision Transformer** (ViT, 2020) transforma a imagem numa sequência assim:

1. Corta a imagem H × W em **patches** P × P. Uma imagem 224 × 224 com P = 16 dá (224/16)² = 14² = **196 patches**.
2. Cada patch, com C canais, vira um vetor de P·P·C números (16·16·3 = 768) e passa por uma **projeção linear** para a dimensão d do modelo.
3. Soma-se uma **codificação de posição** a cada patch, e acrescenta-se um token especial **[CLS]**, cuja saída resume a imagem.
4. A sequência (197 tokens) passa por blocos Transformer comuns.

Como a atenção custa n², o tamanho do patch é uma troca: patches menores veem mais detalhe, mas geram mais tokens. Passar de 224/16 (197 tokens) para 336/14 (577 tokens) multiplica a matriz de atenção por (577/197)² ≈ 8,6.

> O ViT tem menos \"suposições embutidas\" que uma CNN: não sabe de antemão que pixels vizinhos se parecem. Por isso precisa de muitos dados; com poucos, a CNN ganha.`,
      pausa: { pergunta: "Dobrar o lado da imagem, com o mesmo patch, multiplica por quanto o número de tokens?", resposta: "Por 4: são duas vezes mais patches em cada direção. E a matriz de atenção cresce 16 vezes." },
    },
    {
      title: "Aprendizado contrastivo: o CLIP",
      body: `O **CLIP** (2021) treina dois codificadores ao mesmo tempo, um de imagem e um de texto, cada um terminando num vetor normalizado. Num lote de N pares (imagem, legenda):

1. Calcula as N × N similaridades de cosseno entre toda imagem e todo texto.
2. Divide por uma **temperatura** τ (aprendida; no CLIP ela chega a 0,01).
3. Cada **linha** é uma classificação: qual dos N textos é a legenda desta imagem? A resposta certa está na **diagonal**. O mesmo vale para cada **coluna**, de texto para imagem.
4. A perda é a média das duas entropias cruzadas (a perda **InfoNCE** simétrica).

$$ L = \\dfrac{1}{2}\\left[ -\\dfrac{1}{N}\\sum_i \\ln \\dfrac{e^{s_{ii}/\\tau}}{\\sum_j e^{s_{ij}/\\tau}} \\; - \\; \\dfrac{1}{N}\\sum_j \\ln \\dfrac{e^{s_{jj}/\\tau}}{\\sum_i e^{s_{ij}/\\tau}} \\right]

Os outros N − 1 textos de cada linha são os **negativos**: o modelo aprende tanto a aproximar o par certo quanto a afastar os errados. Por isso lotes grandes ajudam; o CLIP usou lotes de 32 768 pares, e 400 milhões de pares no total.`,
      pausa: { pergunta: "Por que o CLIP usa lotes tão grandes?", resposta: "Porque os pares errados do lote são os exemplos negativos. Com 32 768 pares, cada imagem é comparada com 32 767 legendas que não são a dela, e fica difícil acertar por acaso." },
    },
    {
      title: "Classificação zero-shot",
      body: `Para classificar sem treinar de novo:

1. Escreve-se cada classe como frase, por exemplo "uma foto de um {classe}".
2. Calcula-se o vetor de cada frase e o vetor da imagem.
3. Cosseno da imagem com cada frase, dividido por τ, e softmax: são as probabilidades.

Três consequências práticas:

- **As probabilidades dependem das opções oferecidas.** A softmax só reparte a massa entre as frases da lista. Acrescentar uma classe parecida com a certa tira probabilidade dela, mesmo sem a imagem mudar.
- **A frase importa.** "uma foto de um gato" costuma funcionar melhor que só "gato", e a média dos vetores de várias frases (um ensemble de prompts) melhora mais.
- **A temperatura decide a confiança.** Com τ = 0,01, uma diferença de cosseno de 0,05 vira diferença de 5 nos escores, e a softmax fica quase certa; com τ = 0,1, a mesma diferença deixa as classes próximas.`,
      pausa: { pergunta: "A imagem é de um cavalo, e as opções são só \"gato\" e \"cachorro\". O que o zero-shot responde?", resposta: "Uma das duas, às vezes com muita certeza. As probabilidades somam 1 entre as opções dadas, e ele não tem como dizer que nenhuma serve." },
    },
    {
      title: "VLMs que conversam sobre imagens",
      body: `Para **gerar texto** sobre uma imagem (descrever, responder perguntas, ler um gráfico), junta-se um codificador de visão a um **modelo de linguagem**:

1. O **codificador de visão** (muitas vezes o ViT do CLIP, congelado) gera os vetores dos patches.
2. Um **projetor** (uma camada linear ou uma rede densa pequena) leva esses vetores para a dimensão dos tokens do modelo de linguagem.
3. Os tokens da imagem entram na sequência **como se fossem palavras**, antes do texto da pergunta, e o modelo gera a resposta com máscara causal.

O LLaVA (2023) fez assim: treinou primeiro só o projetor, alinhando a imagem ao espaço das palavras, e depois ajustou o conjunto com conversas sobre imagens (*instrução visual*).

Limitações que aparecem na prática:

- **Alucinação:** o modelo descreve objetos plausíveis que não estão na imagem, porque o modelo de linguagem completa o que é comum.
- **Detalhe fino:** contar objetos, ler texto pequeno e relações espaciais ("à esquerda de") falham mais, em parte porque a imagem foi reduzida a poucas centenas de tokens.
- **Vieses dos dados:** pares imagem-legenda da web trazem os estereótipos de quem escreveu as legendas, e isso passa para o modelo.`,
    },
  ],
  workedExamples: [
    {
      statement:
        "Um ViT-B/16 recebe imagens 224 × 224 RGB e tem d = 768. Quantos tokens entram no Transformer, contando o [CLS]? Quantos parâmetros tem a projeção dos patches? E um ViT-L/14 em 336 × 336, com d = 1 024?",
      steps: [
        "ViT-B/16: (224/16)² = 14² = 196 patches; com o [CLS], 197 tokens.",
        "Cada patch tem 16·16·3 = 768 números; a projeção é uma matriz 768 × 768 com viés: 768·768 + 768 = 590 592 parâmetros.",
        "ViT-L/14 a 336: (336/14)² = 24² = 576 patches; 577 tokens.",
        "Projeção: 14·14·3 = 588 números por patch, para d = 1 024: 588·1 024 + 1 024 = 603 136 parâmetros.",
        "A matriz de atenção passa de 197² para 577²: (577/197)² ≈ 8,58 vezes maior.",
      ],
      answer: "197 tokens e 590 592 parâmetros no ViT-B/16; 577 tokens e 603 136 parâmetros no ViT-L/14 a 336; atenção ≈ 8,6 vezes maior.",
      porque: { pergunta: "Por que a projeção do ViT-L/14 recebe menos números por patch que a do B/16?", resposta: "Porque o patch é menor: 14 × 14 pixels em vez de 16 × 16, com 3 cores cada. Em troca, há mais patches por imagem." },
    },
    {
      statement:
        "Zero-shot com três frases: o cosseno da imagem com \"uma foto de um gato\" é 0,30, com \"…cachorro\" é 0,25 e com \"…carro\" é 0,20. Calcule as probabilidades com τ = 0,01 e com τ = 0,1.",
      steps: [
        "Com τ = 0,01, os escores são 30, 25 e 20. Subtraindo o máximo: 0, −5, −10.",
        "e⁰ = 1, e⁻⁵ ≈ 0,00674, e⁻¹⁰ ≈ 0,0000454; soma ≈ 1,00678.",
        "Probabilidades ≈ 99,33 %, 0,67 % e 0,005 %.",
        "Com τ = 0,1, os escores são 3; 2,5; 2. Exponenciais (já subtraído o máximo): 1; 0,6065; 0,3679; soma 1,9744.",
        "Probabilidades ≈ 50,6 %, 30,7 % e 18,6 %. Mesma imagem, mesmos cossenos: só a temperatura mudou a confiança.",
      ],
      answer: "τ = 0,01: 99,33 %, 0,67 %, 0,005 %. τ = 0,1: 50,6 %, 30,7 %, 18,6 %.",
      porque: { pergunta: "Por que a mesma imagem dá 99 % com um τ e 51 % com o outro?", resposta: "Porque τ estica ou encolhe as diferenças entre os cossenos antes da softmax: 0,05 vira 5 com τ = 0,01, e só 0,5 com τ = 0,1. A ordem das frases não muda; a confiança, sim." },
    },
  ],
  simulation: {
    id: "clip-zero-shot",
    prompt:
      "Escolha uma imagem e mexa na temperatura. Depois acrescente a classe \"tigre\": as probabilidades do gato mudam sem a imagem mudar.",
  },
  moreSimulations: [
    {
      id: "patches-vit",
      prompt: "Troque o tamanho da imagem e do patch e veja o número de tokens e o tamanho da matriz de atenção. Qual combinação custa menos e vê mais?",
    },
  ],
  historia: {
    marcos: [
      { quando: "1989–1998", titulo: "A rede que lê cheques", texto: "Yann LeCun e colegas treinam redes convolucionais para ler códigos postais e, com a LeNet-5, de 1998, cheques de banco. A máquina ligava imagem a símbolo, mas só a dez símbolos: os algarismos." },
      { quando: "2012", titulo: "Mil nomes para mil coisas", texto: "A AlexNet vence o ImageNet. A lista de respostas possíveis cresce para mil classes e continua fechada: se a foto for de algo fora da lista, a rede escolhe a classe menos errada." },
      { quando: "2015", titulo: "Uma frase no lugar da classe", texto: "Kelvin Xu e colegas geram legendas palavra por palavra, com atenção sobre partes da imagem. A resposta deixa de vir de uma lista. Os dois lados, visão e texto, passam a treinar juntos." },
      { quando: "2017", titulo: "O Transformer", texto: "A arquitetura feita para tradução só pede uma coisa da entrada: que seja uma sequência de vetores. Se uma imagem puder virar uma sequência, o mesmo bloco serve para os dois. É a porta por onde a visão entra." },
      { quando: "2020", titulo: "Uma imagem vale 16 × 16 palavras", texto: "Alexey Dosovitskiy e colegas cortam a imagem em quadradinhos e tratam cada um como uma palavra. O título do artigo do ViT é um trocadilho com *uma imagem vale mais que mil palavras*. A imagem finalmente fala a língua do Transformer." },
      { quando: "2021", titulo: "CLIP: o mesmo espaço", texto: "Alec Radford e colegas treinam dois codificadores, um de imagem e um de texto, para que os pares verdadeiros fiquem próximos. Classificar vira comparar a foto com frases. Sem exemplo rotulado do ImageNet, ele acerta 76,2 %." },
      { quando: "2023", titulo: "LLaVA: perguntar à imagem", texto: "Uma camada linear liga o codificador do CLIP a um modelo de linguagem aberto, e a foto entra na conversa como se fosse texto. Os dois lados já estavam prontos. O que se treinou primeiro foi a ponte entre eles." },
    ],
    alegorias: [
      { titulo: "O dicionário de duas línguas", texto: "Imagine um mapa em que a foto de um cachorro e a frase *foto de um cachorro* são postas no mesmo lugar. Para traduzir de uma língua para a outra, basta ver o que está perto. O CLIP desenha esse mapa, puxando os pares certos e afastando os errados.", ondeFalha: "um dicionário define. O mapa só diz o que costuma aparecer junto na internet, com os erros e os preconceitos de lá. E ele é ruim em contar e em ordem: *cão mordendo homem* e *homem mordendo cão* ficam quase no mesmo ponto." },
      { titulo: "O tradutor na reunião", texto: "O modelo de linguagem é um especialista que só lê português. O codificador de imagem só fala em vetores. A projeção é o tradutor no meio: não entende de visão nem de texto, só passa de um idioma para o outro. Por isso ela pode ser pequena.", ondeFalha: "um tradutor humano avisa quando algo não tem tradução. A projeção sempre entrega alguma coisa, e o modelo de linguagem completa o que faltou com o que é provável. É uma das origens da alucinação visual." },
    ],
  },
  mindmap: {
    label: "VLMs",
    note: "Imagem e texto no mesmo espaço de vetores.",
    children: [
      {
        label: "ViT",
        note: "A imagem vira uma sequência de patches.",
        children: [
          { label: "(H/P)² patches", note: "224/16 → 196, mais o [CLS]." },
          { label: "Projeção linear", note: "P·P·C números → vetor de dimensão d." },
        ],
      },
      {
        label: "CLIP",
        note: "Aproxima imagem e legenda, afasta os outros pares.",
        children: [
          { label: "Matriz N × N", note: "Pares certos na diagonal." },
          { label: "Temperatura τ", note: "Controla a confiança da softmax." },
          { label: "Zero-shot", note: "Classes viram frases." },
        ],
      },
      {
        label: "VLM gerativo",
        note: "Visão + projetor + modelo de linguagem.",
        children: [
          { label: "Tokens de imagem", note: "Entram na sequência como palavras." },
          { label: "Limitações", note: "Alucinação, detalhe fino, vieses." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Ler a probabilidade zero-shot como confiança absoluta: ela só reparte a massa entre as frases oferecidas. Se a classe certa não está na lista, o modelo dá probabilidade alta a alguma errada.",
    "Contar os patches como H/P em vez de (H/P)²: a imagem é cortada nas duas direções.",
    "Esquecer o token [CLS] ao contar a sequência do ViT (196 patches, 197 tokens).",
    "Achar que o CLIP gera texto: ele só mede quão bem uma imagem e um texto combinam. Para gerar, é preciso um modelo de linguagem ligado a ele.",
    "Usar similaridade sem normalizar os vetores: o CLIP compara cossenos; vetores mais longos ganhariam por tamanho, não por direção.",
    "Achar que patches menores são sempre melhores: veem mais detalhe, mas o custo da atenção cresce com o quadrado do número de tokens.",
  ],
  curiosities: [
    "O título do artigo do ViT é \"An image is worth 16x16 words\" (Dosovitskiy et al., 2020), um trocadilho com \"uma imagem vale mais que mil palavras\" e com os patches de 16 × 16.",
    "O CLIP foi treinado em 400 milhões de pares de imagem e texto da internet, com lotes de 32 768 pares. Sem ver nenhum exemplo rotulado do ImageNet, a maior versão acertou 76,2 % no zero-shot, perto de uma ResNet-50 treinada de forma supervisionada nele.",
    "O LLaVA (2023) ligou o codificador de imagem do CLIP a um modelo de linguagem aberto com só uma camada linear de projeção, e gerou com um modelo de texto boa parte das conversas sobre imagens usadas no ajuste.",
  ],
  applications: [
    {
      title: "Busca de imagens por texto",
      text: "Com os vetores do CLIP, buscar \"cachorro de óculos na praia\" num acervo é calcular o vetor da frase e achar as imagens de maior cosseno. Os vetores das imagens são calculados uma vez e guardados num índice; a busca fica rápida e não precisa de nenhuma etiqueta escrita por pessoas.",
    },
    {
      title: "Acessibilidade",
      text: "VLMs que descrevem imagens ajudam pessoas cegas ou com baixa visão a entender fotos, documentos e telas. Como o modelo pode alucinar, aplicações sérias deixam claro que a descrição é automática e permitem perguntar de novo sobre detalhes.",
    },
  ],
  quiz: [
    {
      id: "vlms-q1",
      kind: "num",
      nivel: 1,
      prompt: "Uma imagem 224 × 224 é cortada em patches 16 × 16. Quantos patches são, sem contar o [CLS]?",
      answer: 196,
      tolerance: 0.001,
      explanation: "(224/16)² = 14² = 196. Quem responde 14 contou só uma direção. Com o [CLS], a sequência tem 197 tokens.",
    },
    {
      id: "vlms-q2",
      kind: "mcq",
      nivel: 1,
      prompt: "No CLIP, o que é aprendido durante o treino?",
      options: [
        "Um codificador de imagem e um de texto que põem cada imagem perto da sua legenda no mesmo espaço de vetores.",
        "Um classificador para as 1 000 classes do ImageNet.",
        "Um modelo que gera legendas palavra por palavra.",
        "Um detector de objetos com caixas.",
      ],
      correct: 0,
      explanation:
        "O CLIP é contrastivo: só mede combinação entre imagem e texto. Não tem cabeça fixa de 1 000 classes (por isso faz zero-shot), não gera texto e não desenha caixas.",
    },
    {
      id: "vlms-q3",
      kind: "num",
      nivel: 2,
      prompt: "Cada patch 16 × 16 de uma imagem RGB vira um vetor antes da projeção. Quantos números ele tem?",
      answer: 768,
      tolerance: 0.001,
      explanation: "16·16·3 = 768. Quem esquece os 3 canais obtém 256. No ViT-B/16 esse número coincide com d = 768, mas são coisas diferentes: um é o tamanho do patch, o outro a dimensão do modelo.",
    },
    {
      id: "vlms-q4",
      kind: "mcq",
      nivel: 2,
      prompt: "Num lote de N pares do CLIP, onde estão os pares certos na matriz de similaridades N × N?",
      options: ["Na primeira linha.", "Na diagonal.", "Abaixo da diagonal.", "Em qualquer lugar; a ordem é sorteada."],
      correct: 1,
      explanation:
        "A imagem i e o texto i formam o par i, então o certo é a entrada (i, i). Os outros N − 1 de cada linha são negativos. \"Abaixo da diagonal\" lembra a máscara causal, que é outra coisa.",
    },
    {
      id: "vlms-q5",
      kind: "num",
      nivel: 3,
      prompt:
        "Cossenos da imagem com três frases: 0,30, 0,25 e 0,20. Com τ = 0,01, qual é a probabilidade zero-shot da primeira?",
      answer: 0.993262,
      alternativas: ["1/(1 + e⁻⁵ + e⁻¹⁰)", "1/(1 + e^(−1/2) + e⁻¹)", "1/(1 + e^(−0,05) + e^(−0,1))", "2/5"],
      tolerance: 0.002,
      explanation:
        "Escores 30, 25 e 20. Dividindo tudo por e³⁰, a softmax fica 1/(1 + e⁻⁵ + e⁻¹⁰), mais de 99 %. Quem aplica a softmax direto nos cossenos, sem dividir por τ, fica com os expoentes −0,05 e −0,1 e obtém ≈ 35 %, quase uniforme.",
    },
    {
      id: "vlms-q6",
      kind: "mcq",
      nivel: 3,
      prompt:
        "Uma foto de gato tem 99 % entre {gato, cachorro, carro}. Você acrescenta \"tigre\" à lista. A probabilidade de gato:",
      options: [
        "vai a zero",
        "continua 99 %, porque a imagem não mudou",
        "sobe, porque há mais classes",
        "pode cair bastante, porque a softmax reparte a massa com uma classe parecida, mesmo com a imagem igual",
      ],
      correct: 3,
      explanation:
        "O cosseno com \"gato\" não muda, mas a normalização da softmax inclui o tigre, que pode ter cosseno quase igual. O resultado depende do conjunto de rótulos. Ela não sobe ao acrescentar concorrentes e não zera, porque a softmax nunca dá zero.",
    },
    {
      id: "vlms-q7",
      kind: "num",
      nivel: 3,
      prompt: "Quantos parâmetros tem a projeção de patches de um ViT com patch 14, imagem RGB e d = 1 024 (matriz e viés)?",
      answer: 603136,
      alternativas: ["588·1024 + 1024", "588·1024 + 588", "196·1024 + 1024", "588·1024"],
      tolerance: 0.0001,
      explanation: "14·14·3 = 588 entradas; são 588·1024 pesos e 1024 vieses, um por saída: 603 136. Quem usa 196 entradas esqueceu os três canais de cor, e quem soma 588 pôs o viés do lado da entrada.",
    },
    {
      id: "vlms-q8",
      kind: "mcq",
      nivel: 4,
      prompt: "Num VLM como o LLaVA, o que faz o projetor?",
      options: [
        "Gera o texto da resposta.",
        "Corta a imagem em patches.",
        "Leva os vetores do codificador de visão para a dimensão e o \"espaço\" dos tokens do modelo de linguagem.",
        "Calcula a perda contrastiva.",
      ],
      correct: 2,
      explanation:
        "O projetor é a ponte: transforma a saída do ViT em algo que o modelo de linguagem recebe como se fossem palavras. Cortar em patches é o começo do ViT; gerar é o modelo de linguagem; a perda contrastiva é do treino do CLIP.",
    },
    {
      id: "vlms-q9",
      kind: "num",
      nivel: 4,
      prompt:
        "Trocar um ViT-B/16 em 224 × 224 (197 tokens) por um ViT-L/14 em 336 × 336 (577 tokens) multiplica o número de entradas da matriz de atenção por quanto?",
      answer: 8.579,
      tolerance: 0.01,
      explanation: "(577/197)² ≈ 2,929² ≈ 8,58. Quem faz só 577/197 ≈ 2,93 esqueceu que a matriz é n × n.",
    },
    {
      id: "vlms-q10",
      kind: "num",
      nivel: 4,
      prompt: "O CLIP usou lotes de 32 768 pares. Numa matriz de similaridades desse lote, quantas entradas são pares negativos (fora da diagonal)?",
      answer: 1073710000,
      alternativas: ["32768² − 32768", "32768²", "32768²/2", "32767"],
      tolerance: 0.0001,
      explanation:
        "A matriz tem N² entradas e N na diagonal: N² − N = 32768² − 32768. É mais de um bilhão de comparações por passo, quase todas de graça, porque os vetores já foram calculados: é por isso que lotes grandes compensam. 32767 são os negativos de uma linha só.",
    },
    {
      id: "vlms-q11",
      kind: "mcq",
      nivel: 5,
      prompt:
        "Um VLM descreve uma foto de cozinha e menciona \"uma geladeira\", mas não há geladeira na imagem. A explicação mais provável é:",
      options: [
        "o modelo de linguagem completou com o que costuma aparecer em cozinhas, e os poucos tokens da imagem não o impediram",
        "a câmera estava desfocada",
        "a temperatura do CLIP estava alta",
        "o projetor tem viés zero",
      ],
      correct: 0,
      explanation:
        "É a alucinação: o modelo de linguagem tem um forte \"esperado\" e a evidência visual, comprimida em algumas centenas de tokens, nem sempre se sobrepõe a ele. Foco não cria objetos, a temperatura do CLIP não entra na geração, e o viés do projetor não tem relação com isso.",
    },
    {
      id: "vlms-q12",
      kind: "num",
      nivel: 5,
      prompt:
        "Lote de 2 pares do CLIP com τ = 0,1. Cossenos: s₁₁ = 0,5, s₁₂ = 0,3, s₂₁ = 0,4, s₂₂ = 0,6. Quanto vale a perda InfoNCE simétrica (média das entropias cruzadas das linhas e das colunas)?",
      answer: 0.153926,
      alternativas: ["ln(1 + e⁻²)/2 + ln(1 + e⁻¹)/4 + ln(1 + e⁻³)/4", "ln(1 + e⁻²)", "ln(1 + e⁻¹)/2 + ln(1 + e⁻³)/2", "ln(1 + e^(−0,2))/2 + ln(1 + e^(−0,1))/4 + ln(1 + e^(−0,3))/4"],
      tolerance: 0.005,
      explanation:
        "Escores = cossenos/0,1: (5, 3; 4, 6). Linhas: −ln(e⁵/(e⁵ + e³)) = ln(1 + e⁻²), e a outra, com 6 contra 4, dá o mesmo. Colunas: 5 contra 4 dá ln(1 + e⁻¹), e 6 contra 3 dá ln(1 + e⁻³). A perda é a média das quatro (≈ 0,154). Quem faz só as linhas obtém ln(1 + e⁻²): a perda do CLIP é simétrica. Quem esquece o τ fica com expoentes dez vezes menores.",
    },
  ],
  problemIds: ["dl-zero-shot"],
};
