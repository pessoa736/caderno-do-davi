import type { Categoria } from "./types";

// O contorno diz a categoria da matéria em todo lugar em que ela aparece (cartão da home, Em breve):
// linha cheia = obrigatória, dupla = optativa, tracejada = eletiva. Nunca só o contorno: o nome da
// categoria vem escrito junto, para quem não distingue os traços.
export const categorias: Record<Categoria, { nome: string; borda: string; explica: string }> = {
  obrigatoria: { nome: "Obrigatória", borda: "border-2 border-solid border-foreground/40", explica: "todo mundo do curso faz" },
  optativa: { nome: "Optativa", borda: "border-[3px] border-double border-foreground/45", explica: "escolhida da lista do próprio curso" },
  eletiva: { nome: "Eletiva", borda: "border-2 border-dashed border-foreground/40", explica: "de fora do currículo do curso" },
};

export const ordemCategorias: Categoria[] = ["obrigatoria", "optativa", "eletiva"];
