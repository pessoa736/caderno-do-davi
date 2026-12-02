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

// Exercícios (papel e lápis): chave = tópico existente, ids únicos, resposta finita, tolerância > 0, resolução não vazia
let nEx = 0;
{
  const { exercises } = await import("../src/content/exercises.ts");
  const topicKeys = new Set(subjects.flatMap((s) => s.topics.map((t) => `${s.id}/${t.slug}`)));
  const exIds = new Set<string>();
  for (const [key, list] of Object.entries(exercises)) {
    if (!topicKeys.has(key)) err(`exercícios: tópico inexistente ${key}`);
    for (const ex of list) {
      if (exIds.has(ex.id)) err(`exercício com id repetido ${ex.id}`);
      exIds.add(ex.id);
      if (!Number.isFinite(ex.answer)) err(`${ex.id}: answer não é finito`);
      if (!(ex.tolerance > 0)) err(`${ex.id}: tolerance deve ser > 0`);
      if (!ex.solution.length) err(`${ex.id}: resolução vazia`);
    }
  }
  for (const k of topicKeys) if (!exercises[k]?.length) err(`${k}: tópico sem exercícios (a aba Exercícios some)`);
  nEx = exIds.size;
}

// Equações da simulação de balanceamento: a resposta fecha o balanço, na menor proporção
{
  const { reacoes } = await import("../src/content/quimica/reacoes.ts");
  const { countSide, gcd } = await import("../src/lib/formula.ts");
  const rids = new Set<string>();
  for (const r of reacoes) {
    if (rids.has(r.id)) err(`reação com id repetido ${r.id}`);
    rids.add(r.id);
    if (r.resposta.length !== r.esq.length + r.dir.length) { err(`${r.id}: nº de coeficientes != nº de espécies`); continue; }
    if (r.resposta.some((c: number) => !Number.isInteger(c) || c < 1)) err(`${r.id}: coeficiente inválido`);
    if (r.resposta.reduce(gcd, 0) !== 1) err(`${r.id}: resposta não está na menor proporção`);
    const L = countSide(r.esq, r.resposta.slice(0, r.esq.length));
    const Rr = countSide(r.dir, r.resposta.slice(r.esq.length));
    for (const el of new Set([...Object.keys(L), ...Object.keys(Rr)])) if ((L[el] ?? 0) !== (Rr[el] ?? 0)) err(`${r.id}: ${el} não fecha (${L[el] ?? 0} ≠ ${Rr[el] ?? 0})`);
  }
}

// Lua: monta a solução dos blocos e roda no fengari contra o gabarito
{
  const { luaSpecs } = await import("../src/content/problems/lua.ts");
  const { runLua } = await import("../src/lib/lua-harness.ts");
  const fengari = (await import("fengari")).default;
  for (const [pid, spec] of Object.entries(luaSpecs)) {
    const p = problems.find((x) => x.id === pid);
    if (!p) {
      err(`lua: problema inexistente ${pid}`);
      continue;
    }
    const code = [spec.signature, ...spec.blocks, "end"].join("\n");
    const tests = [...p.examples, ...p.hidden];
    const r = runLua(fengari, code, p.functionName, tests.map((t) => t.args));
    if (r.fatal) {
      err(`lua ${pid}: ${r.fatal}`);
      continue;
    }
    r.results!.forEach((res, i) => {
      const exp = p.reference(...structuredClone(tests[i].args));
      if (res.error !== undefined || !close(res.value ?? null, exp, p.tolerance))
        err(`lua ${pid}: caso ${JSON.stringify(tests[i].args)} → ${res.error ?? JSON.stringify(res.value)} ≠ ${JSON.stringify(exp)}`);
    });
    // cada distrator, trocado pelo bloco mais parecido, precisa quebrar algum teste
    for (const d of spec.distractors) {
      const firstWord = d.trim().split(/[ (=]/).slice(0, 3).join(" ");
      let k = spec.blocks.findIndex((b) => b.trim().split(/[ (=]/).slice(0, 3).join(" ") === firstWord);
      if (k < 0) k = spec.blocks.findIndex((b) => b.trim().slice(0, 8) === d.trim().slice(0, 8));
      if (k < 0) k = spec.blocks.findLastIndex((b) => b.trim().split(/\s/)[0] === d.trim().split(/\s/)[0]); // mesma palavra-chave (ex.: return)
      if (k < 0) {
        err(`lua ${pid}: distrator sem bloco correspondente para testar: ${d.trim()}`);
        continue;
      }
      const bad = [spec.signature, ...spec.blocks.map((b, i) => (i === k ? d : b)), "end"].join("\n");
      const rb = runLua(fengari, bad, p.functionName, tests.map((t) => t.args));
      const allOk = !rb.fatal && rb.results!.every((res, i) => res.error === undefined && close(res.value ?? null, p.reference(...structuredClone(tests[i].args)), p.tolerance));
      if (allOk) err(`lua ${pid}: distrator não é pego pelos testes: ${d.trim()}`);
    }
  }
}

const nt = subjects.reduce((a, s) => a + s.topics.length, 0);
console.log(`matérias=${subjects.length} tópicos=${nt} questões=${[...ids].length - problems.length} exercícios=${nEx} problemas=${problems.length}`);
if (errors.length) {
  console.error(errors.map((e) => "✗ " + e).join("\n"));
  process.exit(1);
}
console.log("✓ conteúdo ok");
