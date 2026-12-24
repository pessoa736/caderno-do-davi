// Confere as chances da Party (src/lib/party-chances.ts) contra matrículas que não entraram no ajuste: as de 2024, já na
// grade nova, de quem entrou no C&T em 2022 ou depois. Usa a mesma função que roda no site.
//
//   node scripts/grade/conferir-chances.ts PASTA    (datasets/ de github.com/celeron550/Dataset-Alunos-ECT)
//
// Esses alunos ainda deviam a grade antiga, então ficam de fora as quatro obrigatórias que só existem na nova.
import fs from "node:fs";
import path from "node:path";
import { chances } from "../../src/content/grade/chances.ts";
import { componentes, estruturas } from "../../src/content/grade/dados.ts";
import { turmas } from "../../src/content/grade/turmas.ts";
import { codigosDe, lerExpr, satisfaz, type Expr } from "../../src/lib/grade.ts";
import { turmasPorCodigo } from "../../src/lib/horario.ts";
import { chancesObrigatorias } from "../../src/lib/party-chances.ts";
import { montarContexto, type MarcaParty, type PerfilParty } from "../../src/lib/party.ts";

const pasta = process.argv[2];
if (!pasta) throw new Error("uso: node scripts/grade/conferir-chances.ts PASTA");
const SO_NA_NOVA = new Set(["ECT3107", "ECT3301", "ECT3307", "ECT3308"]);
const base = estruturas.generalista;
const ctx = montarContexto({ generalista: { ...base, obrigatorias: base.obrigatorias.filter((o) => !SO_NA_NOVA.has(o.code)) } }, componentes, turmasPorCodigo(turmas));
const obrigatorias = [...ctx.grades.get("generalista")!.itens.values()].filter((i) => i.obrigatoria);

/** Uma linha de CSV com aspas. */
function campos(l: string): string[] {
  const out: string[] = [];
  for (const m of l.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)) out.push(m[1] !== undefined ? m[1].replace(/""/g, '"') : m[2]);
  return out;
}
const arq = fs.readdirSync(pasta).find((f) => f.startsWith("matriculas_"))!;
const [cab, ...linhas] = fs.readFileSync(path.join(pasta, arq), "utf8").trim().split(/\r?\n/);
const col = Object.fromEntries(campos(cab).map((c, i) => [c, i]));
const alunos = new Map<string, { s: string; c: string; r: string }[]>();
for (const l of linhas) {
  const x = campos(l);
  if (Number(x[col.ano_ingresso]) < 2022) continue; // as colunas socioeconômicas não são lidas
  const a = x[col.id_discente];
  alunos.set(a, [...(alunos.get(a) ?? []), { s: `${x[col.ano_turma]}.${x[col.periodo_turma]}`, c: x[col.codigo], r: x[col.descricao] }]);
}
const cursou = (r: string) => /^(APROVADO|REPROVADO|TRANCADO|DESISTENCIA)/.test(r);
const pagou = (r: string) => /^(APROVADO|DISPENSADO|CUMPRIU)/.test(r);
const equiv = new Map<string, Expr | null>(obrigatorias.map((i) => [i.code, lerExpr(i.equiv)]));
const pagas = (ls: { c: string; r: string }[]) => {
  const p = new Set(ls.filter((l) => pagou(l.r)).map((l) => l.c));
  return new Set(obrigatorias.filter((i) => p.has(i.code) || (equiv.get(i.code) && satisfaz(equiv.get(i.code)!, (c) => p.has(c)))).map((i) => i.code));
};

const pontos: { p: number; y: number }[] = [];
let semestres = 0;
let incoerentes = 0;
for (const ls of alunos.values())
  for (const [atual, prox] of [["2023.2", "2024.1"], ["2024.1", "2024.2"]]) {
    const novas = ls.filter((l) => l.s === prox && cursou(l.r));
    const feitas = pagas(ls.filter((l) => l.s <= atual));
    if (!novas.length || !feitas.size || !ls.some((l) => l.s === atual)) continue;
    const antes = pagas(ls.filter((l) => l.s < atual));
    const cursa = new Set(obrigatorias.filter((i) => novas.some((l) => l.c === i.code || codigosDe(equiv.get(i.code) ?? null).has(l.c))).map((i) => i.code));
    // o aproveitamento de matéria não aparece nos dados: quem cursou sem o pré-requisito fica de fora
    if (obrigatorias.some((i) => cursa.has(i.code) && !feitas.has(i.code) && !satisfaz(i.pre, (c) => feitas.has(c)))) {
      incoerentes++;
      continue;
    }
    semestres++;
    const marcas = Object.fromEntries([...feitas].map((c): [string, MarcaParty] => [c, antes.has(c) ? "feita" : "cursando"]));
    const horas = novas.reduce((a, l) => a + (componentes[l.c]?.ch ?? 60), 0);
    const perfil: PerfilParty = { apelido: "x", estrutura: "generalista", marcas, bloqueios: [], chMax: horas };
    for (const [c, p] of chancesObrigatorias(ctx, chances, perfil)) pontos.push({ p, y: Number(cursa.has(c)) });
  }
const media = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const [sim, nao] = [pontos.filter((x) => x.y), pontos.filter((x) => !x.y)];
let certo = 0;
for (const a of sim) for (const b of nao) certo += a.p > b.p ? 1 : a.p === b.p ? 0.5 : 0;
console.log(`${pontos.length} decisões em ${semestres} semestres de alunos (${incoerentes} incoerentes de fora)`);
console.log(`disse em média ${media(pontos.map((x) => x.p)).toFixed(2)}, aconteceu ${media(pontos.map((x) => x.y)).toFixed(2)}; AUC ${(certo / (sim.length * nao.length)).toFixed(2)}`);
for (const f of [0, 0.2, 0.4, 0.6, 0.8]) {
  const x = pontos.filter((q) => q.p > f && q.p <= f + 0.2);
  if (x.length) console.log(`  disse ${media(x.map((q) => q.p)).toFixed(2)}, aconteceu ${media(x.map((q) => q.y)).toFixed(2)} (${x.length})`);
}
