// Tipos das estruturas curriculares do C&T (UFRN), como saem do SIGAA público.
// Os dados são gerados por scripts/grade/gerar.py a partir da consulta ao SIGAA (ver `consulta` em dados.ts).

// Estruturas ativas do C&T no SIGAA (ids em scripts/grade/raspar-sigaa.py; o gerador confere que batem).
export const ESTRUTURA_IDS = [
  "generalista",
  "generalista-noturno",
  "computacao",
  "computacao-aplicada",
  "aeroespacial",
  "negocios",
  "neurociencias",
  "sustentaveis",
  "ambiental",
  "biomedica",
  "materiais",
  "materiais-noturno",
  "mecanica",
  "mecatronica",
  "petroleo",
  "telecomunicacoes",
  "energias-renovaveis",
] as const;
export type EstruturaId = (typeof ESTRUTURA_IDS)[number];
export const ehEstrutura = (v: unknown): v is EstruturaId => typeof v === "string" && (ESTRUTURA_IDS as readonly string[]).includes(v);

export interface Componente {
  code: string;
  name: string;
  ch: number; // carga horária em horas (não hora-aula)
  pre: string | null; // expressão do SIGAA, como "( ECT3207 )"; null = nenhum
  co: string | null;
  equiv: string | null;
  obs?: string; // correção de um erro do cadastro do SIGAA (scripts/grade/gerar.py, CORRECOES)
}

export interface Estrutura {
  id: EstruturaId;
  nome: string; // como aparece na página
  turno: string; // como o SIGAA escreve: "Matutino e Vespertino", "Noturno"…
  matriz: string; // nome da matriz no SIGAA
  codigo: string; // código da estrutura curricular, como "03"
  vigor: string; // período de entrada em vigor
  chTotal: number;
  chOptMin: number;
  chCompl: number; // atividades complementares
  chEletMax: number;
  chMaxPeriodo: number;
  prazoMin: number;
  prazoPadrao: number;
  prazoMax: number;
  obrigatorias: { code: string; nivel: number }[];
  optativas: string[];
}
