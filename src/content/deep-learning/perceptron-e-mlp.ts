import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "perceptron-e-mlp",
  title: "Do Perceptron ao MLP",
  summary:
    "O perceptron é uma soma ponderada seguida de um limiar, e só separa classes com uma reta; empilhar camadas com ativação não linear (MLP) é o que permite aprender fronteiras curvas como a do XOR.",
  objectives: [
    "Calcular a saída de um perceptron a partir de pesos, viés e entradas.",
    "Aplicar a regra de aprendizado do perceptron, w ← w + η(y − ŷ)x, em um passo.",
    "Explicar a separabilidade linear e por que o perceptron não aprende o XOR.",
    "Executar o forward pass de um MLP na forma matricial aˡ = σ(Wˡaˡ⁻¹ + bˡ).",
    "Contar os parâmetros de um MLP e explicar por que camadas lineares empilhadas colapsam numa só.",
  ],
  hook: {
    question:
      "Um MLP com 10 camadas ocultas, todas sem função de ativação (só Wx + b), é mais poderoso que um modelo de uma camada só?",
    answer:
      "**Não, nem um pouco.** A composição de funções afins é afim: W₂(W₁x + b₁) + b₂ = (W₂W₁)x + (W₂b₁ + b₂). As 10 camadas se reduzem a uma única matriz e um único vetor. A rede inteira continua traçando só fronteiras retas (hiperplanos) e continua sem aprender o XOR. O que dá poder ao MLP é a **não linearidade** entre as camadas, como ReLU, sigmoide e tanh. Sem ela, profundidade é só custo.",
  },
  sections: [
    {
      title: "O neurônio artificial",
      body: `Inspirado (de longe) no neurônio biológico, que soma estímulos e \"dispara\" acima de um limiar, o neurônio artificial faz duas coisas:

$$ z = \\mathbf w \\cdot \\mathbf x + b = w_1x_1 + w_2x_2 + \\cdots + w_nx_n + b
$$ \\hat y = \\sigma(z)

- **x:** o vetor de entradas (as features).
- **w:** os **pesos**, que dizem quanto cada entrada importa e em que sentido.
- **b:** o **viés**, que desloca o limiar. Sem ele, a fronteira teria de passar pela origem.
- **σ:** a **função de ativação**.

Geometricamente, w · x + b = 0 é um **hiperplano**: uma reta em 2D, um plano em 3D. O neurônio diz de que lado dele o ponto está.`,
    },
    {
      title: "O perceptron e sua regra de aprendizado",
      body: `O **perceptron** (Rosenblatt, 1958) usa a **função degrau**: ŷ = 1 se z ≥ 0, senão ŷ = 0.

**Regra de aprendizado**, aplicada a cada exemplo (x, y):

$$ \\mathbf w \\leftarrow \\mathbf w + \\eta\\,(y - \\hat y)\\,\\mathbf x \\qquad b \\leftarrow b + \\eta\\,(y - \\hat y)

- Se acertou (y = ŷ), nada muda.
- Se devia dar 1 e deu 0, soma η·x aos pesos, aproximando w de x.
- Se devia dar 0 e deu 1, subtrai η·x.

η é a **taxa de aprendizado**. **Teorema de convergência:** se os dados forem **linearmente separáveis**, o perceptron encontra uma reta que os separa num número finito de passos.

Ex.: AND lógico com w = (1, 1) e b = −1,5. z = x₁ + x₂ − 1,5 só é ≥ 0 quando x₁ = x₂ = 1. É a reta x₁ + x₂ = 1,5.`,
    },
    {
      title: "O limite: separabilidade e o XOR",
      body: `O XOR vale 1 em (0,1) e (1,0), e 0 em (0,0) e (1,1). Os pontos de classe 1 estão em diagonais opostas: **nenhuma reta** separa as duas classes. O XOR não é linearmente separável, e o perceptron nunca converge para ele.

Minsky e Papert formalizaram esse limite em 1969, no livro *Perceptrons*. A obra contribuiu para o desinteresse pelas redes neurais nos anos seguintes, embora já se soubesse que **mais de uma camada** resolveria o problema. O que faltava era um jeito eficiente de **treinar** as camadas internas, e isso veio com a popularização do backpropagation em 1986.

**Como o MLP resolve o XOR:** XOR = (x₁ OR x₂) AND NOT (x₁ AND x₂). Um neurônio oculto faz o OR, outro faz o AND, e o neurônio de saída combina os dois. A camada oculta **transforma o espaço** para que, nele, as classes fiquem separáveis por uma reta.`,
    },
    {
      title: "MLP: camadas e forward pass",
      body: `Um **perceptron multicamadas (MLP)** empilha camadas totalmente conectadas. Na notação da disciplina, para a camada l:

$$ z^l = W^l a^{l-1} + b^l \\qquad a^l = \\sigma(z^l) \\qquad a^0 = x

- Wˡ tem dimensão (nₗ × nₗ₋₁): uma linha por neurônio da camada l.
- O **forward pass** aplica isso camada a camada, da entrada até a saída ŷ.

**Parâmetros:** cada camada tem nₗ·nₗ₋₁ pesos e nₗ vieses. Um MLP 784–128–64–10, típico para dígitos do MNIST:

- 784·128 + 128 = 100 480
- 128·64 + 64 = 8 256
- 64·10 + 10 = 650
- total: **109 386** parâmetros.

**Por que a não linearidade é obrigatória:** sem σ, W₂(W₁x + b₁) + b₂ = (W₂W₁)x + (W₂b₁ + b₂), e a rede vira uma camada só.

**Aproximação universal:** um MLP com **uma** camada oculta suficientemente larga e ativação não linear aproxima qualquer função contínua num domínio limitado, com a precisão desejada. O teorema garante que os pesos **existem**; não diz quantos neurônios são necessários nem como encontrá-los. Na prática, redes **mais profundas** costumam precisar de bem menos neurônios que uma rasa e larga.`,
    },
  ],
  workedExamples: [
    {
      statement:
        "Um perceptron tem w = (0,2; −0,1), b = 0 e η = 0,1, com degrau ŷ = 1 se z ≥ 0. Recebe o exemplo x = (0, 1) com rótulo y = 1. Faça um passo de aprendizado.",
      steps: [
        "z = 0,2·0 + (−0,1)·1 + 0 = −0,1.",
        "z < 0, então ŷ = 0. O rótulo é 1: erro y − ŷ = 1.",
        "Pesos: w ← w + η·1·x = (0,2; −0,1) + 0,1·(0, 1) = (0,2; 0,0). Só muda o peso da entrada ativa.",
        "Viés: b ← 0 + 0,1·1 = 0,1.",
        "Conferência: o novo z para o mesmo x é 0,2·0 + 0·1 + 0,1 = 0,1 ≥ 0, então ŷ = 1. Esse exemplo agora está certo.",
      ],
      answer: "w = (0,2; 0,0) e b = 0,1. O exemplo passa a ser classificado corretamente.",
    },
    {
      statement:
        "Forward pass de um MLP 2–2–1 com ReLU na camada oculta e saída linear: x = (1, 2); W¹ = [[1, −1], [2, 0,5]]; b¹ = (0, −1); W² = [1, 3]; b² = 0,5.",
      steps: [
        "z¹ = W¹x + b¹. Linha 1: 1·1 + (−1)·2 + 0 = −1. Linha 2: 2·1 + 0,5·2 − 1 = 2.",
        "a¹ = ReLU(z¹) = (max(0, −1), max(0, 2)) = (0, 2). O primeiro neurônio \"desligou\".",
        "z² = W²a¹ + b² = 1·0 + 3·2 + 0,5 = 6,5.",
        "Saída linear: ŷ = 6,5.",
        "Sem a ReLU, a¹ seria (−1, 2) e ŷ = −1 + 6 + 0,5 = 5,5. A não linearidade mudou a resposta.",
      ],
      answer: "ŷ = 6,5 (seria 5,5 sem a ReLU).",
    },
  ],
  mindmap: {
    label: "Perceptron → MLP",
    note: "De uma reta a fronteiras arbitrárias.",
    children: [
      {
        label: "Neurônio",
        note: "z = w·x + b; ŷ = σ(z).",
        children: [
          { label: "Pesos e viés", note: "Inclinação e deslocamento do hiperplano." },
          { label: "Hiperplano", note: "w·x + b = 0 separa as classes." },
        ],
      },
      {
        label: "Perceptron",
        note: "Degrau + regra w ← w + η(y − ŷ)x.",
        children: [
          { label: "Converge se separável", note: "Teorema de convergência." },
          { label: "Falha no XOR", note: "Minsky e Papert, 1969." },
        ],
      },
      {
        label: "MLP",
        note: "aˡ = σ(Wˡaˡ⁻¹ + bˡ).",
        children: [
          { label: "Parâmetros", note: "nₗ·nₗ₋₁ pesos + nₗ vieses por camada." },
          { label: "Não linearidade", note: "Sem ela, as camadas colapsam numa só." },
          { label: "Aproximação universal", note: "Existe, mas não diz como achar." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Achar que empilhar camadas lineares aumenta o poder da rede: sem ativação não linear, tudo colapsa numa camada afim.",
    "Esquecer os vieses ao contar parâmetros: cada camada tem nₗ·nₗ₋₁ pesos MAIS nₗ vieses.",
    "Trocar as dimensões de Wˡ: ela é (neurônios da camada l) × (neurônios da camada anterior), para que Wˡaˡ⁻¹ faça sentido.",
    "Ler o teorema da aproximação universal como \"uma camada basta na prática\": ele garante que a solução existe, não que seja pequena nem fácil de treinar.",
    "Na regra do perceptron, atualizar os pesos mesmo quando o exemplo foi classificado corretamente: com y = ŷ, o termo (y − ŷ) é zero.",
  ],
  curiosities: [
    "Frank Rosenblatt apresentou o perceptron em 1958 e o construiu como máquina, o Mark I Perceptron, com uma câmera de 20 × 20 fotocélulas e pesos implementados por potenciômetros ajustados por motores elétricos.",
    "O livro Perceptrons, de Minsky e Papert (1969), mostrou os limites do perceptron de uma camada e contribuiu para o primeiro \"inverno da IA\".",
    "O backpropagation foi popularizado em 1986 por Rumelhart, Hinton e Williams, num artigo da Nature, embora ideias equivalentes já existissem antes. É ele que torna os MLPs treináveis.",
  ],
  applications: [
    {
      title: "Classificação de dígitos (MNIST)",
      text: "Cada imagem 28 × 28 vira um vetor de 784 entradas. Um MLP 784–128–64–10, com 109 386 parâmetros, chega tipicamente a mais de 97 % de acerto. Ele ignora a estrutura espacial da imagem (vizinhança de pixels), e é exatamente essa limitação que as CNNs da Unidade 2 resolvem com muito menos parâmetros.",
    },
    {
      title: "Dados tabulares e regressão",
      text: "Prever consumo de energia, nota de crédito ou falha de equipamento a partir de colunas numéricas é território natural do MLP. A saída linear serve para regressão, a sigmoide para classificação binária e a softmax para várias classes. A escolha da saída e da perda vem no próximo tópico.",
    },
  ],
  quiz: [
    {
      id: "perceptron-e-mlp-q1",
      kind: "num",
      prompt: "Um neurônio tem w = (2, −1, 0,5), b = 0,5 e recebe x = (1, 3, 4). Quanto vale z = w·x + b?",
      answer: 1.5,
      tolerance: 0.005,
      explanation:
        "2·1 + (−1)·3 + 0,5·4 + 0,5 = 2 − 3 + 2 + 0,5 = 1,5. Quem obtém 1,0 esqueceu o viés. Quem obtém 7,5 ignorou o sinal do peso negativo.",
    },
    {
      id: "perceptron-e-mlp-q2",
      kind: "mcq",
      prompt: "Por que um perceptron de uma camada não aprende o XOR?",
      options: [
        "Porque a taxa de aprendizado é pequena demais.",
        "Porque as classes do XOR não são linearmente separáveis, e o perceptron só traça uma reta.",
        "Porque o XOR tem poucos exemplos.",
        "Porque o perceptron não tem viés.",
      ],
      correct: 1,
      explanation:
        "Os pontos de classe 1 ficam em diagonais opostas, e nenhuma reta os separa. Nenhuma taxa de aprendizado, quantidade de exemplos ou viés muda isso: o limite é a forma da fronteira, não o treino.",
    },
    {
      id: "perceptron-e-mlp-q3",
      kind: "num",
      prompt: "Quantos parâmetros (pesos + vieses) tem um MLP 3–4–1?",
      answer: 21,
      tolerance: 0.001,
      explanation:
        "Oculta: 3·4 pesos + 4 vieses = 16. Saída: 4·1 + 1 = 5. Total: 21. Quem responde 16 esqueceu os vieses (12 + 4). Quem responde 8 somou os neurônios em vez dos parâmetros.",
    },
    {
      id: "perceptron-e-mlp-q4",
      kind: "mcq",
      prompt: "Uma rede com 5 camadas lineares (sem ativação) empilhadas equivale a:",
      options: [
        "uma rede 5 vezes mais expressiva",
        "uma única camada linear (afim)",
        "um MLP com ReLU",
        "uma rede que aproxima qualquer função contínua",
      ],
      correct: 1,
      explanation:
        "Composição de afins é afim: o produto das matrizes vira uma matriz só. Expressividade e aproximação universal exigem ativação não linear entre as camadas.",
    },
    {
      id: "perceptron-e-mlp-q5",
      kind: "mcq",
      prompt: "Na regra do perceptron w ← w + η(y − ŷ)x, o que acontece quando o exemplo é classificado corretamente?",
      options: [
        "Os pesos aumentam um pouco.",
        "Os pesos não mudam.",
        "Os pesos são zerados.",
        "O viés dobra.",
      ],
      correct: 1,
      explanation:
        "Se ŷ = y, o fator (y − ŷ) é zero e não há atualização: o perceptron só aprende com os erros. É diferente da descida do gradiente com perda suave, em que exemplos certos, mas com pouca margem, ainda geram gradiente.",
    },
    {
      id: "perceptron-e-mlp-q6",
      kind: "mcq",
      prompt: "Se a camada l tem 64 neurônios e a anterior tem 128, a matriz Wˡ tem dimensão:",
      options: ["128 × 64", "64 × 128", "64 × 64", "192 × 1"],
      correct: 1,
      explanation:
        "Wˡ é (nₗ × nₗ₋₁) = 64 × 128, para que Wˡ (64×128) · aˡ⁻¹ (128×1) dê um vetor 64×1. 128 × 64 é a convenção transposta, usada em algumas bibliotecas com a entrada como vetor-linha. Ela não é errada em si, mas não bate com aˡ = σ(Wˡaˡ⁻¹ + bˡ).",
    },
    {
      id: "perceptron-e-mlp-q7",
      kind: "mcq",
      prompt: "O teorema da aproximação universal garante que:",
      options: [
        "qualquer MLP treinado aprende qualquer função.",
        "existe um MLP com uma camada oculta larga o bastante que aproxima qualquer função contínua num domínio limitado.",
        "redes rasas são sempre melhores que profundas.",
        "o backpropagation sempre encontra o mínimo global.",
      ],
      correct: 1,
      explanation:
        "É um teorema de existência: diz que os pesos existem, não que o treino os encontra nem com quantos neurônios. As outras opções transformam \"existe\" em \"é fácil\" ou em \"é melhor\", e nenhuma das duas coisas está no teorema.",
    },
  ],
  problemIds: [],
};
