import type { Subject } from "../types.ts";
import { topic as vetoresForca } from "./vetores-forca.ts";
import { topic as equilibrioParticula } from "./equilibrio-particula.ts";
import { topic as momento } from "./momento.ts";
import { topic as equilibrioCorpoRigido } from "./equilibrio-corpo-rigido.ts";

export const estatica: Subject = {
  id: "estatica",
  title: "Estática",
  short: "Estática",
  description:
    "Forças como vetores, diagrama de corpo livre, equilíbrio de partículas e de corpos rígidos, momentos e reações de apoio: a base de toda análise estrutural.",
  reference:
    "Hibbeler – Estática: Mecânica para Engenharia; Beer & Johnston – Mecânica Vetorial para Engenheiros",
  topics: [vetoresForca, equilibrioParticula, momento, equilibrioCorpoRigido],
};
