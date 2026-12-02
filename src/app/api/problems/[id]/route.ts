import { NextResponse } from "next/server";
import { getProblem, toPublic } from "@/content/problems";

// GET /api/problems/:id → enunciado, starter, exemplos (com esperado) e entradas dos testes ocultos
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const p = getProblem((await params).id);
  if (!p) return NextResponse.json({ error: "problema não encontrado" }, { status: 404 });
  return NextResponse.json(toPublic(p));
}
