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
  referencias: [
    "BEER, Ferdinand P.; JOHNSTON JR., E. Russell; MAZUREK, David F. **Mecânica vetorial para engenheiros**: estática. 11. ed. Porto Alegre: AMGH, 2019.",
    "HIBBELER, R. C. **Estática**: mecânica para engenharia. 14. ed. São Paulo: Pearson Education do Brasil, 2017.",
    "WIKIPEDIA. **Wikipedia**: the free encyclopedia. [S. l.]: Wikimedia Foundation, 2026. Disponível em: https://en.wikipedia.org. Acesso em: 24 dez. 2026.",
  ],
  code: "ECT3307",
  category: "obrigatoria",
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
