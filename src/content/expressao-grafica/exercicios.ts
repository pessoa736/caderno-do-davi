// Exercícios de papel e lápis de Expressão Gráfica. Mesmo formato de exercises.ts; chave = "expressao-grafica/<slug do tópico>".
// Respostas recalculadas em Python na escrita e de novo pelo npm test.
import type { Exercise } from "../exercises.ts";

export const exercicios: Record<string, Exercise[]> = {
  "expressao-grafica/vistas-ortograficas": [
    {
      id: "ex-vis-1",
      level: 1,
      statement: "Uma peça de 240 mm será desenhada em escala 1:5. Quanto ela mede no papel?",
      answer: 48,
      unit: "mm",
      tolerance: 0.001,
      solution: ["Redução 1:5: desenho = real ÷ 5", "240 ÷ 5 = **48 mm**", "A cota escrita continua sendo 240."],
    },
    {
      id: "ex-vis-2",
      level: 1,
      statement: "Um detalhe em escala 2:1 tem um traço de 36 mm no papel. Qual a medida real?",
      answer: 18,
      unit: "mm",
      tolerance: 0.001,
      solution: ["Ampliação 2:1: o desenho é 2 vezes maior que a peça", "Real = 36 ÷ 2 = **18 mm**"],
    },
    {
      id: "ex-vis-3",
      level: 1,
      statement:
        "Uma peça de 1,2 m precisa caber em 240 mm de papel. Qual escala de redução 1:X serve exatamente? Digite X.",
      answer: 5,
      unit: "(X em 1:X)",
      tolerance: 0.001,
      solution: ["1,2 m = 1200 mm", "X = real ÷ desenho = 1200 ÷ 240 = 5", "Escala **1:5**, uma das escalas normalizadas."],
    },
    {
      id: "ex-vis-4",
      level: 1,
      statement:
        "A planta de uma sala de 4,2 m de comprimento é desenhada em escala 1:50. Quanto mede esse lado no papel?",
      answer: 84,
      unit: "mm",
      tolerance: 0.001,
      solution: ["4,2 m = 4200 mm", "4200 ÷ 50 = **84 mm**"],
    },
    {
      id: "ex-vis-5",
      level: 2,
      statement:
        "A vista frontal de um bloco retangular mostra 60 × 40 mm (largura × altura) e a vista superior mostra 60 × 25 mm. Qual o volume do bloco, em cm³?",
      answer: 60,
      unit: "cm³",
      tolerance: 0.001,
      hint: "A superior mostra largura × profundidade.",
      solution: [
        "Largura 60 (nas duas vistas), altura 40 (frontal) e profundidade 25 (superior)",
        "V = 60 × 40 × 25 = 60 000 mm³",
        "1 cm³ = 1000 mm³ → **60 cm³**",
      ],
    },
    {
      id: "ex-vis-6",
      level: 2,
      statement:
        "O mesmo bloco (60 × 40 × 25 mm) é desenhado em 1:2. Qual a largura, no papel, da vista lateral?",
      answer: 12.5,
      unit: "mm",
      tolerance: 0.001,
      hint: "A largura da vista lateral é a profundidade da peça.",
      solution: [
        "A vista lateral mostra profundidade × altura = 25 × 40",
        "A dimensão horizontal dela é a profundidade, 25 mm",
        "Em 1:2: 25 ÷ 2 = **12,5 mm**. Usar 60 é o erro de trocar largura por profundidade.",
      ],
    },
    {
      id: "ex-vis-7",
      level: 2,
      statement:
        "Um furo de Ø16 mm aparece num detalhe em escala 5:1. Quanto mede o diâmetro desenhado e qual valor vai na cota? Digite a medida desenhada.",
      answer: 80,
      unit: "mm",
      tolerance: 0.001,
      solution: ["Ampliação 5:1: desenho = real × 5", "16 × 5 = **80 mm** no papel", "A cota escrita é Ø16, a medida real."],
    },
  ],
  "expressao-grafica/cortes-e-secoes": [
    {
      id: "ex-cor-1",
      level: 1,
      statement: "Qual a área hachurada da seção de um tubo de Ø externo 40 mm e Ø interno 30 mm?",
      answer: 549.78,
      unit: "mm²",
      tolerance: 0.002,
      solution: ["Coroa circular: A = π/4·(D² − d²)", "= π/4·(1600 − 900) = π/4·700", "≈ **549,8 mm²**"],
    },
    {
      id: "ex-cor-2",
      level: 2,
      statement:
        "Uma seção deslocada mostra um perfil I: duas mesas de 100 × 10 mm e uma alma de 80 × 8 mm (altura total 100 mm). Qual a área hachurada?",
      answer: 2640,
      unit: "mm²",
      tolerance: 0.001,
      solution: [
        "Mesas: 2 × (100 × 10) = 2000 mm²",
        "Alma, entre as mesas: 100 − 2×10 = 80 mm de altura; 80 × 8 = 640 mm²",
        "Total: **2640 mm²**",
      ],
    },
    {
      id: "ex-cor-3",
      level: 2,
      statement:
        "Seção de um tubo quadrado de 50 × 50 mm com parede de 4 mm. Qual a área hachurada?",
      answer: 736,
      unit: "mm²",
      tolerance: 0.001,
      solution: ["Lado interno: 50 − 2×4 = 42 mm", "A = 50² − 42² = 2500 − 1764", "= **736 mm²**"],
    },
    {
      id: "ex-cor-4",
      level: 1,
      statement:
        "Uma seção A–A foi desenhada em escala 2:1 e mede 30 mm de largura no papel. Qual a largura real?",
      answer: 15,
      unit: "mm",
      tolerance: 0.001,
      solution: ["Ampliação 2:1: real = desenho ÷ 2", "30 ÷ 2 = **15 mm**"],
    },
    {
      id: "ex-cor-5",
      level: 2,
      statement:
        "Três cotas em série (20, 35 e 15 mm), cada uma com ±0,1 mm, posicionam um furo. Qual a variação máxima, em ±mm, da posição do furo em relação à borda?",
      answer: 0.3,
      unit: "± mm",
      tolerance: 0.005,
      solution: ["Em série, no pior caso os erros se somam", "3 × 0,1 = **±0,3 mm**", "Em paralelo, a partir da borda, seria ±0,1 mm."],
    },
    {
      id: "ex-cor-6",
      level: 1,
      statement: "Num meio corte, que porcentagem do volume da peça é removida imaginariamente?",
      answer: 25,
      unit: "%",
      tolerance: 0.001,
      solution: [
        "Dois planos perpendiculares que passam pelos eixos de simetria removem um quarto da peça",
        "1/4 = **25 %**",
        "Por isso metade da vista aparece cortada e metade em vista externa.",
      ],
    },
  ],
  "expressao-grafica/perspectivas": [
    {
      id: "ex-per-1",
      level: 1,
      statement: "Na projeção isométrica verdadeira, quanto mede no papel uma aresta real de 50 mm paralela a um eixo?",
      answer: 40.82,
      unit: "mm",
      tolerance: 0.002,
      hint: "O fator da projeção isométrica é √(2/3).",
      solution: ["Fator k = √(2/3) ≈ 0,8165", "50 × 0,8165 = **40,82 mm**", "No desenho isométrico comum (fator 1), seriam 50 mm."],
    },
    {
      id: "ex-per-2",
      level: 1,
      statement: "Desenho isométrico (medidas reais nos eixos) em escala 1:2. Quanto mede no papel uma aresta de 80 mm paralela a um eixo?",
      answer: 40,
      unit: "mm",
      tolerance: 0.001,
      solution: ["No desenho isométrico o fator é 1; só a escala atua", "80 ÷ 2 = **40 mm**"],
    },
    {
      id: "ex-per-3",
      level: 1,
      statement: "Cavaleira a 45° (redução 1/2). Uma peça tem 60 mm de profundidade. Quanto mede a profundidade no desenho?",
      answer: 30,
      unit: "mm",
      tolerance: 0.001,
      solution: ["A 45°, a profundidade é multiplicada por 1/2", "60 × 1/2 = **30 mm**, sobre o eixo oblíquo"],
    },
    {
      id: "ex-per-4",
      level: 1,
      statement: "Cavaleira a 60° (redução 1/3). Uma peça tem 45 mm de profundidade. Quanto mede a profundidade no desenho?",
      answer: 15,
      unit: "mm",
      tolerance: 0.001,
      solution: ["A 60°, a profundidade é multiplicada por 1/3", "45 × 1/3 = **15 mm**"],
    },
    {
      id: "ex-per-5",
      level: 2,
      statement:
        "Cavaleira a 45° (redução 1/2) de uma peça com 60 mm de profundidade. Quanto a aresta de trás fica deslocada na horizontal em relação à da frente, no papel?",
      answer: 21.21,
      unit: "mm",
      tolerance: 0.002,
      hint: "Primeiro reduza a profundidade; depois projete no eixo horizontal.",
      solution: ["Profundidade no desenho: 60 × 1/2 = 30 mm a 45°", "Componente horizontal: 30 × cos 45° ≈ **21,21 mm** (a vertical é igual)"],
    },
    {
      id: "ex-per-6",
      level: 2,
      statement:
        "Num desenho isométrico, marca-se um ponto a 40 mm da origem sobre um dos eixos inclinados (30° da horizontal). Quanto esse ponto fica acima da origem, na vertical do papel?",
      answer: 20,
      unit: "mm",
      tolerance: 0.001,
      solution: ["Componente vertical: 40 × sen 30° = **20 mm**", "A horizontal é 40 × cos 30° ≈ 34,64 mm."],
    },
    {
      id: "ex-per-7",
      level: 3,
      statement:
        "No desenho isométrico, um furo de Ø 40 mm numa face vira uma elipse inscrita no losango de lado 40 mm. Quanto mede o eixo maior dessa elipse?",
      answer: 48.99,
      unit: "mm",
      tolerance: 0.002,
      hint: "O eixo maior fica sobre a diagonal maior do losango (ângulos de 120° e 60°) e mede a diagonal ÷ √2.",
      solution: [
        "Diagonal maior do losango de lado 40 com ângulo de 120°: 40·√3 ≈ 69,28 mm",
        "A elipse tangente aos pontos médios dos lados tem eixos iguais às diagonais ÷ √2",
        "Eixo maior: 69,28/√2 = 40·√(3/2) ≈ **48,99 mm** (o menor: 40/√2 ≈ 28,28 mm)",
      ],
    },
  ],
};
