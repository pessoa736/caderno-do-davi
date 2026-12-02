"use client";
import dynamic from "next/dynamic";
import type { SimulationId } from "@/content/types";

// Cada simulação é um chunk separado: só baixa o JS da que está na página.
const loading = () => <div className="h-72 animate-pulse rounded-xl border bg-muted/40" />;
const sims: Record<SimulationId, React.ComponentType> = {
  "configuracao-eletronica": dynamic(() => import("./configuracao-eletronica"), { ssr: false, loading }),
  eletronegatividade: dynamic(() => import("./eletronegatividade"), { ssr: false, loading }),
  "reagente-limitante": dynamic(() => import("./reagente-limitante"), { ssr: false, loading }),
  "gas-ideal": dynamic(() => import("./gas-ideal"), { ssr: false, loading }),
  "espectro-hidrogenio": dynamic(() => import("./espectro-hidrogenio"), { ssr: false, loading }),
  vsepr: dynamic(() => import("./vsepr"), { ssr: false, loading }),
  balanceamento: dynamic(() => import("./balanceamento"), { ssr: false, loading }),
  "mistura-gases": dynamic(() => import("./mistura-gases"), { ssr: false, loading }),
  "van-der-waals": dynamic(() => import("./van-der-waals"), { ssr: false, loading }),
  "soma-vetores": dynamic(() => import("./soma-vetores"), { ssr: false, loading }),
  "equilibrio-cabos": dynamic(() => import("./equilibrio-cabos"), { ssr: false, loading }),
  "momento-forca": dynamic(() => import("./momento-forca"), { ssr: false, loading }),
  "viga-biapoiada": dynamic(() => import("./viga-biapoiada"), { ssr: false, loading }),
  "centroide-composto": dynamic(() => import("./centroide-composto"), { ssr: false, loading }),
  "faixas-centroide": dynamic(() => import("./faixas-centroide"), { ssr: false, loading }),
  "perfil-i": dynamic(() => import("./perfil-i"), { ssr: false, loading }),
  "mohr-inercia": dynamic(() => import("./mohr-inercia"), { ssr: false, loading }),
};

export function SimulationSlot({ id }: { id: SimulationId }) {
  const C = sims[id];
  return <div className="rounded-xl border p-3">{C ? <C /> : <p>Simulação {id} não encontrada.</p>}</div>;
}
