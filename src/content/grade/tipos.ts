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

/** Quem dá uma turma, com a avaliação dos alunos no SIGAA (scripts/grade/gerar-docentes.py). */
export interface Docente {
  nome: string;
  nota?: number; // 0 a 10; ausente = poucas avaliações ou nenhuma
  n?: number; // quantas avaliações entraram na nota
}

/** Uma turma do semestre, como o portal público do curso no SIGAA mostra (scripts/grade/raspar-turmas.py). */
export interface Turma {
  code: string;
  nome: string; // nome do componente; serve para o que não está em nenhuma estrutura (outro departamento)
  turma: string; // "01", "02A"…: as com letra são subturmas (a mesma teoria com um horário de prática)
  vagas: number; // vagas reservadas ao curso de C&T, não o total da turma
  horario: string; // como o SIGAA escreve: "35T12 (22/02/2027 - 10/07/2027)", lido por src/lib/horario.ts
}
