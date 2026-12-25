import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "ativacao-perda-backprop",
  title: "Ativação, Perda e Backpropagation",
  summary:
    "A ativação dá não linearidade, a perda mede o erro, e o backpropagation aplica a regra da cadeia de trás para frente para obter o gradiente de cada peso; a descida do gradiente usa esse gradiente para corrigir os pesos.",
  objectives: [
    "Calcular sigmoide, tanh, ReLU e softmax e suas derivadas num ponto.",
    "Escolher a função de ativação de saída e a perda adequadas para regressão, classificação binária e multiclasse.",
    "Calcular MSE e entropia cruzada (binária e categórica) para uma previsão.",
    "Executar à mão um passo de backpropagation numa rede pequena, pela regra da cadeia.",
    "Explicar o gradiente que some com sigmoide em redes profundas e o papel da taxa de aprendizado.",
  ],
  prerequisites: ["perceptron-e-mlp"],
  antes: [
    { tema: "Regra da cadeia", lembrete: "Se L depende de ŷ, e ŷ depende de z, então dL/dz = (dL/dŷ)·(dŷ/dz)." },
    { tema: "Derivada como inclinação", lembrete: "Positiva: aumentar w aumenta L. Negativa: aumentar w diminui L." },
    { tema: "Exponencial e logaritmo", lembrete: "e⁰ = 1, e⁻ᶻ = 1/eᶻ, ln 1 = 0, e o ln de um número entre 0 e 1 é negativo." },
    { tema: "Probabilidade", lembrete: "Fica entre 0 e 1, e as de todas as classes somam 1." },
  ],
  hook: {
    question:
      "Uma rede de 10 camadas usa sigmoide em todas. A derivada da sigmoide nunca passa de 0,25. Quanto do gradiente da saída, no máximo, chega aos pesos da primeira camada?",
    answer:
      "No máximo **0,25¹⁰ ≈ 9,5 × 10⁻⁷**, menos de um milionésimo, sem contar os pesos. Pela regra da cadeia, o gradiente que chega a uma camada é um **produto** de derivadas das camadas seguintes. Se cada fator é ≤ 0,25, o produto despenca exponencialmente: as primeiras camadas praticamente não aprendem. É o **gradiente que some** (vanishing gradient), e é a principal razão de a **ReLU**, com derivada 1 para z > 0, ter virado o padrão nas camadas ocultas.",
  },
  sections: [
    {
      title: "Funções de ativação",
      body: `- **Sigmoide:** σ(z) = 1/(1 + e⁻ᶻ), com saída em (0, 1). Derivada: **σ′(z) = σ(z)(1 − σ(z))**, máxima em z = 0, onde vale 0,25. **Satura** para |z| grande, onde a derivada fica perto de 0.
- **Tanh:** saída em (−1, 1), centrada em zero. Derivada: 1 − tanh²(z), máxima de 1 em z = 0. Também satura.
- **ReLU:** max(0, z). Derivada 1 se z > 0 e 0 se z < 0. É barata e não satura para z > 0, mas um neurônio com z sempre negativo \"morre\", porque o gradiente é sempre 0. A **Leaky ReLU**, max(0,01z, z), evita isso.
- **Softmax** (saída multiclasse): pᵢ = e^(zᵢ) / Σⱼ e^(zⱼ). Transforma escores em probabilidades que somam 1, e preserva a ordem dos escores.

Uso típico: **ReLU nas ocultas**. Na saída: **linear** para regressão, **sigmoide** para classificação binária e **softmax** para multiclasse.

> Na prática, a softmax é calculada como e^(zᵢ − max z) para não estourar o exponencial. O resultado é o mesmo.`,
      pausa: { pergunta: "Numa sigmoide com z = 10, a saída muda muito se z passar para 11?", resposta: "Quase nada: de 0,99995 para 0,99998. A curva já está plana, a derivada é quase zero, e o peso quase não aprende. É a saturação." },
    },
    {
      title: "Funções de perda",
      body: `A **perda** L mede quão longe a previsão ŷ está do alvo y. Treinar é minimizar L em média sobre os dados.

- **MSE** (regressão): L = (1/n) Σ (y − ŷ)². Muitos textos usam ½(y − ŷ)² por exemplo, para a derivada ficar só (ŷ − y).
- **Entropia cruzada binária** (saída sigmoide): L = −[y ln ŷ + (1 − y) ln(1 − ŷ)]. Com y = 1 e ŷ = 0,8: L = −ln 0,8 ≈ 0,223.
- **Entropia cruzada categórica** (saída softmax, alvo one-hot): L = −Σ yᵢ ln ŷᵢ = −ln(ŷ da classe correta).

Por que entropia cruzada, e não MSE, na classificação? Porque ela pune com força previsões **confiantes e erradas**: ŷ = 0,01 para a classe certa dá L = −ln 0,01 ≈ 4,6. Além disso, combinada com sigmoide ou softmax, ela produz um gradiente simples, **ŷ − y**, que não satura.`,
      pausa: { pergunta: "O alvo é y = 1, e duas previsões erram: ŷ = 0,4 e ŷ = 0,01. Quantas vezes a entropia cruzada castiga mais a segunda?", resposta: "Cerca de 5 vezes: −ln 0,4 ≈ 0,92 e −ln 0,01 ≈ 4,6. Errar com certeza custa caro, e é isso que empurra a rede para fora do erro." },
    },
    {
      title: "Backpropagation: a regra da cadeia de trás para frente",
      body: `Para atualizar um peso, precisamos de ∂L/∂w. Numa rede, L depende de w por uma cadeia de funções: w → z → a → … → ŷ → L. A **regra da cadeia** dá:

$$ \\dfrac{\\partial L}{\\partial w} = \\dfrac{\\partial L}{\\partial \\hat y} \\cdot \\dfrac{\\partial \\hat y}{\\partial z} \\cdot \\dfrac{\\partial z}{\\partial w}

O **backpropagation** organiza essa conta para não repetir trabalho:

1. **Forward:** calcula e guarda todos os z e a, camada a camada.
2. **Perda:** calcula L.
3. **Backward:** começa por ∂L/∂ŷ e vai multiplicando pelas derivadas locais, de trás para frente. O \"sinal de erro\" de uma camada é reaproveitado pela anterior.
4. **Atualização:** w ← w − η ∂L/∂w.

Para uma camada densa, com δˡ = ∂L/∂zˡ:

$$ \\dfrac{\\partial L}{\\partial W^l} = \\delta^l\\,(a^{l-1})^{\\mathsf T} \\qquad \\dfrac{\\partial L}{\\partial b^l} = \\delta^l
$$ \\delta^{l-1} = (W^l)^{\\mathsf T}\\,\\delta^l \\odot \\sigma'(z^{l-1})

O custo do backward é da mesma ordem que o do forward. É isso que torna viável treinar redes com milhões de parâmetros. No PyTorch, o **autograd** monta o grafo de computação no forward e o loss.backward() aplica essas regras sozinho.`,
    },
    {
      title: "Descida do gradiente e taxa de aprendizado",
      body: `O gradiente aponta para onde a perda **cresce** mais. Andamos no sentido oposto:

$$ w \\leftarrow w - \\eta\\,\\nabla L

- **η grande demais:** o passo atravessa o mínimo, a perda oscila ou diverge.
- **η pequeno demais:** converge, mas devagar, e pode ficar preso em platôs.
- **Batch, mini-batch e SGD:** calcular o gradiente com todos os dados, com lotes (o padrão, de 32 a 256 exemplos) ou com um exemplo por vez. Lotes menores dão passos mais ruidosos, mas mais baratos, e o ruído ajuda a sair de platôs.

Otimizadores como **momentum** e **Adam** ajustam o passo usando a história dos gradientes. São o assunto seguinte, junto com regularização.`,
      pausa: { pergunta: "A perda sobe e desce a cada passo, cada vez mais alto. O que está errado?", resposta: "A taxa de aprendizado, grande demais: cada passo atravessa o mínimo e cai mais longe do outro lado. Diminua o η." },
    },
  ],
  workedExamples: [
    {
      statement:
        "Um único neurônio sigmoide com perda L = ½(ŷ − y)²: x = 1,5, w = 0,8, b = −0,2, alvo y = 1, η = 0,5. Faça um passo completo de forward, backward e atualização.",
      steps: [
        "Forward: z = 0,8·1,5 − 0,2 = 1,0; ŷ = σ(1) ≈ 0,7311; L = ½(0,7311 − 1)² ≈ 0,03616.",
        "∂L/∂ŷ = ŷ − y = −0,2689.",
        "∂ŷ/∂z = ŷ(1 − ŷ) = 0,7311 · 0,2689 ≈ 0,1966.",
        "δ = ∂L/∂z = −0,2689 · 0,1966 ≈ −0,05288. Então ∂L/∂w = δ·x = −0,07932 e ∂L/∂b = δ = −0,05288.",
        "Atualização: w ← 0,8 − 0,5·(−0,07932) ≈ 0,8397; b ← −0,2 − 0,5·(−0,05288) ≈ −0,1736.",
        "Conferência: com os novos pesos, L cai de 0,03616 para ≈ 0,03185. O passo foi na direção certa.",
      ],
      answer: "w ≈ 0,8397 e b ≈ −0,1736. A perda caiu de 0,0362 para 0,0318.",
      porque: { pergunta: "Por que w aumentou, se o gradiente deu negativo?", resposta: "Porque se anda contra o gradiente, e tirar um número negativo soma. Gradiente negativo quer dizer que aumentar w diminui a perda, e a previsão, 0,73, estava mesmo abaixo do alvo, 1." },
    },
    {
      statement:
        "Rede 1–1–1: h = ReLU(w₁x + b₁) e ŷ = w₂h + b₂, com perda ½(ŷ − y)². Dados: x = 1, w₁ = 2, b₁ = −1, w₂ = 0,5, b₂ = 0, y = 1. Calcule os quatro gradientes.",
      steps: [
        "Forward: z₁ = 2·1 − 1 = 1; h = ReLU(1) = 1; ŷ = 0,5·1 + 0 = 0,5; L = ½(0,5 − 1)² = 0,125.",
        "Saída: ∂L/∂ŷ = ŷ − y = −0,5. Como ŷ é linear em w₂ e b₂: ∂L/∂w₂ = −0,5·h = −0,5 e ∂L/∂b₂ = −0,5.",
        "Volta para a oculta: ∂L/∂h = ∂L/∂ŷ · w₂ = −0,5·0,5 = −0,25.",
        "Pela ReLU, com z₁ = 1 > 0, a derivada é 1: ∂L/∂z₁ = −0,25.",
        "∂L/∂w₁ = ∂L/∂z₁ · x = −0,25 e ∂L/∂b₁ = −0,25.",
        "Se fosse z₁ < 0, a ReLU daria derivada 0, e w₁ e b₁ não receberiam gradiente nenhum: é o neurônio \"morto\".",
      ],
      answer: "∂L/∂w₂ = −0,5; ∂L/∂b₂ = −0,5; ∂L/∂w₁ = −0,25; ∂L/∂b₁ = −0,25.",
      porque: { pergunta: "Por que a conta começa pela saída, e não pela entrada?", resposta: "Porque o gradiente de cada camada usa o da seguinte: ∂L/∂h precisa de ∂L/∂ŷ, e ∂L/∂w₁ precisa de ∂L/∂h. De trás para a frente, cada número é calculado uma vez só e reaproveitado." },
    },
  ],
  simulation: {
    id: "treino-neuronio",
    prompt:
      "O peso começa em −4, com a previsão muito errada. Com qual das duas perdas o neurônio se corrige primeiro, usando a mesma taxa? Arrisque antes de dar os 10 passos.",
  },
  historia: {
    marcos: [
      { quando: "1960", titulo: "Um parente na teoria de controle", texto: "Henry Kelley, na teoria de controle, trabalha com um precursor do método, que leva a informação do fim para o começo. O problema é o mesmo do treino: saber como um ajuste no começo muda o resultado no fim." },
      { quando: "1969", titulo: "A primeira ReLU", texto: "Kunihiko Fukushima usa, em redes para visão, uma ativação que zera os negativos e deixa passar os positivos. Só viraria padrão mais de quarenta anos depois; até lá, a sigmoide foi a escolha comum." },
      { quando: "1970", titulo: "Linnainmaa publica o algoritmo", texto: "Na dissertação de mestrado, Seppo Linnainmaa descreve o modo reverso da diferenciação automática, com um programa em FORTRAN. É o backpropagation, sem falar de redes neurais: calcular todas as derivadas numa única passada para trás." },
      { quando: "1974–1982", titulo: "Werbos liga as duas coisas", texto: "Paul Werbos trabalha com a ideia na tese de doutorado, em 1974, e em 1982 a aplica a redes neurais. A peça que faltava estava pronta quatro anos antes do artigo que a tornou famosa." },
      { quando: "1986", titulo: "O artigo da Nature", texto: "Rumelhart, Hinton e Williams publicam *Learning representations by back-propagating errors* e popularizam o método. Em 1989, Yann LeCun e colegas o usam para ler códigos postais escritos à mão. O treino levou três dias." },
      { quando: "1991", titulo: "O gradiente some", texto: "Sepp Hochreiter analisa por que redes profundas não treinavam: a cada camada com sigmoide o gradiente é multiplicado por um número menor que 1. Depois de muitas, não sobra quase nada. É a conta do $0{,}25^{n}$ deste tópico." },
      { quando: "2011", titulo: "A ReLU volta", texto: "Xavier Glorot e colegas mostram que redes profundas treinam melhor com a ReLU, que tem derivada 1 na parte ativa. Uma função de uma linha, conhecida desde 1969, resolve boa parte do problema de vinte anos antes." },
    ],
    alegorias: [
      { titulo: "O telefone sem fio ao contrário", texto: "A última pessoa da fila descobre o erro e conta para a de trás quanto cada uma contribuiu, e assim por diante até a primeira. Cada uma só precisa saber o recado que recebeu e a própria parte. É a regra da cadeia: o erro volta multiplicado, uma camada por vez.", ondeFalha: "no telefone sem fio a mensagem se estraga. No backpropagation ela é exata, sem ruído nenhum. O que acontece é outra coisa: com sigmoides, o recado fica cada vez mais baixo, até não se ouvir." },
      { titulo: "Descer a serra na neblina", texto: "Você quer chegar ao vale e só enxerga o chão debaixo dos pés. A inclinação ali diz para onde descer: é o gradiente. O tamanho do passo é a taxa de aprendizado. Passo curto demais, você leva o dia; longo demais, pula o vale e sobe do outro lado.", ondeFalha: "a serra tem duas direções, e uma rede tem milhões. Em tantas dimensões, ficar preso num buraco é menos comum do que parece; o problema mais frequente são regiões quase planas." },
    ],
  },
  mindmap: {
    label: "Ativação, perda, backprop",
    note: "Como a rede aprende com o erro.",
    children: [
      {
        label: "Ativações",
        note: "Dão não linearidade à rede.",
        children: [
          { label: "Sigmoide: σ′ ≤ 0,25", note: "Satura; gradiente some." },
          { label: "ReLU", note: "Padrão nas ocultas; pode morrer." },
          { label: "Softmax", note: "Probabilidades que somam 1." },
        ],
      },
      {
        label: "Perdas",
        note: "Medem o erro da previsão.",
        children: [
          { label: "MSE", note: "Regressão." },
          { label: "Entropia cruzada", note: "Classificação; −ln(ŷ certo)." },
        ],
      },
      {
        label: "Backprop",
        note: "Regra da cadeia de trás para frente.",
        children: [
          { label: "Forward e guardar", note: "Guarda z e a de cada camada." },
          { label: "δ = ∂L/∂z", note: "Erro reaproveitado pela camada anterior." },
        ],
      },
      { label: "w ← w − η∇L", note: "Descida do gradiente; η regula o passo." },
    ],
  },
  commonMistakes: [
    "Usar MSE com saída sigmoide em classificação: o gradiente fica multiplicado por σ′, que satura, e o treino emperra. A entropia cruzada evita isso.",
    "Achar que a derivada da sigmoide é σ(z): é σ(z)(1 − σ(z)), que vale no máximo 0,25.",
    "Somar o gradiente em vez de subtrair: w ← w − η∇L. Subir o gradiente aumenta a perda.",
    "Esquecer de multiplicar pela derivada da ativação ao passar o erro para a camada anterior. Com ReLU e z < 0, ela é zero.",
    "Aplicar softmax e depois uma função de perda que já inclui softmax, como a nn.CrossEntropyLoss do PyTorch, que espera logits. A softmax fica aplicada duas vezes.",
  ],
  curiosities: [
    "O artigo de Rumelhart, Hinton e Williams na Nature, em 1986, \"Learning representations by back-propagating errors\", popularizou o backpropagation. A ideia de calcular gradientes de trás para frente, a diferenciação automática em modo reverso, já havia sido descrita antes, por exemplo por Seppo Linnainmaa em 1970.",
    "O gradiente que some com sigmoide foi analisado por Sepp Hochreiter em 1991. Isso motivou a LSTM (1997) em redes recorrentes e, anos depois, a adoção da ReLU nas redes profundas.",
    "Com 10 camadas de sigmoide, o gradiente que chega à primeira camada pode ser menor que 0,25¹⁰ ≈ 9,5 × 10⁻⁷ do gradiente da saída.",
  ],
  applications: [
    {
      title: "O que o PyTorch faz no loss.backward()",
      text: "No forward, cada operação com tensores que exigem gradiente registra a si mesma num grafo. O loss.backward() percorre esse grafo de trás para frente aplicando exatamente as regras deste tópico, e acumula os gradientes em `.grad`. O `optimizer.step()` faz w ← w − η·grad, e o `optimizer.zero_grad()` zera os acumuladores antes do próximo lote, porque eles somam.",
    },
    {
      title: "Diagnosticar um treino que não aprende",
      text: "Perda parada desde o início costuma ser taxa de aprendizado errada, neurônios ReLU mortos ou gradiente sumindo (sigmoide em muitas camadas). Perda que explode indica η grande demais. Olhar a norma dos gradientes por camada mostra onde o sinal morre ou estoura, que é o mesmo raciocínio do produto de derivadas da regra da cadeia.",
    },
  ],
  quiz: [
    {
      id: "ativacao-perda-backprop-q1",
      kind: "num",
      nivel: 1,
      prompt: "Quanto vale a derivada da sigmoide em z = 0?",
      answer: 0.25,
      tolerance: 0.001,
      explanation:
        "σ(0) = 0,5 e σ′(0) = 0,5·(1 − 0,5) = 0,25, o valor máximo da derivada. Quem responde 0,5 deu σ(0), e não a derivada. Quem responde 1 confundiu com a tanh, cuja derivada em 0 vale 1.",
    },
    {
      id: "ativacao-perda-backprop-q3",
      kind: "mcq",
      nivel: 1,
      prompt: "Para classificação em 10 classes exclusivas, a combinação usual de saída e perda é:",
      options: [
        "sigmoide em cada saída + MSE",
        "softmax + entropia cruzada categórica",
        "ReLU + entropia cruzada binária",
        "linear + MSE",
      ],
      correct: 1,
      explanation:
        "A softmax dá uma distribuição que soma 1, e a entropia cruzada categórica pune o −ln da probabilidade da classe certa. Sigmoide com MSE satura. Sigmoide independente por saída serve para classes NÃO exclusivas (multirrótulo). Linear com MSE é para regressão.",
    },
    {
      id: "ativacao-perda-backprop-q6",
      kind: "mcq",
      nivel: 1,
      prompt: "Durante o treino, a perda passa a oscilar cada vez mais e depois vira NaN. A causa mais provável é:",
      options: [
        "poucas épocas",
        "taxa de aprendizado pequena demais",
        "taxa de aprendizado grande demais",
        "uso de ReLU",
      ],
      correct: 2,
      explanation:
        "Passos grandes atravessam o mínimo e cada vez caem mais longe, até estourar. η pequeno demais deixa a perda caindo devagar, sem oscilar. Poucas épocas param cedo, mas não explodem. A ReLU, sozinha, não causa divergência.",
    },
    {
      id: "ativacao-perda-backprop-q2",
      kind: "num",
      nivel: 2,
      prompt:
        "Entropia cruzada binária com y = 1 e ŷ = 0,8. Quanto vale a perda L?",
      answer: 0.223144,
      alternativas: ["−ln 0,8", "−ln 0,2", "ln 0,8", "0,04"],
      tolerance: 0.005,
      explanation:
        "Com y = 1 só sobra um termo: L = −ln ŷ = −ln 0,8 (≈ 0,22). −ln 0,2 seria a perda com y = 0, e 0,04 = (1 − 0,8)² é o erro quadrático. A perda nunca é negativa, e ln 0,8 é.",
    },
    {
      id: "ativacao-perda-backprop-q4",
      kind: "mcq",
      nivel: 2,
      prompt: "Por que a ReLU substituiu a sigmoide nas camadas ocultas de redes profundas?",
      options: [
        "Porque sua derivada é 1 para z > 0, o que evita o encolhimento exponencial do gradiente pela regra da cadeia.",
        "Porque sua saída fica entre 0 e 1.",
        "Porque ela é diferenciável em todo ponto.",
        "Porque ela nunca tem gradiente zero.",
      ],
      correct: 0,
      explanation:
        "O produto de derivadas ≤ 0,25 da sigmoide faz o gradiente sumir, e com ReLU os fatores valem 1 nos neurônios ativos. A saída entre 0 e 1 é da sigmoide. A ReLU NÃO é diferenciável em 0 e TEM gradiente zero para z < 0, que é o problema do neurônio morto.",
    },
    {
      id: "ativacao-perda-backprop-q5",
      kind: "num",
      nivel: 2,
      prompt:
        "Softmax de z = (2, 1, 0): qual é a probabilidade da primeira classe?",
      answer: 0.665241,
      alternativas: ["e²/(e² + e + 1)", "e/(e + 1)", "2/3", "1/(1 + e⁻²)"],
      tolerance: 0.005,
      explanation:
        "e²/(e² + e¹ + e⁰) = e²/(e² + e + 1) (≈ 0,665). Quem divide os escores, 2/(2 + 1 + 0) = 2/3, chega perto só por coincidência, porque normalizou sem exponencial. Com z = (4, 2, 0), por exemplo, a softmax dá 0,867 e a divisão simples continua dando 2/3. Esquecer que e⁰ = 1 dá e/(e + 1).",
    },
    {
      id: "ativacao-perda-backprop-q7",
      kind: "mcq",
      nivel: 3,
      prompt: "No backpropagation, o \"sinal de erro\" δ de uma camada é usado para:",
      options: [
        "recalcular o forward pass",
        "medir a acurácia",
        "trocar a função de ativação",
        "calcular os gradientes dos pesos daquela camada e, multiplicado por Wᵀ e por σ′, o δ da camada anterior",
      ],
      correct: 3,
      explanation:
        "∂L/∂Wˡ = δˡ(aˡ⁻¹)ᵀ e δˡ⁻¹ = (Wˡ)ᵀδˡ ⊙ σ′(zˡ⁻¹). Reaproveitar δ é o que faz o backward custar quase o mesmo que o forward. O forward não é refeito, porque os valores dele foram guardados.",
    },
    {
      id: "ativacao-perda-backprop-q8",
      kind: "num",
      nivel: 3,
      prompt: "Uma saída sigmoide com entropia cruzada tem z = −4 e alvo y = 1. Quanto vale ∂L/∂z?",
      answer: -0.982014,
      alternativas: ["−1/(1 + e⁻⁴)", "−1/(1 + e⁴)", "1/(1 + e⁴)", "1/(1 + e⁻⁴)"],
      tolerance: 0.002,
      explanation:
        "Com sigmoide e entropia cruzada, ∂L/∂z = ŷ − y. ŷ = σ(−4) = 1/(1 + e⁴) (≈ 0,018), e o gradiente é ŷ − 1 = −1/(1 + e⁻⁴) (≈ −0,98). A previsão está confiante e errada, e o gradiente é quase o maior possível: é quando mais se precisa dele.",
    },
    {
      id: "ativacao-perda-backprop-q9",
      kind: "mcq",
      nivel: 3,
      prompt: "Somar 100 a todos os escores antes da softmax:",
      options: [
        "deixa todas as probabilidades iguais",
        "não muda nada nas probabilidades",
        "aumenta a probabilidade da maior classe",
        "faz as probabilidades somarem mais que 1",
      ],
      correct: 1,
      explanation:
        "e^(z + 100) = e^z·e¹⁰⁰, e o fator comum se cancela na divisão. Só as diferenças entre os escores importam. É o que permite subtrair o maior escore antes de calcular, para a exponencial não estourar. Multiplicar os escores, sim, mudaria: é o papel da temperatura.",
    },
    {
      id: "ativacao-perda-backprop-q10",
      kind: "num",
      nivel: 4,
      prompt: "No mesmo caso (z = −4, y = 1), troque a perda por ½(ŷ − y)². Quantas vezes o gradiente ∂L/∂z fica menor que o da entropia cruzada?",
      answer: 56.6165,
      alternativas: ["e⁴ + 2 + e⁻⁴", "e⁴ + 1", "e⁴", "4"],
      unit: "vezes",
      tolerance: 0.01,
      explanation:
        "Com a MSE aparece mais um fator: (ŷ − y)·ŷ(1 − ŷ). A razão é 1/[ŷ(1 − ŷ)] = (1 + e⁴)(1 + e⁻⁴) = e⁴ + 2 + e⁻⁴ (≈ 57). O neurônio está muito errado e quase não aprende, porque a sigmoide saturou. Na entropia cruzada esse fator se cancela, e é por isso que ela é a perda da classificação. A razão só seria 4 em z = 0, onde a derivada da sigmoide é máxima.",
    },
    {
      id: "ativacao-perda-backprop-q11",
      kind: "num",
      nivel: 4,
      prompt: "A perda é L(w) = 5w². A partir de que taxa de aprendizado η a descida do gradiente deixa de convergir?",
      answer: 0.2,
      tolerance: 0.002,
      explanation:
        "∇L = 10w, e cada passo faz w ← (1 − 10η)·w. Converge se |1 − 10η| < 1, isto é, 0 < η < 0,2. Entre 0,1 e 0,2 ela ainda converge, mas pulando de um lado para o outro do mínimo. Em 0,2 fica presa no mesmo valor, trocando de sinal.",
    },
    {
      id: "ativacao-perda-backprop-q12",
      kind: "num",
      nivel: 5,
      prompt: "A perda é L = ½(w₁² + 100·w₂²), um vale comprido. Com η = 0,01, w₂ vai a zero num passo só. Em quantos passos w₁ cai a 1 % do valor inicial?",
      answer: 459,
      unit: "passos",
      tolerance: 0.003,
      explanation:
        "w₂ ← (1 − 0,01·100)·w₂ = 0, mas w₁ ← 0,99·w₁. São precisos ln(0,01)/ln(0,99) = 458,2, ou 459 passos. Aumentar η além de 0,02 faria w₂ divergir. A direção mais íngreme limita o passo da mais plana: é o problema que o momentum e o Adam atacam.",
    },
    {
      id: "ativacao-perda-backprop-q13",
      kind: "mcq",
      nivel: 5,
      prompt: "O que acontece se todos os pesos de um MLP começam com o mesmo valor?",
      options: [
        "O gradiente é zero em toda a rede, e nada muda",
        "A rede treina normalmente, só que mais devagar",
        "Só a primeira camada treina",
        "Os neurônios de cada camada recebem o mesmo gradiente e continuam iguais para sempre",
      ],
      correct: 3,
      explanation:
        "Neurônios iguais dão saídas iguais, recebem δ iguais e fazem a mesma atualização: a camada inteira vale por um neurônio só. O gradiente em geral não é zero, e a perda até cai, o que esconde o problema. Por isso os pesos começam com valores aleatórios pequenos. Os vieses podem começar em zero.",
    },
  ],
  problemIds: [],
};
