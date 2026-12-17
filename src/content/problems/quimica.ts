import type { Problem } from "../types.ts";
import { analisar as analisarOM, niveis2p } from "../../lib/om.ts";
import { densidade as densidadeCubica } from "../../lib/cristal.ts";
import { extensaoEquilibrio } from "../../lib/equilibrio.ts";

// ---------- estrutura-atomica ----------

function comprimentoOndaH(nInicial: number, nFinal: number): number | null {
  const RH = 1.09678e7; // m^-1
  if (nInicial === nFinal) return null;
  const inv = RH * Math.abs(1 / (nFinal * nFinal) - 1 / (nInicial * nInicial)); // 1/λ em m^-1
  return 1e9 / inv; // nm
}

function configEletronica(Z: number): string {
  const letras = ["s", "p", "d", "f"];
  const subs: { n: number; l: number }[] = [];
  for (let n = 1; n <= 7; n++) for (let l = 0; l <= Math.min(n - 1, 3); l++) subs.push({ n, l });
  subs.sort((a, b) => a.n + a.l - (b.n + b.l) || a.n - b.n);
  const partes: string[] = [];
  let resto = Z;
  for (const s of subs) {
    if (resto <= 0) break;
    const cap = 2 * (2 * s.l + 1);
    const e = Math.min(cap, resto);
    partes.push(s.n + letras[s.l] + e);
    resto -= e;
  }
  return partes.join(" ");
}

// ---------- ligacoes-quimicas ----------

const EN: Record<string, number> = {
  H: 2.2, Li: 0.98, Be: 1.57, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98,
  Na: 0.93, Mg: 1.31, Al: 1.61, Si: 1.9, P: 2.19, S: 2.58, Cl: 3.16,
  K: 0.82, Ca: 1.0, Fe: 1.83, Cu: 1.9, Zn: 1.65, Br: 2.96, Ag: 1.93, I: 2.66, Cs: 0.79,
};

function classificarLigacao(a: string, b: string): { deltaEN: number; tipo: string } | null {
  if (!(a in EN) || !(b in EN)) return null;
  const d = Math.round(Math.abs(EN[a] - EN[b]) * 100) / 100;
  const tipo = d < 0.4 ? "covalente apolar" : d <= 1.7 ? "covalente polar" : "iônica";
  return { deltaEN: d, tipo };
}

const TABELA_EN_JS = `  const EN = {
    H: 2.20, Li: 0.98, Be: 1.57, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98,
    Na: 0.93, Mg: 1.31, Al: 1.61, Si: 1.90, P: 2.19, S: 2.58, Cl: 3.16,
    K: 0.82, Ca: 1.00, Fe: 1.83, Cu: 1.90, Zn: 1.65, Br: 2.96, Ag: 1.93, I: 2.66, Cs: 0.79,
  };`;

const VSEPR: Record<string, string> = {
  "2,0": "linear",
  "3,0": "trigonal plana",
  "2,1": "angular",
  "4,0": "tetraédrica",
  "3,1": "piramidal trigonal",
  "2,2": "angular",
  "5,0": "bipiramidal trigonal",
  "4,1": "gangorra",
  "3,2": "forma de T",
  "2,3": "linear",
  "6,0": "octaédrica",
  "5,1": "piramidal quadrada",
  "4,2": "quadrado planar",
};

function geometriaVSEPR(ligantes: number, paresLivres: number): string {
  return VSEPR[ligantes + "," + paresLivres] ?? "inválido";
}

// ---------- estequiometria ----------

function reagenteLimitante(
  coefReagentes: number[],
  molsReagentes: number[],
  coefProdutos: number[],
): { limitante: number; extensao: number; sobra: number[]; produtos: number[] } {
  let lim = 0;
  for (let i = 1; i < coefReagentes.length; i++) {
    if (molsReagentes[i] / coefReagentes[i] < molsReagentes[lim] / coefReagentes[lim]) lim = i;
  }
  const xi = molsReagentes[lim] / coefReagentes[lim];
  return {
    limitante: lim,
    extensao: xi,
    sobra: molsReagentes.map((m, i) => m - coefReagentes[i] * xi),
    produtos: coefProdutos.map((c) => c * xi),
  };
}

function parseFormula(f: string): Record<string, number> {
  const pilha: Record<string, number>[] = [{}];
  let i = 0;
  const lerNumero = (): number => {
    let s = "";
    while (i < f.length && f[i] >= "0" && f[i] <= "9") s += f[i++];
    return s ? parseInt(s, 10) : 1;
  };
  while (i < f.length) {
    const ch = f[i];
    if (ch === "(" || ch === "[") {
      pilha.push({});
      i++;
    } else if (ch === ")" || ch === "]") {
      i++;
      const k = lerNumero();
      const grupo = pilha.pop() as Record<string, number>;
      const destino = pilha[pilha.length - 1];
      for (const el in grupo) destino[el] = (destino[el] || 0) + grupo[el] * k;
    } else if (ch >= "A" && ch <= "Z") {
      let el = ch;
      i++;
      while (i < f.length && f[i] >= "a" && f[i] <= "z") el += f[i++];
      const k = lerNumero();
      const destino = pilha[pilha.length - 1];
      destino[el] = (destino[el] || 0) + k;
    } else {
      i++;
    }
  }
  return pilha[0];
}

// ---------- equilibrio-quimico ----------

/** Gabarito por bisseção (motor de equilíbrio): independente da fórmula fechada que o aluno programa. */
function equilibrioIce(Kc: number, c1: number, c2: number): { A: number; B: number; C: number } | null {
  if (Kc <= 0 || c1 < 0 || c2 < 0) return null;
  if (c1 === 0 || c2 === 0) return { A: c1, B: c2, C: 0 };
  const xi = extensaoEquilibrio(
    [
      { f: "A", nu: -1, fase: "g" },
      { f: "B", nu: -1, fase: "g" },
      { f: "C", nu: 2, fase: "g" },
    ],
    [c1, c2, 0],
    1,
    Kc,
  );
  return { A: c1 - xi, B: c2 - xi, C: 2 * xi };
}

// ---------- equilibrio-acido-base ----------

/** Gabarito por bisseção em x (H⁺ do ácido, água ignorada): independente da fórmula fechada que o aluno programa. */
function phAcidoFraco(c0: number, ka: number): { pH: number; ionizacao: number } | null {
  if (c0 <= 0 || ka <= 0) return null;
  let lo = 0;
  let hi = c0;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (mid * mid < ka * (c0 - mid)) lo = mid; // x² − Ka(c0 − x) cresce com x
    else hi = mid;
  }
  const x = (lo + hi) / 2;
  return { pH: -Math.log10(x), ionizacao: (100 * x) / c0 };
}

// ---------- eletroquimica ----------

/** Gabarito por busca do menor múltiplo comum (independe do algoritmo de Euclides que o aluno programa). */
function multiplicadoresRef(eOx: number, eRed: number): { ox: number; red: number; eletrons: number } | null {
  if (!Number.isInteger(eOx) || !Number.isInteger(eRed) || eOx <= 0 || eRed <= 0) return null;
  let m = Math.max(eOx, eRed);
  while (m % eOx !== 0 || m % eRed !== 0) m++;
  return { ox: m / eOx, red: m / eRed, eletrons: m };
}

