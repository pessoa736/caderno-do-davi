import type { Categoria } from "./types";

// O contorno diz a categoria da matéria em todo lugar em que ela aparece (cartão da home, Em breve):
// linha cheia cinza-azulada = obrigatória, dupla laranja = optativa, tracejada violeta = eletiva.
// Traço e cor dizem a mesma coisa, para quem não distingue um deles; e o nome da categoria vem
// escrito junto, para quem não distingue nenhum. Cores em globals.css (--cat-*).
export const categorias: Record<Categoria, { nome: string; borda: string; explica: string }> = {
  obrigatoria: { nome: "Obrigatória", borda: "border-2 border-solid border-cat-obrigatoria", explica: "todo mundo do curso faz" },
  optativa: { nome: "Optativa", borda: "border-[3px] border-double border-cat-optativa", explica: "escolhida da lista do próprio curso" },
  eletiva: { nome: "Eletiva", borda: "border-2 border-dashed border-cat-eletiva", explica: "de fora do currículo do curso" },
};

export const ordemCategorias: Categoria[] = ["obrigatoria", "optativa", "eletiva"];
