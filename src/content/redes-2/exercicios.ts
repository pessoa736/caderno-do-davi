// Exercícios de papel e lápis de Redes II. Mesmo formato de exercises.ts; chave = "redes-2/<slug do tópico>".
// Respostas recalculadas em Python na escrita (Dijkstra inclusive) e de novo pelo npm test.
import type { Exercise } from "../exercises.ts";

export const exercicios: Record<string, Exercise[]> = {
  "redes-2/roteamento-interior": [
    {
      id: "ex-igp-1",
      level: 1,
      statement: "Com largura de referência de 100 Mb/s, qual é o custo OSPF de uma interface de 10 Mb/s?",
      answer: 10,
      unit: "",
      tolerance: 0.001,
      solution: ["custo = referência ÷ banda", "100 Mb/s ÷ 10 Mb/s = **10**"],
    },
    {
      id: "ex-igp-2",
      level: 1,
      statement:
        "A largura de referência foi aumentada para 10 Gb/s. Qual passa a ser o custo de uma interface de 1 Gb/s?",
      answer: 10,
      unit: "",
      tolerance: 0.001,
      solution: [
        "10 Gb/s ÷ 1 Gb/s = **10**",
        "Com a referência padrão de 100 Mb/s, o custo seria 1, igual ao de 10 Gb/s: o OSPF não distinguiria os enlaces.",
      ],
    },
    {
      id: "ex-igp-3",
      level: 2,
      statement:
        "Enlaces com custo OSPF: R1–R2 = 10, R1–R3 = 1, R3–R4 = 1, R4–R2 = 1, R2–R5 = 1, R4–R5 = 10. Qual é o custo do melhor caminho de R1 até R5?",
      answer: 4,
      unit: "",
      tolerance: 0.001,
      hint: "Rode Dijkstra a partir de R1, fixando sempre o nó de menor distância provisória.",
      solution: [
        "Fixa R1 (0); provisórios: R2 = 10, R3 = 1",
        "Fixa R3 (1); R4 = 2",
        "Fixa R4 (2); R2 = min(10, 3) = 3; R5 = 12",
        "Fixa R2 (3); R5 = min(12, 4) = 4",
        "Caminho R1–R3–R4–R2–R5, custo **4**",
      ],
    },
    {
      id: "ex-igp-4",
      level: 2,
      statement:
        "Na mesma topologia, quantos saltos tem a rota que o RIP escolhe de R1 até R5?",
      answer: 2,
      unit: "saltos",
      tolerance: 0.001,
      solution: [
        "O RIP minimiza saltos, não custo",
        "R1–R2–R5 tem **2 saltos** (custo OSPF 11), contra 4 saltos do caminho do OSPF",
        "O RIP manda o tráfego pelo enlace lento R1–R2.",
      ],
    },
    {
      id: "ex-igp-5",
      level: 2,
      statement:
        "Um segmento Ethernet tem 6 roteadores OSPF. Quantas adjacências plenas há depois de eleitos DR e BDR?",
      answer: 9,
      unit: "adjacências",
      tolerance: 0.001,
      solution: [
        "DROthers: 6 − 2 = 4, cada um adjacente ao DR e ao BDR: 8",
        "Mais a adjacência DR–BDR: **9** (= 2n − 3)",
        "Sem DR seriam n(n−1)/2 = 15.",
      ],
    },
    {
      id: "ex-igp-6",
      level: 1,
      statement: "Qual é o maior número de saltos com que um destino ainda é alcançável no RIP?",
      answer: 15,
      unit: "saltos",
      tolerance: 0.001,
      solution: ["No RIP, a métrica 16 significa infinito (inalcançável)", "O maior valor válido é **15**"],
    },
  ],
  "redes-2/roteamento-exterior": [
    {
      id: "ex-bgp-1",
      level: 1,
      statement: "Quantas sessões iBGP são necessárias numa malha completa de 12 roteadores?",
      answer: 66,
      unit: "sessões",
      tolerance: 0.001,
      solution: ["n(n−1)/2 = 12·11/2", "= **66** sessões"],
    },
    {
      id: "ex-bgp-2",
      level: 2,
      statement:
        "O mesmo AS passa a usar 2 route reflectors: os outros 10 roteadores são clientes de ambos e os refletores têm sessão entre si. Quantas sessões iBGP há?",
      answer: 21,
      unit: "sessões",
      tolerance: 0.001,
      solution: ["10 clientes × 2 refletores = 20", "+ 1 sessão entre os refletores = **21**", "Contra 66 na malha completa."],
    },
    {
      id: "ex-bgp-3",
      level: 2,
      statement:
        "Rotas para o mesmo prefixo, todas com LOCAL_PREF 100: (A) AS_PATH 65010 65020 65030; (B) AS_PATH 65040 65030; (C) AS_PATH 65050 65060 65070 65030. Quantos ASes há no AS_PATH da rota escolhida?",
      answer: 2,
      unit: "ASes",
      tolerance: 0.001,
      solution: ["LOCAL_PREF empatado → decide o AS_PATH mais curto", "A = 3, B = 2, C = 4", "Escolhe B: **2** ASes"],
    },
    {
      id: "ex-bgp-4",
      level: 2,
      statement:
        "Agora a rota C do exercício anterior recebe LOCAL_PREF 150. Quantos ASes há no AS_PATH da rota escolhida?",
      answer: 4,
      unit: "ASes",
      tolerance: 0.001,
      solution: [
        "O LOCAL_PREF vem antes do AS_PATH na ordem de decisão",
        "C tem 150 > 100 → C é escolhida, mesmo sendo a mais longa",
        "AS_PATH de C: **4** ASes",
      ],
    },
    {
      id: "ex-bgp-5",
      level: 1,
      statement:
        "Um roteador tem rotas para 200.10.0.0/16 e 200.10.5.0/24. Qual o comprimento do prefixo usado para encaminhar um pacote para 200.10.5.7?",
      answer: 24,
      unit: "(/n)",
      tolerance: 0.001,
      solution: ["200.10.5.7 está nos dois prefixos", "Vence o casamento mais longo: **/24**"],
    },
    {
      id: "ex-bgp-6",
      level: 1,
      statement: "Quantos endereços IPv4 há no prefixo 208.65.152.0/22, que o YouTube anunciava em 2008?",
      answer: 1024,
      unit: "endereços",
      tolerance: 0.001,
      solution: ["2^(32 − 22) = 2¹⁰", "= **1024** endereços", "O /24 da Pakistan Telecom cobria 256 deles, e por ser mais específico venceu."],
    },
    {
      id: "ex-bgp-7",
      level: 2,
      statement:
        "Um AS tem os prefixos 200.1.0.0/24, 200.1.1.0/24, 200.1.2.0/24 e 200.1.3.0/24 e quer anunciá-los como um só agregado. Qual o comprimento do prefixo agregado?",
      answer: 22,
      unit: "(/n)",
      tolerance: 0.001,
      solution: [
        "4 blocos /24 consecutivos = 4 × 256 = 1024 endereços = 2¹⁰",
        "Comprimento: 32 − 10 = **/22** (200.1.0.0/22)",
        "Funciona porque 200.1.0.0 é múltiplo de 4 no terceiro octeto.",
      ],
    },
  ],
};
