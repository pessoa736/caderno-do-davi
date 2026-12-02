import type { Problem } from "../types.ts";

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

$$ 1/λ = R_H · |1/nFinal² − 1/nInicial²|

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

$$ P = nRT/V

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
];
