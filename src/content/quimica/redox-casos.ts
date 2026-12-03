// Reações da simulação de balanceamento redox (e do `npm test`: cada `final` é conferida contra o motor src/lib/redox.ts).
// semis = [semirreação 1, semirreação 2], cada uma [reagente, produto]; uma é de redução e a outra de oxidação, em qualquer ordem.
// final = equação balanceada do professor (aula e lista U3), no formato de parseEq.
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
  { id: "cu-no3", meio: "acido", semis: [["Cu", "Cu^2+"], ["NO3^-", "NO"]], final: "3 Cu + 2 NO3^- + 8 H^+ -> 3 Cu^2+ + 2 NO + 4 H2O", fonte: "aula", sim: true },
  { id: "fe-sn", meio: "acido", semis: [["Fe^3+", "Fe^2+"], ["Sn^2+", "Sn^4+"]], final: "2 Fe^3+ + Sn^2+ -> 2 Fe^2+ + Sn^4+", fonte: "aula", sim: true },
  { id: "h2so3-mno4", meio: "acido", semis: [["H2SO3", "SO4^2-"], ["MnO4^-", "Mn^2+"]], final: "5 H2SO3 + 2 MnO4^- -> 5 SO4^2- + 2 Mn^2+ + 4 H^+ + 3 H2O", fonte: "aula", sim: true },
  { id: "mno4-no2", meio: "acido", semis: [["MnO4^-", "Mn^2+"], ["NO2^-", "NO3^-"]], final: "6 H^+ + 2 MnO4^- + 5 NO2^- -> 2 Mn^2+ + 5 NO3^- + 3 H2O", fonte: "lista, 4b", sim: true },
  { id: "cro4-so3", meio: "acido", semis: [["CrO4^2-", "Cr^3+"], ["SO3^2-", "SO4^2-"]], final: "10 H^+ + 2 CrO4^2- + 3 SO3^2- -> 2 Cr^3+ + 3 SO4^2- + 5 H2O", fonte: "lista, 4d", sim: true },
  { id: "p4-cl", meio: "acido", semis: [["P4", "PH3"], ["Cl^-", "Cl2"]], final: "12 H^+ + P4 + 12 Cl^- -> 4 PH3 + 6 Cl2", fonte: "lista, 4a", sim: true },
  { id: "hbro3-bi", meio: "acido", semis: [["HBrO3", "HBrO2"], ["Bi", "Bi2O3"]], final: "3 HBrO3 + 2 Bi -> 3 HBrO2 + Bi2O3", fonte: "lista, 4c", sim: false },
  { id: "fe2-mno4", meio: "acido", semis: [["Fe^2+", "Fe^3+"], ["MnO4^-", "Mn^2+"]], final: "5 Fe^2+ + 8 H^+ + MnO4^- -> 5 Fe^3+ + Mn^2+ + 4 H2O", fonte: "lista, 7c", sim: false },
  { id: "so3-cr2o7", meio: "acido", semis: [["SO3^2-", "SO4^2-"], ["Cr2O7^2-", "Cr^3+"]], final: "3 SO3^2- + Cr2O7^2- + 8 H^+ -> 3 SO4^2- + 2 Cr^3+ + 4 H2O", fonte: "aula", sim: false },
  { id: "s2o3-cl2", meio: "acido", semis: [["S2O3^2-", "SO4^2-"], ["Cl2", "Cl^-"]], final: "S2O3^2- + 4 Cl2 + 5 H2O -> 2 SO4^2- + 8 Cl^- + 10 H^+", fonte: "aula", sim: false },
  { id: "cr2o7-fe2", meio: "acido", semis: [["Cr2O7^2-", "Cr^3+"], ["Fe^2+", "Fe^3+"]], final: "Cr2O7^2- + 6 Fe^2+ + 14 H^+ -> 2 Cr^3+ + 6 Fe^3+ + 7 H2O", fonte: "aula", sim: false },
  { id: "croh3-clo", meio: "basico", semis: [["Cr(OH)3", "CrO4^2-"], ["ClO^-", "Cl^-"]], final: "2 Cr(OH)3 + 3 ClO^- + 4 OH^- -> 2 CrO4^2- + 3 Cl^- + 5 H2O", fonte: "aula", sim: true },
  { id: "c2o4-mno4", meio: "basico", semis: [["C2O4^2-", "CO3^2-"], ["MnO4^-", "MnO2"]], final: "4 OH^- + 3 C2O4^2- + 2 MnO4^- -> 6 CO3^2- + 2 MnO2 + 2 H2O", fonte: "aula", sim: true },
  { id: "nioh2-n2h4", meio: "basico", semis: [["Ni(OH)2", "Ni"], ["N2H4", "N2"]], final: "2 Ni(OH)2 + N2H4 -> 2 Ni + N2 + 4 H2O", fonte: "lista, 5a", sim: true },
  { id: "mno4-bro3", meio: "basico", semis: [["MnO4^-", "MnO2"], ["BrO3^-", "BrO4^-"]], final: "H2O + 2 MnO4^- + 3 BrO3^- -> 2 MnO2 + 3 BrO4^- + 2 OH^-", fonte: "lista, 5c", sim: true },
  { id: "h2o2-io4", meio: "basico", semis: [["H2O2", "O2"], ["IO4^-", "IO2^-"]], final: "2 H2O2 + IO4^- -> IO2^- + 2 O2 + 2 H2O", fonte: "lista, 5d", sim: true },
  // 5b da lista: o gabarito escreve CrO₄⁻ (carga errada); com CrO₄²⁻ a equação que fecha átomos e carga é esta
  { id: "feoh3-cr3", meio: "basico", semis: [["Fe(OH)3", "Fe(OH)2"], ["Cr^3+", "CrO4^2-"]], final: "3 Fe(OH)3 + Cr^3+ + 5 OH^- -> 3 Fe(OH)2 + CrO4^2- + 4 H2O", fonte: "lista, 5b (com CrO4²⁻)", sim: false },
  { id: "mno4-i", meio: "basico", semis: [["MnO4^-", "MnO2"], ["I^-", "I2"]], final: "2 MnO4^- + 6 I^- + 4 H2O -> 2 MnO2 + 3 I2 + 8 OH^-", fonte: "exemplo", sim: false },
];
