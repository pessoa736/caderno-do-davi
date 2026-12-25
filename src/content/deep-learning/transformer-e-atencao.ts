import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "transformer-e-atencao",
  title: "LLMs: Transformer e Atenção",
  summary:
    "A atenção deixa cada token buscar, entre todos os outros, os que importam para ele: compara a consulta com as chaves, passa os escores pela softmax e faz a média ponderada dos valores. O Transformer empilha essa operação com uma rede densa, conexões residuais e normalização.",
  objectives: [
    "Calcular à mão a atenção de uma consulta: escores, divisão por √dₖ, softmax e saída como média ponderada dos valores.",
    "Explicar por que os escores são divididos por √dₖ, ligando a variância do produto escalar à saturação da softmax.",
    "Montar uma matriz de atenção com e sem máscara causal e dizer o que cada linha significa.",
    "Contar parâmetros de uma camada de atenção e da rede densa de um bloco Transformer.",
    "Estimar o custo de memória da matriz de atenção e explicar por que ele cresce com o quadrado do contexto.",
    "Explicar como um LLM é pré-treinado e ajustado, e estimar a memória para rodá-lo localmente.",
  ],
  prerequisites: ["ativacao-perda-backprop"],
  antes: [
    { tema: "Produto escalar como semelhança", lembrete: "Grande quando os vetores apontam para o mesmo lado, zero quando são perpendiculares, negativo quando são opostos." },
    { tema: "Softmax", lembrete: "Faz a exponencial de cada escore e divide pela soma. O resultado são pesos positivos que somam 1." },
    { tema: "Matriz vezes matriz", lembrete: "(n × d) vezes (d × m) dá (n × m)." },
    { tema: "Token", lembrete: "Pedaço de texto, uma palavra ou parte dela, que vira um vetor." },
  ],
  hook: {
    question:
      "Uma frase tem 1 000 tokens. Numa camada de atenção, cada token calcula um escore com cada um dos tokens, inclusive ele mesmo. Quantos escores uma cabeça calcula? E se a frase passar para 2 000 tokens, a conta dobra?",
    answer:
      "São **1 000 × 1 000 = 1 000 000** escores por cabeça. Com 2 000 tokens viram 4 000 000: a conta **quadruplica**, não dobra. A atenção compara todos com todos, então o custo cresce com **n²**. É por isso que aumentar a janela de contexto de um modelo de linguagem é caro, e é por isso que existe tanta pesquisa em atenção mais barata. Em troca, qualquer token chega a qualquer outro em um passo só, sem precisar atravessar a frase inteira como numa rede recorrente.",
  },
  sections: [
    {
      title: "Por que atenção",
      body: `Antes do Transformer, texto era tratado por **redes recorrentes** (RNN, LSTM): a rede lê um token por vez e carrega um estado oculto de um passo para o seguinte. Isso tem dois problemas.

- **É sequencial:** o passo 500 só começa depois do 499, então a GPU não consegue processar a frase em paralelo.
- **A informação se perde no caminho:** a relação entre a primeira e a última palavra de um parágrafo precisa sobreviver a centenas de multiplicações, e o gradiente some ou explode pelo mesmo motivo do tópico de backpropagation.

A **atenção** resolve as duas coisas. Cada token olha diretamente para todos os outros e decide quanto cada um importa para ele. Em "o gato subiu no telhado porque **ele** estava com medo", o token "ele" pode dar peso alto a "gato" e baixo a "telhado", numa conta só.

> A imagem útil é a de uma **busca**. A consulta (*query*) é o que o token procura, cada chave (*key*) é a etiqueta de um token, e o valor (*value*) é o conteúdo que vem junto quando a etiqueta combina. A diferença para um banco de dados é que a busca é **suave**: em vez de devolver um resultado, devolve uma média de todos, ponderada pela combinação.`,
    },
    {
      title: "Atenção por produto escalar escalado",
      body: `Cada token tem um vetor xᵢ de dimensão d_model. Três matrizes aprendidas geram a consulta, a chave e o valor: qᵢ = W_Q xᵢ, kᵢ = W_K xᵢ e vᵢ = W_V xᵢ. Para uma consulta q:

1. **Escores:** sⱼ = q·kⱼ / √dₖ. Produto escalar grande quer dizer que a consulta combina com a chave.
2. **Pesos:** αⱼ = softmax(s)ⱼ. Ficam entre 0 e 1 e somam 1.
3. **Saída:** a média ponderada dos valores, Σⱼ αⱼ vⱼ.

Para todos os tokens de uma vez, empilhados em matrizes:

$$ \\operatorname{Atencao}(Q, K, V) = \\operatorname{softmax}\\!\\left(\\dfrac{QK^{\\mathsf T}}{\\sqrt{d_k}}\\right) V

**Por que dividir por √dₖ.** Se as componentes de q e k forem independentes, com média 0 e variância 1, o produto q·k é uma soma de dₖ termos e tem **variância dₖ**. Com dₖ = 64, o desvio padrão dos escores é 8. Escores tão espalhados fazem a softmax **saturar**: um peso fica perto de 1, os outros perto de 0, e o gradiente através da softmax quase some. Dividir por √dₖ = 8 traz o desvio de volta para perto de 1.

> A matriz softmax(QKᵀ/√dₖ) é a **matriz de atenção**: n × n, e a linha i diz quanto o token i olha para cada token. Toda linha soma 1.`,
      pausa: { pergunta: "Por que dividir os escores por √dₖ?", resposta: "Porque o produto escalar cresce com a dimensão. Sem dividir, um escore fica muito maior que os outros, a softmax dá quase tudo a ele, e o gradiente some." },
    },
    {
      title: "Várias cabeças e o bloco Transformer",
      body: `Uma cabeça de atenção aprende **um** jeito de relacionar tokens. A **atenção de múltiplas cabeças** roda h atenções em paralelo, cada uma com as próprias W_Q, W_K e W_V e dimensão dₖ = d_model/h. As h saídas são concatenadas e passam por uma última matriz W_O. Uma cabeça pode seguir concordância de gênero, outra a ligação entre verbo e sujeito, sem que ninguém diga isso a elas.

Um **bloco** do Transformer tem duas subcamadas, cada uma com **conexão residual** (soma a entrada à saída) e **normalização de camada**:

1. atenção de múltiplas cabeças;
2. uma rede densa aplicada a cada token separadamente, em geral de d_model para 4·d_model e de volta, com ReLU ou GELU no meio.

O modelo original de 2017 tinha um **codificador** e um **decodificador**, para tradução. Hoje há três famílias:

- **só codificador** (BERT): cada token vê a frase inteira; bom para classificar e buscar;
- **só decodificador** (GPT e a maioria dos modelos de linguagem): usa a **máscara causal**, em que o token i só vê os tokens j ≤ i, porque ao gerar texto o futuro ainda não existe;
- **codificador e decodificador** (T5, tradução).

A máscara causal é feita pondo −∞ nos escores acima da diagonal antes da softmax: e^(−∞) = 0, e o peso daquele par some.`,
    },
    {
      title: "Posição e custo",
      body: `A atenção não sabe a ordem dos tokens: embaralhar a frase embaralha as linhas da saída do mesmo jeito, e mais nada muda. Para "o cachorro mordeu o homem" não virar "o homem mordeu o cachorro", soma-se a cada token um **codificador de posição**. O artigo original usou senos e cossenos de frequências diferentes:

$$ PE_{(p,\\,2i)} = \\sin\\!\\left(\\dfrac{p}{10000^{2i/d}}\\right), \\qquad PE_{(p,\\,2i+1)} = \\cos\\!\\left(\\dfrac{p}{10000^{2i/d}}\\right)

Modelos recentes costumam usar posições aprendidas ou rotações aplicadas a q e k (RoPE), mas a ideia é a mesma: a posição precisa entrar no vetor.

**Custo.** A matriz de atenção tem n² entradas por cabeça e por camada. O tempo é da ordem de n²·d e a memória dessa matriz, n². Com n = 2 048, h = 12 e números de 2 bytes, só as matrizes de uma camada ocupam 12 · 2 048² · 2 B = 96 MiB. Dobrar o contexto multiplica isso por 4. Implementações como a FlashAttention calculam a mesma conta em blocos, sem guardar a matriz inteira; outras ideias limitam quem olha para quem (janelas, atenção esparsa).`,
      pausa: { pergunta: "Sem codificador de posição, \"gato come peixe\" e \"peixe come gato\" sairiam diferentes?", resposta: "Não: cada palavra receberia o mesmo vetor nas duas frases, só em outra ordem. A atenção olha o conteúdo, não o lugar. É a posição somada que diz quem come quem." },
    },
    {
      title: "Modelos de linguagem na prática",
      body: `Um **LLM** (modelo de linguagem grande) é um Transformer, quase sempre só decodificador, com bilhões de parâmetros. O caminho até ele:

1. **Tokens:** o texto é cortado em pedaços de palavra de um vocabulário fixo (dezenas de milhares de itens). Palavras comuns viram um token; palavras raras, vários. Cada token vira um vetor por uma tabela aprendida.
2. **Pré-treino:** em trilhões de tokens, a tarefa é **prever o próximo token**. Não precisa de rótulo: o próprio texto é a resposta. O BERT, que só tem codificador, é pré-treinado de outro jeito: esconde algumas palavras e prevê quais eram.
3. **Ajuste fino:** o modelo pré-treinado continua treinando em exemplos de instrução e resposta, e depois em preferências humanas (o RLHF do tópico de reforço). É isso que transforma um completador de texto num assistente.

Para **usar**, há dois caminhos. Por **API**, o texto vai para o servidor de quem hospeda o modelo e a cobrança é por token. **Localmente** (por exemplo com o Ollama), um modelo aberto roda no próprio computador, e o limite é a memória: só os pesos ocupam parâmetros × bytes por parâmetro. Um modelo de 8 bilhões de parâmetros em 16 bits pede 16 GB; quantizado para 4 bits, uns 4 GB.

> Gerar não é consultar um banco de dados: o modelo produz o token mais plausível dado o contexto. Daí vêm as respostas fluentes e erradas, as \"alucinações\".`,
      pausa: { pergunta: "Por que a máscara causal é necessária no treino?", resposta: "Porque no treino a frase inteira está na entrada, e o modelo poderia espiar a palavra que deve prever. A máscara esconde o futuro, como será na hora de gerar." },
    },
  ],
  workedExamples: [
    {
      statement:
        "Atenção de uma consulta em d = 2: q = (2, 0); chaves k₁ = (1, 0), k₂ = (0, 1), k₃ = (1, 1); valores iguais às chaves (v = k). Calcule os escores escalados, os pesos e a saída.",
      steps: [
        "Produtos escalares: q·k₁ = 2, q·k₂ = 0, q·k₃ = 2.",
        "Divide por √d = √2 ≈ 1,414: escores (1,414; 0; 1,414).",
        "Exponenciais: e^1,414 ≈ 4,113, e⁰ = 1, e^1,414 ≈ 4,113. Soma ≈ 9,227.",
        "Pesos: α ≈ (0,4458; 0,1084; 0,4458). Somam 1.",
        "Saída = 0,4458·(1, 0) + 0,1084·(0, 1) + 0,4458·(1, 1) ≈ (0,892; 0,554).",
        "Leitura: k₂ é perpendicular a q e ficou com pouco peso, mas não zero. A softmax nunca zera ninguém; só a máscara zera.",
      ],
      answer: "Pesos ≈ (0,446; 0,108; 0,446) e saída ≈ (0,892; 0,554).",
      porque: { pergunta: "Por que k₁ e k₃ ficaram com o mesmo peso, se são vetores diferentes?", resposta: "Porque a consulta é (2, 0) e só olha a primeira coordenada, que vale 1 nas duas. A segunda coordenada de k₃ não muda o escore, mas aparece na saída, porque lá entra o valor." },
    },
    {
      statement:
        "O Transformer base de 2017 tem d_model = 512, h = 8 cabeças e rede densa de 2 048 neurônios. Quanto vale dₖ? Quantos parâmetros têm a atenção e a rede densa de um bloco? Para um contexto de 1 000 tokens, quantas entradas têm as matrizes de atenção de uma camada?",
      steps: [
        "dₖ = d_model/h = 512/8 = 64.",
        "Atenção: W_Q, W_K, W_V e W_O são 512 × 512 com viés: 4·(512² + 512) = 1 050 624 parâmetros. Repare que o número de cabeças não muda essa conta: as cabeças dividem a mesma dimensão.",
        "Rede densa: 512 → 2 048 → 512, com vieses: 512·2 048 + 2 048 + 2 048·512 + 512 = 2 099 712 parâmetros.",
        "A rede densa tem cerca do dobro dos parâmetros da atenção. Boa parte do \"conhecimento\" do modelo mora nela.",
        "Matrizes de atenção: 8 cabeças × 1 000² = 8 000 000 entradas por camada.",
      ],
      answer: "dₖ = 64; atenção com 1 050 624 parâmetros; rede densa com 2 099 712; 8 milhões de entradas de atenção por camada.",
      porque: { pergunta: "Por que o número de cabeças não muda o número de parâmetros?", resposta: "Porque as cabeças dividem a mesma dimensão: 8 cabeças de 64 ocupam as mesmas 512 colunas de uma só. Muda o que cada parte aprende a olhar, e não o tamanho das matrizes." },
    },
  ],
  simulation: {
    id: "atencao-2d",
    prompt:
      "Gire a consulta e veja os pesos migrarem para as chaves que apontam para o mesmo lado. Depois aumente a nitidez: a softmax concentra o peso num token só.",
  },
  moreSimulations: [
    {
      id: "matriz-atencao",
      prompt:
        "Aumente a dimensão dₖ com e sem a divisão por √dₖ e acompanhe o peso máximo médio. Depois ligue a máscara causal e veja o triângulo de cima zerar.",
    },
  ],
  historia: {
    marcos: [
      { quando: "1991", titulo: "A memória curta das redes recorrentes", texto: "Sepp Hochreiter mostra que, numa rede que lê uma palavra por vez, o gradiente some com a distância. Na prática, ela esquece o começo da frase. Boa parte do que veio depois foi tentativa de consertar isso." },
      { quando: "1995–1997", titulo: "A LSTM guarda o que importa", texto: "Hochreiter e Jürgen Schmidhuber criam a LSTM, com uma memória protegida por portas que decidem o que entra e o que sai; a porta de esquecer é de 1999. Ela virou a escolha padrão entre as redes recorrentes." },
      { quando: "2014", titulo: "A atenção aparece", texto: "Dzmitry Bahdanau, Kyunghyun Cho e Yoshua Bengio trabalham com tradução. Em vez de espremer a frase num vetor só, deixam a rede olhar de novo para as palavras de origem a cada palavra que escreve. A atenção nasceu como ajudante de uma rede recorrente." },
      { quando: "2015", titulo: "Atenção em imagens", texto: "Kelvin Xu e colegas usam a mesma ideia para descrever fotos: a cada palavra da legenda, a rede olha para uma parte da imagem. Os pesos podem ser desenhados por cima da foto, e dá para ver *onde* ela estava olhando em cada palavra." },
      { quando: "2017", titulo: "Só a atenção", texto: "*Attention is all you need*, de Vaswani e colegas, joga fora a recorrência. Todas as palavras são processadas ao mesmo tempo, o que combina com placas de vídeo. O modelo base treinou em cerca de 12 horas, em 8 delas. O preço é a conta crescer com o quadrado do tamanho do texto." },
      { quando: "2022", titulo: "O mesmo bloco conversa", texto: "O InstructGPT, antecessor direto do ChatGPT, é um Transformer só com decodificador, treinado para prever a próxima palavra e depois ajustado com a opinião de pessoas. A arquitetura é, em essência, a de cinco anos antes." },
    ],
    alegorias: [
      { titulo: "A pergunta na biblioteca", texto: "Você chega com uma pergunta (*query*). Cada livro tem uma etiqueta na lombada (*key*) e um conteúdo (*value*). Você compara a pergunta com todas as etiquetas e leva para casa uma mistura dos conteúdos, com mais peso nos que combinam.", ondeFalha: "na biblioteca você leva um ou dois livros. Na atenção leva um pouco de todos, com pesos que somam 1. E aqui as etiquetas não foram escritas por ninguém: a rede aprende a perguntar e a etiquetar ao mesmo tempo." },
      { titulo: "A mesa redonda", texto: "Numa rede recorrente a frase passa de pessoa em pessoa, em fila, e a última só sabe o que chegou até ela. No Transformer todos sentam à mesma mesa e cada um ouve quem quiser. Por isso é rápido. E por isso é preciso um crachá com o número da cadeira: sem ele, ninguém sabe a ordem.", ondeFalha: "na mesa, dobrar o número de pessoas não atrapalha tanto. Na atenção, dobrar o texto quadruplica o número de pares a comparar, e é isso que limita o tamanho do contexto." },
    ],
  },
  mindmap: {
    label: "Transformer e atenção",
    note: "Cada token busca os tokens que importam para ele.",
    children: [
      {
        label: "Q, K, V",
        note: "Consulta, chave e valor, gerados por três matrizes aprendidas.",
        children: [
          { label: "Escore q·k/√dₖ", note: "Combinação entre consulta e chave." },
          { label: "Softmax", note: "Pesos entre 0 e 1 que somam 1." },
          { label: "Σ αⱼ vⱼ", note: "Saída: média ponderada dos valores." },
        ],
      },
      { label: "√dₖ", note: "Sem ela, os escores crescem e a softmax satura." },
      {
        label: "Bloco",
        note: "Atenção + rede densa, com residual e normalização.",
        children: [
          { label: "Múltiplas cabeças", note: "h atenções em paralelo, dₖ = d_model/h." },
          { label: "Máscara causal", note: "Token i só vê j ≤ i: modelos que geram texto." },
        ],
      },
      {
        label: "Posição e custo",
        note: "A atenção ignora a ordem e custa n².",
        children: [
          { label: "Codificação posicional", note: "Senos, posições aprendidas ou RoPE." },
          { label: "n² por cabeça", note: "Dobrar o contexto quadruplica a matriz." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Esquecer a divisão por √dₖ: em dimensão alta a softmax satura, quase todo o peso vai para um token e o gradiente some.",
    "Achar que a softmax zera os tokens irrelevantes: ela dá peso pequeno, nunca zero. Só a máscara (−∞ antes da softmax) zera um par.",
    "Pensar que mais cabeças aumentam os parâmetros da atenção: com d_model fixo, as cabeças dividem a dimensão (dₖ = d_model/h) e a conta 4·(d² + d) não muda.",
    "Dizer que o custo da atenção é linear no tamanho do texto: a matriz tem n² entradas, então dobrar o contexto quadruplica tempo e memória dessa parte.",
    "Achar que a atenção sabe a ordem das palavras: sem codificação de posição, ela trata a frase como um conjunto.",
    "Somar a máscara causal depois da softmax: a linha deixa de somar 1. A máscara entra nos escores, antes.",
  ],
  curiosities: [
    "O artigo que apresentou o Transformer, \"Attention is all you need\" (Vaswani et al., 2017), foi escrito para tradução automática. O modelo base foi treinado em 8 GPUs por cerca de 12 horas.",
    "A atenção já existia antes do Transformer: Bahdanau, Cho e Bengio a usaram em 2014 junto com uma rede recorrente, também para tradução. A novidade de 2017 foi tirar a recorrência e deixar só a atenção.",
    "O \"T\" de GPT é de Transformer: Generative Pre-trained Transformer. O BERT, do Google, usa só o codificador; o GPT, só o decodificador com máscara causal.",
    "O mesmo bloco serve para imagem, áudio e proteína: basta transformar a entrada numa sequência de vetores. O tópico de VLMs mostra como uma imagem vira sequência.",
  ],
  applications: [
    {
      title: "O que é a janela de contexto de um chatbot",
      text: "É o n da matriz de atenção: quantos tokens o modelo considera de uma vez. Como a memória dessa parte cresce com n², janelas longas exigem truques de implementação (cálculo em blocos, como a FlashAttention) e são mais caras por token. Quando a conversa passa da janela, o começo simplesmente deixa de ser visto.",
    },
    {
      title: "Gerar texto um token por vez",
      text: "Com a máscara causal, a saída na posição i depende só dos tokens até i. Na geração, o modelo prevê o próximo token, acrescenta-o à sequência e repete. As chaves e valores dos tokens antigos não mudam, então ficam guardados (o cache KV) e cada passo novo só calcula a linha nova da matriz de atenção.",
    },
  ],
  quiz: [
    {
      id: "transformer-e-atencao-q1",
      kind: "mcq",
      nivel: 1,
      prompt: "Na atenção, o que a softmax faz com os escores de uma consulta?",
      options: [
        "Transforma os escores em pesos entre 0 e 1 que somam 1.",
        "Escolhe o maior escore e zera os outros.",
        "Divide cada escore por √dₖ.",
        "Soma os valores sem ponderar.",
      ],
      correct: 0,
      explanation:
        "A softmax gera uma distribuição: todos os pesos são positivos e somam 1. Ela não zera ninguém (isso seria um argmax, que não tem gradiente útil). A divisão por √dₖ vem antes, nos escores, e a soma dos valores é ponderada justamente por esses pesos.",
    },
    {
      id: "transformer-e-atencao-q2",
      kind: "mcq",
      nivel: 1,
      prompt: "Na analogia da busca, a consulta, a chave e o valor correspondem a:",
      options: [
        "a posição, a palavra e a frase",
        "a entrada, a saída e o erro da rede",
        "o peso, o viés e a ativação de um neurônio",
        "o que o token procura, a etiqueta de cada token e o conteúdo que vem quando a etiqueta combina",
      ],
      correct: 3,
      explanation:
        "A consulta é comparada com as chaves por produto escalar; a combinação decide o peso, e o que entra na média é o valor. Peso, viés e ativação são de um neurônio denso; posição é um ingrediente à parte (codificação posicional).",
    },
    {
      id: "transformer-e-atencao-q3",
      kind: "num",
      nivel: 2,
      prompt: "Escores de uma consulta: (1, 0, −1). Qual é o peso do primeiro token depois da softmax?",
      answer: 0.665241,
      alternativas: ["e/(e + 1 + e⁻¹)", "e/(e + 1)", "e/(e + 2)", "1/3"],
      tolerance: 0.005,
      explanation:
        "e¹/(e¹ + e⁰ + e⁻¹) = e/(e + 1 + e⁻¹), 67 %. Quem normaliza sem exponencial não consegue, porque a soma dos escores é zero. Quem esquece o e⁻¹ obtém e/(e + 1), 73 %.",
    },
    {
      id: "transformer-e-atencao-q4",
      kind: "num",
      nivel: 2,
      prompt: "Um modelo tem d_model = 768 e 12 cabeças de atenção. Quanto vale dₖ, a dimensão de cada cabeça?",
      answer: 64,
      tolerance: 0.001,
      explanation:
        "dₖ = d_model/h = 768/12 = 64. As cabeças dividem a dimensão do modelo, em vez de cada uma ter 768. Esse é o BERT base.",
    },
    {
      id: "transformer-e-atencao-q5",
      kind: "mcq",
      nivel: 2,
      prompt: "Para que serve a máscara causal?",
      options: [
        "Para esconder tokens de pontuação.",
        "Para o token i só olhar os tokens j ≤ i, como é preciso ao gerar texto um token por vez.",
        "Para reduzir o número de parâmetros pela metade.",
        "Para dividir os escores por √dₖ.",
      ],
      correct: 1,
      explanation:
        "Ao gerar, o futuro ainda não existe; se o treino deixasse ver o próximo token, o modelo só copiaria. A máscara não muda parâmetros (só zera pesos de pares) e não tem relação com pontuação nem com a escala √dₖ.",
    },
    {
      id: "transformer-e-atencao-q6",
      kind: "num",
      nivel: 3,
      prompt:
        "Quantos parâmetros tem uma camada de atenção com d_model = 512, contando W_Q, W_K, W_V e W_O, todas 512 × 512 e com viés?",
      answer: 1050620,
      alternativas: ["4·(512² + 512)", "3·(512² + 512)", "4·512² + 512", "4·512²"],
      tolerance: 0.0001,
      explanation:
        "São quatro matrizes de 512 × 512, cada uma com 512 vieses: 4·(512² + 512) = 1 050 624. O número de cabeças não entra: com 8 cabeças, cada uma usa uma fatia de 64 colunas das mesmas matrizes. Quem conta só três matrizes esquece a W_O, que mistura as cabeças.",
    },
    {
      id: "transformer-e-atencao-q7",
      kind: "mcq",
      nivel: 3,
      prompt: "Por que os escores são divididos por √dₖ?",
      options: [
        "Para normalizar o comprimento dos vetores valor.",
        "Para que os pesos somem 1.",
        "Porque o produto escalar de vetores aleatórios tem variância proporcional a dₖ, e escores grandes fazem a softmax saturar e o gradiente sumir.",
        "Porque a máscara causal exige.",
      ],
      correct: 2,
      explanation:
        "Somar dₖ produtos de variância 1 dá variância dₖ, desvio √dₖ; dividir por √dₖ volta o desvio a 1. Os pesos já somam 1 por causa da softmax, com ou sem escala. Os valores não são tocados, e a máscara é independente da escala.",
    },
    {
      id: "transformer-e-atencao-q8",
      kind: "mcq",
      nivel: 3,
      prompt: "Se você embaralhar a ordem dos tokens de entrada de uma camada de atenção sem codificação de posição, a saída:",
      options: [
        "vira zero",
        "muda completamente, porque cada token vê vizinhos diferentes",
        "fica igual, na ordem original",
        "sai embaralhada do mesmo jeito, com os mesmos vetores: a atenção não percebe a ordem",
      ],
      correct: 3,
      explanation:
        "A atenção trata a entrada como um conjunto: cada saída depende de q do token e de todas as chaves e valores, sem olhar posição. Por isso a ordem tem de entrar no vetor, pela codificação posicional. \"Vizinhos\" é uma ideia de convolução e de RNN, não de atenção.",
    },
    {
      id: "transformer-e-atencao-q13",
      kind: "num",
      nivel: 3,
      prompt: "Quantos GB (10⁹ bytes) ocupam só os pesos de um modelo de 8 bilhões de parâmetros guardados em 16 bits?",
      answer: 16,
      tolerance: 0.001,
      unit: "GB",
      explanation:
        "16 bits = 2 bytes; 8 · 10⁹ · 2 = 16 · 10⁹ bytes = 16 GB. Em 4 bits seriam 4 GB, que é por isso que modelos locais costumam ser quantizados. Quem usa 16 bytes por parâmetro confundiu bits com bytes.",
    },
    {
      id: "transformer-e-atencao-q9",
      kind: "num",
      nivel: 4,
      prompt:
        "Um modelo com 12 cabeças processa 2 048 tokens. As matrizes de atenção de uma camada são guardadas em números de 2 bytes. Quantos MiB elas ocupam? (1 MiB = 2²⁰ bytes.)",
      answer: 96,
      tolerance: 0.005,
      unit: "MiB",
      explanation:
        "12 · 2 048² · 2 B = 12 · 4 194 304 · 2 = 100 663 296 B = 96 MiB. Só uma camada, de um exemplo. Quem faz 12 · 2 048 · 2 esqueceu que a matriz é n × n. É esse n² que a FlashAttention evita guardar.",
    },
    {
      id: "transformer-e-atencao-q10",
      kind: "num",
      nivel: 4,
      prompt:
        "Numa matriz de atenção com máscara causal para uma frase de 6 tokens, quantas entradas ficam com peso possivelmente diferente de zero?",
      answer: 21,
      tolerance: 0.001,
      explanation:
        "A linha i tem i entradas liberadas (j de 1 a i): 1 + 2 + … + 6 = 6·7/2 = 21. Quem conta 15 contou só abaixo da diagonal, esquecendo que cada token olha para si mesmo. Quem conta 36 esqueceu a máscara.",
    },
    {
      id: "transformer-e-atencao-q11",
      kind: "mcq",
      nivel: 5,
      prompt:
        "Numa cabeça de atenção, todas as chaves ficaram iguais (k₁ = k₂ = … = kₙ). O que acontece com a saída para qualquer consulta?",
      options: [
        "Vira a média simples dos valores, porque todos os escores são iguais e a softmax dá 1/n a cada um.",
        "Vira o valor do primeiro token.",
        "Vira zero, porque a softmax se anula.",
        "Depende só da consulta, não dos valores.",
      ],
      correct: 0,
      explanation:
        "Com chaves iguais, q·kⱼ é o mesmo para todo j; softmax de números iguais é uniforme, 1/n; a saída é (1/n)Σvⱼ. A consulta deixa de importar, e não o contrário. Nenhum token é favorecido e nada se anula.",
    },
    {
      id: "transformer-e-atencao-q12",
      kind: "mcq",
      nivel: 5,
      prompt:
        "Um time quer passar o contexto de um modelo de 4 096 para 32 768 tokens sem mudar mais nada. Na parte da atenção, a memória das matrizes de atenção (se fossem guardadas inteiras) e o número de parâmetros mudam como?",
      options: [
        "A memória cresce 8 vezes; os parâmetros, 64.",
        "Os dois crescem 8 vezes.",
        "A memória cresce 64 vezes; os parâmetros não mudam.",
        "Nada muda, porque a atenção é feita em paralelo.",
      ],
      correct: 2,
      explanation:
        "O contexto cresce 8 vezes e a matriz é n², então 8² = 64. Os parâmetros (W_Q, W_K, W_V, W_O) dependem de d_model, não de n: o mesmo modelo lê textos de qualquer tamanho. Paralelismo muda o tempo de relógio, não a quantidade de contas nem de memória. A codificação de posição é o que pode precisar de ajuste para posições que o treino nunca viu.",
    },
  ],
  problemIds: ["dl-atencao"],
};
