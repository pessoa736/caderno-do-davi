/** Minúsculas e sem acento, para a busca achar "calculo" em "Cálculo". */
export const semAcento = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
