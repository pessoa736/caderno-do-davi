import { NextResponse } from "next/server";
import { getProblem } from "@/content/problems";
import { close } from "@/lib/compare";
import type { Json } from "@/content/types";

// POST /api/problems/:id/submit  { results: (Json | {error: string})[] }  — um resultado por teste oculto, na ordem.
// O servidor recalcula o esperado com o gabarito e devolve só aprovado/reprovado por caso.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const p = getProblem((await params).id);
  if (!p) return NextResponse.json({ error: "problema não encontrado" }, { status: 404 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const results = (body as { results?: unknown })?.results;
  if (!Array.isArray(results) || results.length !== p.hidden.length) {
    return NextResponse.json({ error: `esperado { results: [...] } com ${p.hidden.length} itens` }, { status: 400 });
  }
  const cases = p.hidden.map((t, i) => {
    const r = results[i] as { value?: Json; error?: string } | null;
    if (!r || r.error !== undefined) return { ok: false, note: t.note, error: r?.error ?? "sem resultado" };
    const expected = p.reference(...structuredClone(t.args));
    return { ok: close(r.value as Json, expected, p.tolerance), note: t.note };
  });
  const passed = cases.filter((c) => c.ok).length;
  const all = passed === cases.length;
  return NextResponse.json({ passed, total: cases.length, cases, ...(all ? { solution: p.solution } : {}) });
}
