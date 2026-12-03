// Teoria do Orbital Molecular para diatômicas homonucleares (e alguns íons) do 1º e 2º períodos.
// Preenche os orbitais moleculares um a um (Aufbau, Pauli, Hund) e devolve ordem de ligação e elétrons desemparelhados.
// Puro, sem dependências: usado pela simulação e pelo `npm test`.

export interface OM {
  id: string;
  nome: string; // "σ2s", "π*2p"
  lig: boolean; // ligante (true) ou antiligante (false)
  deg: 1 | 2; // orbitais degenerados no nível (π: 2)
}

/** H₂ e He₂: só os orbitais formados pelos 1s. */
export const NIVEIS_1S: OM[] = [
  { id: "s1", nome: "σ1s", lig: true, deg: 1 },
  { id: "s1x", nome: "σ*1s", lig: false, deg: 1 },
];

/** Camada de valência do 2º período. Com mistura s-p (Li₂ a N₂) o π2p fica abaixo do σ2p; de O₂ a Ne₂, acima. */
export function niveis2p(mistura: boolean): OM[] {
  const s2: OM = { id: "s2", nome: "σ2s", lig: true, deg: 1 };
  const s2x: OM = { id: "s2x", nome: "σ*2s", lig: false, deg: 1 };
  const p: OM = { id: "p", nome: "π2p", lig: true, deg: 2 };
  const sp: OM = { id: "sp", nome: "σ2p", lig: true, deg: 1 };
  const px: OM = { id: "px", nome: "π*2p", lig: false, deg: 2 };
  const spx: OM = { id: "spx", nome: "σ*2p", lig: false, deg: 1 };
  return mistura ? [s2, s2x, p, sp, px, spx] : [s2, s2x, sp, p, px, spx];
}

export interface Ocupacao {
  om: OM;
  /** elétrons em cada orbital do nível: 0, 1 ou 2 (π tem dois orbitais) */
  orbitais: number[];
}

/** Distribui n elétrons nos níveis, de baixo para cima; num nível degenerado, um elétron por orbital antes de emparelhar (Hund). */
export function preencher(niveis: OM[], n: number): Ocupacao[] {
  let resto = n;
  return niveis.map((om) => {
    const orb = Array<number>(om.deg).fill(0);
    for (let volta = 0; volta < 2; volta++)
      for (let k = 0; k < om.deg && resto > 0; k++) {
        orb[k]++;
        resto--;
      }
    return { om, orbitais: orb };
  });
}

export function analisar(niveis: OM[], n: number) {
  const occ = preencher(niveis, n);
  let lig = 0;
  let anti = 0;
  let desemparelhados = 0;
  for (const o of occ) {
    const e = o.orbitais.reduce((a, b) => a + b, 0);
    if (o.om.lig) lig += e;
    else anti += e;
    desemparelhados += o.orbitais.filter((x) => x === 1).length;
  }
  return { occ, lig, anti, ordem: (lig - anti) / 2, desemparelhados, paramagnetica: desemparelhados > 0 };
}

export interface Diatomica {
  id: string;
  nome: string; // "O₂²⁻"
  n: number; // elétrons nos orbitais desenhados (1s para H e He; só a valência no 2º período)
  periodo: 1 | 2;
  mistura: boolean;
  nota: string;
}

export const diatomicas: Diatomica[] = [
  { id: "H2", nome: "H₂", n: 2, periodo: 1, mistura: true, nota: "Dois elétrons no σ1s: ligação simples." },
  { id: "He2", nome: "He₂", n: 4, periodo: 1, mistura: true, nota: "O σ*1s anula o σ1s: o He fica monoatômico." },
  { id: "Li2", nome: "Li₂", n: 2, periodo: 2, mistura: true, nota: "Existe no vapor de lítio." },
  { id: "Be2", nome: "Be₂", n: 4, periodo: 2, mistura: true, nota: "Ordem zero: não forma molécula estável." },
  { id: "B2", nome: "B₂", n: 6, periodo: 2, mistura: true, nota: "Paramagnética: com a mistura s-p, os 2 elétrons ficam um em cada π2p." },
  { id: "C2", nome: "C₂", n: 8, periodo: 2, mistura: true, nota: "Ligação dupla feita só de π." },
  { id: "N2", nome: "N₂", n: 10, periodo: 2, mistura: true, nota: "Ligação tripla: uma das moléculas mais estáveis." },
  { id: "N2p", nome: "N₂⁺", n: 9, periodo: 2, mistura: true, nota: "Tirar um elétron ligante enfraquece a ligação." },
  { id: "O2", nome: "O₂", n: 12, periodo: 2, mistura: false, nota: "Os dois ficam um em cada π* (Hund). A estrutura de Lewis, O=O com tudo emparelhado, não prevê isso." },
  { id: "O2p", nome: "O₂⁺", n: 11, periodo: 2, mistura: false, nota: "Tirar um elétron antiligante fortalece a ligação." },
  { id: "O2m", nome: "O₂⁻", n: 13, periodo: 2, mistura: false, nota: "Íon superóxido." },
  { id: "O22m", nome: "O₂²⁻", n: 14, periodo: 2, mistura: false, nota: "Íon peróxido: ligação simples, como no H₂O₂." },
  { id: "F2", nome: "F₂", n: 14, periodo: 2, mistura: false, nota: "Ligação simples e fraca." },
  { id: "Ne2", nome: "Ne₂", n: 16, periodo: 2, mistura: false, nota: "Todos os orbitais cheios: ordem zero." },
];

export const niveisDe = (d: Diatomica) => (d.periodo === 1 ? NIVEIS_1S : niveis2p(d.mistura));
