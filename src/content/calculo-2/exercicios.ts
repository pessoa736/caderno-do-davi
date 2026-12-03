// Exercícios de papel e lápis de Cálculo II. Mesmo formato de exercises.ts; chave = "calculo-2/<slug do tópico>".
// Todas as respostas foram recalculadas em Python na escrita, e o npm test confere de novo as que têm fórmula fechada.
import type { Exercise } from "../exercises.ts";

export const exercicios: Record<string, Exercise[]> = {
  "calculo-2/sequencias": [
    {
      id: "ex-seq-1",
      level: 1,
      statement: "Calcule lim (3n² − n + 4)/(5n² + 2) quando n → ∞.",
      answer: 0.6,
      unit: "",
      tolerance: 0.005,
      hint: "Divida numerador e denominador pela maior potência de n.",
      solution: [
        "Dividindo por n²: (3 − 1/n + 4/n²)/(5 + 2/n²)",
        "Os termos com n no denominador vão a 0",
        "Limite = 3/5 = **0,6**: com graus iguais, é a razão dos coeficientes dominantes.",
      ],
    },
    {
      id: "ex-seq-2",
      level: 1,
      statement:
        "Calcule lim (1 − 2/n)ⁿ quando n → ∞. Dê a resposta em unidades de 10⁻² (se o limite for 0,0500, digite 5).",
      answer: 13.5335,
      unit: "× 10⁻²",
      tolerance: 0.005,
      hint: "Use (1 + x/n)ⁿ → eˣ.",
      solution: [
        "É o limite notável (1 + x/n)ⁿ → eˣ com x = −2",
        "Limite = e⁻² ≈ 0,135335",
        "Em unidades de 10⁻²: **13,53**",
      ],
    },
    {
      id: "ex-seq-3",
      level: 2,
      statement: "Calcule lim n·sen(1/n) quando n → ∞.",
      answer: 1,
      unit: "",
      tolerance: 0.005,
      hint: "Troque x = 1/n.",
      solution: [
        "É ∞·0, forma indeterminada. Escreva como sen(1/n)/(1/n)",
        "Com x = 1/n → 0⁺: sen x/x → 1",
        "Limite = **1**",
      ],
    },
    {
      id: "ex-seq-4",
      level: 2,
      statement: "Calcule lim (√(n² + 5n) − n) quando n → ∞.",
      answer: 2.5,
      unit: "",
      tolerance: 0.005,
      hint: "Multiplique e divida pelo conjugado.",
      solution: [
        "(√(n² + 5n) − n)(√(n² + 5n) + n) = 5n",
        "Fica 5n/(√(n² + 5n) + n) = 5/(√(1 + 5/n) + 1)",
        "Limite = 5/2 = **2,5**",
      ],
    },
    {
      id: "ex-seq-5",
      level: 2,
      statement:
        "Calcule lim (n/(n + 1))ⁿ quando n → ∞. Dê a resposta em unidades de 10⁻² (se o limite for 0,0500, digite 5).",
      answer: 36.7879,
      unit: "× 10⁻²",
      tolerance: 0.005,
      hint: "n/(n+1) = 1/(1 + 1/n).",
      solution: [
        "(n/(n+1))ⁿ = 1/(1 + 1/n)ⁿ",
        "O denominador tende a e",
        "Limite = 1/e ≈ 0,367879 → **36,79** em unidades de 10⁻²",
        "Repare: é um 1^∞ que não vale 1.",
      ],
    },
    {
      id: "ex-seq-6",
      level: 3,
      statement:
        "O método de Newton para √5 gera x₁ = 2 e xₙ₊₁ = (xₙ + 5/xₙ)/2. Qual é o primeiro índice n com |xₙ − √5| < 10⁻⁶?",
      answer: 4,
      unit: "(índice n)",
      tolerance: 0.001,
      hint: "Calcule x₂, x₃ e x₄ com muitas casas e compare com √5 = 2,2360679775.",
      solution: [
        "x₂ = (2 + 2,5)/2 = 2,25 → erro 1,4 × 10⁻²",
        "x₃ = (2,25 + 5/2,25)/2 = 2,2361111 → erro 4,3 × 10⁻⁵",
        "x₄ = (2,2361111 + 5/2,2361111)/2 = 2,2360679779 → erro 4,2 × 10⁻¹⁰",
        "O primeiro abaixo de 10⁻⁶ é **x₄**. O número de casas corretas dobra a cada passo.",
      ],
    },
    {
      id: "ex-seq-7",
      level: 3,
      statement:
        "Seja a₁ = 0 e aₙ₊₁ = √(12 + aₙ). Sabendo que a sequência é crescente e limitada, calcule o seu limite.",
      answer: 4,
      unit: "",
      tolerance: 0.001,
      hint: "Passe a regra ao limite e descarte a raiz incompatível.",
      solution: [
        "Monótona e limitada ⟹ converge para L",
        "L = √(12 + L) ⟹ L² − L − 12 = 0 ⟹ (L − 4)(L + 3) = 0",
        "Todos os termos são ≥ 0, então L = −3 é descartado: **L = 4**",
        "Limitação por indução: se aₙ < 4, então aₙ₊₁ < √16 = 4.",
      ],
    },
  ],
  "calculo-2/series-e-testes": [
    {
      id: "ex-ser-1",
      level: 1,
      statement: "Calcule Σₙ₌₁^∞ 5/4ⁿ.",
      answer: 1.66667,
      unit: "",
      tolerance: 0.002,
      hint: "Identifique o primeiro termo e a razão.",
      solution: [
        "Primeiro termo (n = 1): a = 5/4; razão r = 1/4",
        "S = a/(1 − r) = (5/4)/(3/4)",
        "S = 5/3 ≈ **1,667**",
      ],
    },
    {
      id: "ex-ser-2",
      level: 1,
      statement:
        "Escreva a dízima 0,363636… como fração irredutível usando uma série geométrica. Digite o denominador.",
      answer: 11,
      unit: "(denominador)",
      tolerance: 0.001,
      solution: [
        "0,3636… = 36/100 + 36/100² + … : geométrica com a = 36/100 e r = 1/100",
        "S = (36/100)/(99/100) = 36/99",
        "Simplificando por 9: 4/11 → denominador **11**",
      ],
    },
    {
      id: "ex-ser-3",
      level: 2,
      statement: "Calcule Σₙ₌₁^∞ 2/(n(n + 2)).",
      answer: 1.5,
      unit: "",
      tolerance: 0.002,
      hint: "Frações parciais: 2/(n(n+2)) = 1/n − 1/(n+2).",
      solution: [
        "2/(n(n+2)) = 1/n − 1/(n+2)",
        "sₙ = (1 − 1/3) + (1/2 − 1/4) + (1/3 − 1/5) + … : os termos se cancelam de dois em dois",
        "Sobram 1 + 1/2 − 1/(n+1) − 1/(n+2)",
        "Limite: 1 + 1/2 = **1,5**",
      ],
    },
    {
      id: "ex-ser-4",
      level: 2,
      statement:
        "Mostre pelo teste da razão que Σₙ₌₁^∞ n/2ⁿ converge e calcule a soma, usando Σ n xⁿ = x/(1 − x)² para |x| < 1.",
      answer: 2,
      unit: "",
      tolerance: 0.002,
      solution: [
        "Razão: ((n+1)/2ⁿ⁺¹)·(2ⁿ/n) = (n+1)/(2n) → 1/2 < 1 ⟹ converge",
        "Com x = 1/2: Σ n(1/2)ⁿ = (1/2)/(1 − 1/2)²",
        "= (1/2)/(1/4) = **2**",
      ],
    },
    {
      id: "ex-ser-5",
      level: 2,
      statement:
        "Para S = Σ 1/n³, o teste da integral dá a cota R₁₀ = S − s₁₀ ≤ ∫₁₀^∞ dx/x³. Calcule essa cota em unidades de 10⁻³.",
      answer: 5,
      unit: "× 10⁻³",
      tolerance: 0.002,
      solution: [
        "∫ₙ^∞ x⁻³ dx = [−1/(2x²)]ₙ^∞ = 1/(2n²)",
        "Com n = 10: 1/200 = 0,005",
        "Em unidades de 10⁻³: **5**",
        "Com a cota inferior 1/(2·11²) ≈ 0,00413 e s₁₀ ≈ 1,197532: 1,20166 ≤ S ≤ 1,20253.",
      ],
    },
    {
      id: "ex-ser-6",
      level: 3,
      statement:
        "Pela estimativa de Leibniz, quantos termos de Σₙ₌₁^∞ (−1)ⁿ⁺¹/n! bastam para garantir erro menor que 10⁻⁴?",
      answer: 7,
      unit: "termos",
      tolerance: 0.001,
      hint: "O erro é menor que o primeiro termo desprezado, 1/(n+1)!.",
      solution: [
        "Queremos 1/(n+1)! < 10⁻⁴, ou seja, (n+1)! > 10 000",
        "7! = 5040 (não basta); 8! = 40 320 (basta) ⟹ n + 1 = 8",
        "**n = 7** termos",
        "Conferência: s₇ = 0,6321429 e a soma exata é 1 − 1/e = 0,6321206. O erro é 2,2 × 10⁻⁵ < 10⁻⁴.",
      ],
    },
    {
      id: "ex-ser-7",
      level: 3,
      statement:
        "Aplique o teste da raiz a Σ (n/(2n + 1))ⁿ. Digite o valor de ρ = lim ⁿ√aₙ.",
      answer: 0.5,
      unit: "",
      tolerance: 0.005,
      solution: [
        "ⁿ√aₙ = n/(2n + 1)",
        "Limite: 1/2",
        "ρ = **0,5** < 1 ⟹ a série converge (absolutamente)",
      ],
    },
  ],
  "calculo-2/series-de-potencia-e-taylor": [
    {
      id: "ex-tay-1",
      level: 1,
      statement: "Calcule o raio de convergência de Σ n xⁿ/4ⁿ.",
      answer: 4,
      unit: "",
      tolerance: 0.001,
      solution: [
        "cₙ = n/4ⁿ; |cₙ/cₙ₊₁| = (n/4ⁿ)·(4ⁿ⁺¹/(n+1)) = 4n/(n+1)",
        "Limite: 4",
        "R = **4**. O fator n não muda o raio.",
      ],
    },
    {
      id: "ex-tay-2",
      level: 2,
      statement:
        "A série Σₙ₌₁ (x + 1)ⁿ/(n²·2ⁿ) tem raio 2. Quantos dos dois extremos do intervalo pertencem ao intervalo de convergência?",
      answer: 2,
      unit: "extremos",
      tolerance: 0.001,
      hint: "Substitua x = −1 ± 2 e teste cada série numérica.",
      solution: [
        "Centro a = −1, R = 2: extremos x = 1 e x = −3",
        "x = 1: (2)ⁿ/(n²2ⁿ) = 1/n² → p-série com p = 2, converge",
        "x = −3: (−2)ⁿ/(n²2ⁿ) = (−1)ⁿ/n² → converge absolutamente",
        "Intervalo [−3, 1]: os **2** extremos entram",
      ],
    },
    {
      id: "ex-tay-3",
      level: 2,
      statement:
        "Aproxime ln(1,1) pelos 3 primeiros termos não nulos da série de ln(1 + x). Dê a resposta em unidades de 10⁻² (se fosse 0,0500, digite 5).",
      answer: 9.53333,
      unit: "× 10⁻²",
      tolerance: 0.0005,
      solution: [
        "ln(1 + x) = x − x²/2 + x³/3 − …, com x = 0,1",
        "0,1 − 0,005 + 0,000333 = 0,0953333",
        "Em unidades de 10⁻²: **9,5333**",
        "O valor real é 0,0953102. O erro, 2,3 × 10⁻⁵, é menor que o próximo termo, 0,1⁴/4 = 2,5 × 10⁻⁵ (Leibniz).",
      ],
    },
    {
      id: "ex-tay-4",
      level: 2,
      statement:
        "Usando a série de arctan x em x = 1, quanto vale 4·(1 − 1/3 + 1/5 − 1/7 + …)? Dê 4 casas decimais.",
      answer: 3.1416,
      unit: "",
      tolerance: 0.0001,
      solution: [
        "arctan x = x − x³/3 + x⁵/5 − …, válida em [−1, 1]",
        "Em x = 1: 1 − 1/3 + 1/5 − … = arctan 1 = π/4",
        "4·(π/4) = π ≈ **3,1416**",
      ],
    },
    {
      id: "ex-tay-5",
      level: 2,
      statement: "Na série de Maclaurin de x²eˣ, o coeficiente de x⁵ é 1/k. Qual é o valor de k?",
      answer: 6,
      unit: "",
      tolerance: 0.001,
      hint: "Multiplique a série de eˣ por x² em vez de derivar 5 vezes.",
      solution: [
        "x²eˣ = x²(1 + x + x²/2! + x³/3! + …) = x² + x³ + x⁴/2! + x⁵/3! + …",
        "O termo em x⁵ vem de x²·x³/3!",
        "Coeficiente 1/3! = 1/6 → **k = 6**",
      ],
    },
    {
      id: "ex-tay-6",
      level: 3,
      statement:
        "Qual o menor grau n do polinômio de Maclaurin de eˣ que garante, pela cota de Lagrange com M = 3, erro menor que 10⁻⁵ em x = 1?",
      answer: 8,
      unit: "(grau)",
      tolerance: 0.001,
      solution: [
        "|Rₙ(1)| ≤ M·1ⁿ⁺¹/(n+1)! = 3/(n+1)!, já que e^c ≤ e < 3 para c ∈ [0, 1]",
        "Queremos 3/(n+1)! < 10⁻⁵, ou seja, (n+1)! > 300 000",
        "8! = 40 320 (não basta); 9! = 362 880 (basta) ⟹ n + 1 = 9",
        "**n = 8**",
      ],
    },
    {
      id: "ex-tay-7",
      level: 3,
      statement:
        "Aproxime ∫₀^0,5 e^(−x²) dx integrando os 3 primeiros termos da série de e^(−x²). Dê a resposta em unidades de 10⁻² (se fosse 0,0500, digite 5).",
      answer: 46.1458,
      unit: "× 10⁻²",
      tolerance: 0.0005,
      hint: "Troque x por −x² na série de eˣ.",
      solution: [
        "e^(−x²) = 1 − x² + x⁴/2 − …",
        "Integrando de 0 a 0,5: [x − x³/3 + x⁵/10]₀^0,5",
        "0,5 − 0,0416667 + 0,003125 = 0,4614583",
        "Em unidades de 10⁻²: **46,146**. O valor exato é 0,4612810, e o erro é menor que o próximo termo, 0,5⁷/42 ≈ 1,9 × 10⁻⁴.",
      ],
    },
  ],
};