/** Gabarito de Nernst com log₁₀ (o aluno usa ln): E = E° − (RT/nF) · ln10 · log₁₀ Q. */
function nernstRef(E0: number, n: number, Q: number): number | null {
  if (!(n > 0) || !(Q > 0)) return null;
  return E0 - ((8.314 * 298.15) / (n * 96500)) * Math.LN10 * Math.log10(Q);
}

// ---------- orbital-molecular e solidos-liquidos ----------

/** Gabarito pelo preenchimento orbital a orbital de src/lib/om.ts (o aluno usa capacidades por nível). */
function ordemLigacaoRef(n: number, mistura: boolean): { ordem: number; desemparelhados: number } | null {
  if (!Number.isInteger(n) || n < 0 || n > 16) return null;
  const r = analisarOM(niveis2p(mistura), n);
  return { ordem: r.ordem, desemparelhados: r.desemparelhados };
}

/** Densidade (g/cm³) de metal em rede cúbica, a partir do raio em pm e da massa molar. */
function densidadeCristalRef(rede: string, r: number, M: number): number | null {
  if (rede !== "sc" && rede !== "bcc" && rede !== "fcc") return null;
  if (!(r > 0) || !(M > 0)) return null;
  return densidadeCubica(rede, r, M);
}

// ---------- gases-ideais ----------

function pressaoGasIdeal(n: number, tCelsius: number, vLitros: number): number | null {
  const R = 0.082057;
  const T = tCelsius + 273.15;
  if (vLitros <= 0 || T < 0 || n < 0) return null;
  return (n * R * T) / vLitros;
}

function misturaDalton(
  mols: Record<string, number>,
  T: number,
  V: number,
): { total: number; parciais: Record<string, number> } {
  const R = 0.082057;
  const parciais: Record<string, number> = {};
  let total = 0;
  for (const gas in mols) {
    parciais[gas] = (mols[gas] * R * T) / V;
    total += parciais[gas];
  }
  return { total, parciais };
}

