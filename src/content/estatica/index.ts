import type { Subject } from "../types.ts";
import { topic as vetoresForca } from "./vetores-forca.ts";
import { topic as equilibrioParticula } from "./equilibrio-particula.ts";
import { topic as momento } from "./momento.ts";
import { topic as equilibrioCorpoRigido } from "./equilibrio-corpo-rigido.ts";
import { topic as centroide } from "./centroide.ts";
import { topic as centroideIntegracao } from "./centroide-integracao.ts";
import { topic as momentoInercia } from "./momento-inercia.ts";
import { topic as produtoInercia } from "./produto-inercia.ts";

export const estatica: Subject = {
  id: "estatica",
  title: "Estática",
  short: "Estática",
  description:
    "Forças como vetores, diagrama de corpo livre, equilíbrio de partículas e de corpos rígidos, momentos e reações de apoio — e as propriedades geométricas das seções: centroide, momento estático, momentos e produto de inércia.",
  reference:
    "Hibbeler – Estática: Mecânica para Engenharia; Beer & Johnston – Mecânica Vetorial para Engenheiros",
  code: "ECT3307",
  category: "obrigatoria",
  teachers: ["prof. Leonardo Henrique Borges de Oliveira"],
  teacherMaterial: [
    { what: "Cronograma da turma no SIGAA", use: "Divisão em unidades e ordem dos tópicos." },
  ],
  topics: [vetoresForca, equilibrioParticula, momento, equilibrioCorpoRigido, centroide, centroideIntegracao, momentoInercia, produtoInercia],
  units: [
    {
      n: 1,
      title: "Vetores, equilíbrio e momento",
      topics: ["vetores-forca", "equilibrio-particula", "momento", "equilibrio-corpo-rigido"],
      focus: "media",
    },
    {
      n: 2,
      title: "Propriedades geométricas e inércia",
      topics: ["centroide", "centroide-integracao", "momento-inercia", "produto-inercia"],
      focus: "alta",
    },
  ],
};
