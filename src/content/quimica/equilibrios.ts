// Sistemas para a simulação de perturbação do equilíbrio (Le Chatelier). Valores de K e ΔH são DIDÁTICOS:
// K de aula (H₂/I₂ a 448 °C e N₂/H₂ a 375 °C vêm dos exemplos da disciplina); N₂O₄ e CaCO₃ usam ordens de grandeza plausíveis.
// O npm test confere que cada sistema parte de um equilíbrio verdadeiro (Q = K).
import { R_ATM, type Especie } from "../../lib/equilibrio.ts";

export interface SistemaEq {
  id: string;
  nome: string;
  especies: Especie[];
  T0: number; // K
  Kc0: number; // Kc em T0
  dH: number; // J/mol, da equação como escrita (ΔH > 0: endotérmica)
  n0: number[]; // mol antes de equilibrar; sólido em excesso = Infinity
  V0: number; // L
  nota: string;
}

export const sistemas: SistemaEq[] = [
  {
    id: "hi",
    nome: "H₂ + I₂ ⇌ 2 HI",
    especies: [
      { f: "H₂", nu: -1, fase: "g" },
      { f: "I₂", nu: -1, fase: "g" },
      { f: "HI", nu: 2, fase: "g" },
    ],
    T0: 721.15,
    Kc0: 50.5,
    dH: -9400,
    n0: [1, 1, 0],
    V0: 1,
    nota: "Δn de gás = 0 e ΔH ≈ −9 kJ (levemente exotérmica). K = 50,5 a 448 °C.",
  },
  {
    id: "nh3",
    nome: "N₂ + 3 H₂ ⇌ 2 NH₃",
    especies: [
      { f: "N₂", nu: -1, fase: "g" },
      { f: "H₂", nu: -3, fase: "g" },
      { f: "NH₃", nu: 2, fase: "g" },
    ],
    T0: 648.15,
    Kc0: 1.2,
    dH: -92300,
    n0: [1, 3, 0],
    V0: 1,
    nota: "Δn de gás = −2 (4 → 2 mol) e ΔH = −92 kJ (exotérmica). Kc = 1,2 a 375 °C.",
  },
  {
    id: "n2o4",
    nome: "N₂O₄ ⇌ 2 NO₂",
    especies: [
      { f: "N₂O₄", nu: -1, fase: "g" },
      { f: "NO₂", nu: 2, fase: "g" },
    ],
    T0: 298.15,
    Kc0: 4.6e-3,
    dH: 57200,
    n0: [1, 0],
    V0: 10,
    nota: "Δn de gás = +1 (1 → 2 mol) e ΔH = +57 kJ (endotérmica). Incolor ⇌ marrom.",
  },
  {
    id: "caco3",
    nome: "CaCO₃(s) ⇌ CaO(s) + CO₂(g)",
    especies: [
      { f: "CaCO₃", nu: -1, fase: "s" },
      { f: "CaO", nu: 1, fase: "s" },
      { f: "CO₂", nu: 1, fase: "g" },
    ],
    T0: 1073.15,
    Kc0: 0.2 / (R_ATM * 1073.15), // Kp = P(CO₂) = 0,20 atm a 800 °C (dado)
    dH: 178000,
    n0: [Infinity, Infinity, 0],
    V0: 10,
    nota: "Heterogêneo: K = [CO₂]. Os dois sólidos ficam fora de K. ΔH = +178 kJ (endotérmica).",
  },
];
