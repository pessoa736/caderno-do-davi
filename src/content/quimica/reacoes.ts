// Equações para a simulação de balanceamento. `resposta` = coeficientes da menor proporção inteira
// (reagentes na ordem de `esq`, depois produtos na ordem de `dir`). O npm test confere que cada uma fecha.
export interface Reacao {
  id: string;
  nome: string;
  esq: string[];
  dir: string[];
  resposta: number[];
  dica: string;
}

export const reacoes: Reacao[] = [
  { id: "propano", nome: "Combustão do propano", esq: ["C3H8", "O2"], dir: ["CO2", "H2O"], resposta: [1, 5, 3, 4], dica: "Comece pelo carbono e pelo hidrogênio; deixe o oxigênio, que aparece em dois produtos, por último." },
  { id: "etano", nome: "Combustão do etano", esq: ["C2H6", "O2"], dir: ["CO2", "H2O"], resposta: [2, 7, 4, 6], dica: "O oxigênio dá um número ímpar (7/2 por etano): dobre tudo para sair do meio." },
  { id: "ferrugem", nome: "Formação de ferrugem", esq: ["Fe", "O2"], dir: ["Fe2O3"], resposta: [4, 3, 2], dica: "O2 é par e Fe2O3 tem 3 oxigênios: o menor múltiplo comum é 6." },
  { id: "aluminio", nome: "Alumínio em ácido clorídrico", esq: ["Al", "HCl"], dir: ["AlCl3", "H2"], resposta: [2, 6, 2, 3], dica: "O cloro vem em grupos de 3 e o hidrogênio sai aos pares: use 6 de HCl." },
  { id: "clorato", nome: "Decomposição do clorato de potássio", esq: ["KClO3"], dir: ["KCl", "O2"], resposta: [2, 2, 3], dica: "3 oxigênios de um lado, 2 por molécula do outro: o mínimo é 6." },
  { id: "amonia", nome: "Oxidação da amônia", esq: ["NH3", "O2"], dir: ["NO", "H2O"], resposta: [4, 5, 4, 6], dica: "O oxigênio está em NO e em H2O; acerte N e H primeiro e conte o oxigênio no fim." },
  { id: "fosfato", nome: "Neutralização com fosfato de cálcio", esq: ["Ca(OH)2", "H3PO4"], dir: ["Ca3(PO4)2", "H2O"], resposta: [3, 2, 1, 6], dica: "Trate PO4 como uma unidade: começa o balanço por Ca e por PO4." },
];