export const quimicaProblems: Problem[] = [
  {
    id: "quimica-linha-hidrogenio",
    subject: "quimica",
    topic: "estrutura-atomica",
    title: "Linhas espectrais do hidrogênio",
    difficulty: 1,
    statement: `Espectrômetros identificam elementos pelas linhas de emissão. No átomo de hidrogênio, o comprimento de onda emitido quando o elétron passa do nível nInicial para o nível nFinal segue a fórmula de Rydberg:

$$ \\dfrac{1}{\\lambda} = R_H \\left| \\dfrac{1}{n_{\\text{final}}^2} - \\dfrac{1}{n_{\\text{inicial}}^2} \\right|

com R_H = 1,09678 × 10⁷ m⁻¹.

Escreva \`comprimentoOndaH(nInicial, nFinal)\` que retorna λ em **nanômetros** (1 m = 10⁹ nm) como número. Use o módulo, de modo que absorção (nInicial < nFinal) também retorne um λ positivo. Se nInicial === nFinal, não há transição: retorne \`null\`.

Exemplo: 3 → 2 (linha Hα, vermelha) ≈ 656,47 nm.`,
    functionName: "comprimentoOndaH",
    starter: `/**
 * Comprimento de onda de uma transição no átomo de H (fórmula de Rydberg).
 * @param {number} nInicial nível inicial (inteiro ≥ 1)
 * @param {number} nFinal   nível final (inteiro ≥ 1)
 * @returns {number|null} λ em nm, ou null se nInicial === nFinal
 */
function comprimentoOndaH(nInicial, nFinal) {
  const RH = 1.09678e7; // m^-1
  // TODO
}`,
    examples: [
      { args: [3, 2], note: "Hα (Balmer)" },
      { args: [2, 1], note: "Lyman α (ultravioleta)" },
    ],
    hidden: [
      { args: [4, 2], note: "Hβ" },
      { args: [5, 2], note: "Hγ" },
      { args: [4, 3], note: "Paschen (infravermelho)" },
      { args: [1, 2], note: "absorção: λ positivo" },
      { args: [3, 3], note: "sem transição" },
      { args: [100, 1], note: "perto do limite de ionização" },
    ],
    tolerance: 1e-4,
    hints: [
      "Calcule primeiro 1/λ em m⁻¹: RH vezes a diferença entre 1/nFinal² e 1/nInicial², em módulo (Math.abs).",
      "λ em metros é 1 dividido por esse valor; para converter em nm, multiplique por 10⁹.",
      "Trate o caso nInicial === nFinal antes da conta, porque a diferença seria zero e a divisão daria Infinity.",
    ],
    reference: comprimentoOndaH,
    solution: `function comprimentoOndaH(nInicial, nFinal) {
  const RH = 1.09678e7; // m^-1
  if (nInicial === nFinal) return null;
  const inv = RH * Math.abs(1 / (nFinal * nFinal) - 1 / (nInicial * nInicial));
  return 1e9 / inv; // nm
}`,
  },
  {
    id: "quimica-configuracao-eletronica",
    subject: "quimica",
    topic: "estrutura-atomica",
    title: "Configuração eletrônica pelo diagrama de Pauling",
    difficulty: 2,
    statement: `Escreva \`configEletronica(Z)\` que retorna a configuração eletrônica do átomo neutro de número atômico Z (1 ≤ Z ≤ 118) como **string**, seguindo estritamente a regra de Madelung (diagrama de Pauling) e **sem** tratar exceções como Cr e Cu.

Ordem de preenchimento: subníveis em ordem crescente de n + l e, em caso de empate, menor n primeiro. Capacidade: s = 2, p = 6, d = 10, f = 14.

Formato exato: subníveis na ordem de preenchimento, cada um como <n><letra><elétrons>, separados por um espaço, sem sobrescritos e sem abreviação de gás nobre. Só aparecem subníveis ocupados; o último pode estar incompleto.

- Z = 1 → "1s1"
- Z = 11 → "1s2 2s2 2p6 3s1"
- Z = 26 → "1s2 2s2 2p6 3s2 3p6 4s2 3d6"`,
    functionName: "configEletronica",
    starter: `/**
 * Configuração eletrônica pela regra de Madelung (sem exceções).
 * @param {number} Z número atômico, 1 a 118
 * @returns {string} ex.: "1s2 2s2 2p6 3s1"
 */
function configEletronica(Z) {
  // Dica: gere todos os subníveis (n de 1 a 7, l de 0 a min(n-1, 3))
  // e ordene por (n + l, n).
  // TODO
}`,
    examples: [
      { args: [1], note: "H" },
      { args: [11], note: "Na" },
      { args: [26], note: "Fe" },
    ],
    hidden: [
      { args: [2], note: "He: primeira camada completa" },
      { args: [7], note: "N" },
      { args: [24], note: "Cr: sem tratar a exceção" },
      { args: [36], note: "Kr" },
      { args: [56], note: "Ba" },
      { args: [80], note: "Hg: inclui 4f" },
      { args: [118], note: "Og: até 7p" },
    ],
    tolerance: 0,
    hints: [
      "Monte uma lista de objetos {n, l} para n = 1..7 e l = 0..min(n − 1, 3).",
      "Ordene com sort((a, b) => (a.n + a.l) - (b.n + b.l) || a.n - b.n). Isso reproduz 1s 2s 2p 3s 3p 4s 3d 4p...",
      "Percorra a lista distribuindo min(2(2l + 1), restantes) elétrons e pare quando acabarem. Use ['s','p','d','f'][l] para a letra.",
    ],
    reference: configEletronica,
    solution: `function configEletronica(Z) {
  const letras = ["s", "p", "d", "f"];
  const subs = [];
  for (let n = 1; n <= 7; n++)
    for (let l = 0; l <= Math.min(n - 1, 3); l++) subs.push({ n, l });
  subs.sort((a, b) => (a.n + a.l) - (b.n + b.l) || a.n - b.n);
  const partes = [];
  let resto = Z;
  for (const s of subs) {
    if (resto <= 0) break;
    const e = Math.min(2 * (2 * s.l + 1), resto);
    partes.push(s.n + letras[s.l] + e);
    resto -= e;
  }
  return partes.join(" ");
}`,
  },
  {
    id: "quimica-classificar-ligacao",
    subject: "quimica",
    topic: "ligacoes-quimicas",
    title: "Classificar ligação por diferença de eletronegatividade",
    difficulty: 1,
    statement: `Escreva \`classificarLigacao(a, b)\` que recebe dois símbolos de elementos (strings, ex.: "Na", "Cl") e retorna um objeto:

- deltaEN: |χa − χb| na escala de Pauling, **arredondado a 2 casas** (Math.round(x * 100) / 100);
- tipo: "covalente apolar" se deltaEN < 0,4; "covalente polar" se 0,4 ≤ deltaEN ≤ 1,7; "iônica" se deltaEN > 1,7 (compare usando o valor já arredondado).

Se algum símbolo não estiver na tabela, retorne null.

Tabela (Pauling), já incluída no starter: H 2,20; Li 0,98; Be 1,57; B 2,04; C 2,55; N 3,04; O 3,44; F 3,98; Na 0,93; Mg 1,31; Al 1,61; Si 1,90; P 2,19; S 2,58; Cl 3,16; K 0,82; Ca 1,00; Fe 1,83; Cu 1,90; Zn 1,65; Br 2,96; Ag 1,93; I 2,66; Cs 0,79.

Lembre: os cortes são uma convenção. HF (Δχ = 1,78) sai "iônica" por esse critério, mas é uma substância molecular.`,
    functionName: "classificarLigacao",
    starter: `/**
 * Classifica a ligação A–B pela diferença de eletronegatividade (Pauling).
 * @param {string} a símbolo do elemento A
 * @param {string} b símbolo do elemento B
 * @returns {{deltaEN: number, tipo: string} | null}
 */
function classificarLigacao(a, b) {
${TABELA_EN_JS}
  // TODO
}`,
    examples: [
      { args: ["Na", "Cl"] },
      { args: ["H", "Cl"] },
      { args: ["C", "H"] },
    ],
    hidden: [
      { args: ["Cl", "Cl"], note: "mesmo elemento" },
      { args: ["N", "O"], note: "exatamente 0,40 → polar" },
      { args: ["H", "F"], note: "1,78: iônica pelo critério" },
      { args: ["Cs", "F"], note: "maior Δχ da tabela" },
      { args: ["Si", "Cu"], note: "Δχ = 0" },
      { args: ["Al", "Cl"] },
      { args: ["Xx", "H"], note: "símbolo inexistente" },
    ],
    tolerance: 1e-9,
    hints: [
      "Teste se os dois símbolos existem no objeto EN (operador in) antes de qualquer conta.",
      "Arredonde antes de comparar: |2,20 − 1,80| em ponto flutuante dá 0,4000000000000001, e sem arredondar um caso de fronteira cairia na faixa errada.",
      "Use comparações em cascata: d < 0.4, senão d <= 1.7, senão iônica.",
    ],
    reference: classificarLigacao,
    solution: `function classificarLigacao(a, b) {
${TABELA_EN_JS}
  if (!(a in EN) || !(b in EN)) return null;
  const d = Math.round(Math.abs(EN[a] - EN[b]) * 100) / 100;
  const tipo = d < 0.4 ? "covalente apolar" : d <= 1.7 ? "covalente polar" : "iônica";
  return { deltaEN: d, tipo };
}`,
  },
  {
    id: "quimica-geometria-vsepr",
    subject: "quimica",
    topic: "ligacoes-quimicas",
    title: "Geometria molecular pelo VSEPR",
    difficulty: 2,
    statement: `Escreva \`geometriaVSEPR(ligantes, paresLivres)\` que recebe o número de átomos ligados ao átomo central e o número de pares de elétrons livres no central, e retorna o nome da **geometria molecular** (string exata, minúsculas):

- 2 domínios: (2,0) "linear"
- 3 domínios: (3,0) "trigonal plana"; (2,1) "angular"
- 4 domínios: (4,0) "tetraédrica"; (3,1) "piramidal trigonal"; (2,2) "angular"
- 5 domínios: (5,0) "bipiramidal trigonal"; (4,1) "gangorra"; (3,2) "forma de T"; (2,3) "linear"
- 6 domínios: (6,0) "octaédrica"; (5,1) "piramidal quadrada"; (4,2) "quadrado planar"

Qualquer outra combinação (menos de 2 ligantes, mais de 6 domínios, combinações não listadas) → "inválido".

Exemplos: CH₄ (4,0), NH₃ (3,1), H₂O (2,2), XeF₂ (2,3), SF₄ (4,1), XeF₄ (4,2). Note que no VSEPR uma ligação dupla ou tripla conta como **um** ligante.`,
    functionName: "geometriaVSEPR",
    starter: `/**
 * Geometria molecular pelo modelo VSEPR.
 * @param {number} ligantes átomos ligados ao central
 * @param {number} paresLivres pares não ligantes no central
 * @returns {string} nome da geometria, ou "inválido"
 */
function geometriaVSEPR(ligantes, paresLivres) {
  // TODO
}`,
    examples: [
      { args: [4, 0], note: "CH₄" },
      { args: [3, 1], note: "NH₃" },
      { args: [2, 2], note: "H₂O" },
    ],
    hidden: [
      { args: [2, 0], note: "CO₂" },
      { args: [2, 1], note: "SO₂" },
      { args: [2, 3], note: "XeF₂: 5 domínios, mas linear" },
      { args: [4, 1], note: "SF₄" },
      { args: [3, 2], note: "ClF₃" },
      { args: [4, 2], note: "XeF₄" },
      { args: [5, 1], note: "BrF₅" },
      { args: [1, 3], note: "só 1 ligante" },
      { args: [6, 1], note: "7 domínios: fora do escopo" },
    ],
    tolerance: 0,
    hints: [
      "A geometria depende do par (ligantes, paresLivres), não só da soma. Uma tabela de consulta é a solução mais limpa.",
      "Monte um objeto com chaves como \"4,1\" e use ligantes + \",\" + paresLivres para buscar.",
      "Se a chave não existir, retorne \"inválido\" (o operador ?? ajuda).",
    ],
    reference: geometriaVSEPR,
    solution: `function geometriaVSEPR(ligantes, paresLivres) {
  const tabela = {
    "2,0": "linear",
    "3,0": "trigonal plana", "2,1": "angular",
    "4,0": "tetraédrica", "3,1": "piramidal trigonal", "2,2": "angular",
    "5,0": "bipiramidal trigonal", "4,1": "gangorra", "3,2": "forma de T", "2,3": "linear",
    "6,0": "octaédrica", "5,1": "piramidal quadrada", "4,2": "quadrado planar",
  };
  return tabela[ligantes + "," + paresLivres] ?? "inválido";
}`,
  },
  {
    id: "quimica-reagente-limitante",
    subject: "quimica",
    topic: "estequiometria",
    title: "Reagente limitante, sobra e produtos",
    difficulty: 2,
    statement: `Em um reator em batelada, os reagentes raramente entram na proporção exata. Escreva \`reagenteLimitante(coefReagentes, molsReagentes, coefProdutos)\`:

- coefReagentes: coeficientes estequiométricos dos reagentes (ex.: N₂ + 3 H₂ → 2 NH₃ dá [1, 3]);
- molsReagentes: mols disponíveis de cada reagente, na mesma ordem (mol);
- coefProdutos: coeficientes dos produtos (ex.: [2]).

Retorne um objeto:

- limitante: **índice** do reagente limitante (o de menor nᵢ/νᵢ; em empate, o de menor índice);
- extensao: ξ = menor nᵢ/νᵢ (mol);
- sobra: array com os mols que restam de cada reagente, nᵢ − νᵢ·ξ (o limitante fica com 0);
- produtos: array com os mols formados de cada produto, νⱼ·ξ.

Suponha reação completa e coeficientes positivos.`,
    functionName: "reagenteLimitante",
    starter: `/**
 * @param {number[]} coefReagentes coeficientes dos reagentes
 * @param {number[]} molsReagentes mols disponíveis de cada reagente
 * @param {number[]} coefProdutos coeficientes dos produtos
 * @returns {{limitante: number, extensao: number, sobra: number[], produtos: number[]}}
 */
function reagenteLimitante(coefReagentes, molsReagentes, coefProdutos) {
  // TODO
}`,
    examples: [
      { args: [[1, 3], [2, 3], [2]], note: "N₂ + 3 H₂ → 2 NH₃: H₂ limita" },
      { args: [[2, 1], [3, 2], [2]], note: "2 H₂ + O₂ → 2 H₂O" },
    ],
    hidden: [
      { args: [[1, 2], [1.5, 3], [1, 2]], note: "CH₄ + 2 O₂: proporção exata, empate → índice 0" },
      { args: [[1, 2], [2, 1], [1, 2]], note: "CH₄ com pouco O₂" },
      { args: [[2], [1], [2, 3]], note: "2 NaN₃ → 2 Na + 3 N₂: um só reagente" },
      { args: [[1, 3], [0, 5], [2]], note: "um reagente ausente" },
      { args: [[1, 5], [0.1, 0.6], [3, 4]], note: "C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O" },
      { args: [[4, 1, 2], [8, 1.5, 3], [2]], note: "três reagentes" },
    ],
    tolerance: 1e-6,
    hints: [
      "Para cada reagente calcule nᵢ/νᵢ. O menor valor é ξ; guarde também o índice.",
      "Para o empate cair no menor índice, só troque de limitante quando o novo quociente for estritamente menor (<).",
      "sobra = mols.map((m, i) => m − coef[i]·ξ) e produtos = coefProdutos.map(c => c·ξ).",
    ],
    reference: reagenteLimitante,
    solution: `function reagenteLimitante(coefReagentes, molsReagentes, coefProdutos) {
  let lim = 0;
  for (let i = 1; i < coefReagentes.length; i++) {
    if (molsReagentes[i] / coefReagentes[i] < molsReagentes[lim] / coefReagentes[lim]) lim = i;
  }
  const xi = molsReagentes[lim] / coefReagentes[lim];
  return {
    limitante: lim,
    extensao: xi,
    sobra: molsReagentes.map((m, i) => m - coefReagentes[i] * xi),
    produtos: coefProdutos.map((c) => c * xi),
  };
}`,
  },
  {
    id: "quimica-parser-formula",
    subject: "quimica",
    topic: "estequiometria",
    title: "Parser de fórmula química",
    difficulty: 3,
    statement: `Todo cálculo de massa molar começa contando átomos. Escreva \`parseFormula(formula)\` que recebe uma fórmula como string e retorna um objeto { elemento: quantidade } com o total de átomos de cada elemento.

Regras da notação:

- elemento = uma letra maiúscula seguida de zero ou mais minúsculas (H, Ca, Cl);
- um número logo após um elemento ou grupo multiplica esse elemento ou grupo (pode ter vários dígitos, ex.: C12); sem número, vale 1;
- grupos entre parênteses ( ) ou colchetes [ ] podem ser aninhados e multiplicados: Ca(OH)2, K4[Fe(CN)6];
- o mesmo elemento pode aparecer mais de uma vez e deve ser somado: CH3COOH → C2H4O2.

Exemplos: "H2SO4" → {"H":2,"S":1,"O":4}; "Ca(OH)2" → {"Ca":1,"O":2,"H":2}. A ordem das chaves não importa. Não é preciso tratar hidratos (·) nem cargas.

Com o resultado e uma tabela de massas (H 1,008; C 12,011; N 14,007; O 15,999; S 32,06 g/mol...), a massa molar sai somando quantidade × massa atômica.`,
    functionName: "parseFormula",
    starter: `/**
 * Conta os átomos de cada elemento em uma fórmula química.
 * @param {string} formula ex.: "Al2(SO4)3"
 * @returns {Object<string, number>} ex.: {"Al": 2, "S": 3, "O": 12}
 */
function parseFormula(formula) {
  // Sugestão: percorra a string com um índice i e use uma pilha de objetos
  // (um por nível de parênteses).
  // TODO
}`,
    examples: [
      { args: ["H2SO4"] },
      { args: ["Ca(OH)2"] },
      { args: ["C6H12O6"] },
    ],
    hidden: [
      { args: ["O2"], note: "elemento simples" },
      { args: ["NaCl"], note: "símbolos de duas letras" },
      { args: ["Al2(SO4)3"], note: "grupo multiplicado" },
      { args: ["(NH4)3PO4"], note: "grupo no início" },
      { args: ["CH3COOH"], note: "elemento repetido" },
      { args: ["K4[Fe(CN)6]"], note: "colchetes e aninhamento" },
      { args: ["C12H22O11"], note: "números com dois dígitos" },
      { args: ["Ca3(PO4)2"] },
    ],
    tolerance: 0,
    hints: [
      "Leia um elemento assim: uma maiúscula, depois enquanto houver minúsculas, acrescente-as. Em seguida leia os dígitos (se houver) para formar o número.",
      "Use uma pilha: ao achar '(' ou '[', empilhe um objeto vazio; os elementos lidos vão sempre para o topo da pilha.",
      "Ao achar ')' ou ']', leia o multiplicador, desempilhe o grupo e some cada contagem × multiplicador no novo topo. No fim, a resposta é pilha[0].",
    ],
    reference: parseFormula,
    solution: `function parseFormula(formula) {
  const f = formula;
  const pilha = [{}];
  let i = 0;
  const lerNumero = () => {
    let s = "";
    while (i < f.length && f[i] >= "0" && f[i] <= "9") s += f[i++];
    return s ? parseInt(s, 10) : 1;
  };
  while (i < f.length) {
    const ch = f[i];
    if (ch === "(" || ch === "[") {
      pilha.push({});
      i++;
    } else if (ch === ")" || ch === "]") {
      i++;
      const k = lerNumero();
      const grupo = pilha.pop();
      const destino = pilha[pilha.length - 1];
      for (const el in grupo) destino[el] = (destino[el] || 0) + grupo[el] * k;
    } else if (ch >= "A" && ch <= "Z") {
      let el = ch;
      i++;
      while (i < f.length && f[i] >= "a" && f[i] <= "z") el += f[i++];
      const k = lerNumero();
      const destino = pilha[pilha.length - 1];
      destino[el] = (destino[el] || 0) + k;
    } else {
      i++;
    }
  }
  return pilha[0];
}`,
  },
  {
    id: "quimica-pressao-gas-ideal",
    subject: "quimica",
    topic: "gases-ideais",
    title: "Pressão de um gás ideal",
    difficulty: 1,
    statement: `Um sensor de um tanque de gás informa a quantidade (mol), a temperatura em **graus Celsius** e o volume em **litros**. Escreva \`pressaoGasIdeal(n, tCelsius, vLitros)\` que retorna a pressão em **atm** pelo modelo do gás ideal:

$$ P = \\dfrac{nRT}{V}

com R = 0,082057 L·atm/(mol·K) e T(K) = tCelsius + 273,15.

Retorne null para entradas fisicamente impossíveis: vLitros ≤ 0, n < 0 ou T(K) < 0.

Exemplo: 1 mol a 0 °C em 22,414 L → ≈ 1,000 atm.`,
    functionName: "pressaoGasIdeal",
    starter: `/**
 * Pressão de um gás ideal.
 * @param {number} n quantidade de matéria (mol)
 * @param {number} tCelsius temperatura (°C)
 * @param {number} vLitros volume (L)
 * @returns {number|null} pressão em atm, ou null se a entrada for impossível
 */
function pressaoGasIdeal(n, tCelsius, vLitros) {
  const R = 0.082057; // L·atm/(mol·K)
  // TODO
}`,
    examples: [
      { args: [1, 0, 22.414], note: "CNTP: ≈ 1 atm" },
      { args: [2, 27, 10], note: "≈ 4,93 atm" },
    ],
    hidden: [
      { args: [0.5, 25, 12.2326], note: "≈ 1 atm a 25 °C" },
      { args: [0, 25, 1], note: "sem gás: P = 0" },
      { args: [1, -273.15, 1], note: "zero absoluto: P = 0" },
      { args: [1, -300, 1], note: "abaixo do zero absoluto" },
      { args: [1, 25, 0], note: "volume nulo" },
      { args: [3.2, 127, 4.5] },
    ],
    tolerance: 1e-6,
    hints: [
      "Converta a temperatura antes de tudo: T = tCelsius + 273.15.",
      "Verifique as condições inválidas (vLitros <= 0, n < 0, T < 0) e só então calcule n·R·T/V.",
    ],
    reference: pressaoGasIdeal,
    solution: `function pressaoGasIdeal(n, tCelsius, vLitros) {
  const R = 0.082057; // L·atm/(mol·K)
  const T = tCelsius + 273.15;
  if (vLitros <= 0 || T < 0 || n < 0) return null;
  return (n * R * T) / vLitros;
}`,
  },
  {
    id: "quimica-mistura-dalton",
    subject: "quimica",
    topic: "gases-ideais",
    title: "Mistura gasosa: lei de Dalton",
    difficulty: 2,
    statement: `Cilindros de mergulho e de gases industriais contêm misturas. Escreva \`misturaDalton(mols, T, V)\`:

- mols: objeto { nomeDoGás: mols }, ex.: {"N2": 0.78, "O2": 0.21, "Ar": 0.01};
- T: temperatura em **kelvin**;
- V: volume em **litros**.

Retorne { total, parciais }, em que parciais tem as mesmas chaves de mols e cada valor é a pressão parcial Pᵢ = nᵢRT/V em **atm** (R = 0,082057 L·atm/(mol·K)); total é a soma das parciais.

Se mols for um objeto vazio, retorne { total: 0, parciais: {} }. Suponha T > 0 e V > 0.`,
    functionName: "misturaDalton",
    starter: `/**
 * Pressões parciais e total de uma mistura de gases ideais.
 * @param {Object<string, number>} mols mols de cada gás
 * @param {number} T temperatura (K)
 * @param {number} V volume (L)
 * @returns {{total: number, parciais: Object<string, number>}} pressões em atm
 */
function misturaDalton(mols, T, V) {
  const R = 0.082057; // L·atm/(mol·K)
  // TODO
}`,
    examples: [
      { args: [{ N2: 0.2, O2: 0.05 }, 298.15, 5], note: "total ≈ 1,223 atm" },
      { args: [{ He: 1 }, 273.15, 22.414], note: "gás único" },
    ],
    hidden: [
      { args: [{ N2: 0.78, O2: 0.21, Ar: 0.01 }, 300, 24.6], note: "ar" },
      { args: [{}, 300, 10], note: "mistura vazia" },
      { args: [{ He: 0.5, O2: 0.1, N2: 0.4 }, 310, 2], note: "trimix" },
      { args: [{ H2: 2, O2: 0 }, 350, 50], note: "componente com 0 mol" },
      { args: [{ CO2: 1e-3 }, 1000, 0.1] },
    ],
    tolerance: 1e-6,
    hints: [
      "Percorra as chaves com for (const gas in mols) e calcule a pressão parcial de cada uma.",
      "O total é a soma das parciais, que é o mesmo que (Σnᵢ)RT/V. Comece a soma em 0 para o caso vazio funcionar sozinho.",
    ],
    reference: misturaDalton,
    solution: `function misturaDalton(mols, T, V) {
  const R = 0.082057; // L·atm/(mol·K)
  const parciais = {};
  let total = 0;
  for (const gas in mols) {
    parciais[gas] = (mols[gas] * R * T) / V;
    total += parciais[gas];
  }
  return { total, parciais };
}`,
  },
  {
    id: "quimica-massa-molar",
    subject: "quimica",
    topic: "estequiometria",
    title: "Massa molar a partir da contagem de átomos",
    difficulty: 1,
    statement: `Toda conta de estequiometria passa por massa molar. Escreva \`massaMolar(formula)\` que recebe a contagem de átomos (ex.: H₂O → \`{ H = 2, O = 1 }\`) e retorna a massa molar em **g/mol**.

Use exatamente estas massas atômicas (g/mol): H 1,008 · C 12,011 · N 14,007 · O 15,999 · Na 22,990 · S 32,06 · Cl 35,45 · Ca 40,078 · Fe 55,845.

- Elemento fora da tabela → retorne \`nil\` (não dá pra calcular).
- Fórmula vazia → 0.`,
    functionName: "massaMolar",
    starter: "function massaMolar(formula) {\n  // TODO\n}",
    examples: [{ args: [{ H: 2, O: 1 }], note: "água" }, { args: [{ C: 1, O: 2 }], note: "CO₂" }],
    hidden: [
      { args: [{ C: 6, H: 12, O: 6 }], note: "glicose" },
      { args: [{ Na: 1, Cl: 1 }] },
      { args: [{ Ca: 1, C: 1, O: 3 }] },
      { args: [{ Fe: 2, O: 3 }] },
      { args: [{ Xx: 1, O: 1 }], note: "elemento desconhecido → nil" },
      { args: [{}], note: "fórmula vazia" },
      { args: [{ H: 2, S: 1, O: 4 }], note: "ácido sulfúrico" },
      { args: [{ N: 1, H: 4, Cl: 1 }], note: "cloreto de amônio" },
    ],
    tolerance: 1e-6,
    hints: [
      "Guarde as massas numa tabela indexada pelo símbolo: `M.O` ou `M[\"O\"]`.",
      "Percorra a fórmula com `pairs` (chaves são strings, então `ipairs` não serve) e acumule `M[el] * qtd`.",
    ],
    reference: (formula: Record<string, number>) => {
      const M: Record<string, number> = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, Na: 22.99, S: 32.06, Cl: 35.45, Ca: 40.078, Fe: 55.845 };
      let total = 0;
      for (const el in formula) {
        if (!(el in M)) return null;
        total += M[el] * formula[el];
      }
      return total;
    },
    solution: `function massaMolar(formula) {
  const M = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, Na: 22.99, S: 32.06, Cl: 35.45, Ca: 40.078, Fe: 55.845 };
  let total = 0;
  for (const el in formula) {
    if (!(el in M)) return null;
    total += M[el] * formula[el];
  }
  return total;
}`,
  },
  {
    id: "quimica-equilibrio-ice",
    subject: "quimica",
    topic: "equilibrio-quimico",
    title: "Tabela ICE: A + B ⇌ 2C",
    difficulty: 2,
    statement: `Reações do tipo A + B ⇌ 2 C (como H₂ + I₂ ⇌ 2 HI) partem de [A]₀ = c1, [B]₀ = c2 e [C]₀ = 0. Escreva \`equilibrioIce(Kc, c1, c2)\` que retorna as concentrações de equilíbrio { A, B, C } em mol/L.

Com x o avanço da reação, Kc = (2x)² / ((c1 − x)(c2 − x)), que vira uma equação de 2º grau:

$$ (K_c - 4)\\,x^2 - K_c\\,(c_1 + c_2)\\,x + K_c\\,c_1c_2 = 0

Escreva a = Kc − 4, b = −Kc·(c1 + c2), c = Kc·c1·c2 e d = √(b² − 4ac). As duas raízes são 2c / (−b ∓ d). Só a menor, **2c / (d − b)**, é fisicamente possível (a outra deixa um reagente negativo), e essa forma ainda funciona quando Kc = 4 (a = 0).

- Kc ≤ 0, c1 < 0 ou c2 < 0 → retorne null.
- Se c1 + c2 = 0, nada reage: retorne { A: 0, B: 0, C: 0 }.

Exemplo: Kc = 50,5, c1 = 1,00 e c2 = 2,00 → A ≈ 0,065; B ≈ 1,065; C ≈ 1,870.`,
    functionName: "equilibrioIce",
    starter: `/**
 * Concentrações de equilíbrio de A + B ⇌ 2C a partir de [A]₀ = c1, [B]₀ = c2, [C]₀ = 0.
 * @param {number} Kc constante de equilíbrio
 * @param {number} c1 [A]₀ (mol/L)
 * @param {number} c2 [B]₀ (mol/L)
 * @returns {{A: number, B: number, C: number}|null} concentrações em mol/L, ou null se a entrada for inválida
 */
function equilibrioIce(Kc, c1, c2) {
  // TODO
}`,
    examples: [
      { args: [50.5, 1, 2], note: "H₂ + I₂ ⇌ 2 HI a 448 °C: x ≈ 0,935" },
      { args: [4, 1, 1], note: "Kc = 4: a equação vira linear" },
    ],
    hidden: [
      { args: [50.5, 0.5, 0.5], note: "reagentes iguais" },
      { args: [1, 1, 1] },
      { args: [0.01, 0.5, 0.2], note: "K pequeno" },
      { args: [1e5, 0.2, 0.1], note: "K enorme: o limitante quase acaba" },
      { args: [2, 0, 1], note: "falta A: nada reage" },
      { args: [10, 0, 0], note: "sem reagentes" },
      { args: [-1, 1, 1], note: "K inválido" },
      { args: [50, -0.1, 1], note: "concentração negativa" },
    ],
    tolerance: 1e-6,
    hints: [
      "Calcule a, b e c primeiro. Atenção ao sinal de b: ele é negativo (−Kc·(c1 + c2)).",
      "A raiz certa é 2c / (d − b). A fórmula (−b + d)/(2a) é a raiz inválida e ainda divide por zero quando Kc = 4.",
      "Depois de achar x: A = c1 − x, B = c2 − x, C = 2x.",
    ],
    reference: equilibrioIce,
    solution: `function equilibrioIce(Kc, c1, c2) {
  if (Kc <= 0 || c1 < 0 || c2 < 0) return null;
  if (c1 + c2 === 0) return { A: 0, B: 0, C: 0 };
  const a = Kc - 4;
  const b = -Kc * (c1 + c2);
  const c = Kc * c1 * c2;
  const d = Math.sqrt(b * b - 4 * a * c);
  const x = (2 * c) / (d - b); // raiz menor: a única possível
  return { A: c1 - x, B: c2 - x, C: 2 * x };
}`,
  },
  {
    id: "quimica-ph-acido-fraco",
    subject: "quimica",
    topic: "equilibrio-acido-base",
    title: "pH de um ácido fraco (sem aproximar)",
    difficulty: 2,
    statement: `Num ácido fraco HA de concentração inicial c0 e constante Ka, a tabela ICE dá Ka = x² / (c0 − x), com x = [H⁺]. Escreva \`phAcidoFraco(c0, ka)\` que resolve a equação **sem aproximar** C₀ − x ≈ C₀ e retorna { pH, ionizacao }, com ionizacao = 100·x/c0 (em %).

$$ x^2 + K_a\\,x - K_a\\,c_0 = 0 \\;\\to\\; x = \\dfrac{-K_a + \\sqrt{K_a^2 + 4K_a\\,c_0}}{2}

Ignore a autoionização da água; pH = −log₁₀(x). Retorne null se c0 ≤ 0 ou ka ≤ 0.

Exemplo: c0 = 0,10 e Ka = 1,8e-5 → pH ≈ 2,875 e ionização ≈ 1,33 %.`,
    functionName: "phAcidoFraco",
    starter: `/**
 * pH e % de ionização de um ácido fraco, resolvendo a equação de 2º grau completa.
 * @param {number} c0 concentração inicial (mol/L)
 * @param {number} ka constante de acidez
 * @returns {{pH: number, ionizacao: number}|null} pH e ionização em %, ou null se a entrada for inválida
 */
function phAcidoFraco(c0, ka) {
  // TODO
}`,
    examples: [
      { args: [0.1, 1.8e-5], note: "ácido acético 0,10 mol/L" },
      { args: [0.001, 1.8e-5], note: "mesmo ácido, 100× mais diluído: a aproximação já falha" },
    ],
    hidden: [
      { args: [0.1, 6.8e-4], note: "HF: x passa de 5 % de c0" },
      { args: [0.05, 6.5e-5] },
      { args: [1, 1e-10], note: "ácido muito fraco" },
      { args: [2, 10], note: "Ka grande: quase forte" },
      { args: [0.001, 1.8e-4] },
      { args: [0, 1e-5], note: "c0 inválida" },
      { args: [0.1, -1], note: "Ka inválida" },
    ],
    tolerance: 1e-6,
    hints: [
      "Em JavaScript, log₁₀ é Math.log10(x).",
      "A raiz positiva é (-ka + Math.sqrt(ka * ka + 4 * ka * c0)) / 2.",
      "Ionização em %: 100 * x / c0.",
    ],
    reference: phAcidoFraco,
    solution: `function phAcidoFraco(c0, ka) {
  if (c0 <= 0 || ka <= 0) return null;
  const x = (-ka + Math.sqrt(ka * ka + 4 * ka * c0)) / 2;
  return { pH: -Math.log10(x), ionizacao: (100 * x) / c0 };
}`,
  },
  {
    id: "quimica-redox-multiplicadores",
    subject: "quimica",
    topic: "eletroquimica-1",
    title: "Igualar os elétrons: multiplicadores das semirreações",
    difficulty: 1,
    statement: `Ao balancear uma redox pelo método das semirreações, a oxidação perde \`eOx\` elétrons e a redução ganha \`eRed\`. Para somar as duas, cada uma é multiplicada por um inteiro, de modo que os elétrons se igualem **no menor valor possível**, o mmc.

$$ \\texttt{eletrons} = \\operatorname{mmc}(\\texttt{eOx}, \\texttt{eRed})
$$ \\texttt{ox} = \\texttt{eletrons} / \\texttt{eOx} \\qquad \\texttt{red} = \\texttt{eletrons} / \\texttt{eRed}

Escreva \`multiplicadores(eOx, eRed)\` que retorna { ox, red, eletrons }. Retorne null se alguma entrada for ≤ 0.

Exemplo: eOx = 2 e eRed = 5 (H₂SO₃ e MnO₄⁻) → { ox: 5, red: 2, eletrons: 10 }. Cuidado com eOx = 4 e eRed = 6: o mmc é 12, e não 24.`,
    functionName: "multiplicadores",
    starter: `/**
 * Multiplicadores que igualam os elétrons de duas semirreações.
 * @param {number} eOx elétrons perdidos na oxidação (inteiro > 0)
 * @param {number} eRed elétrons ganhos na redução (inteiro > 0)
 * @returns {{ox: number, red: number, eletrons: number}|null}
 */
function multiplicadores(eOx, eRed) {
  // TODO
}`,
    examples: [
      { args: [2, 5], note: "H₂SO₃ e MnO₄⁻: coprimos, o mmc é o produto" },
      { args: [4, 6], note: "não são coprimos: o mmc é 12, não 24" },
    ],
    hidden: [
      { args: [3, 2] },
      { args: [1, 1] },
      { args: [6, 4] },
      { args: [8, 2], note: "um é múltiplo do outro" },
      { args: [3, 6] },
      { args: [10, 15] },
      { args: [5, 7] },
      { args: [0, 3], note: "entrada inválida" },
      { args: [2, -1], note: "entrada inválida" },
    ],
    tolerance: 1e-9,
    hints: [
      "O mmc de a e b é a·b / mdc(a, b). Calcule o mdc pelo algoritmo de Euclides: enquanto b ≠ 0, troque (a, b) por (b, a mod b).",
      "O multiplicador de cada semirreação é eletrons dividido pelos elétrons dela.",
      "Em Lua 5.3, `//` é a divisão inteira e `%` é o resto.",
    ],
    reference: multiplicadoresRef,
    solution: `function multiplicadores(eOx, eRed) {
  if (eOx <= 0 || eRed <= 0) return null;
  let a = eOx, b = eRed;
  while (b !== 0) [a, b] = [b, a % b];
  const eletrons = (eOx * eRed) / a;
  return { ox: eletrons / eOx, red: eletrons / eRed, eletrons };
}`,
  },
  {
    id: "quimica-nernst",
    subject: "quimica",
    topic: "eletroquimica-2",
    title: "Equação de Nernst: a fem fora das condições padrão",
    difficulty: 2,
    statement: `A fem de uma pilha depende das concentrações pelo quociente de reação Q:

$$ E = E^\\circ - \\dfrac{R\\,T}{n\\,F} \\ln Q

Escreva \`nernst(E0, n, Q)\` que retorna E (em V) a 25 °C (T = 298,15 K), com R = 8,314 J/(mol·K) e F = 96 500 C/mol. Retorne null se n ≤ 0 ou Q ≤ 0.

Exemplo: pilha de Daniell (E° = 1,10 V, n = 2) com Q = 100 ([Zn²⁺] cem vezes maior que [Cu²⁺]) → E ≈ 1,041 V.`,
    functionName: "nernst",
    starter: `/**
 * fem de uma pilha pela equação de Nernst, a 25 °C.
 * @param {number} E0 potencial padrão da pilha (V)
 * @param {number} n elétrons transferidos na equação balanceada
 * @param {number} Q quociente de reação
 * @returns {number|null} fem em volts, ou null se a entrada for inválida
 */
function nernst(E0, n, Q) {
  // TODO
}`,
    examples: [
      { args: [1.1, 2, 100], note: "pilha de Daniell com [Zn²⁺] = 100 × [Cu²⁺]" },
      { args: [1.38, 6, 4e4], note: "2 Al + 3 Ni²⁺ com Q = 4 × 10⁴ (Q grande: E cai)" },
    ],
    hidden: [
      { args: [1.1, 2, 1], note: "Q = 1: E = E°" },
      { args: [0.46, 6, 8e-4] },
      { args: [0.46, 2, 10] },
      { args: [0.34, 1, 0.01] },
      { args: [1.5, 3, 1000] },
      { args: [0.8, 1, 1e-5] },
      { args: [0.8, 1, 0], note: "Q inválido" },
      { args: [1.1, 0, 5], note: "n inválido" },
    ],
    tolerance: 1e-6,
    hints: [
      "RT/(nF) tem unidade de volt: R · T / (n · F), com T = 298,15.",
      "Em JavaScript e em Lua, o logaritmo natural é Math.log(x) e math.log(x).",
      "E diminui quando Q > 1 (muito produto) e aumenta quando Q < 1.",
    ],
    reference: nernstRef,
    solution: `function nernst(E0, n, Q) {
  if (n <= 0 || Q <= 0) return null;
  const R = 8.314, T = 298.15, F = 96500;
  return E0 - (R * T / (n * F)) * Math.log(Q);
}`,
  },
  {
    id: "quimica-ordem-ligacao",
    subject: "quimica",
    topic: "orbital-molecular",
    title: "Ordem de ligação e magnetismo de uma diatômica",
    difficulty: 2,
    statement: `Numa diatômica homonuclear do 2º período, os \`n\` elétrons de valência ocupam os orbitais moleculares de baixo para cima. Cada nível tem uma capacidade (σ: 2; par π: 4) e é ligante ou antiligante:

$$ \\text{com mistura s-p } (\\ce{Li2} \\text{ a } \\ce{N2}):\\quad \\sigma_{2s},\\ \\sigma^*_{2s},\\ \\pi_{2p},\\ \\sigma_{2p},\\ \\pi^*_{2p},\\ \\sigma^*_{2p}
$$ \\text{sem mistura } (\\ce{O2} \\text{ a } \\ce{Ne2}):\\quad \\sigma_{2s},\\ \\sigma^*_{2s},\\ \\sigma_{2p},\\ \\pi_{2p},\\ \\pi^*_{2p},\\ \\sigma^*_{2p}

Escreva \`diatomica(n, mistura)\` que retorna { ordem, desemparelhados }. A ordem é (ligantes − antiligantes)/2. Nos desemparelhados vale Hund: num par π com e elétrons, sobram min(e, 4 − e) desemparelhados; num σ, e mod 2. Retorne null se n < 0 ou n > 16.

Exemplo: O₂ (n = 12, sem mistura) → { ordem: 2, desemparelhados: 2 }.`,
    functionName: "diatomica",
    starter: `/**
 * Ordem de ligação e elétrons desemparelhados de uma diatômica do 2º período.
 * @param {number} n elétrons de valência (0 a 16)
 * @param {boolean} mistura true para a ordem de níveis com mistura s-p (Li₂ a N₂)
 * @returns {{ordem: number, desemparelhados: number}|null}
 */
function diatomica(n, mistura) {
  // TODO
}`,
    examples: [
      { args: [12, false], note: "O₂: ordem 2 e paramagnético" },
      { args: [6, true], note: "B₂: paramagnético só com mistura s-p" },
    ],
    hidden: [
      { args: [10, true], note: "N₂" },
      { args: [8, true], note: "C₂" },
      { args: [8, false], note: "C₂ com a ordem errada" },
      { args: [14, false], note: "F₂" },
      { args: [16, false], note: "Ne₂" },
      { args: [11, false], note: "O₂⁺" },
      { args: [13, false], note: "O₂⁻" },
      { args: [9, true], note: "N₂⁺" },
      { args: [0, false] },
      { args: [-1, true], note: "inválido" },
      { args: [17, false], note: "inválido" },
    ],
    tolerance: 1e-9,
    hints: [
      "Guarde os níveis numa lista de pares {capacidade, sinal}, com sinal +1 para ligante e −1 para antiligante.",
      "Em cada nível, e = min(elétrons restantes, capacidade); depois desconte e dos restantes.",
      "Desemparelhados: num nível de capacidade 4, min(e, 4 − e); num de capacidade 2, e % 2.",
    ],
    reference: ordemLigacaoRef,
    solution: `function diatomica(n, mistura) {
  if (n < 0 || n > 16) return null;
  const niveis = mistura
    ? [[2, 1], [2, -1], [4, 1], [2, 1], [4, -1], [2, -1]]
    : [[2, 1], [2, -1], [2, 1], [4, 1], [4, -1], [2, -1]];
  let lig = 0, anti = 0, solt = 0;
  for (const [cap, sinal] of niveis) {
    const e = Math.min(n, cap);
    n -= e;
    if (sinal > 0) lig += e; else anti += e;
    solt += cap === 4 ? Math.min(e, 4 - e) : e % 2;
  }
  return { ordem: (lig - anti) / 2, desemparelhados: solt };
}`,
  },
  {
    id: "quimica-densidade-cristal",
    subject: "quimica",
    topic: "solidos-liquidos",
    title: "Densidade de um metal a partir da célula unitária",
    difficulty: 2,
    statement: `Para um metal em rede cúbica, a densidade sai da célula unitária:

$$ \\rho = \\dfrac{Z\\,M}{N_A\\,a^3}

com Z átomos por célula e a aresta a obtida do raio atômico r pela relação de contato:

- \`"sc"\` (cúbica simples): Z = 1 e a = 2r
- \`"bcc"\` (corpo centrado): Z = 2 e a = 4r/√3
- \`"fcc"\` (face centrada): Z = 4 e a = 2√2·r

Escreva \`densidadeCubica(rede, r, M)\` com r em pm e M em g/mol, que retorna ρ em g/cm³ (1 pm = 10⁻¹⁰ cm; N_A = 6,022 × 10²³). Retorne null se a rede for outra ou se r ou M não forem positivos.

Exemplo: cobre, "fcc", r = 128 pm, M = 63,546 → ρ ≈ 8,895 g/cm³.`,
    functionName: "densidadeCubica",
    starter: `/**
 * Densidade de um metal de rede cúbica.
 * @param {string} rede "sc", "bcc" ou "fcc"
 * @param {number} r raio atômico (pm)
 * @param {number} M massa molar (g/mol)
 * @returns {number|null} densidade em g/cm³, ou null se a entrada for inválida
 */
function densidadeCubica(rede, r, M) {
  // TODO
}`,
    examples: [
      { args: ["fcc", 128, 63.546], note: "cobre" },
      { args: ["bcc", 124, 55.845], note: "ferro α" },
    ],
    hidden: [
      { args: ["sc", 167.6, 208.98], note: "polônio" },
      { args: ["fcc", 144, 196.97], note: "ouro" },
      { args: ["bcc", 186, 22.99], note: "sódio" },
      { args: ["fcc", 143, 26.98], note: "alumínio" },
      { args: ["bcc", 139, 183.84], note: "tungstênio" },
      { args: ["hcp", 160, 24.3], note: "rede fora da lista" },
      { args: ["fcc", 0, 63.5], note: "raio inválido" },
      { args: ["bcc", 124, -1], note: "massa molar inválida" },
    ],
    tolerance: 1e-6,
    hints: [
      "Converta a aresta de pm para cm (× 10⁻¹⁰) antes de elevar ao cubo.",
      "Uma tabela { sc = ..., bcc = ..., fcc = ... } indexada pela rede evita uma cadeia de if.",
      "Na CFC são 4 átomos (8 × ⅛ + 6 × ½), não 14.",
    ],
    reference: densidadeCristalRef,
    solution: `function densidadeCubica(rede, r, M) {
  const Z = { sc: 1, bcc: 2, fcc: 4 }[rede];
  if (Z === undefined || r <= 0 || M <= 0) return null;
  const k = { sc: 2, bcc: 4 / Math.sqrt(3), fcc: 2 * Math.sqrt(2) }[rede];
  const a = k * r * 1e-10; // cm
  return (Z * M) / (6.022e23 * a ** 3);
}`,
  },
];
