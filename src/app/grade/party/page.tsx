import type { Metadata } from "next";
import { PartyJogo } from "@/components/grade/party/jogo";

export const metadata: Metadata = {
  title: "Party da grade",
  description: "Jogo para montar o próximo semestre do C&T da UFRN com os amigos: cada um diz quando está livre e vocês votam as turmas que pagam juntos.",
};

// Ferramenta da grade (ROADMAP, seção 16): jogo P2P, sem servidor. No celular o palco ocupa a largura toda.
export default function PartyPage() {
  return (
    <div className="-mx-3 -mt-4 sm:mx-auto sm:mt-0 sm:max-w-3xl">
      <PartyJogo />
    </div>
  );
}
