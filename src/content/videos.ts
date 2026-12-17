import type { SubjectId } from "./types.ts";

/**
 * Vídeos de revisão por unidade. Os arquivos ficam em public/videos/<arquivo>.mp4, .vtt (legenda) e .jpg (capa).
 * Gerados por scripts/videos/montar.py a partir de scripts/videos/roteiro.py e roteiro_estatica_geral.py: slides com os exemplos resolvidos dos
 * tópicos e narração sintética. Duração e capítulos saem da montagem; o `npm test` confere que batem com o vídeo e a legenda.
 */
export interface VideoRevisao {
  materia: SubjectId;
  unidade: number;
  titulo: string;
  descricao: string;
  arquivo: string;
  duracao: number; // s
  capitulos: { t: number; titulo: string }[]; // t em s, crescente, o primeiro em 0
}

export const videos: VideoRevisao[] = [
  {
    materia: "estatica",
    unidade: 2, // a mais recente das duas que ele junta
    titulo: "Estática, revisão em duas partes",
    descricao: "Propriedades geométricas (centroide por integração, perfil I, cantoneira até os eixos principais) e equilíbrio de corpos rígidos, com seis problemas de reações resolvidos.",
    arquivo: "estatica-geral-revisao",
    duracao: 724.15,
    capitulos: [
      { t: 0.0, titulo: "Estática: revisão em duas partes" },
      { t: 23.89, titulo: "Parte 1: centroide" },
      { t: 53.98, titulo: "Exemplo: área sob uma parábola" },
      { t: 99.36, titulo: "Momento de inércia e Steiner" },
      { t: 133.89, titulo: "Exemplo: perfil I por dois caminhos" },
      { t: 183.37, titulo: "Produto de inércia e eixos principais" },
      { t: 217.83, titulo: "Exemplo: cantoneira até o fim" },
      { t: 280.11, titulo: "Parte 2: equilíbrio de corpos rígidos" },
      { t: 321.49, titulo: "Apoios e reações" },
      { t: 352.99, titulo: "Cargas distribuídas: a parte 1 de volta" },
      { t: 382.64, titulo: "Problema 1: viga biapoiada" },
      { t: 426.49, titulo: "Problema 2: carga triangular" },
      { t: 466.91, titulo: "Problema 3: viga engastada" },
      { t: 504.25, titulo: "Problema 4: balanço e reação negativa" },
      { t: 547.4, titulo: "Problema 5: barra com cabo" },
      { t: 595.41, titulo: "Problema 6: escada na parede lisa" },
      { t: 645.42, titulo: "Dá para resolver só com a estática?" },
      { t: 683.58, titulo: "Lista de conferência" },
    ],
  },
  {
    materia: "estatica",
    unidade: 2,
    titulo: "Estática, unidade 2",
    descricao: "Momento estático e centroide, momento de inércia com Steiner, momento polar, raio de giração, produto de inércia, eixos principais e círculo de Mohr.",
    arquivo: "estatica-revisao",
    duracao: 498.6,
    capitulos: [
      { t: 0.0, titulo: "Estática, unidade 2" },
      { t: 24.2, titulo: "Momento estático e centroide" },
      { t: 56.12, titulo: "Exemplo: cantoneira em L" },
      { t: 100.86, titulo: "Exemplo: placa com furo" },
      { t: 143.61, titulo: "Momento de inércia de área" },
      { t: 187.95, titulo: "Teorema dos eixos paralelos (Steiner)" },
      { t: 221.06, titulo: "Exemplo: seção T" },
      { t: 280.13, titulo: "Momento polar e raio de giração" },
      { t: 312.62, titulo: "Produto de inércia" },
      { t: 356.32, titulo: "Eixos principais" },
      { t: 430.19, titulo: "Círculo de Mohr de inércia" },
      { t: 460.05, titulo: "Erros que mais custam ponto" },
    ],
  },
  {
    materia: "quimica",
    unidade: 3,
    titulo: "Química Geral, unidade 3",
    descricao: "Constante de equilíbrio, Q contra K, tabela ICE, Le Chatelier, pH com Ka e Kb, Nox, balanceamento redox, pilhas, Nernst e eletrólise.",
    arquivo: "quimica-revisao",
    duracao: 604.33,
    capitulos: [
      { t: 0.0, titulo: "Química Geral, unidade 3" },
      { t: 15.99, titulo: "A constante de equilíbrio" },
      { t: 55.68, titulo: "Q contra K: para onde vai a reação" },
      { t: 83.08, titulo: "Tabela ICE: hidrogênio e iodo" },
      { t: 134.32, titulo: "Quando a aproximação falha" },
      { t: 183.19, titulo: "Princípio de Le Chatelier" },
      { t: 212.75, titulo: "Equilíbrio ácido-base" },
      { t: 268.11, titulo: "Oxirredução: Nox" },
      { t: 305.54, titulo: "Balanceamento em meio ácido" },
      { t: 362.15, titulo: "Meio básico e estequiometria redox" },
      { t: 401.03, titulo: "Pilhas: potencial padrão" },
      { t: 457.27, titulo: "Equação de Nernst" },
      { t: 515.57, titulo: "Eletrólise e leis de Faraday" },
      { t: 560.32, titulo: "Erros que mais custam ponto" },
    ],
  },
];

export const videosDa = (materia: SubjectId) => videos.filter((v) => v.materia === materia);
