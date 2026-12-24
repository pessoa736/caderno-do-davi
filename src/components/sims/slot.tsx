"use client";
import dynamic from "next/dynamic";
import type { SimulationId } from "@/content/types";

// Cada simulação é um chunk separado: só baixa o JS da que está na página.
const loading = () => <div className="h-72 animate-pulse rounded-xl border bg-muted/40" />;
const sims: Partial<Record<SimulationId, React.ComponentType>> = {
  "configuracao-eletronica": dynamic(() => import("./configuracao-eletronica"), { ssr: false, loading }),
  eletronegatividade: dynamic(() => import("./eletronegatividade"), { ssr: false, loading }),
  "reagente-limitante": dynamic(() => import("./reagente-limitante"), { ssr: false, loading }),
  "gas-ideal": dynamic(() => import("./gas-ideal"), { ssr: false, loading }),
  "espectro-hidrogenio": dynamic(() => import("./espectro-hidrogenio"), { ssr: false, loading }),
  "soma-vetores": dynamic(() => import("./soma-vetores"), { ssr: false, loading }),
  "equilibrio-cabos": dynamic(() => import("./equilibrio-cabos"), { ssr: false, loading }),
  "momento-forca": dynamic(() => import("./momento-forca"), { ssr: false, loading }),
  "viga-biapoiada": dynamic(() => import("./viga-biapoiada"), { ssr: false, loading }),
  "centroide-composto": dynamic(() => import("./centroide-composto"), { ssr: false, loading }),
  "faixas-centroide": dynamic(() => import("./faixas-centroide"), { ssr: false, loading }),
  "perfil-i": dynamic(() => import("./perfil-i"), { ssr: false, loading }),
  "mohr-inercia": dynamic(() => import("./mohr-inercia"), { ssr: false, loading }),
  "equilibrio-perturbacao": dynamic(() => import("./equilibrio-perturbacao"), { ssr: false, loading }),
  "ph-acido-fraco": dynamic(() => import("./ph-acido-fraco"), { ssr: false, loading }),
  "balanceamento-redox": dynamic(() => import("./balanceamento-redox"), { ssr: false, loading }),
  "serie-atividade": dynamic(() => import("./serie-atividade"), { ssr: false, loading }),
  "pilha-galvanica": dynamic(() => import("./pilha-galvanica"), { ssr: false, loading }),
  "eletrolise-faraday": dynamic(() => import("./eletrolise-faraday"), { ssr: false, loading }),
  "diagrama-om": dynamic(() => import("./diagrama-om"), { ssr: false, loading }),
  "celula-unitaria": dynamic(() => import("./celula-unitaria"), { ssr: false, loading }),
  "pressao-vapor": dynamic(() => import("./pressao-vapor"), { ssr: false, loading }),
  "limite-epsilon": dynamic(() => import("./limite-epsilon"), { ssr: false, loading }),
  "somas-parciais": dynamic(() => import("./somas-parciais"), { ssr: false, loading }),
  "taylor-raio": dynamic(() => import("./taylor-raio"), { ssr: false, loading }),
  "fatias-parciais": dynamic(() => import("./fatias-parciais"), { ssr: false, loading }),
  "gradiente-direcional": dynamic(() => import("./gradiente-direcional"), { ssr: false, loading }),
  "lagrange-circulo": dynamic(() => import("./lagrange-circulo"), { ssr: false, loading }),
  "teia-recorrencia": dynamic(() => import("./teia-recorrencia"), { ssr: false, loading }),
  "teste-integral": dynamic(() => import("./teste-integral"), { ssr: false, loading }),
  "intervalo-convergencia": dynamic(() => import("./intervalo-convergencia"), { ssr: false, loading }),
  "regra-cadeia": dynamic(() => import("./regra-cadeia"), { ssr: false, loading }),
  "linearizacao": dynamic(() => import("./linearizacao"), { ssr: false, loading }),
  "forma-quadratica": dynamic(() => import("./forma-quadratica"), { ssr: false, loading }),
  "pesos-desenvolvimento": dynamic(() => import("./pesos-desenvolvimento"), { ssr: false, loading }),
  planetas: dynamic(() => import("./planetas"), { ssr: false, loading }),
  "agenda-decisoria": dynamic(() => import("./agenda-decisoria"), { ssr: false, loading }),
  "escala-otima": dynamic(() => import("./escala-otima"), { ssr: false, loading }),
  "acuracia-grupos": dynamic(() => import("./acuracia-grupos"), { ssr: false, loading }),
  "variavel-substituta": dynamic(() => import("./variavel-substituta"), { ssr: false, loading }),
  "ciclo-retroalimentacao": dynamic(() => import("./ciclo-retroalimentacao"), { ssr: false, loading }),
  "atencao-2d": dynamic(() => import("./atencao-2d"), { ssr: false, loading }),
  "matriz-atencao": dynamic(() => import("./matriz-atencao"), { ssr: false, loading }),
  "q-learning-grade": dynamic(() => import("./q-learning-grade"), { ssr: false, loading }),
  "retorno-descontado": dynamic(() => import("./retorno-descontado"), { ssr: false, loading }),
  "clip-zero-shot": dynamic(() => import("./clip-zero-shot"), { ssr: false, loading }),
  "patches-vit": dynamic(() => import("./patches-vit"), { ssr: false, loading }),
  "knn-poucos-rotulos": dynamic(() => import("./knn-poucos-rotulos"), { ssr: false, loading }),
  "iou-mascara": dynamic(() => import("./iou-mascara"), { ssr: false, loading }),
  "vistas-peca": dynamic(() => import("./vistas-peca"), { ssr: false, loading }),
  "perspectiva-bloco": dynamic(() => import("./perspectiva-bloco"), { ssr: false, loading }),
  "corte-bucha": dynamic(() => import("./corte-bucha"), { ssr: false, loading }),
  "perceptron-xor": dynamic(() => import("./perceptron-xor"), { ssr: false, loading }),
  "treino-neuronio": dynamic(() => import("./treino-neuronio"), { ssr: false, loading }),
  "dijkstra-ospf": dynamic(() => import("./dijkstra-ospf"), { ssr: false, loading }),
  "decisao-bgp": dynamic(() => import("./decisao-bgp"), { ssr: false, loading }),
};

export function SimulationSlot({ id }: { id: SimulationId }) {
  const C = sims[id];
  return <div className="rounded-xl border p-3">{C ? <C /> : <p>Simulação {id} não encontrada.</p>}</div>;
}
