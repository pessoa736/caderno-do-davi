/** Rodadas de apagar um exemplo: o último passo, depois a metade de baixo, depois tudo. De trás para a frente, a pessoa sempre tem um começo pronto. */
export const rodadas = (passos: number): number[] => [...new Set([1, Math.ceil(passos / 2), passos])];
