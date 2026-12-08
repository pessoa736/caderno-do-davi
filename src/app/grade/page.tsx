import type { Metadata } from "next";
import { GradeApp } from "@/components/grade/grade-app";

export const metadata: Metadata = {
  title: "Grade curricular de C&T",
  description: "Matérias, pré-requisitos em árvore, planejador de semestres e calculadora de índices (MC, FECH, FEPL, IEA) do C&T da UFRN.",
};

// Ferramenta, não conteúdo de estudo: não muda o escopo do site (ROADMAP, seção 11).
export default function GradePage() {
  return (
    <div className="mx-auto max-w-6xl">
      <GradeApp />
    </div>
  );
}
