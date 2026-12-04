// Reações da simulação de balanceamento redox (e do `npm test`: cada `final` é conferida contra o motor src/lib/redox.ts).
// semis = [semirreação 1, semirreação 2], cada uma [reagente, produto]; uma é de redução e a outra de oxidação, em qualquer ordem.
// final = equação balanceada escrita à mão, no formato de parseEq. Reações escolhidas aqui, de química descritiva comum;
// nenhuma vem de lista ou slide da turma. `fonte` é o contexto mostrado na simulação.
import type { Meio } from "../../lib/redox.ts";

export interface CasoRedox {
  id: string;
  meio: Meio;
  semis: [[string, string], [string, string]];
  final: string;
  fonte: string;
  sim: boolean; // aparece na simulação (os demais só no teste)
}

export const casosRedox: CasoRedox[] = [
  { id: "cu-no3-conc", meio: "acido", semis: [["Cu", "Cu^2+"], ["NO3^-", "NO2"]], final: "Cu + 2 NO3^- + 4 H^+ -> Cu^2+ + 2 NO2 + 2 H2O", fonte: "cobre em ácido nítrico concentrado", sim: true },
  { id: "ag-cu", meio: "acido", semis: [["Ag^+", "Ag"], ["Cu", "Cu^2+"]], final: "2 Ag^+ + Cu -> 2 Ag + Cu^2+", fonte: "fio de cobre em nitrato de prata", sim: true },
  { id: "h2o2-mno4", meio: "acido", semis: [["H2O2", "O2"], ["MnO4^-", "Mn^2+"]], final: "5 H2O2 + 2 MnO4^- + 6 H^+ -> 5 O2 + 2 Mn^2+ + 8 H2O", fonte: "titulação de água oxigenada", sim: true },
  { id: "c2o4-mno4-acido", meio: "acido", semis: [["MnO4^-", "Mn^2+"], ["C2O4^2-", "CO2"]], final: "2 MnO4^- + 5 C2O4^2- + 16 H^+ -> 2 Mn^2+ + 10 CO2 + 8 H2O", fonte: "padronização do permanganato com oxalato", sim: true },
  { id: "cr2o7-sn", meio: "acido", semis: [["Cr2O7^2-", "Cr^3+"], ["Sn^2+", "Sn^4+"]], final: "Cr2O7^2- + 3 Sn^2+ + 14 H^+ -> 2 Cr^3+ + 3 Sn^4+ + 7 H2O", fonte: "dicromato e estanho(II)", sim: true },
  { id: "zn-no3-nh4", meio: "acido", semis: [["Zn", "Zn^2+"], ["NO3^-", "NH4^+"]], final: "4 Zn + NO3^- + 10 H^+ -> 4 Zn^2+ + NH4^+ + 3 H2O", fonte: "zinco em ácido nítrico diluído", sim: true },
  { id: "h2s-no3", meio: "acido", semis: [["H2S", "S"], ["NO3^-", "NO"]], final: "3 H2S + 2 NO3^- + 2 H^+ -> 3 S + 2 NO + 4 H2O", fonte: "gás sulfídrico e ácido nítrico", sim: false },
  { id: "so2-mno4", meio: "acido", semis: [["SO2", "SO4^2-"], ["MnO4^-", "Mn^2+"]], final: "5 SO2 + 2 MnO4^- + 2 H2O -> 5 SO4^2- + 2 Mn^2+ + 4 H^+", fonte: "SO₂ descorando o permanganato", sim: false },
  { id: "s2o3-i2", meio: "acido", semis: [["S2O3^2-", "S4O6^2-"], ["I2", "I^-"]], final: "2 S2O3^2- + I2 -> S4O6^2- + 2 I^-", fonte: "iodometria", sim: false },
  { id: "clo3-fe2", meio: "acido", semis: [["ClO3^-", "Cl^-"], ["Fe^2+", "Fe^3+"]], final: "ClO3^- + 6 Fe^2+ + 6 H^+ -> Cl^- + 6 Fe^3+ + 3 H2O", fonte: "clorato e ferro(II)", sim: false },
  { id: "mno4-so3-basico", meio: "basico", semis: [["MnO4^-", "MnO2"], ["SO3^2-", "SO4^2-"]], final: "2 MnO4^- + 3 SO3^2- + H2O -> 2 MnO2 + 3 SO4^2- + 2 OH^-", fonte: "permanganato e sulfito", sim: true },
  { id: "clo2-h2o2", meio: "basico", semis: [["ClO2", "ClO2^-"], ["H2O2", "O2"]], final: "2 ClO2 + H2O2 + 2 OH^- -> 2 ClO2^- + O2 + 2 H2O", fonte: "clorito para branqueamento", sim: true },
  { id: "mno4-i-io3", meio: "basico", semis: [["MnO4^-", "MnO2"], ["I^-", "IO3^-"]], final: "2 MnO4^- + I^- + H2O -> 2 MnO2 + IO3^- + 2 OH^-", fonte: "permanganato e iodeto", sim: true },
  { id: "cro4-s", meio: "basico", semis: [["CrO4^2-", "Cr(OH)3"], ["S^2-", "S"]], final: "2 CrO4^2- + 3 S^2- + 8 H2O -> 2 Cr(OH)3 + 3 S + 10 OH^-", fonte: "cromato e sulfeto", sim: true },
  { id: "feoh2-o2", meio: "basico", semis: [["Fe(OH)2", "Fe(OH)3"], ["O2", "H2O"]], final: "4 Fe(OH)2 + O2 + 2 H2O -> 4 Fe(OH)3", fonte: "ferrugem em meio básico", sim: false },
  { id: "mno4-i", meio: "basico", semis: [["MnO4^-", "MnO2"], ["I^-", "I2"]], final: "2 MnO4^- + 6 I^- + 4 H2O -> 2 MnO2 + 3 I2 + 8 OH^-", fonte: "permanganato e iodeto, até I₂", sim: false },
];
