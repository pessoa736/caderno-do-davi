// Tempo médio de leitura da aba Ler de um tópico. Funções puras: o npm test confere.
import type { MindNode, Topic } from "@/content/types";

/** Leitura silenciosa de texto de estudo: cerca de 200 palavras por minuto. Fórmula se lê mais devagar que texto. */
export const PALAVRAS_POR_MINUTO = 200;
export const MINIMO_S = 60;

/** Palavras de um trecho em Markdown; cada fórmula TeX vale uma palavra a cada 8 caracteres (mínimo 1). */
export function palavras(md: string): number {
  let n = 0;
  const semTex = md.replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (_, a: string | undefined, b: string | undefined) => {
    n += Math.max(1, Math.round((a ?? b ?? "").replace(/\s+/g, "").length / 8));
    return " ";
  });
  const limpo = semTex.replace(/[#*_`|>\-[\]()]/g, " ");
  return n + (limpo.match(/[\p{L}\p{N}]+/gu)?.length ?? 0);
}

function textosDoMapa(m: MindNode): string[] {
  return [m.label, m.note ?? "", ...(m.children ?? []).flatMap(textosDoMapa)];
}

/** O que a aba Ler mostra aberto: previsão, história, mapa, seções com as pausas, exemplos e erros comuns. "Antes de começar" fica fora: é para pular. */
export function textosDaLeitura(t: Topic): string[] {
  return [
    t.hook.question,
    t.hook.answer,
    ...(t.historia ? [...t.historia.marcos.flatMap((m) => [m.titulo, m.texto]), ...t.historia.alegorias.flatMap((a) => [a.titulo, a.texto, a.ondeFalha])] : []),
    ...textosDoMapa(t.mindmap),
    ...t.sections.flatMap((s) => [s.title, s.body, ...(s.pausa ? [s.pausa.pergunta, s.pausa.resposta] : [])]),
    ...t.workedExamples.flatMap((e) => [e.statement, ...e.steps, e.answer, e.porque.pergunta, e.porque.resposta]),
    ...t.commonMistakes,
  ];
}

/** Segundos de leitura do tópico, arredondados para cima em múltiplos de 30 s. */
export function tempoLeitura(t: Topic): number {
  const n = textosDaLeitura(t).reduce((s, x) => s + palavras(x), 0);
  return Math.max(MINIMO_S, Math.ceil(((n / PALAVRAS_POR_MINUTO) * 60) / 30) * 30);
}

export const relogio = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
