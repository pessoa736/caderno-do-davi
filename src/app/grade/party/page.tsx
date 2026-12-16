import type { Metadata } from "next";
import { PartyApp } from "@/components/grade/party-app";

export const metadata: Metadata = {
  title: "Party da grade",
  description: "Monte o próximo semestre do C&T da UFRN com os amigos: as turmas que dá para pagar juntos, sem choque de horário.",
};

// Ferramenta da grade (ROADMAP, seção 16): tudo no navegador, os perfis viajam no link.
export default function PartyPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <PartyApp />
    </div>
  );
}
