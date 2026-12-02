// Valida o conteúdo: ids únicos, gabaritos de quiz coerentes, problemas referenciados
// existem e o `solution` (string JS mostrada ao aluno) bate com `reference` em todos os testes.
// Uso: npm test   (node >= 22, type stripping)
import type { Subject, Problem, Json } from "../src/content/types.ts";

const subjects: Subject[] = [];
const problems: Problem[] = [];
for (const [s, p] of [
  ["../src/content/quimica/index.ts", "../src/content/problems/quimica.ts"],
  ["../src/content/estatica/index.ts", "../src/content/problems/estatica.ts"],
]) {
  try {
    const sm = await import(s);
    subjects.push(...(Object.values(sm) as Subject[]).filter((x) => x && (x as Subject).topics));
  } catch (e) {
    console.warn("pulando", s, (e as Error).message);
  }
  try {
    const pm = await import(p);
    for (const v of Object.values(pm)) if (Array.isArray(v)) problems.push(...(v as Problem[]));
  } catch (e) {
    console.warn("pulando", p, (e as Error).message);
  }
}

const errors: string[] = [];
const err = (m: string) => errors.push(m);
const ids = new Set<string>();
const problemIds = new Set(problems.map((p) => p.id));

function close(a: Json, b: Json, tol: number): boolean {
  if (typeof a === "number" && typeof b === "number") {
    if (!Number.isFinite(a) || !Number.isFinite(b)) return a === b;
    return Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  }
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => close(x, b[i], tol));
  if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) {
    const ka = Object.keys(a).sort(), kb = Object.keys(b).sort();
    return ka.join() === kb.join() && ka.every((k) => close((a as any)[k], (b as any)[k], tol));
  }
  return a === b;
}

for (const s of subjects) {
  for (const t of s.topics) {
    const where = `${s.id}/${t.slug}`;
    if (!t.quiz.length) err(`${where}: quiz vazio`);
    for (const q of t.quiz) {
      if (ids.has(q.id)) err(`${where}: id de questão repetido ${q.id}`);
      ids.add(q.id);
      if (q.kind === "mcq" && (q.correct < 0 || q.correct >= q.options.length)) err(`${q.id}: correct fora do intervalo`);
      if (q.kind === "num" && !(q.tolerance > 0)) err(`${q.id}: tolerance deve ser > 0`);
    }
    for (const pid of t.problemIds) if (!problemIds.has(pid)) err(`${where}: problema inexistente ${pid}`);
    const walk = (n: { label: string; children?: any[] }, d: number) => {
      if (n.label.length > 32) err(`${where}: rótulo de mapa mental longo: "${n.label}"`);
      n.children?.forEach((c) => walk(c, d + 1));
    };
    walk(t.mindmap, 0);
  }
}

for (const p of problems) {
  if (ids.has(p.id)) err(`id repetido ${p.id}`);
  ids.add(p.id);
  let fn: (...a: any[]) => Json;
  try {
    fn = new Function(`${p.solution}\nreturn ${p.functionName};`)();
  } catch (e) {
    err(`${p.id}: solution não compila: ${(e as Error).message}`);
    continue;
  }
  for (const t of [...p.examples, ...p.hidden]) {
    const exp = p.reference(...structuredClone(t.args));
    const got = fn(...structuredClone(t.args));
    if (!close(got, exp, p.tolerance)) err(`${p.id}: solution ≠ reference para ${JSON.stringify(t.args)}: ${JSON.stringify(got)} vs ${JSON.stringify(exp)}`);
    if (JSON.stringify(exp) === undefined) err(`${p.id}: reference retornou não-JSON`);
  }
  if (p.hidden.length < 3) err(`${p.id}: precisa de >= 3 testes ocultos`);
}

const nt = subjects.reduce((a, s) => a + s.topics.length, 0);
console.log(`matérias=${subjects.length} tópicos=${nt} questões=${[...ids].length - problems.length} problemas=${problems.length}`);
if (errors.length) {
  console.error(errors.map((e) => "✗ " + e).join("\n"));
  process.exit(1);
}
console.log("✓ conteúdo ok");
