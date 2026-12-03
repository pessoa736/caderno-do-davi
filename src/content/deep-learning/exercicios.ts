// Exercícios de papel e lápis de Deep Learning. Mesmo formato de exercises.ts; chave = "deep-learning/<slug do tópico>".
// Respostas recalculadas em Python na escrita e de novo pelo npm test.
import type { Exercise } from "../exercises.ts";

export const exercicios: Record<string, Exercise[]> = {
  "deep-learning/perceptron-e-mlp": [
    {
      id: "ex-mlp-1",
      level: 1,
      statement: "Um neurônio tem w = (2, −1, 0,5), b = 0,5 e entrada x = (1, 3, 4). Calcule z = w·x + b.",
      answer: 1.5,
      unit: "",
      tolerance: 0.005,
      solution: ["w·x = 2·1 + (−1)·3 + 0,5·4 = 2 − 3 + 2 = 1", "z = 1 + 0,5 = **1,5**", "Com degrau, ŷ = 1."],
    },
    {
      id: "ex-mlp-2",
      level: 1,
      statement:
        "Perceptron com w = (0,2; −0,1), b = 0, η = 0,1 e degrau (ŷ = 1 se z ≥ 0). Exemplo x = (0, 1), y = 1. Qual o novo viés depois de um passo da regra de aprendizado?",
      answer: 0.1,
      unit: "",
      tolerance: 0.005,
      solution: [
        "z = 0,2·0 − 0,1·1 + 0 = −0,1 → ŷ = 0; erro y − ŷ = 1",
        "b ← b + η(y − ŷ) = 0 + 0,1·1 = **0,1**",
        "Os pesos viram (0,2; 0,0).",
      ],
    },
    {
      id: "ex-mlp-3",
      level: 1,
      statement: "Quantos parâmetros (pesos + vieses) tem um MLP 784–128–64–10?",
      answer: 109386,
      unit: "parâmetros",
      tolerance: 0.0001,
      solution: [
        "784·128 + 128 = 100 480",
        "128·64 + 64 = 8 256",
        "64·10 + 10 = 650",
        "Total: **109 386**",
      ],
    },
    {
      id: "ex-mlp-4",
      level: 1,
      statement: "Quantos parâmetros tem um MLP 3–4–1?",
      answer: 21,
      unit: "parâmetros",
      tolerance: 0.001,
      solution: ["Oculta: 3·4 + 4 = 16", "Saída: 4·1 + 1 = 5", "Total: **21**"],
    },
    {
      id: "ex-mlp-5",
      level: 2,
      statement:
        "Duas camadas lineares sem ativação: h = W₁x + b₁ e y = W₂h + b₂, com W₁ = [[1, 2], [0, 1]], b₁ = (1, 0), W₂ = [3, −1] e b₂ = 2. Escreva y = Wx + b numa camada só. Quanto vale b?",
      answer: 5,
      unit: "",
      tolerance: 0.001,
      hint: "y = W₂W₁x + (W₂b₁ + b₂).",
      solution: [
        "W = W₂W₁ = [3·1 + (−1)·0, 3·2 + (−1)·1] = [3, 5]",
        "b = W₂b₁ + b₂ = 3·1 + (−1)·0 + 2 = **5**",
        "As duas camadas equivalem a y = 3x₁ + 5x₂ + 5: o colapso das camadas lineares.",
      ],
    },
    {
      id: "ex-mlp-6",
      level: 2,
      statement:
        "MLP 2–2–1, ReLU na oculta e saída linear: x = (1, 2), W¹ = [[1, −1], [2, 0,5]], b¹ = (0, −1), W² = [1, 3], b² = 0,5. Calcule ŷ.",
      answer: 6.5,
      unit: "",
      tolerance: 0.005,
      solution: ["z¹ = (1 − 2 + 0, 2 + 1 − 1) = (−1, 2)", "a¹ = ReLU(z¹) = (0, 2)", "ŷ = 1·0 + 3·2 + 0,5 = **6,5**"],
    },
    {
      id: "ex-mlp-7",
      level: 2,
      statement:
        "Um perceptron com w = (1, 1), b = −1,5 e degrau recebe as 4 entradas binárias (0,0), (0,1), (1,0) e (1,1). Em quantas a saída é 1?",
      answer: 1,
      unit: "entradas",
      tolerance: 0.001,
      solution: [
        "z = x₁ + x₂ − 1,5: −1,5; −0,5; −0,5; 0,5",
        "Só (1,1) dá z ≥ 0 → **1** entrada",
        "É a porta AND. Com b = −0,5, seria a OR.",
      ],
    },
  ],
  "deep-learning/ativacao-perda-backprop": [
    {
      id: "ex-bp-1",
      level: 1,
      statement: "Calcule σ(2), a sigmoide em z = 2. Dê em unidades de 10⁻² (se fosse 0,05, digite 5).",
      answer: 88.08,
      unit: "× 10⁻²",
      tolerance: 0.001,
      solution: ["σ(2) = 1/(1 + e⁻²) = 1/(1 + 0,1353)", "≈ 0,8808 → **88,08**"],
    },
    {
      id: "ex-bp-2",
      level: 1,
      statement: "Calcule σ′(2). Dê em unidades de 10⁻².",
      answer: 10.4994,
      unit: "× 10⁻²",
      tolerance: 0.002,
      solution: ["σ′ = σ(1 − σ) = 0,8808 · 0,1192", "≈ 0,1050 → **10,50**", "Bem abaixo do máximo de 0,25 em z = 0: a sigmoide já está saturando."],
    },
    {
      id: "ex-bp-3",
      level: 1,
      statement:
        "Softmax de z = (2, 1, 0). Qual é a probabilidade da primeira classe, em unidades de 10⁻²?",
      answer: 66.524,
      unit: "× 10⁻²",
      tolerance: 0.001,
      solution: ["e² = 7,389; e¹ = 2,718; e⁰ = 1; soma = 11,107", "p₁ = 7,389/11,107 ≈ 0,6652 → **66,52**"],
    },
    {
      id: "ex-bp-4",
      level: 2,
      statement:
        "Com a softmax do exercício anterior e a classe correta sendo a primeira, qual a entropia cruzada categórica? Dê em unidades de 10⁻².",
      answer: 40.761,
      unit: "× 10⁻²",
      tolerance: 0.001,
      solution: ["L = −ln(p da classe certa) = −ln 0,6652", "≈ 0,4076 → **40,76**"],
    },
    {
      id: "ex-bp-5",
      level: 2,
      statement:
        "Neurônio sigmoide com L = ½(ŷ − y)²: x = 2, w = 0,5, b = 0, y = 0. Calcule ∂L/∂w, em unidades de 10⁻².",
      answer: 28.747,
      unit: "× 10⁻²",
      tolerance: 0.001,
      hint: "∂L/∂w = (ŷ − y) · ŷ(1 − ŷ) · x.",
      solution: [
        "z = 0,5·2 + 0 = 1; ŷ = σ(1) ≈ 0,7311",
        "(ŷ − y) = 0,7311; ŷ(1 − ŷ) ≈ 0,1966; x = 2",
        "∂L/∂w = 0,7311 · 0,1966 · 2 ≈ 0,2875 → **28,75**",
      ],
    },
    {
      id: "ex-bp-6",
      level: 2,
      statement:
        "Com o gradiente do exercício anterior e η = 0,1, qual o novo valor de w? Dê em unidades de 10⁻².",
      answer: 47.125,
      unit: "× 10⁻²",
      tolerance: 0.001,
      solution: ["w ← w − η·∂L/∂w = 0,5 − 0,1·0,2875", "= 0,47125 → **47,13**", "w diminuiu: ŷ era alto demais para y = 0, e o passo reduz z."],
    },
    {
      id: "ex-bp-7",
      level: 3,
      statement:
        "Numa rede de 10 camadas com sigmoide, qual é o fator máximo que o produto das 10 derivadas da sigmoide pode atingir? Dê em unidades de 10⁻⁷.",
      answer: 9.5367,
      unit: "× 10⁻⁷",
      tolerance: 0.001,
      solution: [
        "Cada σ′ ≤ 0,25, com o máximo em z = 0",
        "0,25¹⁰ = 9,537 × 10⁻⁷ → **9,537**",
        "É o gradiente que some: as primeiras camadas recebem menos de um milionésimo do sinal.",
      ],
    },
  ],
};
