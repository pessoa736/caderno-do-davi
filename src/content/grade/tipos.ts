// Tipos das estruturas curriculares do C&T (UFRN), como saem do SIGAA público.
// Os dados são gerados por scripts/grade/gerar.py a partir da consulta ao SIGAA (ver `consulta` em dados.ts).

export type EstruturaId = "generalista" | "computacao";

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
