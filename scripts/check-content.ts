// Valida o conteúdo: ids únicos, gabaritos de quiz coerentes, problemas referenciados
// existem e o `solution` (string JS mostrada ao aluno) bate com `reference` em todos os testes.
// Uso: npm test   (node >= 22, type stripping)
import type { Subject, Problem, Json } from "../src/content/types.ts";

const subjects: Subject[] = [];
const problems: Problem[] = [];
for (const [s, p] of [
  ["../src/content/quimica/index.ts", "../src/content/problems/quimica.ts"],
  ["../src/content/estatica/index.ts", "../src/content/problems/estatica.ts"],
  // matérias ainda sem banco de problemas: p = null
  ["../src/content/calculo-2/index.ts", null],
  ["../src/content/redes-2/index.ts", null],
  ["../src/content/cts-2/index.ts", null],
  ["../src/content/deep-learning/index.ts", "../src/content/problems/deep-learning.ts"],
  ["../src/content/expressao-grafica/index.ts", null],
] as [string, string | null][]) {
  try {
    const sm = await import(s);
    subjects.push(...(Object.values(sm) as Subject[]).filter((x) => x && (x as Subject).topics));
  } catch (e) {
    console.warn("pulando", s, (e as Error).message);
  }
  if (!p) continue;
  try {
    const pm = await import(p);
    for (const v of Object.values(pm)) if (Array.isArray(v)) problems.push(...(v as Problem[]));
  } catch (e) {
    console.warn("pulando", p, (e as Error).message);
  }
}

const errors: string[] = [];
const q0slug = (s: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);
const err = (m: string) => errors.push(m);
const ids = new Set<string>();
problems.push(...(await import("../src/content/problems/estatica-lua.ts")).estaticaLuaProblems);
// a página completa cada problema com variações dos casos (casos.ts): o teste confere as mesmas
{
  const { comVariacoes, ALVO } = await import("../src/content/problems/casos.ts");
  problems.splice(0, problems.length, ...problems.map(comVariacoes));
  for (const p of problems)
    if (p.examples.length + p.hidden.length < ALVO) err(`${p.id}: ${p.examples.length + p.hidden.length} casos de teste, o mínimo é ${ALVO}`);
}
const problemIds = new Set(problems.map((p) => p.id));

const { close, fmt, parseNum } = await import("../src/lib/compare.ts"); // o mesmo que corrige no navegador

// Contas refeitas por outro caminho: cada bloco abaixo chama `refaz` com o valor que calculou por conta própria.
const refeitas = new Set<string>();
const refaz = (id: string, alvo: { answer: number; tolerance?: number; alternativas?: string[] } | undefined, v: number, folga = 1) => {
  refeitas.add(id);
  if (!alvo) return err(`${id}: exercício ou questão numérica inexistente`);
  // valor exato: diferença relativa e apertada. Digitado: a folga da tela, que para valor menor que 1 é absoluta
  const tol = alvo.alternativas ? 2e-3 * Math.abs(v) : folga * alvo.tolerance! * Math.max(1, Math.abs(v));
  if (!(Math.abs(alvo.answer - v) <= tol)) err(`${id}: resposta ${alvo.answer} ≠ conta ${v}`);
};

// quem dá a matéria e de onde veio o material: aparece na página da matéria
const { cursadas } = await import("../src/content/cursadas.ts");
/** Anos que um marco pode cobrir ("1857–1858", "Século III a.C.", "Fim do século XVIII", "Abril de 2023"); null quando não há número. */
function anosDe(quando: string): [number, number] | null {
  const anos = [...quando.matchAll(/\b(1\d{3}|20\d{2})\b/g)].map((m) => +m[1]);
  if (anos.length) return [anos[0], anos.at(-1)!];
  const sec = quando.match(/[Ss]éculos? ([IVX]+)(?: e ([IVX]+))?/);
  if (!sec) return null;
  const valor: Record<string, number> = { I: 1, V: 5, X: 10 };
  const num = (r: string) => [...r].reduce((t, c, i, a) => t + (valor[a[i + 1]] > valor[c] ? -valor[c] : valor[c]), 0);
  const [a, b] = [num(sec[1]), num(sec[2] ?? sec[1])];
  return /a\.C\./.test(quando) ? [-100 * a, -100 * (b - 1)] : [100 * (a - 1) + (/^Fim/.test(quando) ? 80 : 0), 100 * b];
}
const codigos = new Set<string>();
for (const s of subjects) {
  if (!/^[A-Z]{3}\d{4}$/.test(s.code)) err(`${s.id}: código do SIGAA inválido (${s.code})`);
  if (codigos.has(s.code)) err(`${s.id}: código ${s.code} repetido`);
  codigos.add(s.code);
  if (!["obrigatoria", "optativa", "eletiva"].includes(s.category)) err(`${s.id}: categoria inválida (${s.category})`);
  // referências na ABNT NBR 6023:2018: ao menos uma, cada uma com um título em destaque (**...**), terminada em ponto,
  // em ordem alfabética (sem acento e sem caixa), com data de acesso quando há "Disponível em"
  if (!s.referencias.length) err(`${s.id}: sem referências`);
  const chave = (r: string) => r.replace(/\*\*/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  for (const r of s.referencias) {
    if ((r.match(/\*\*/g) ?? []).length !== 2) err(`${s.id}: referência sem exatamente um destaque **título**: ${r.slice(0, 60)}`);
    if (!r.endsWith(".")) err(`${s.id}: referência não termina em ponto: ${r.slice(0, 60)}`);
    if (/Disponível em:/.test(r) && !/Acesso em: \d{1,2} [a-z]{3,4}\. \d{4}\.$/.test(r)) err(`${s.id}: documento online sem "Acesso em: d mmm. aaaa.": ${r.slice(0, 60)}`);
    if (!/^[A-ZÀ-Ý][A-ZÀ-Ý .,;()&'-]*[.,]/.test(r)) err(`${s.id}: a entrada deve começar pelo autor em maiúsculas: ${r.slice(0, 60)}`);
  }
  // "Como isso surgiu": obrigatória em todo tópico, com 4 a 8 marcos em ordem de data e 2+ alegorias completas
  for (const t of s.topics) {
    const h = t.historia;
    if (!h) {
      err(`${s.id}/${t.slug}: falta a seção "Como isso surgiu"`);
      continue;
    }
    if (h.marcos.length < 4 || h.marcos.length > 8) err(`${s.id}/${t.slug}: história com ${h.marcos.length} marcos (esperado 4 a 8)`);
    if (h.alegorias.length < 2) err(`${s.id}/${t.slug}: história com ${h.alegorias.length} alegoria(s) (esperado 2+)`);
    for (const m of h.marcos) if (!m.quando.trim() || !m.titulo.trim() || m.texto.length < 80) err(`${s.id}/${t.slug}: marco incompleto "${m.titulo}"`);
    const datas = h.marcos.map((m) => ({ q: m.quando, anos: anosDe(m.quando) })).filter((d) => d.anos) as { q: string; anos: [number, number] }[];
    datas.forEach((d, i) => { if (i && d.anos[1] < datas[i - 1].anos[0]) err(`${s.id}/${t.slug}: marco "${d.q}" depois de "${datas[i - 1].q}"`); });
    for (const a of h.alegorias) if (!a.titulo.trim() || a.texto.length < 80 || a.ondeFalha.length < 40) err(`${s.id}/${t.slug}: alegoria incompleta "${a.titulo}"`);
  }
  const ord = [...s.referencias].sort((a, b) => (chave(a) < chave(b) ? -1 : chave(a) > chave(b) ? 1 : 0)); // ordem de código: autor sozinho antes do mesmo autor com coautores
  if (ord.join("|") !== s.referencias.join("|")) err(`${s.id}: referências fora da ordem alfabética`);
}
for (const c of cursadas) if (!["obrigatoria", "optativa", "eletiva"].includes(c.category)) err(`cursadas: ${c.code} com categoria inválida`);
for (const c of cursadas) if (!/^[A-Z]{3}\d{4}$/.test(c.code) || !/^\d{4}\.[12]$/.test(c.semestre)) err(`cursadas: ${c.code} ${c.semestre} inválido`);

for (const s of subjects) {
  for (const t of s.topics) {
    const where = `${s.id}/${t.slug}`;
    if (!t.quiz.length) err(`${where}: quiz vazio`);
    if (!["quimica", "estatica"].includes(s.id)) {
      // matérias novas: piso da trilha (ROADMAP, Etapa A — saída)
      if (t.quiz.length < 6) err(`${where}: quiz com menos de 6 questões`);
      if (!t.workedExamples.length) err(`${where}: sem exemplo resolvido`);
      for (const q of t.quiz) if (q.kind === "mcq" && q.options.length !== 4) err(`${q.id}: mcq precisa de 4 alternativas`);
      if (!q0slug(t.slug)) err(`${where}: slug inválido`);
    }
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

// Ajuda para estudar em cada tópico: "Antes de começar", perguntas no meio da leitura e o porquê de cada exemplo
{
  const { rodadas } = await import("../src/lib/rodadas.ts");
  for (const [n, quer] of [[1, "1"], [2, "1,2"], [3, "1,2,3"], [4, "1,2,4"], [5, "1,3,5"], [7, "1,4,7"]] as const) {
    const r = rodadas(n);
    if (r.join() !== quer) err(`rodadas(${n}) = ${r.join()} (esperado ${quer})`);
  }
  let antes = 0, pausas = 0, porques = 0;
  const pergunta = (p: { pergunta: string; resposta: string }, onde: string, min: number) => {
    if (!p.pergunta.trim().endsWith("?")) err(`${onde}: a pergunta não termina em "?": ${p.pergunta.slice(0, 60)}`);
    if (p.pergunta.length > 200) err(`${onde}: pergunta com ${p.pergunta.length} letras (até 200)`);
    if (p.resposta.length < min || p.resposta.length > 340) err(`${onde}: resposta com ${p.resposta.length} letras (de ${min} a 340)`);
    if (/\n/.test(p.pergunta + p.resposta)) err(`${onde}: pergunta e resposta cabem num parágrafo só`);
  };
  for (const s of subjects) {
    const ordem = s.units.flatMap((u) => u.topics);
    const vistas = new Map<string, string>();
    for (const t of s.topics) {
      const onde = `${s.id}/${t.slug}`;
      for (const p of t.prerequisites ?? []) {
        if (!ordem.includes(p)) err(`${onde}: pré-requisito "${p}" não é tópico da matéria`);
        else if (ordem.indexOf(p) >= ordem.indexOf(t.slug)) err(`${onde}: pré-requisito "${p}" vem depois dele`);
      }
      if (t.antes.length < 2 || t.antes.length > 5) err(`${onde}: "Antes de começar" com ${t.antes.length} lembretes (de 2 a 5)`);
      if (new Set(t.antes.map((a) => a.tema)).size !== t.antes.length) err(`${onde}: lembrete com tema repetido`);
      for (const a of t.antes) {
        antes++;
        if (a.tema.length > 40) err(`${onde}: tema comprido: "${a.tema}"`);
        if (a.lembrete.length < 15 || a.lembrete.length > 190) err(`${onde}: lembrete de "${a.tema}" com ${a.lembrete.length} letras (de 15 a 190)`);
      }
      const ps = t.sections.filter((x) => x.pausa);
      if (ps.length < 2) err(`${onde}: ${ps.length} pergunta(s) no meio da leitura (pelo menos 2)`);
      for (const x of ps) { pausas++; pergunta(x.pausa!, `${onde}, pausa em "${x.title}"`, 25); }
      t.workedExamples.forEach((e, i) => { porques++; pergunta(e.porque, `${onde}, exemplo ${i + 1}`, 60); });
      // a mesma pergunta em dois lugares é sinal de texto colado no tópico errado
      for (const q of [...ps.map((x) => x.pausa!.pergunta), ...t.workedExamples.map((e) => e.porque.pergunta)]) {
        if (vistas.has(q)) err(`${onde}: pergunta repetida (${vistas.get(q)}): ${q.slice(0, 60)}`);
        vistas.set(q, onde);
      }
    }
  }
  console.log(`ajudas de leitura: ${antes} lembretes, ${pausas} pausas, ${porques} porquês`);
}

// Índice e expoente no texto corrido (I_x, e^(−x²)): o site desenha; aqui se confere que nenhum sobra cru na tela
{
  const { MARCAS, partes, semMarcas } = await import("../src/lib/indices.ts");
  const mostra = (t: string) => partes(t).map((p) => (p.pos ? `<${p.pos} ${p.t}>` : p.t)).join("");
  for (const [t, quer] of [
    ["ΣM_A = 0 e 2I_xy²", "ΣM<sub A> = 0 e 2I<sub xy>²"],
    ["Ī_xy,i + x_C, y_C", "Ī<sub xy,i> + x<sub C>, y<sub C>"],
    ["hm_i = (h_i + h_(i+1))/2", "hm<sub i> = (h<sub i> + h<sub i+1>)/2"],
    ["(uv)_x e I_x+I_y", "(uv)<sub x> e I<sub x>+I<sub y>"],
    ["e^(−x²), 1^∞ e 2^(1/n)", "e<sup −x²>, 1<sup ∞> e 2<sup 1/n>"],
    ["AS_PATH, zero_grad e LOCAL_PREF", "AS_PATH, zero_grad e LOCAL_PREF"],
  ]) if (mostra(t) !== quer) err(`índices: "${t}" virou "${mostra(t)}"`);
  const marcas = (t: string) => [...t.matchAll(MARCAS)].map((m) => (m[2] ? `b:${m[2]}` : m[4] ? `i:${m[4]}` : m[5] ? `c:${m[5]}` : "f")).join();
  for (const [t, quer] of [["σ2s² σ*2s² π2p⁴ π*2p³", ""], ["V* e Q*: *itálico*, **negrito** e `código`", "i:itálico,b:negrito,c:código"], ["*começo* (*meio*)", "i:começo,i:meio"]])
    if (marcas(t) !== quer) err(`marcas: "${t}" deu "${marcas(t)}"`);
  if (semMarcas("caminho (`AS_PATH`), **x_C** e *y*") !== "caminho (AS_PATH), xC e y") err(`semMarcas: ${semMarcas("caminho (`AS_PATH`), **x_C** e *y*")}`);

  const FORA = new Set(["id", "unit", "slug", "problemIds", "functionName", "solution", "signature", "blocks", "distractors", "starter"]);
  const NOMES = /^(AS_PATH|LOCAL_PREF)$/; // rótulo de mapa mental é desenho: lá o nome vai sem a letra de código
  let desenhados = 0;
  const olhar = (v: unknown, onde: string, chave = ""): void => {
    if (typeof v === "string") {
      for (const l of v.split("\n")) {
        if (l.trimStart().startsWith("$$")) continue;
        const limpo = l.replace(new RegExp(MARCAS), (_, f, b, a, i, c) => (f !== undefined || c !== undefined ? " " : ` ${b ?? (a ?? "") + i} `));
        for (const p of partes(limpo)) {
          if (p.pos) desenhados++;
          else for (const x of p.t.match(/[^\s(]*[_^][^\s),.;:]*/g) ?? []) if (!(chave === "label" && NOMES.test(x))) err(`${onde}: "${x}" aparece cru na tela (use índice, $...$ ou \`código\`)`);
        }
      }
    } else if (Array.isArray(v)) v.forEach((x) => olhar(x, onde, chave));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) if (!FORA.has(k)) olhar(x, onde, k);
  };
  for (const s of subjects) for (const t of s.topics) olhar(t, `${s.id}/${t.slug}`);
  for (const [k, l] of Object.entries((await import("../src/content/exercises.ts")).exercises)) olhar(l, `exercícios ${k}`);
  for (const p of problems) olhar([p.statement, p.hints], p.id);
  for (const [k, e] of Object.entries((await import("../src/content/problems/lua.ts")).luaSpecs)) olhar([e.note ?? "", e.hints ?? [], e.pseudo], `lua ${k}`);
  if (desenhados < 900) err(`índices: só ${desenhados} desenhados (esperado ≥ 900); o varredor quebrou?`);
  console.log(`índices e expoentes desenhados=${desenhados}`);
}

// Mapa mental: no celular (área de 362 px) cada rótulo cabe no nó em até 3 linhas, e nenhuma linha precisa ser muito apertada
{
  const { larguraTexto, quebrar } = await import("../src/lib/largura-texto.ts");
  const andar = (n: { label: string; children?: any[] }, onde: string) => {
    const cabe = 112 - 14 - (n.children?.length ? 14 : 0); // igual ao de src/components/topic/mind-map.tsx
    const linhas = quebrar(n.label, cabe, 12);
    if (linhas.join(" ") !== n.label.trim().replace(/ +/g, " ")) err(`${onde}: a quebra perdeu texto em "${n.label}"`);
    if (linhas.length > 3) err(`${onde}: rótulo de mapa com ${linhas.length} linhas no celular: "${n.label}"`);
    for (const l of linhas) if (larguraTexto(l, 12) > 1.25 * cabe) err(`${onde}: palavra comprida demais para o nó do mapa: "${l}"`);
    n.children?.forEach((c) => andar(c, onde));
  };
  for (const s of subjects) for (const t of s.topics) andar(t.mindmap, `${s.id}/${t.slug}`);
}

// Unidades: todo tópico em exatamente uma unidade, na mesma ordem de `topics`
for (const s of subjects) {
  if (!s.units?.length) { err(`${s.id}: sem unidades`); continue; }
  const slugs = s.topics.map((t) => t.slug);
  const emUnidade = s.units.flatMap((u) => u.topics);
  for (const sl of emUnidade) if (!slugs.includes(sl)) err(`${s.id}: unidade cita tópico inexistente ${sl}`);
  for (const sl of slugs) if (emUnidade.filter((x) => x === sl).length !== 1) err(`${s.id}/${sl}: tópico fora de unidade ou em mais de uma`);
  if (emUnidade.join() !== slugs.join()) err(`${s.id}: a ordem dos tópicos não segue a ordem das unidades`);
  s.units.forEach((u, i) => { if (u.n !== i + 1) err(`${s.id}: unidades fora de ordem (${u.n})`); });
}

for (const p of problems) {
  if (ids.has(p.id)) err(`id repetido ${p.id}`);
  ids.add(p.id);
  if (p.hidden.length < 3) err(`${p.id}: precisa de >= 3 testes ocultos`);
  if (!p.solution) continue; // só-Lua: a solução são os blocos, conferidos no bloco do Lua abaixo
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
}

// Exercícios (papel e lápis): chave = tópico existente, ids únicos, resposta finita, tolerância > 0, resolução não vazia
let nEx = 0;
{
  const { exercises } = await import("../src/content/exercises.ts");
  const topicKeys = new Set(subjects.flatMap((s) => s.topics.map((t) => `${s.id}/${t.slug}`)));
  const { ehExercicio } = await import("../src/lib/progress.ts");
  for (const s of subjects) for (const t of s.topics) for (const q of t.quiz) if (ehExercicio(q.id)) err(`${q.id}: "ex-" é prefixo de exercício, não de questão`);
  const exIds = new Set<string>();
  for (const [key, list] of Object.entries(exercises)) {
    if (!topicKeys.has(key)) err(`exercícios: tópico inexistente ${key}`);
    for (const ex of list) {
      if (exIds.has(ex.id)) err(`exercício com id repetido ${ex.id}`);
      if (!ehExercicio(ex.id)) err(`${ex.id}: id de exercício tem de começar com "ex-": é por ele que a Revisão separa exercício de questão`);
      exIds.add(ex.id);
      if (!Number.isFinite(ex.answer)) err(`${ex.id}: answer não é finito`);
      if (!(ex.tolerance > 0)) err(`${ex.id}: tolerance deve ser > 0`);
      if (!ex.solution.length) err(`${ex.id}: resolução vazia`);
    }
  }
  // CTS II é argumentativa: não tem resposta numérica, então o tópico pode não ter aba Exercícios
  const semExercicioNumerico = new Set(["cts-2"]);
  for (const k of topicKeys) if (!exercises[k]?.length && !semExercicioNumerico.has(k.split("/")[0])) err(`${k}: tópico sem exercícios (a aba Exercícios some)`);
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

// Motor de equilíbrio (simulação de Le Chatelier, problema ICE e exercícios): confere contra contas feitas à mão, em Python
{
  const E = await import("../src/lib/equilibrio.ts");
  const { sistemas } = await import("../src/content/quimica/equilibrios.ts");
  const { exercises } = await import("../src/content/exercises.ts");
  const perto = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol * Math.max(1e-300, Math.abs(b));
  for (const s of sistemas) {
    const xi = E.extensaoEquilibrio(s.especies, s.n0, s.V0, s.Kc0);
    const n = s.especies.map((e, i) => s.n0[i] + e.nu * xi);
    const c = n.map((x, i) => (E.entra(s.especies[i]) ? x / s.V0 : 0));
    if (!perto(E.quociente(s.especies, c), s.Kc0, 1e-9)) err(`equilíbrio ${s.id}: o estado inicial não é equilíbrio (Q ≠ K)`);
    const dn = E.dnGas(s.especies);
    const xiV = E.extensaoEquilibrio(s.especies, n, s.V0 / 2, s.Kc0); // comprimir à metade
    if (dn === 0 ? Math.abs(xiV) > 1e-9 : Math.sign(xiV) !== -Math.sign(dn)) err(`equilíbrio ${s.id}: comprimir deveria deslocar para o lado com menos mols de gás (Δn=${dn}, ξ=${xiV})`);
    const xiT = E.extensaoEquilibrio(s.especies, n, s.V0, E.kcEmT(s.especies, s.Kc0, s.T0, s.T0 + 50, s.dH)); // aquecer
    if (Math.sign(xiT) !== Math.sign(s.dH)) err(`equilíbrio ${s.id}: aquecer deveria deslocar para o lado endotérmico (ΔH=${s.dH}, ξ=${xiT})`);
  }
  const g = (f: string, nu: number) => ({ f, nu, fase: "g" as const });
  const HI = [g("H2", -1), g("I2", -1), g("HI", 2)];
  const ok = (cond: boolean, msg: string) => cond || err(msg);
  ok(perto(E.extensaoEquilibrio(HI, [0.5, 0.5, 0], 1, 50.5), 0.39013, 1e-3), "H₂ + I₂ ⇌ 2HI (Kc = 50,5; 0,500 mol/L de cada) deveria dar x = 0,390");
  ok(E.sentido(E.quociente(HI, [0.04, 0.03, 0.25]), 50.5) === "esquerda" && perto(E.quociente(HI, [0.04, 0.03, 0.25]), 52.083, 1e-3), "Q ≈ 52,1 > K = 50,5 → reage para a esquerda");
  ok(perto(E.kpParaKc(1.45e-5, 773.15, -2), 0.05836, 2e-3), "Kp = 1,45e-5 a 500 °C com Δn = −2 → Kc = 0,0584");
  const sh = [g("H2", -1), g("CO2", -1), g("H2O", 1), g("CO", 1)];
  ok(perto(E.extensaoEquilibrio(sh, [1, 1, 0, 0], 1, 4), 2 / 3, 1e-3), "A + B ⇌ C + D com K = 4,0 e 1,0 mol/L de cada → x = 2/3");
  // respostas dos exercícios recalculadas pelo motor (independente da conta feita na escrita)
  const ans = (id: string) => (Object.values(exercises).flat() as { id: string; answer: number }[]).find((e) => e.id === id)!.answer;
  const co = [g("CO", -1), g("H2O", -1), g("CO2", 1), g("H2", 1)];
  ok(perto(ans("ex-eq-5"), 1000 * E.extensaoEquilibrio(co, [1, 1, 0, 0], 1, 4), 2e-3), "ex-eq-5: resposta ≠ motor");
  ok(perto(ans("ex-eq-6"), 1000 * (0.4 - E.extensaoEquilibrio(co, [0.8, 0.4, 0, 0], 1, 4)), 2e-3), "ex-eq-6: resposta ≠ motor");
  ok(perto(ans("ex-eq-7"), 2000 * E.extensaoEquilibrio([g("N2", -1), g("O2", -1), g("NO", 2)], [0.08, 0.08, 0], 1, 4.1e-4), 2e-3), "ex-eq-7: resposta ≠ motor");
  ok(perto(ans("ex-eq-2"), 100 * E.kpParaKc(1.45e-5, 773.15, -2), 2e-3), "ex-eq-2: resposta ≠ motor");
  ok(perto(ans("ex-eq-9"), 100 * (0.2 * 10) / (E.R_ATM * 1073.15), 2e-3), "ex-eq-9: resposta ≠ motor");
  ok(perto(ans("ex-eq-10"), (-8.314 * 298 * Math.log(2e5)) / 1000, 2e-3), "ex-eq-10: resposta ≠ motor");
}

// Motor ácido-base (simulação de pH, problema Lua e exercícios): bisseção com balanço de carga × fórmula fechada × respostas escritas
{
  const A = await import("../src/lib/acidobase.ts");
  const { exercises } = await import("../src/content/exercises.ts");
  const perto = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol * Math.max(1e-300, Math.abs(b));
  const ok = (cond: boolean, msg: string) => cond || err(msg);
  const ans = (id: string) => (Object.values(exercises).flat() as { id: string; answer: number }[]).find((e) => e.id === id)!.answer;
  // fora da região em que a água conta, a bisseção coincide com a raiz positiva de x² + K·x − K·C₀ = 0
  for (const [c, K] of [[0.1, 1.8e-5], [0.2, 1.8e-5], [1e-3, 1.8e-5], [0.1, 6.8e-4], [0.05, 6.5e-5], [0.1, 4.9e-10], [2, 10]]) {
    const fechada = (-K + Math.sqrt(K * K + 4 * K * c)) / 2;
    ok(perto(A.ionExato(c, K), fechada, 2e-3), `ácido-base: C₀=${c}, K=${K}: bisseção ${A.ionExato(c, K)} ≠ fórmula fechada ${fechada}`);
  }
  ok(perto(A.solucao("acido", 0.1, Infinity).pH, 1, 1e-9), "ácido-base: HCl 0,10 mol/L deveria ter pH 1");
  ok(Math.abs(A.solucao("acido", 1e-8, Infinity).pH - 6.978) < 2e-3, "ácido-base: HCl 1e-8 mol/L tem pH ≈ 6,98 (a água conta)");
  ok(Math.abs(A.solucao("base", 1e-8, Infinity).pH - 7.022) < 2e-3, "ácido-base: NaOH 1e-8 mol/L tem pH ≈ 7,02 (a água conta)");
  ok(Math.abs(A.solucao("acido", 0.1, 1.8e-5).pH + A.solucao("acido", 0.1, 1.8e-5).pOH - 14) < 1e-9, "ácido-base: pH + pOH deveria ser 14");
  ok(Math.abs(100 * A.fracIonizada(0.1, 1.8e-5) - 1.333) < 5e-3 && Math.abs(100 * A.fracIonizada(1e-3, 1.8e-5) - 12.55) < 1e-2, "ácido-base: ionização do acético (1,33 % a 0,10 e 12,5 % a 0,0010 mol/L)");
  // respostas dos exercícios, recalculadas pelo motor (independente da conta feita na escrita)
  ok(perto(ans("ex-ab-1"), A.solucao("acido", 4e-3, Infinity).pH, 5e-3), "ex-ab-1: resposta ≠ motor");
  ok(perto(ans("ex-ab-2"), A.solucao("base", 2 * 0.03, Infinity).pH, 5e-3), "ex-ab-2: resposta ≠ motor");
  ok(perto(ans("ex-ab-4"), A.solucao("base", 1.6 / 40 / 0.25, Infinity).pH, 5e-3), "ex-ab-4: resposta ≠ motor");
  ok(perto(ans("ex-ab-6"), A.solucao("acido", 0.1, 6.8e-4).pH, 1e-3), "ex-ab-6: resposta ≠ motor");
  ok(perto(ans("ex-ab-8"), 100 * A.fracIonizada(1e-3, 1.8e-5), 2e-3), "ex-ab-8: resposta ≠ motor");
  ok(perto(ans("ex-ab-9"), A.solucao("base", 0.25, 1.8e-5).pH, 1e-3), "ex-ab-9: resposta ≠ motor");
  // o motor devolve o pH dado: [H⁺] = 10^(-pH) reproduz a concentração inicial de ex-ab-10 e o Ka de ex-ab-7
  ok(perto(ans("ex-ab-10"), 1000 * (10 ** -4.4 / 4.5e-4 + 10 ** -2.2), 2e-3), "ex-ab-10: resposta ≠ conta");
  const H7 = Math.pow(10, -2.75);
  ok(perto(ans("ex-ab-7"), (1e5 * H7 * H7) / (0.05 - H7), 2e-3), "ex-ab-7: resposta ≠ conta");
  ok(perto(ans("ex-ab-3"), 1e6 * Math.pow(10, -5.7), 2e-3), "ex-ab-3: resposta ≠ conta");
  ok(perto(ans("ex-ab-5"), 1e10 * (1e-14 / Math.pow(10, -4.6)), 2e-3), "ex-ab-5: resposta ≠ conta");
  ok(perto(ans("ex-ab-11"), 1e10 * (1e-14 / 1.8e-5), 2e-3), "ex-ab-11: resposta ≠ conta");
}

// Motor redox (simulação de balanceamento): cada equação escrita à mão sai igual do motor e fecha átomos e carga
{
  const { resolverRedox, parseEq, eqIgual, balanceada } = await import("../src/lib/redox.ts");
  const { casosRedox } = await import("../src/content/quimica/redox-casos.ts");
  const rid = new Set<string>();
  for (const c of casosRedox) {
    if (rid.has(c.id)) err(`redox: id repetido ${c.id}`);
    rid.add(c.id);
    try {
      const esperada = parseEq(c.final);
      const be = balanceada(esperada);
      if (!be.atomos || !be.carga) err(`redox ${c.id}: a equação esperada não fecha (átomos ${be.atomos}, carga ${be.carga})`);
      const r = resolverRedox(c.semis, c.meio);
      const b = balanceada(r.final);
      if (!b.atomos || !b.carga) err(`redox ${c.id}: o motor devolveu equação que não fecha (átomos ${b.atomos}, carga ${b.carga})`);
      if (!eqIgual(r.final, esperada)) err(`redox ${c.id}: o motor deu outra equação que a esperada (${c.fonte})`);
    } catch (e) {
      err(`redox ${c.id}: ${(e as Error).message}`);
    }
  }
  // exercícios ex-e1-5/6/7 pedem a soma dos coeficientes da equação balanceada: recalculada pelo motor
  const { exercises } = await import("../src/content/exercises.ts");
  const exAns = (id: string) => (Object.values(exercises).flat() as { id: string; answer: number }[]).find((e) => e.id === id)!.answer;
  for (const [ex, caso] of [["ex-e1-5", "c2o4-mno4-acido"], ["ex-e1-6", "cr2o7-sn"], ["ex-e1-7", "mno4-i-io3"]] as const) {
    const c = casosRedox.find((x) => x.id === caso)!;
    const r = resolverRedox(c.semis, c.meio);
    const soma = [...r.final.esq, ...r.final.dir].reduce((a, t) => a + t.c, 0);
    if (exAns(ex) !== soma) err(`${ex}: resposta ${exAns(ex)} ≠ soma dos coeficientes do motor (${soma})`);
  }
}

// Eletroquímica (simulações de pilha, eletrólise e série de atividade): casos calculados à mão, em Python, com os E° da tabela
{
  const E = await import("../src/lib/eletroquimica.ts");
  const { exercises } = await import("../src/content/exercises.ts");
  const perto = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol * Math.max(1e-300, Math.abs(b));
  const ok = (cond: boolean, msg: string) => cond || err(msg);
  const m = (id: string) => E.metais.find((x) => x.id === id)!;
  const ans = (id: string) => (Object.values(exercises).flat() as { id: string; answer: number }[]).find((e) => e.id === id)!.answer;
  // E°cel = E°cátodo − E°ânodo
  ok(perto(E.pilha(m("Zn"), m("Cu")).E0, 1.1, 1e-9), "Zn | Cu²⁺ (Daniell) deveria dar E° = 1,10 V");
  ok(perto(E.pilha(m("Fe"), m("Cu")).E0, 0.78, 1e-9), "Fe | Cu²⁺ deveria dar E° = 0,78 V");
  ok(perto(E.pilha(m("Ni"), m("Ag")).E0, 1.08, 1e-9) && E.pilha(m("Ni"), m("Ag")).n === 2, "Ni | Ag⁺ deveria dar E° = 1,08 V com 2 e⁻");
  ok(perto(E.pilha(m("Ni"), m("Cu")).E0, 0.62, 1e-9), "Ni | Cu²⁺ deveria dar E° = 0,62 V");
  ok(perto(E.pilha(m("Cr"), m("Cu")).E0, 1.08, 1e-9), "Cr | Cu²⁺ deveria dar E° = 1,08 V");
  ok(E.equacaoPilha(m("Cr"), m("Cu")) === "2 Cr + 3 Cu²⁺ → 2 Cr³⁺ + 3 Cu", `Cr | Cu²⁺ deu "${E.equacaoPilha(m("Cr"), m("Cu"))}"`);
  ok(E.equacaoPilha(m("Ni"), m("Ag")) === "Ni + 2 Ag⁺ → Ni²⁺ + 2 Ag", `Ni | Ag⁺ deu "${E.equacaoPilha(m("Ni"), m("Ag"))}"`);
  // ΔG° = −n F E° (F = 96 500), kJ/mol
  for (const [n, E0, dg] of [[6, 1.08, -625.32], [4, 0.89, -343.54], [2, 0.43, -82.99], [2, 1.056, -203.808]] as const)
    ok(Math.abs(E.dG(n, E0) / 1000 - dg) < 6e-3, `ΔG° (n=${n}, E°=${E0}) deveria ser ${dg} kJ/mol, deu ${E.dG(n, E0) / 1000}`);
  // Nernst
  ok(Math.abs(E.nernst(1.38, 6, 0.2 ** 2 / 0.01 ** 3) - 1.33459) < 1e-4, "Nernst: 2 Al + 3 Ni²⁺ com [Al³⁺] = 0,20 e [Ni²⁺] = 0,010 deveria dar 1,3346 V");
  ok(Math.abs(E.nernst(1.1, 2, 1) - 1.1) < 1e-12, "Nernst com Q = 1 deveria devolver E°");
  ok(Math.abs(E.nernst(1.1, 2, Math.pow(10, E.logK(2, 1.1)))) < 1e-9, "Nernst com Q = K deveria dar E = 0");
  // Faraday
  ok(Math.abs(E.massaFaraday(m("Cu").M, 5, 2700, 2) - 4.445) < 5e-3, "5,00 A durante 45,0 min deveriam depositar 4,45 g de Cu");
  ok(Math.abs(E.massaFaraday(m("Ag").M, 0.8, 7200, 1) - 6.439) < 5e-3, "0,800 A durante 2,00 h deveriam depositar 6,44 g de Ag");
  ok(Math.abs(E.massaFaraday(22.99, 15, 3000, 1) - 10.72) < 5e-3, "15,0 A durante 3,00 × 10³ s deveriam formar 10,72 g de Na");
  // série de atividade
  const sa = (a: string, b: string) => E.deslocamento(E.itemSerie(a), E.itemSerie(b));
  ok(!sa("Sn", "Zn").ocorre, "série: Sn + Zn²⁺ não ocorre");
  ok(sa("Ni", "Pb").ocorre && sa("Ni", "Pb").equacao === "Ni + Pb²⁺ → Ni²⁺ + Pb", `série: Ni + Pb²⁺ deu "${sa("Ni", "Pb").equacao}"`);
  ok(sa("Al", "Cu").ocorre && sa("Al", "Cu").equacao === "2 Al + 3 Cu²⁺ → 2 Al³⁺ + 3 Cu", `série: Al + Cu²⁺ deu "${sa("Al", "Cu").equacao}"`);
  ok(sa("Zn", "Ag").ocorre && sa("Zn", "Ag").equacao === "Zn + 2 Ag⁺ → Zn²⁺ + 2 Ag", `série: Zn + Ag⁺ deu "${sa("Zn", "Ag").equacao}"`);
  ok(!sa("Cu", "Zn").ocorre && sa("Cu", "Ag").ocorre, "série: Cu + Zn²⁺ não ocorre; Cu + Ag⁺ ocorre");
  ok(sa("Zn", "H2").ocorre && sa("Zn", "H2").equacao === "Zn + 2 H⁺ → Zn²⁺ + H₂" && sa("Al", "H2").equacao === "2 Al + 6 H⁺ → 2 Al³⁺ + 3 H₂" && !sa("Cu", "H2").ocorre, "série: metais acima do H₂ deslocam H₂ do ácido");
  // a ordem da série bate com a dos potenciais da tabela (do mais ao menos redutor = E° crescente)
  const ord = E.serie.filter((x) => E.metais.some((y) => y.id === x.id)).map((x) => E.metais.find((y) => y.id === x.id)!.E);
  ok(ord.every((v, i) => i === 0 || v >= ord[i - 1]), "série: a ordem da tabela de atividade deveria ter E° crescente");
  // respostas dos exercícios recalculadas pelas funções
  const quimica = (id: string) => (Object.values(exercises).flat() as { id: string; answer: number }[]).some((e) => e.id === id);
  if (quimica("ex-e2-1")) ok(perto(ans("ex-e2-1"), E.pilha(m("Ni"), m("Cu")).E0, 1e-6), "ex-e2-1: resposta ≠ motor");
  if (quimica("ex-e2-4")) ok(perto(ans("ex-e2-4"), E.dG(2, 0.77 - 0.34) / 1000, 2e-3), "ex-e2-4: resposta ≠ motor");
  if (quimica("ex-e2-5")) ok(perto(ans("ex-e2-5"), E.dG(2, 0.799 + 0.257) / 1000, 2e-3), "ex-e2-5: resposta ≠ motor");
  if (quimica("ex-e2-6")) ok(perto(ans("ex-e2-6"), E.logK(2, 1.1), 5e-3), "ex-e2-6: resposta ≠ motor");
  if (quimica("ex-e2-7")) ok(perto(ans("ex-e2-7"), E.nernst(0.62, 2, 1.5 / 0.025), 3e-3), "ex-e2-7: resposta ≠ motor");
  if (quimica("ex-e2-8")) ok(perto(ans("ex-e2-8"), E.nernst(0.46, 6, 0.01 ** 2 / 0.5 ** 3), 3e-3), "ex-e2-8: resposta ≠ motor");
  if (quimica("ex-e2-9")) ok(perto(ans("ex-e2-9"), E.nernst(1.1, 2, 1 / 0.01), 3e-3), "ex-e2-9: resposta ≠ motor");
  if (quimica("ex-e2-10")) ok(perto(ans("ex-e2-10"), E.massaFaraday(63.55, 5, 45 * 60, 2), 3e-3), "ex-e2-10: resposta ≠ motor");
  if (quimica("ex-e2-11")) ok(perto(ans("ex-e2-11"), ((2 / 58.69) * 2 * E.F) / 1.5 / 1000, 3e-3), "ex-e2-11: resposta ≠ conta");
  if (quimica("ex-e2-12")) ok(perto(ans("ex-e2-12"), E.massaFaraday(107.87, 0.8, 2 * 3600, 1), 3e-3), "ex-e2-12: resposta ≠ motor");
  if (quimica("ex-e2-13")) ok(perto(ans("ex-e2-13"), ((5400 / 26.98) * 3 * E.F) / (24 * 3600), 3e-3), "ex-e2-13: resposta ≠ conta");
  // exercícios de estequiometria redox (E1): massas a partir das equações balanceadas
  if (quimica("ex-e1-8")) ok(perto(ans("ex-e1-8"), (3.27 / 65.38) * 63.55, 3e-3), "ex-e1-8: resposta ≠ conta");
  if (quimica("ex-e1-9")) ok(perto(ans("ex-e1-9"), (6 * 1.5 / 122.55) * 151.91, 3e-3), "ex-e1-9: resposta ≠ conta");
  if (quimica("ex-e1-10")) ok(perto(ans("ex-e1-10"), (2 * 2.54 / 253.81) * 158.11, 3e-3), "ex-e1-10: resposta ≠ conta");
}

// Orbital molecular e sólidos/líquidos: motores contra valores dos livros e respostas dos exercícios
{
  const O = await import("../src/lib/om.ts");
  const C = await import("../src/lib/cristal.ts");
  const { exercises } = await import("../src/content/exercises.ts");
  const perto = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol * Math.max(1e-300, Math.abs(b));
  const ok = (cond: boolean, msg: string) => cond || err(msg);
  const ans = (id: string) => (Object.values(exercises).flat() as { id: string; answer: number }[]).find((e) => e.id === id)!.answer;
  // ordem de ligação e desemparelhados conhecidos (Brown/Atkins)
  const esperado: Record<string, [number, number]> = { H2: [1, 0], He2: [0, 0], Li2: [1, 0], Be2: [0, 0], B2: [1, 2], C2: [2, 0], N2: [3, 0], N2p: [2.5, 1], O2: [2, 2], O2p: [2.5, 1], O2m: [1.5, 1], O22m: [1, 0], F2: [1, 0], Ne2: [0, 0] };
  for (const d of O.diatomicas) {
    const r = O.analisar(O.niveisDe(d), d.n);
    const e = esperado[d.id];
    if (!e) err(`OM: ${d.id} sem valor esperado no teste`);
    else ok(r.ordem === e[0] && r.desemparelhados === e[1], `OM ${d.id}: ordem ${r.ordem} e ${r.desemparelhados} desemparelhados (esperado ${e[0]} e ${e[1]})`);
  }
  ok(O.analisar(O.niveis2p(false), 6).desemparelhados === 0 && O.analisar(O.niveis2p(false), 8).desemparelhados === 2, "OM: sem mistura s-p, B₂ sai diamagnético e C₂ paramagnético (é o que mostra a necessidade da mistura)");
  const om = (n: number, mix: boolean) => O.analisar(O.niveis2p(mix), n);
  ok(ans("ex-om-1") === O.analisar(O.NIVEIS_1S, 1).ordem, "ex-om-1: resposta ≠ motor");
  ok(ans("ex-om-2") === om(8, true).ordem && ans("ex-om-3") === om(9, true).ordem && ans("ex-om-4") === om(14, false).ordem, "ex-om-2/3/4: resposta ≠ motor");
  ok(ans("ex-om-5") === om(12, false).desemparelhados && ans("ex-om-6") === om(11, false).desemparelhados, "ex-om-5/6: resposta ≠ motor");
  ok(ans("ex-om-7") === om(14, false).anti && ans("ex-om-8") === om(10, true).ordem, "ex-om-7/8: resposta ≠ motor");
  // redes cúbicas
  ok(perto(C.empacotamento("sc"), Math.PI / 6, 1e-12) && perto(C.empacotamento("bcc"), (Math.PI * Math.sqrt(3)) / 8, 1e-12) && perto(C.empacotamento("fcc"), Math.PI / (3 * Math.SQRT2), 1e-12), "cristal: empacotamentos 52 / 68 / 74 %");
  for (const m of C.metaisCristal) {
    const rho = C.densidadeDeAresta(m.rede, m.a, m.M);
    ok(perto(rho, m.rho, 0.01), `cristal ${m.id}: densidade calculada ${rho.toFixed(3)} longe da tabelada ${m.rho} (> 1 %)`);
    ok(perto(C.aresta(m.rede, C.raio(m.rede, m.a)), m.a, 1e-12), `cristal ${m.id}: raio e aresta não são inversos`);
  }
  ok(perto(ans("ex-sl-1"), C.densidadeDeAresta("fcc", 404.95, 26.982), 2e-3), "ex-sl-1: resposta ≠ motor");
  ok(perto(ans("ex-sl-2"), C.aresta("fcc", 128), 2e-3), "ex-sl-2: resposta ≠ motor");
  ok(perto(ans("ex-sl-3"), C.raio("bcc", 286.65), 2e-3), "ex-sl-3: resposta ≠ motor");
  ok(perto(ans("ex-sl-4"), (10.5 * C.NA * (408.6e-10) ** 3) / 4, 2e-3), "ex-sl-4: resposta ≠ conta");
  refaz("ex-sl-5", Object.values(exercises).flat().find((e) => e.id === "ex-sl-5"), 1 - C.empacotamento("sc"));
  refaz("solidos-liquidos-q4", subjects.flatMap((s) => s.topics.flatMap((t) => t.quiz)).flatMap((q) => (q.kind === "num" && q.id === "solidos-liquidos-q4" ? [q] : []))[0], C.empacotamento("bcc"));
  // Clausius-Clapeyron
  const agua = C.liquidos.find((l) => l.id === "agua")!;
  ok(Math.abs(C.tEbulicao(34, 101.325, agua.Teb, agua.dH) - 273.15 - 71) < 0.5, "Clausius-Clapeyron: água a 34 kPa (Everest) deveria ferver a ≈ 71 °C");
  ok(Math.abs(C.tEbulicao(101.325, 101.325, agua.Teb, agua.dH) - agua.Teb) < 1e-9, "Clausius-Clapeyron: a 1 atm deveria devolver o ponto de ebulição normal");
  ok(perto(ans("ex-sl-6"), C.tEbulicao(34, 101.325, 373.15, 40700) - 273.15, 2e-3), "ex-sl-6: resposta ≠ motor");
  ok(perto(ans("ex-sl-7"), C.tEbulicao(202.65, 101.325, 373.15, 40700) - 273.15, 2e-3), "ex-sl-7: resposta ≠ motor");
  ok(perto(ans("ex-sl-8"), C.dHvapDe(101.325, 373.15, 47.4, 353.15) / 1000, 2e-3), "ex-sl-8: resposta ≠ motor");
  ok(perto(ans("ex-sl-9"), C.pVapor(323.15, 101.325, 373.15, 40700), 2e-3), "ex-sl-9: resposta ≠ motor");
}

// Lua: monta a solução dos blocos e roda no fengari contra o gabarito
{
  const { luaSpecs } = await import("../src/content/problems/lua.ts");
  const { runLua } = await import("../src/lib/lua-harness.ts");
  const { blocoImitado, comErro, embaralhar, facilitar, grupo, ehCabeca, monte, proximaAjuda, suspeitos, SEM_AJUDA } = await import("../src/lib/lua-pecas.ts");
  const fengari = (await import("fengari")).default;
  // Facilitar, em todo problema: cada toque tira uma peça da tela, nenhum bloco certo some, e colado ou solto o programa é o mesmo
  for (const [pid, spec] of Object.entries(luaSpecs)) {
    const pecas = monte(spec, pid);
    if (pecas.filter((x) => x.lugar < 0).length !== spec.distractors.length || spec.blocks.some((b, l) => pecas.find((x) => x.lugar === l)?.texto !== b)) err(`lua ${pid}: monte errado`);
    const certa = spec.blocks.map((_, l) => pecas.findIndex((x) => x.lugar === l));
    const cabecas = (a: typeof SEM_AJUDA) => pecas.map((_, i) => i).filter((i) => !a.fora.includes(i) && ehCabeca(pecas, a, i));
    for (const comeco of [[], certa, [...certa].reverse(), pecas.map((_, i) => i), embaralhar(certa, `${pid}x`).slice(0, Math.ceil(certa.length / 2))]) {
      let a = SEM_AJUDA, postas: number[] = comeco, toques = 0;
      while (proximaAjuda(pecas, a)) {
        const r = facilitar(pecas, a, postas)!;
        if (cabecas(r.ajuda).length !== cabecas(a).length - 1) err(`lua ${pid}: Facilitar não tirou exatamente uma peça da tela`);
        a = r.ajuda; postas = r.postas;
        // grupo sempre inteiro e seguido, sem repetir peça e sem as que saíram
        const inteiro = postas.every((i, k) => !ehCabeca(pecas, a, i) || grupo(pecas, a, i).every((g, j) => postas[k + j] === g));
        if (!inteiro || new Set(postas).size !== postas.length || postas.some((i) => a.fora.includes(i))) err(`lua ${pid}: programa desmontado pelo Facilitar`);
        if (comeco === certa && postas.join() !== certa.join()) err(`lua ${pid}: o Facilitar mexeu num programa que já estava certo`);
        if (++toques > pecas.length) { err(`lua ${pid}: o Facilitar não termina`); break; }
      }
      const restam = cabecas(a);
      if (restam.some((i) => pecas[i].lugar < 0) || restam.length !== Math.min(3, spec.blocks.length)) err(`lua ${pid}: no fim do Facilitar restam ${restam.length} peças`);
      const ordem = [...restam].sort((x, y) => pecas[x].lugar - pecas[y].lugar).flatMap((i) => grupo(pecas, a, i));
      if (ordem.map((i) => pecas[i].texto).join("\n") !== spec.blocks.join("\n")) err(`lua ${pid}: as peças que restam não montam a solução`);
      if (facilitar(pecas, a, postas) !== null) err(`lua ${pid}: Facilitar continua depois do fim`);
    }
  }
  for (const p of problems) if (!p.solution && !luaSpecs[p.id]) err(`${p.id}: sem solution em JS e sem versão Lua: nada confere o gabarito`);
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
      if (blocoImitado(spec, d) < 0) {
        err(`lua ${pid}: distrator sem bloco correspondente para testar: ${d.trim()}`);
        continue;
      }
      // é também o programa que o modo Conserte mostra: com o erro tem de falhar, e trocando só aquele bloco volta a ser a solução
      const x = comErro(spec, spec.distractors.indexOf(d));
      if (x.errado !== d || x.blocos.filter((b, i) => b !== spec.blocks[i]).length !== 1) err(`lua ${pid}: o Conserte não tem exatamente um bloco errado em "${d.trim()}"`);
      const sus = suspeitos(spec.blocks.length, x.onde, pid);
      if (!sus.includes(x.onde) || sus.length < 2 || sus.length >= spec.blocks.length || sus.some((i) => i < 0 || i >= spec.blocks.length)) err(`lua ${pid}: suspeitos ${sus} para o bloco ${x.onde}`);
      const bad = [spec.signature, ...x.blocos, "end"].join("\n");
      const rb = runLua(fengari, bad, p.functionName, tests.map((t) => t.args));
      const allOk = !rb.fatal && rb.results!.every((res, i) => res.error === undefined && close(res.value ?? null, p.reference(...structuredClone(tests[i].args)), p.tolerance));
      if (allOk) err(`lua ${pid}: distrator não é pego pelos testes: ${d.trim()}`);
    }
  }
}

// Editor de Lua: checagem de sintaxe (só compila), cores, nomes declarados e sugestões
{
  const fengari = (await import("fengari")).default;
  const { checkSyntax, runLua } = await import("../src/lib/lua-harness.ts");
  const E = await import("../src/lib/lua-editor.ts");
  const ok = (c: boolean, m: string) => c || err(`editor: ${m}`);
  ok(checkSyntax(fengari, "function f(x)\n  return x * 2\nend") === null, "código válido acusou erro");
  const e1 = checkSyntax(fengari, "function f(x)\n  if x > 0 then\n    return x\nend");
  ok(e1?.line === 4 && /'end' expected/.test(e1.msg), `falta de end: ${JSON.stringify(e1)}`);
  ok(E.traduzir(e1!.msg).startsWith("falta 'end' para fechar o 'function' da linha 1"), `tradução: ${E.traduzir(e1!.msg)}`);
  const e2 = checkSyntax(fengari, "local x = \"aberto\nprint(x)");
  ok(e2?.line === 1 && /unfinished string/.test(e2.msg), `string sem fechar: ${JSON.stringify(e2)}`);
  ok(checkSyntax(fengari, "while true do end") === null, "laço infinito só compila, não pode travar nem acusar");
  ok(runLua(fengari, "x = = 1", "f", []).fatal !== undefined, "rodar código quebrado tem de dar erro fatal");

  // a VM não alcança a página: sem rede, sem arquivos e sem JavaScript, mesmo num código colado de outra pessoa
  const { limitarMemoria } = await import("../src/lib/lua-harness.ts");
  const interno = async <T,>(m: Promise<T>) => (await m as unknown as { default: T }).default; // CommonJS lido pelo node: tudo vem no default
  limitarMemoria((await interno(import("fengari/src/lstring.js"))).TString, (await import("fengari/src/lapi.js")).default, 200_000); // um décimo do teto do site, para o teste não demorar
  const roda = (corpo: string) => runLua(fengari, `function f() ${corpo} end`, "f", [[]]).results?.[0];
  for (const x of ["require", "package", "dofile", "loadfile", "debug", "os.execute", "os.getenv", "os.exit", "os.remove", "io.open", "io.popen", "io.lines"])
    ok(roda(`return ${x} == nil`)?.value === true, `a VM do Lua Lab ainda tem ${x}`);
  ok(JSON.stringify(roda(`io.write("a", 1) print("b", 2) return os.time() > 0 and os.clock() >= 0`)) === '{"value":true,"logs":["a1","b\\t2"]}', "print, io.write, os.time ou os.clock pararam de funcionar");
  // texto que dobra sem parar: erro de Lua com mensagem, em vez de gigabytes
  for (const x of ["local s = 'x' while true do s = s .. s end", "local s = 'x' while true do s = s:rep(2) end", "return string.rep('ab', 1e9)"]) {
    const t0 = performance.now();
    const e = roda(x)?.error ?? "";
    ok(/texto grande demais/.test(e) && performance.now() - t0 < 3000, `texto sem fim (${x}) deu "${e}" em ${Math.round(performance.now() - t0)} ms`);
  }
  ok(roda("local ok, m = pcall(function() local s = 'x' while true do s = s .. s end end) return tostring(ok) .. m")?.value === "falsecodigo:1: texto grande demais", "pcall do aluno não pega o erro de texto grande demais");
  // laço sem fim: para no prazo, uma vez só para todos os casos, e diz a linha
  ok(runLua(fengari, "function f()\n  while true do end\nend", "f", [[], [], []], 0.2).fatal === "linha 2: passou de 0.2 segundos. Tem um laço que nunca termina?", "laço sem fim não parou por dentro");
  // e a memória inteira: o que se acumula para com erro de Lua e a linha; o que o programa joga fora não conta
  for (const x of ["t[#t + 1] = { 1, 2 }", "table.insert(t, 1.5)", "t[#t + 1] = ('x'):rep(1e5) .. #t", "t[#t + 1] = function() return t end", "t[t] = {} t = t[t]", "coroutine.wrap(function() while true do t[#t + 1] = 1 end end)()"]) {
    const e = roda(`local t = {} local raiz = t while true do ${x} end`)?.error ?? "";
    ok(/^linha 1: (codigo:1: )?memória cheia/.test(e), `memória sem fim (${x}) deu "${e}"`);
  }
  ok(roda("local ok, m = pcall(function() local t = {} while true do t[#t + 1] = 1 end end) return m")?.value === "codigo:1: memória cheia: tem uma lista que cresce sem parar?", "pcall do aluno não pega o erro de memória");
  ok(roda("local s = 0 for i = 1, 3e5 do local v = { i, 1 } s = s + v[2] end return s")?.value === 3e5, "tabela jogada fora contou como memória cheia");
  ok(roda("local s = '' for i = 1, 5000 do s = s .. 'abcdefghij' end return #s")?.value === 50000, "texto jogado fora contou como memória cheia");
  // variável com o nome de uma função do Lua (table = { 1 }) não tira a resposta de quem a criou
  for (const x of ["table", "string", "math", "utf8", "type", "tostring", "pairs", "ipairs", "select", "pcall", "error", "print", "next"]) {
    const r = runLua(fengari, `${x} = { 1 }\nfunction f(a) return { a / 2, b = "é" } end`, "f", [[5]]);
    ok(JSON.stringify(r) === '{"results":[{"value":{"1":2.5,"b":"é"},"logs":[]}]}', `com ${x} = { 1 }: ${JSON.stringify(r)}`);
  }
  // metade de uma letra com acento não estraga a resposta
  ok(JSON.stringify(roda(`print(("é"):sub(1, 1)) return ("né"):sub(1, 2) .. '"'`)) === '{"value":"n�\\"","logs":["�"]}', `letra cortada ao meio: ${JSON.stringify(roda(`return ("né"):sub(1, 2)`))}`);
  ok(/overflow/.test(roda("local function g(n) return 1 + g(n) end return g(1)")?.error ?? ""), "recursão sem fim não deu erro de pilha");
  // erro ao rodar, em português: a mensagem vem da própria VM, e nenhuma palavra em inglês pode sobrar
  for (const [corpo, quer] of [
    ["local c = {} return c.a.b", "tentou acessar um campo de 'a', que é nil"],
    ["return x.y", "tentou acessar um campo de 'x', que é nil"],
    ["return somar(1)", "tentou chamar 'somar', que é nil, e não uma função"],
    ["local c = {} return 1 + c.P", "tentou fazer conta com 'P', que é nil"],
    ["local t = {} return t * 2", "tentou fazer conta com 't', que é tabela"],
    ["return (nil)()", "tentou chamar um valor que é nil, e não uma função"],
    ['local c = {} return "a" .. c.x', "tentou juntar com .. 'x', que é nil"],
    ["local n return #n", "tentou medir com # 'n', que é nil"],
    ["local n return 1 < n", "tentou comparar número com nil"],
    ["return {} < {}", "tentou comparar dois valores do tipo tabela"],
    ["for _ in ipairs(nil) do end", "tentou acessar um campo de um valor que é nil"],
    ["for _ in pairs(nil) do end", "o for precisa percorrer tabela, e veio nil"],
    ["return math.sqrt()", "argumento 1 de 'sqrt': esperava número, veio nada"],
    ["for i = 1, nil do end", "o fim do for tem de ser número"],
    ["return 1 % 0", "resto de divisão por zero"],
    ["return 1 // 0", "divisão inteira por zero"],
    ["return 1.5 | 1", "o número não é inteiro"],
    ["local t, k = {} t[k] = 1", "a chave da tabela é nil"],
    ["local function g(n) return 1 + g(n) end return g(1)", "pilha cheia: uma função chama a si mesma sem parar"],
    ['error("minha mensagem")', "minha mensagem"],
  ]) {
    const veio = E.traduzir(roda(corpo)?.error ?? "nenhum erro").replace(/^linha \d+: /, "");
    ok(veio === quer, `erro de "${corpo}" ficou "${veio}"`);
  }
  // cores: palavra-chave, número, string, comentário e biblioteca, com o código remontado igual
  const cod = 'local r = math.sqrt(2) -- raiz\nreturn "ok", 1e-3';
  const lin = E.colorir(cod);
  ok(lin.map((l) => l.map((t) => t.s).join("")).join("\n") === cod, "colorir perdeu texto");
  const tipos = lin.flat().filter((t) => t.t !== "txt").map((t) => `${t.t}:${t.s.trim()}`).join(" ");
  ok(tipos === "kw:local lib:math num:2 com:-- raiz kw:return str:\"ok\" num:1e-3", `tokens: ${tipos}`);
  ok(E.colorir("--[[ a\nb ]] x").length === 2 && E.colorir("--[[ a\nb ]] x")[1][0].t === "com", "comentário de várias linhas");
  // nomes e sugestões
  const prog = "function f(L, cargas, w)\n  local soma, mom = 0, 0\n  for _, c in ipairs(cargas) do\n    soma = soma + c.P\n  end\n  local function M(x) return x end\n  ";
  const nomes = E.nomesDoCodigo(prog).sort().join();
  ok(nomes === "L,M,_,c,cargas,f,mom,soma,w,x", `nomes: ${nomes}`);
  const sug = (code: string, campos: string[] = []) => E.sugestoes(code, code.length, campos)?.itens.map((i) => i.nome) ?? null;
  ok(sug("local a = math.sq")?.join() === "sqrt", `math.sq → ${sug("local a = math.sq")}`);
  ok(sug(prog + "so")?.[0] === "soma", `variável local primeiro: ${sug(prog + "so")}`);
  ok(sug(prog + "c.") ?.includes("P") === true && sug(prog + "c.", ["a"])?.includes("a") === true, `campos: ${sug(prog + "c.", ["a"])}`);
  ok(sug("local x = 1 -- ma") === null && sug('print("ma') === null, "sugeriu dentro de comentário ou string");
  ok(sug("ret")?.includes("return") === true, "palavra-chave");
  ok(sug("local y = 1e") === null, "sugeriu no meio de um número");
  // definições no formato do Lua Language Server, geradas dos testes de cada problema
  const { luaSpecs } = await import("../src/content/problems/lua.ts");
  for (const [pid, spec] of Object.entries(luaSpecs)) {
    const p = problems.find((x) => x.id === pid);
    if (!p) continue;
    const defs = E.gerarAnotacoes(spec.signature, [...p.examples, ...p.hidden].map((t) => ({ args: t.args, expected: p.reference(...structuredClone(t.args)) })));
    const params = spec.signature.match(/\(([^)]*)\)/)![1].split(",").map((x) => x.trim()).filter(Boolean);
    ok(params.every((n) => new RegExp(`^---@param ${n} \\S`, "m").test(defs)) && /^---@return \S/m.test(defs), `${pid}: definições sem algum @param ou sem @return`);
    ok(!/\bany\b/.test(defs), `${pid}: tipo "any" nas definições (algum parâmetro sem exemplo?)`);
    const r = runLua(fengari, [defs, spec.signature, ...spec.blocks, "end"].join("\n"), p.functionName, [p.examples[0].args]);
    ok(!r.fatal && r.results![0].error === undefined, `${pid}: definições quebram a solução: ${r.fatal ?? r.results![0].error}`);
    // a solução de referência não pode receber aviso: aviso falso ensina errado
    const solucao = [defs, spec.signature, ...spec.blocks, "end"].join("\n");
    for (const av of E.avisos(solucao)) ok(false, `${pid}: aviso falso na solução de referência em "${solucao.slice(av.inicio, av.fim)}": ${av.msg}`);
  }
  const dEst = E.gerarAnotacoes("function f(L, cargas, w)", [{ args: [6, [{ P: 1, a: 2 }], 0], expected: { RA: 1, RB: 0 } }, { args: [6, [], 1], expected: null }]);
  ok(dEst === "---@class Carga\n---@field P number\n---@field a number\n\n---@class Resultado\n---@field RA number\n---@field RB number\n\n---@param L number\n---@param cargas Carga[]\n---@param w number\n---@return Resultado|nil", `gerarAnotacoes: ${JSON.stringify(dEst)}`);
  const prog2 = "function f(L, cargas, w)\n  for _, c in ipairs(cargas) do\n    local x = c.";
  const s2 = E.sugestoes(prog2, prog2.length, [], false, dEst)?.itens.map((i) => `${i.nome}:${i.detalhe}`).join();
  ok(s2 === "P:number,a:number", `campos pelo tipo do laço: ${s2}`);
  const prog3 = "function f(L, cargas, w)\n  local primeira = cargas[1]\n  return primeira.";
  ok(E.sugestoes(prog3, prog3.length, [], false, dEst)?.itens.map((i) => i.nome).join() === "P,a", "campos de cargas[1]");
  const dic = E.gerarAnotacoes("function m(formula)", [{ args: [{ H: 2, O: 1 }], expected: 18 }, { args: [{ C: 6, H: 12, O: 6 }], expected: 180 }, { args: [{ Na: 1, Cl: 1 }], expected: 58 }]);
  ok(dic.startsWith("---@param formula table<string, number>"), `dicionário: ${dic}`);
  // anotações coloridas por partes (etiqueta, nome, tipo, descrição), sem perder texto
  const anot = "---@class Carga\n---@field nome? string pode faltar\n---@param m table<string, number>|nil\n---@return Carga[]\n-- comum";
  const la = E.colorir(anot);
  ok(la.map((l) => l.map((t) => t.s).join("")).join("\n") === anot, "colorir anotação perdeu texto");
  const ta = la.map((l) => l.filter((t) => t.s.trim()).map((t) => `${t.t}:${t.s}`).join(" ")).join(" / ");
  ok(
    ta === "com:--- tag:@class typ:Carga / com:--- tag:@field txt:nome? typ:string com: pode faltar / com:--- tag:@param txt:m typ:table<string, number>|nil / com:--- tag:@return typ:Carga[] / com:-- comum",
    `tokens da anotação: ${ta}`,
  );
  ok(E.traduzir("[string \"codigo\"]:3: ')' expected (to close '(' at line 2) near 'end'").includes("falta ')' para fechar o '(' da linha 2"), "tradução do parêntese sem fechar");
  // caixa do mouse: o que é cada nome
  const hv = dEst + "\nfunction f(L, cargas, w)\n  local soma = 0\n  for _, c in ipairs(cargas) do\n    soma = soma + c.P * math.sqrt(c.a)\n  end\n  return soma -- fim\nend";
  const em = (alvo: string, d = 0) => E.sobre(hv, hv.lastIndexOf(alvo) + d);
  const t1 = em("cargas)");
  ok(t1?.titulo === "cargas: Carga[]" && t1.texto?.startsWith("parâmetro") === true && t1.campos?.map((c) => c.nome).join() === "P,a", `mouse em cargas: ${JSON.stringify(t1)}`);
  ok(em("c in")?.titulo === "c: Carga", `mouse em c: ${JSON.stringify(em("c in"))}`);
  const t3 = em("P *");
  ok(t3?.titulo === "P: number" && t3.texto === "campo de Carga" && hv.slice(t3.inicio, t3.fim) === "c.P", `mouse em c.P: ${JSON.stringify(t3)}`);
  ok(em("sqrt", 1)?.titulo === "math.sqrt(x)", `mouse em math.sqrt: ${JSON.stringify(em("sqrt", 1))}`);
  ok(em("soma =")?.titulo === "soma: number", `mouse em soma (pelo valor inicial): ${JSON.stringify(em("soma ="))}`);
  ok(em("function f")?.titulo === "function" || em("f(L")?.titulo === "function f(L, cargas, w)", `mouse em f: ${JSON.stringify(em("f(L"))}`);
  ok(em("f(L")?.texto === "devolve Resultado|nil" && em("f(L")?.campos?.map((c) => c.nome).join() === "RA,RB", `retorno de f: ${JSON.stringify(em("f(L"))}`);
  ok(em("@class Carga", 1)?.titulo === "@class" && em("Carga\n")?.titulo === "classe Carga", "mouse na anotação");
  ok(em("for")?.texto?.startsWith("laço") === true, "mouse em palavra-chave");
  ok(em("fim") === null && em("0\n") === null && em(" = 0") === null, "mouse em comentário, número ou espaço tem de dar nada");
  ok(E.sobre("x.y", 2) === null, "nome sem tipo e não declarado tem de dar nada");
  // avisos: cada erro plantado vira o aviso certo, no trecho certo
  const ruim = dEst + "\nfunction f(L, cargas, w)\n  local soma = 0\n  local nada = 1\n  for _, c in ipairs(carga) do\n    soma = soma + c.P\n  end\n  for _, c in ipairs(cargas) do\n    soma = soma + c.p + math.sqrtt(c.a)\n  end\n  total = soma\n  return { RA = soma, Rb = cargas.P }\nend";
  const avs = E.avisos(ruim).map((a) => `${ruim.slice(a.inicio, a.fim)}|${a.msg}`);
  const espera = [
    "nada|nada é criada e nunca usada.",
    "carga|carga não existe aqui. Você quis dizer cargas?",
    "p|Carga não tem o campo p (tem P, a). Você quis dizer P?",
    "sqrtt|math não tem sqrtt. Você quis dizer sqrt?",
    "total|total vira variável global: faltou local?",
    "return|Falta RB na tabela devolvida (Resultado, pelo ---@return).",
    "Rb|Resultado não tem o campo Rb (tem RA, RB). Você quis dizer RB?",
    "P|cargas é uma lista (Carga[]): pegue um item primeiro, cargas[i].P, ou percorra com for.",
  ];
  ok(avs.length === espera.length && espera.every((e) => avs.includes(e)), `avisos plantados: ${JSON.stringify(avs)}`);
  const semRet = E.avisos(dEst + "\nfunction f(L, cargas, w)\n  local function g(x) return x end\n  local y = g(1)\nend");
  ok(semRet.length === 2 && semRet[1].msg === "y é criada e nunca usada." && semRet[0].msg === "f devia devolver Resultado|nil (---@return), mas não tem return.", `função sem return (o return da auxiliar não conta): ${JSON.stringify(semRet)}`);
  ok(E.avisos("local t = { a = 1, b = 2 == 2 }\nprint(t.a, string.format('%d', #t))\nlocal _ = 1").length === 0, "chave de tabela, comparação, biblioteca e _ não podem gerar aviso");
  ok(E.avisos("local table = { 1, 2 }\nprint(table[1])").map((a) => a.msg).join() === "table já é uma biblioteca: use outro nome, senão ela some.", `variável com nome de biblioteca: ${JSON.stringify(E.avisos("local table = { 1, 2 }\nprint(table[1])"))}`);
}

// Cálculo II: respostas dos exercícios recalculadas por conta direta (somas longas, iterações), independente da escrita
{
  const { exercises } = await import("../src/content/exercises.ts");
  const ans = (id: string) => (Object.values(exercises).flat() as { id: string; answer: number; tolerance: number }[]).find((e) => e.id === id);
  const soma = (f: (n: number) => number, a: number, b: number) => { let s = 0; for (let n = a; n <= b; n++) s += f(n); return s; };
  const fat = (n: number): number => (n <= 1 ? 1 : n * fat(n - 1));
  const primeiro = (ok: (n: number) => boolean) => { let n = 1; while (!ok(n)) n++; return n; };
  const N = 1e7;
  let x = 2; const newton = [x]; for (let i = 0; i < 5; i++) newton.push((x = (x + 5 / x) / 2));
  let a = 0; for (let i = 0; i < 200; i++) a = Math.sqrt(12 + a);
  type F2 = (x: number, y: number) => number;
  const H = 1e-4;
  const dx = (f: F2, x: number, y: number) => (f(x + H, y) - f(x - H, y)) / (2 * H);
  const dy = (f: F2, x: number, y: number) => (f(x, y + H) - f(x, y - H)) / (2 * H);
  const dxx = (f: F2, x: number, y: number) => (f(x + H, y) - 2 * f(x, y) + f(x - H, y)) / (H * H);
  const dxy = (f: F2, x: number, y: number) => (f(x + H, y + H) - f(x + H, y - H) - f(x - H, y + H) + f(x - H, y - H)) / (4 * H * H);
  // mínimo numa caixa: varredura grossa e refinamento em volta do melhor ponto
  const minLocal = (f: F2, x0: number, x1: number, y0: number, y1: number) => {
    let best = Infinity, bx = 0, by = 0;
    for (let i = 0; i <= 400; i++) for (let j = 0; j <= 400; j++) { const x = x0 + ((x1 - x0) * i) / 400, y = y0 + ((y1 - y0) * j) / 400, v = f(x, y); if (v < best) { best = v; bx = x; by = y; } }
    let sx = (x1 - x0) / 400, sy = (y1 - y0) / 400;
    for (let k = 0; k < 40; k++, sx /= 2, sy /= 2) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const v = f(bx + i * sx, by + j * sy); if (v < best) { best = v; bx += i * sx; by += j * sy; } }
    return best;
  };
  const fg: F2 = (x, y) => x * x * y + 3 * y * y;
  const fe: F2 = (x, y) => Math.exp(x) * Math.cos(y);
  const contas: Record<string, number> = {
    "ex-seq-1": (3 * N * N - N + 4) / (5 * N * N + 2),
    "ex-seq-2": Math.pow(1 - 2 / N, N),
    "ex-seq-3": N * Math.sin(1 / N),
    "ex-seq-4": 5 * N / (Math.sqrt(N * N + 5 * N) + N),
    "ex-seq-5": Math.pow(N / (N + 1), N),
    "ex-seq-6": newton.findIndex((v) => Math.abs(v - Math.sqrt(5)) < 1e-6) + 1,
    "ex-seq-7": a,
    "ex-ser-1": soma((n) => 5 / 4 ** n, 1, 200),
    "ex-ser-2": soma((n) => 36 / 100 ** n, 1, 8),
    "ex-ser-3": soma((n) => 2 / (n * (n + 2)), 1, 2e6),
    "ex-ser-4": soma((n) => n / 2 ** n, 1, 200),
    "ex-ser-5": soma((k) => ((k + 0.5) / 1e6) * 1e-6, 0, 1e5 - 1), // ∫₁₀^∞ dx/x³ com u = 1/x: ∫₀^0,1 u du
    "ex-ser-6": primeiro((n) => 1 / fat(n + 1) < 1e-4),
    "ex-ser-7": N / (2 * N + 1),
    "ex-tay-1": 4 * N / (N + 1),
    "ex-tay-3": soma((n) => ((-1) ** (n - 1) * 0.1 ** n) / n, 1, 3),
    "ex-tay-4": 4 * soma((n) => (-1) ** n / (2 * n + 1), 0, 2e6),
    "ex-tay-5": soma((k) => (-1) ** k * [1, 5, 10, 10, 5, 1][k] * ((x: number) => x * x * Math.exp(x))((5 - 2 * k) * 0.02), 0, 5) / (0.04 ** 5 * fat(5)), // quinta diferença central de x²eˣ em 0, sobre 5!
    "ex-tay-6": primeiro((n) => 3 / fat(n + 1) < 1e-5),
    "ex-tay-7": soma((i) => { const x = (i + 0.5) / 2e5; return 1 - x * x + x ** 4 / 2; }, 0, 1e5 - 1) / 2e5,
    // Unidade 2: derivadas por diferença finita e extremos por varredura, sem usar as fórmulas da resolução
    "ex-dp-1": dx((x, y) => x ** 3 * y ** 2 - 4 * x * y + y, 1, 2),
    "ex-dp-2": dxx((x, y) => Math.log(x * x + y * y), 1, 2),
    "ex-dp-3": ((t: number) => (t * 2 * t) / (t * t + 4 * t * t))(1e-6),
    "ex-dp-4": ((z: (t: number) => number, t: number) => (z(t + H) - z(t - H)) / (2 * H))((t) => Math.cos(t) ** 2 * Math.sin(t), Math.PI / 4),
    "ex-dp-5": ((z: (x: number) => number) => (z(1 + H) - z(1 - H)) / (2 * H))((x) => Math.sqrt(9 - x * x - 4)),
    "ex-dp-6": (() => { let n = 0; const k = 600; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const x = -3 + (6 * (i + 0.5)) / k, y = -3 + (6 * (j + 0.5)) / k; if (9 - x * x - y * y >= 0) n++; } return (n * 36) / (k * k); })(),
    "ex-dp-7": dxy((x, y) => x ** 3 * y ** 4, 1, 1),
    "ex-gr-1": Math.hypot(dx(fg, 1, 2), dy(fg, 1, 2)),
    "ex-gr-2": ((t: number) => (fg(1 + 0.6 * t, 2 + 0.8 * t) - fg(1 - 0.6 * t, 2 - 0.8 * t)) / (2 * t))(H),
    "ex-gr-3": 5 + dx((x, y) => x * x + y * y, 1, 2) * 0.1 + dy((x, y) => x * x + y * y, 1, 2) * -0.1,
    "ex-gr-4": dx((r, h) => Math.PI * r * r * h, 5, 10) * 0.1 + dy((r, h) => Math.PI * r * r * h, 5, 10) * 0.2,
    "ex-gr-5": ((n: number[]) => (n[0] * 1 + n[1] * 2 + n[2] * 3) / n[2])([1, 2, 3].map((_, k) => { const F = (p: number[]) => p[0] ** 2 + p[1] ** 2 + p[2] ** 2; const a = [1, 2, 3], b = [1, 2, 3]; a[k] += H; b[k] -= H; return (F(a) - F(b)) / (2 * H); })),
    "ex-gr-6": Math.hypot(dx((x, y) => 100 - x * x - 2 * y * y, 2, 1), dy((x, y) => 100 - x * x - 2 * y * y, 2, 1)),
    "ex-ext-1": minLocal((x, y) => x ** 3 - 3 * x + y * y - 4 * y, 0, 3, 0, 4),
    "ex-ext-2": minLocal((x, y) => x ** 4 + y ** 4 - 4 * x * y + 1, -2, 2, -2, 2),
    "ex-ext-3": Math.max(...Array.from({ length: 100000 }, (_, i) => { const t = (2 * Math.PI * i) / 100000; return 8 * Math.cos(t) * Math.sin(t); })),
    "ex-ext-4": minLocal((x, y) => x * y + (2 * (x + y) * 32) / (x * y), 1, 10, 1, 10),
    "ex-ext-5": (() => { let m = -Infinity; for (let i = -400; i <= 400; i++) for (let j = -400; j <= 400; j++) { const x = i / 200, y = j / 200; if (x * x + y * y <= 4) m = Math.max(m, x * x + y * y - 2 * x); } return m; })(),
    "ex-ext-6": 1 + dx(fe, 0, 0) * 0.1 + dy(fe, 0, 0) * 0.2 + 0.5 * (dxx(fe, 0, 0) * 0.01 + 2 * dxy(fe, 0, 0) * 0.02 + dxx((x, y) => fe(y, x), 0, 0) * 0.04),
    "ex-ext-7": minLocal((x, y) => x * x + x * y + y * y - 3 * x, -5, 5, -5, 5),
    // lote da Etapa G (04/12): de novo por conta direta, sem as fórmulas da resolução
    "ex-seq-8": (2 ** 500 + 3 ** 500) ** (1 / 500),
    "ex-seq-9": 1e8 * (1 - Math.cos(2e-4)),
    "ex-seq-10": (() => { let v = 1; for (let i = 0; i < 500; i++) v = (v * v + 6) / 5; return v; })(),
    "ex-seq-11": Math.exp(1e10 * Math.log1p(1e-5) - 1e5),
    "ex-ser-8": soma((n) => (2 ** n + 3 ** n) / 6 ** n, 1, 200),
    "ex-ser-9": ((n: number) => Math.exp(soma((k) => Math.log(k), 1, n + 1) - (n + 1) * Math.log(n + 1) - soma((k) => Math.log(k), 1, n) + n * Math.log(n)))(1e5),
    "ex-ser-10": soma((n) => 1 / n ** 2, 1, 10) + (1 / 11 + 1 / 10) / 2,
    "ex-ser-11": soma((n) => n / fat(n + 1), 1, 60),
    "ex-tay-8": soma((k) => ((-1) ** k * 0.5 ** (2 * k)) / fat(2 * k), 0, 2),
    "ex-tay-9": soma((i) => { const u = ((i + 0.5) / 1e5) ** 2; return u - u ** 3 / 6 + u ** 5 / 120; }, 0, 1e5 - 1) / 1e5,
    "ex-tay-10": soma((n) => (-1) ** (n + 1) / (n * 2 ** n), 1, 200),
    "ex-tay-11": soma((n) => (n + 1) / fat(n), 0, 60),
    "ex-dp-8": (() => { const F = (x: number, z: number) => x * x * z + z ** 3 - 10; return -((F(1 + H, 2) - F(1 - H, 2)) / (F(1, 2 + H) - F(1, 2 - H))); })(),
    "ex-dp-9": ((w: (t: number) => number) => (w(3 + H) - w(3 - H)) / (2 * H))((t) => Math.cos(t) ** 2 + Math.sin(t) ** 2 + t * t),
    "ex-dp-10": dx((L, K) => 2 * L ** 0.6 * K ** 0.4, 32, 243),
    "ex-dp-11": dxx((x) => Math.sqrt(25 - x * x), 3, 0),
    "ex-gr-7": ((f: F2) => (f(2 + 0.6 * H, 0.8 * H) - f(2 - 0.6 * H, -0.8 * H)) / (2 * H))((x, y) => x * Math.exp(y)),
    "ex-gr-8": 5 + dx(Math.hypot, 3, 4) * 0.02 + dy(Math.hypot, 3, 4) * -0.03,
    "ex-gr-9": (() => { const n = [6, 3, 2], d = n[0] * 1 + n[1] * 2 + n[2] * 3; return (d / n[0]) * (d / n[1]) * (d / n[2]) / 6; })(),
    "ex-gr-10": ((R: F2) => Math.abs(dx(R, 300, 600)) * 6 + Math.abs(dy(R, 300, 600)) * 12)((a, b) => 1 / (1 / a + 1 / b)),
    "ex-ext-8": Math.sqrt(minLocal((x, y) => x * x + y * y + ((9 - x - 2 * y) / 2) ** 2, -5, 5, -5, 5)),
    "ex-ext-9": Math.max(...Array.from({ length: 100000 }, (_, i) => { const t = (2 * Math.PI * i) / 100000, x = 5 * Math.cos(t), y = 5 * Math.sin(t); return 4 * x * x - 4 * x * y + y * y; })),
    "ex-ext-10": Math.max(...Array.from({ length: 100000 }, (_, i) => { const t = (2 * Math.PI * i) / 100000; return 1 - Math.cos(t) - Math.sin(t); })),
  };
  for (const [id, v] of Object.entries(contas)) refaz(id, ans(id), v);

  // Etapa G: matérias feitas cumprem a meta por tópico; o nível, quando há, vai de 1 a 5
  const semExercicios = ["cts-2"]; // CTS é argumentativa: a meta dela é quiz e simulação
  for (const s of subjects) for (const t of s.topics) {
    const exs = exercises[`${s.id}/${t.slug}`] ?? [];
    for (const e of exs) if (![1, 2, 3, 4, 5].includes(e.level)) err(`${e.id}: nível ${e.level} fora de 1 a 5`);
    const nq = t.quiz.length, n5 = t.quiz.filter((q) => q.nivel === 5).length;
    if (nq < 12 || nq > 15 || n5 < 2) err(`${s.id}/${t.slug}: quiz com ${nq} questões e ${n5} no nível 5 (meta: 12 a 15, ao menos 2 no nível 5)`);
    if (!semExercicios.includes(s.id) && (exs.length < 10 || exs.length > 15)) err(`${s.id}/${t.slug}: ${exs.length} exercícios (meta: 10 a 15)`);
    if (!t.simulation) err(`${s.id}/${t.slug}: sem simulação`);
    for (const q of t.quiz) if (q.nivel === undefined || ![1, 2, 3, 4, 5].includes(q.nivel)) err(`${q.id}: nível ${q.nivel}, esperado 1 a 5`);
    const faltam = [1, 2, 3, 4, 5].filter((n) => !t.quiz.some((q) => q.nivel === n));
    if (faltam.length) err(`${s.id}/${t.slug}: faltam questões dos níveis ${faltam.join(", ")}`);
    if (t.quiz.some((q, i) => i > 0 && (q.nivel ?? 0) < (t.quiz[i - 1].nivel ?? 0))) err(`${s.id}/${t.slug}: quiz fora da ordem de nível`);
  }

  // as alternativas aparecem na ordem do arquivo: a posição da certa não pode virar pista
  for (const s of subjects) {
    const total = [0, 0, 0, 0];
    for (const t of s.topics) {
      const c = [0, 0, 0, 0];
      for (const q of t.quiz) if (q.kind === "mcq") { c[q.correct]++; total[q.correct]++; }
      const n = c.reduce((a, b) => a + b, 0);
      if (n >= 6 && Math.max(...c) > n / 2) err(`${s.id}/${t.slug}: resposta certa na mesma posição em ${Math.max(...c)} de ${n} questões`);
    }
    const n = total.reduce((a, b) => a + b, 0);
    if (Math.max(...total) > 0.4 * n || Math.min(...total) < 0.1 * n) err(`${s.id}: posições da resposta certa desequilibradas: ${total.join(", ")} de ${n}`);
  }

  // contas das simulações de Cálculo II contra valores conhecidos
  const calc = await import("../src/lib/calculo.ts");
  const seq = (id: string) => calc.sequencias.find((x) => x.id === id)!;
  const serie = (id: string) => calc.series.find((x) => x.id === id)!;
  const fT = (id: string) => calc.funcoesTaylor.find((x) => x.id === id)!;
  const perto = (a: number, b: number, tol: number, o: string) => { if (!(Math.abs(a - b) <= tol)) err(`lib/calculo: ${o}: ${a} ≠ ${b}`); };
  perto(calc.nParaEps(seq("alt"), 0.01) ?? -1, 100, 0, "N de (−1)ⁿ/n com ε = 0,01");
  perto(calc.nParaEps(seq("inv"), 0.001) ?? -1, 1000, 0, "N de 1/n com ε = 0,001");
  perto(calc.somasParciais(serie("harm").termo, 10000)[10000], 9.787606, 1e-6, "H(10 000)");
  perto(calc.somasParciais(serie("quad").termo, 10000)[10000], Math.PI ** 2 / 6 - 1e-4, 1e-8, "Σ 1/n² até 10 000");
  perto(calc.taylor(fT("sen"), 9, 1), Math.sin(1), 3e-7, "P₉ de sen x em 1");
  perto(calc.taylor(fT("exp"), 12, 2), Math.exp(2), 1e-4, "P₁₂ de eˣ em 2");
  perto(calc.taylor(fT("ln"), 3, 0.1), 0.1 - 0.005 + 0.001 / 3, 1e-12, "P₃ de ln(1 + x) em 0,1");
  if (Math.abs(calc.taylor(fT("inv"), 20, 1.5) - 1 / 3.25) < Math.abs(calc.taylor(fT("inv"), 10, 1.5) - 1 / 3.25)) err("lib/calculo: 1/(1 + x²) deveria piorar com o grau em x = 1,5");
  for (const c of [...calc.campos, ...calc.lagranges]) for (const [x, y] of [[0.7, -1.3], [1.1, 0.4]]) {
    perto(c.fx(x, y), dx(c.f, x, y), 1e-6, `${c.nome}: f_x`);
    perto(c.fy(x, y), dy(c.f, x, y), 1e-6, `${c.nome}: f_y`);
  }
  perto(calc.lagranges[0].f(1, 2), 5, 0, "x + 2y em (1, 2)");
  // teia: cada recorrência vai para o ponto fixo que a simulação anuncia, e ele é mesmo fixo (g(L) = L)
  const rc = (id: string) => calc.recorrencias.find((x) => x.id === id)!;
  for (const [id, r] of [["raiz", 0], ["frac", 0], ["cos", 0], ["log", 2.8], ["log", 0.8]] as const) {
    const L = rc(id).L(r)!;
    perto(rc(id).g(L, r), L, 1e-12, `${id}: g(L) = L`);
    perto(calc.iterar(rc(id), r, 200).at(-1)!, L, 1e-9, `${id} (r = ${r}) converge para L`);
  }
  perto(rc("frac").L(0)!, 2.4142, 5e-5, "2 + 1/aₙ vai a 1 + √2 (questão de sequências)");
  const lg = calc.iterar(rc("log"), 3.2, 400);
  if (rc("log").L(3.2) !== null || Math.abs(lg[399] - lg[398]) < 0.1 || Math.abs(lg[399] - lg[397]) > 1e-9) err("lib/calculo: logística com r = 3,2 deveria oscilar entre dois valores");
  // teste da integral: ∫₁^{N+1} ≤ S_N ≤ 1 + ∫₁^N
  for (const p of [0.5, 1, 1.5, 2, 3]) for (const N of [1, 10, 500]) {
    const S = calc.somaP(p, N);
    if (!(calc.integralP(p, 1, N + 1) <= S + 1e-12 && S <= 1 + calc.integralP(p, 1, N) + 1e-12)) err(`lib/calculo: teste da integral falha em p = ${p}, N = ${N}`);
  }
  perto(calc.integralP(1, 1, Math.E), 1, 1e-12, "∫₁ᵉ 1/x");
  perto(calc.integralP(2, 1, 1e12), 1, 1e-11, "∫₁^∞ 1/x²");
  // séries de potências: somas parciais encostam na fórmula fechada; extremos conforme a teoria
  const sp = (id: string) => calc.seriesPotencia.find((x) => x.id === id)!;
  for (const s of calc.seriesPotencia) if (s.soma) for (const x of [-0.9 * s.R, 0.5 * s.R]) perto(calc.somasPotencia(s, x, 2000)[2000], s.soma(x), 1e-6, `${s.nome} em x = ${x}`);
  perto(calc.somasPotencia(sp("log"), -1, 200000)[200000], -Math.LN2, 1e-5, "Σ xⁿ/n em x = −1 soma −ln 2");
  if (calc.convergeEm(sp("geo"), 1) || calc.convergeEm(sp("geo"), -1) || !calc.convergeEm(sp("log"), -1) || calc.convergeEm(sp("log"), 1) || !calc.convergeEm(sp("quad"), 1) || !calc.convergeEm(sp("log2"), -2) || calc.convergeEm(sp("log2"), 2.1)) err("lib/calculo: extremos das séries de potências");
  // linearização: em x² + y² o erro é exatamente a distância ao quadrado; o caso do plano tangente do quiz dá 4,8
  const parab = calc.campos.find((c) => c.id === "parab")!;
  perto(calc.linear(parab, 1, 2, 1.1, 1.9), 4.8, 1e-12, "L(1,1; 1,9) de x² + y² em (1, 2)");
  perto(parab.f(1.3, 1.6) - calc.linear(parab, 1, 2, 1.3, 1.6), 0.3 ** 2 + 0.4 ** 2, 1e-12, "erro da linearização de x² + y²");
  // forma quadrática: D = 4ac − b² e a classificação do teste da segunda derivada
  const cl = (a: number, b: number, c: number) => calc.classifica(a, b, c).tipo;
  if (cl(1, 0, 1) !== "mínimo" || cl(-1, 1, -1) !== "máximo" || cl(1, 0, -1) !== "sela" || cl(1, 4, 1.5) !== "sela" || cl(1, 2, 1) !== "inconclusivo") err("lib/calculo: classificação de ax² + bxy + cy²");
  // questões numéricas novas de Cálculo II, refeitas pela conta
  const quizCalc = subjects.find((s) => s.id === "calculo-2")!.topics.flatMap((t) => t.quiz);
  const T21: F2 = (x, y) => 100 - x * x - 2 * y * y, cil: F2 = (r, h) => Math.PI * r * r * h;
  /** gradiente de uma função de três variáveis, por diferença finita */
  const grad3 = (f: (p: number[]) => number, p: number[]) => p.map((_, k) => { const a = [...p], b = [...p]; a[k] += H; b[k] -= H; return (f(a) - f(b)) / (2 * H); });
  const [n1, n2] = [(p: number[]) => p[0] ** 2 + p[1] ** 2 + p[2] ** 2, (p: number[]) => p[0] ** 2 + p[1] ** 2 - p[2]].map((f) => grad3(f, [2, 1, 2]));
  const contaQ: Record<string, number> = {
    "gradiente-e-plano-tangente-q3": Math.hypot(dx(T21, 2, 1), dy(T21, 2, 1)), "gradiente-e-plano-tangente-q7": dx(cil, 5, 10) * 0.1 + dy(cil, 5, 10) * 0.2,
    "gradiente-e-plano-tangente-q10": ((w: (t: number) => number) => (w(H) - w(-H)) / (2 * H))((t) => { const u = t / Math.sqrt(3); return (1 + u) * (2 + u) * (3 + u); }),
    "gradiente-e-plano-tangente-q12": n1.reduce((s, c, k) => s + c * n2[k], 0) / (Math.hypot(...n1) * Math.hypot(...n2)),
    "extremos-e-lagrange-q12": -minLocal((a, b) => -8 * (2 * Math.sin(a) * Math.cos(b)) * (3 * Math.sin(a) * Math.sin(b)) * Math.cos(a), 0, Math.PI / 2, 0, Math.PI / 2),
    "sequencias-q3": (1 + 3 / 1e8) ** 1e8, "sequencias-q12": calc.iterar(rc("frac"), 0, 200).at(-1)!, "sequencias-q13": Math.exp(soma((k) => Math.log(k / 1e6), 1, 1e6) / 1e6),
    "series-de-potencia-e-taylor-q7": calc.taylor(fT("sen"), 3, 0.2),
    "derivadas-parciais-q15": 2 * Math.PI * 5 * 10 * 0.2 + Math.PI * 25 * -0.5,
    "extremos-e-lagrange-q15": minLocal((x, y) => x * x + y * y + (6 - x - y) ** 2, -10, 10, -10, 10),
    "sequencias-q14": (2 ** 400 + 3 ** 400) ** (1 / 400),
    "sequencias-q15": (1e7 / (1e7 + 1)) ** 1e7,
    "series-e-testes-q14": 1 + calc.integralP(2, 1, 1e15),
    "series-e-testes-q15": Array.from({ length: 1000 }, (_, i) => i + 1).find((N) => 1 / N <= 0.01)!,
    "series-de-potencia-e-taylor-q14": calc.taylor(fT("exp"), 30, 2),
    "series-de-potencia-e-taylor-q15": calc.somasPotencia({ ...calc.seriesPotencia[0], termo: (n, x) => n * x ** n }, 0.5, 200)[200],
  };
  for (const [id, v] of Object.entries(contaQ)) refaz(id, quizCalc.flatMap((q) => (q.kind === "num" && q.id === id ? [q] : []))[0], v);
}

// Leitura antes da prática: contagem de palavras, fórmula mais lenta que texto, e todo tópico entre 1 e 20 minutos
{
  const L = await import("../src/lib/leitura.ts");
  const ok = (cond: boolean, msg: string) => cond || err(`lib/leitura: ${msg}`);
  ok(L.palavras("A **soma** de duas parcelas, em `código`.") === 7, `palavras de texto: ${L.palavras("A **soma** de duas parcelas, em `código`.")}`);
  ok(L.palavras("seja $x$ e $$\\int_0^1 x^2\\,dx = \\frac{1}{3}$$") === 2 + 1 + 3, `fórmulas: ${L.palavras("seja $x$ e $$\\int_0^1 x^2\\,dx = \\frac{1}{3}$$")}`);
  ok(L.relogio(0) === "0:00" && L.relogio(605) === "10:05", "relógio m:ss");
  for (const s of subjects) for (const t of s.topics) {
    const seg = L.tempoLeitura(t);
    ok(seg % 30 === 0 && seg >= 60 && seg <= 20 * 60, `${s.id}/${t.slug}: ${seg} s de leitura (esperado de 1 a 20 min, em passos de 30 s)`);
  }
}

// Rascunho: zoom e pinça mantêm o ponto sob o cursor; traço com pedaços todos no mesmo sentido; borracha e histórico
{
  const Q = await import("../src/lib/rascunho.ts");
  const ok = (cond: boolean, msg: string) => cond || err(`lib/rascunho: ${msg}`);
  const v = { x: 30, y: -20, z: 1.5 };
  const w = Q.paraMundo(v, 200, 140);
  const v2 = Q.zoomEm(v, 2, 200, 140);
  const w2 = Q.paraMundo(v2, 200, 140);
  ok(Math.abs(w[0] - w2[0]) < 1e-9 && Math.abs(w[1] - w2[1]) < 1e-9 && v2.z === 3, "zoom deveria manter o ponto sob o cursor");
  ok(Q.zoomEm(v, 100, 0, 0).z === Q.ZMAX && Q.zoomEm(v, 1e-3, 0, 0).z === Q.ZMIN, "zoom deveria respeitar os limites");
  const p = Q.pinca(v, [100, 100], 50, [160, 120], 100);
  const a = Q.paraMundo(v, 100, 100), b = Q.paraMundo(p, 160, 120);
  ok(p.z === 3 && Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9, "pinça deveria levar o ponto entre os dedos junto com eles");
  const zig: [number, number, number][] = [[0, 0, 0.2], [10, 0, 1], [10, 10, 0.5], [0, 5, 0.7], [-3, -8, 0]];
  ok(Q.quadsDoTraco(zig, 4).every((q) => Q.area(q) > 0), "quadriláteros do traço deveriam ter todos área positiva (o mesmo sentido dos círculos)");
  ok(Math.abs(Q.larguraNa(4, 1) - 4) < 1e-12 && Math.abs(Q.larguraNa(4, 0) - 1.4) < 1e-12, "largura com pressão: 35 % a 100 %");
  const traco = { id: 1, tipo: "caneta" as const, cor: "tinta" as const, largura: 2, pts: zig };
  const ret = { id: 2, tipo: "retangulo" as const, cor: "azul" as const, largura: 2, a: [0, 0] as [number, number], b: [40, 20] as [number, number] };
  ok(Q.encosta(traco, 5, 1, 1) && !Q.encosta(traco, 50, 50, 5), "borracha no traço");
  ok(Q.encosta(ret, 40, 10, 2) && !Q.encosta(ret, 20, 10, 2), "borracha no retângulo: a borda apaga, o miolo vazio não");
  const c = Q.caixa([traco, ret])!;
  ok(c.x0 <= -3 && c.x1 >= 40 && c.y0 <= -8 && c.y1 >= 20, "caixa deveria conter todos os elementos");
  let h = Q.historiaVazia();
  h = Q.fazer(h, [traco]);
  h = Q.fazer(h, [traco, ret]);
  h = Q.desfazer(h);
  ok(h.atual.length === 1 && h.depois.length === 1, "desfazer");
  h = Q.refazer(h);
  ok(h.atual.length === 2 && h.depois.length === 0, "refazer");
  h = Q.fazer(Q.desfazer(h), []);
  ok(h.depois.length === 0 && h.antes.length === 2, "fazer algo novo depois de desfazer descarta o refazer");
}

// CTS II: os modelos das simulações dizem o que o "preveja" de cada uma promete, e as questões numéricas batem com eles
{
  const C = await import("../src/lib/cts.ts");
  const ok = (cond: boolean, msg: string) => cond || err(`lib/cts: ${msg}`);
  const iguais = { renda: 1, vida: 1, escola: 1, voz: 1 };
  ok(C.ranking(iguais)[0].r.id === "B", "com pesos iguais a região B deveria ficar em 1º (é a resposta do preveja)");
  ok(C.ranking({ renda: 1, vida: 0, escola: 0, voz: 0 })[0].r.id === "A", "só com renda a região A deveria ficar em 1º");
  ok(C.regioes.every((r) => r.renda <= C.regioes.find((x) => x.id === "A")!.renda), "A deveria ser a região mais rica");
  for (const r of C.regioes) for (const v of Object.values(C.normalizar(r))) ok(v >= 0 && v <= 1, `${r.id}: dimensão normalizada fora de [0, 1]`);
  for (const [s, x] of [[0.02, 0], [0.2, 0.3], [0.6, 0.6]]) {
    const a = C.agenda(s, x);
    ok(Math.abs(a.c + a.g + a.e + a.s - 1) < 1e-12, `agenda(${s}, ${x}): os pesos não somam 1`);
    ok(Math.abs(a.social - (s + a.c * x)) < 1e-12, `agenda(${s}, ${x}): fatia social ≠ s + c·x`);
  }
  ok(C.agenda(0.02, 0).social === 0.02, "o ponto de partida do texto é s.S = 2 %");
  const r = C.acuracia(0.1, 0.1);
  ok(Math.abs(r.anunciada - 0.9676) < 1e-9 && r.e2 > 0.2 && r.e1 === 0.01, `caso do preveja de acurácia: anunciada ${r.anunciada}, e2 ${r.e2}`);
  ok(C.acuracia(0.1, 0.5).anunciada < r.anunciada && C.acuracia(0.1, 0.5).e2 === r.e2, "mudar só a base de teste deveria mudar o número anunciado e não o erro do grupo");
  ok(C.acuracia(0.5, 0.5).e1 === C.acuracia(0.5, 0.5).e2, "com treino meio a meio os erros deveriam se igualar");
  const p = C.substituta(0.6);
  ok(Math.abs(p.a - 0.34) < 1e-12 && Math.abs(p.b - 0.16) < 1e-12, `substituta(0,6): ${p.a} e ${p.b} (o preveja diz 34 % e 16 %)`);
  ok(C.substituta(0).a === C.substituta(0).b, "sem segregação as aprovações deveriam ser iguais");
  const k1 = C.ciclo(0.55, 1, 30), k15 = C.ciclo(0.55, 1.5, 30);
  ok(k1.every((v) => Math.abs(v - 0.55) < 1e-12), "com k = 1 a divisão deveria ficar congelada no valor inicial");
  ok(k15.every((v, i) => i === 0 || v > k15[i - 1]) && k15[30] > 0.7, "com k = 1,5 a divisão deveria crescer a cada rodada");
  ok(Math.abs(C.planetas(0, 5) - 1) < 1e-12 && C.planetas(1, 5) > 2.5 && C.planetas(0.5, 5) < C.planetas(1, 5), "planetas: hoje = 1 Terra, e cresce com a adoção");
  ok(C.melhorGeracao(5).g === 1 && C.melhorGeracao(1000).g === 4, "escala: a mais antiga deveria ganhar em 5 un./semana e o estado da arte em 1000");
  ok(C.custoUnitario(C.geracoes[3], 5) / C.custoUnitario(C.geracoes[0], 5) > 9, "escala: em 5 un./semana o estado da arte deveria custar cerca de dez vezes mais (o texto da simulação diz isso)");
  for (let q = 1; q < 1000; q++) ok(C.melhorGeracao(q + 1).g >= C.melhorGeracao(q).g, `escala: a melhor geração deveria só subir com o volume (q = ${q})`);
  // questões numéricas do quiz, recalculadas pelo modelo
  const quiz = subjects.find((s) => s.id === "cts-2")!.topics.flatMap((t) => t.quiz);
  const num = (id: string) => { const q = quiz.find((x) => x.id === id); return q && q.kind === "num" ? q : undefined; };
  const q10 = num("modulacao-algoritmica-q10"), q13 = num("modulacao-algoritmica-q13");
  ok(!!q10 && Math.abs(q10.answer - 100 * C.acuraciaMedia(0.1, 0.01, 0.23)) <= q10.tolerance * q10.answer, "modulacao-algoritmica-q10: resposta ≠ modelo");
  ok(!!q13 && Math.abs(q13.answer - 100 * C.aprovacao(0.2, 0.4, 0.1)) <= q13.tolerance * q13.answer, "modulacao-algoritmica-q13: resposta ≠ modelo");
  ok(!!q13 && Math.abs(100 * C.substituta(0.6).b - q13.answer) < 1e-9, "modulacao-algoritmica-q13 deveria ser o mesmo caso da simulação (segregação 60 %)");
}

// Química, lote do zero ao ultra difícil: questões numéricas e exercícios novos refeitos por outro caminho
// (bisseção no lugar da fórmula, contagem de níveis, balanço conferido átomo a átomo), para uma resposta errada não passar
{
  const { exercises } = await import("../src/content/exercises.ts");
  const exs = Object.values(exercises).flat();
  const qs = subjects.find((s) => s.id === "quimica")!.topics.flatMap((t) => t.quiz);
  const R = 0.082057, RJ = 8.314, NA = 6.022e23, F = 96500;
  /** raiz de f em [a, b], com f crescente ou decrescente */
  const raiz = (f: (x: number) => number, a: number, b: number) => { const s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (Math.sign(f(m)) === s) a = m; else b = m; } return (a + b) / 2; };
  const pH = (h: number) => -Math.log10(h);
  // número de linhas de emissão a partir de n: conta os pares de níveis
  const linhas = (n: number) => { let k = 0; for (let i = 1; i <= n; i++) for (let j = i + 1; j <= n; j++) k++; return k; };
  const nivelH = Math.round(Math.sqrt(13.6 / (13.6 - 12.75)));
  const slater = (Z: number, mesmo: number, abaixo: number, dentro: number) => Z - 0.35 * mesmo - 0.85 * abaixo - dentro;
  const eHe = 2 * -13.6 * (2 - 0.3) ** 2, eHeMais = -13.6 * 4;
  // volume por átomo com raio 1, montando a célula: aresta pelo contato, átomos por célula
  const ccc = (4 / Math.sqrt(3)) ** 3 / 2, cfc = (4 / Math.SQRT2) ** 3 / 4;
  const vao = 127 * (4 / Math.SQRT2 / 2 - 1);
  const nh3 = Math.min(28 / 28.014, 3 / 2.016 / 3) * 2 * 17.031 * 0.4;
  const mistura = raiz((m) => m - (m / 168.012) * 105.988 - 0.73, 0, 5); // a queda de massa é o NaHCO3 menos o Na2CO3 que ele deixa
  const comb = (() => { const c = 0.2998 / 44.009, h = (2 * 0.0819) / 18.015, o = (0.2 - c * 12.011 - h * 1.008) / 15.999; for (let k = 1; k < 9; k++) if ([c, h, o].every((v) => Math.abs((k * v) / c - Math.round((k * v) / c)) < 0.03)) return Math.round((k * h) / c); return NaN; })();
  const bulbos = raiz((P) => P / 600 + P / 300 - 2 / 300, 0, 5);
  const boyle = raiz((T) => 0.03913 - 1.39 / (R * T), 50, 5000);
  const alfa = raiz((a) => (((2 * a) / (1 + a)) ** 2 / ((1 - a) / (1 + a))) - 0.113, 0, 0.999);
  const h2s = raiz((x) => (0.5 + x) * x - 0.108, 0, 1);
  const cn = raiz((x) => (x * x) / (0.1 - x) - 1e-14 / 4.9e-10, 0, 0.0999);
  const so4 = raiz((x) => ((0.01 + x) * x) / (0.01 - x) - 1.2e-2, 0, 0.00999);
  const tampao = raiz((h) => (h * (0.01 / 0.15 + h)) / (0.01 / 0.15 - h) - 1.8e-5, 0, 0.01); // exato, com o H⁺ na conta
  const nh4 = raiz((x) => (x * x) / (0.1 - x) - 1e-14 / 1.8e-5, 0, 0.0999);
  const xHI = raiz((x) => (0.5 - 2 * x) ** 2 / x ** 2 - 50.5, 1e-6, 0.2499);
  const yHI = raiz((y) => (0.5 - 2 * xHI + 2 * y) ** 2 / ((xHI + 0.1 - y) * (xHI - y)) - 50.5, 0, xHI - 1e-9);
  // equações redox: conta átomos e carga dos dois lados e soma os coeficientes
  type Esp = [number, Record<string, number>, number];
  const fecha = (id: string, esq: Esp[], dir: Esp[]) => {
    const soma = (l: Esp[], k: string) => l.reduce((t, [c, at]) => t + c * (at[k] ?? 0), 0), carga = (l: Esp[]) => l.reduce((t, [c, , q]) => t + c * q, 0);
    const els = new Set([...esq, ...dir].flatMap(([, at]) => Object.keys(at)));
    for (const e of els) if (soma(esq, e) !== soma(dir, e)) err(`${id}: ${e} não fecha`);
    if (carga(esq) !== carga(dir)) err(`${id}: carga não fecha`);
    return [...esq, ...dir].reduce((t, [c]) => t + c, 0);
  };
  const agua: Record<string, number> = { H: 2, O: 1 };
  const contas: Record<string, number> = {
    "estrutura-atomica-q9": linhas(nivelH), "estrutura-atomica-q11": slater(19, 0, 8, 10), "estrutura-atomica-q13": eHeMais - eHe,
    "ex-atom-9": slater(17, 6, 8, 2), "ex-atom-10": 2 * 7, "ex-atom-11": Array.from({ length: 20 }, (_, i) => i + 5).find((n) => Math.abs(4 * (1 / 16 - 1 / n ** 2) - 5 / 36) < 1e-9)!,
    "ligacoes-quimicas-q8": 6 - 2 - 3, "ligacoes-quimicas-q10": 945 + 3 * 436 - 6 * 391, "ligacoes-quimicas-q14": 107 + 496 + 121 - 349 + 411,
    "ex-lig-8": 4 / 3, "ex-lig-9": (100 * 0.112 * 3.336e-30) / (1.602e-19 * 112.8e-12), "ex-lig-10": 602 + 148 + 738 + 1451 + 249 + 603,
    "orbital-molecular-q9": (8 - 3) / 2, "orbital-molecular-q12": (8 - 2) / 2, "ex-om-9": 1, "ex-om-10": (6.626e-34 * 2.998e8 * NA * 1e9) / 432000,
    "solidos-liquidos-q11": (4 * 58.44) / (NA * 5.64e-8 ** 3), "solidos-liquidos-q13": ((0.6 * 3170 * 30) / (RJ * 298.15)) * 18.02, "solidos-liquidos-q14": 100 * (1 - cfc / ccc), "solidos-liquidos-q15": vao,
    "ex-sl-10": 168.36 / (NA * ((2 * 355e-10) / Math.sqrt(3)) ** 3), "ex-sl-11": 100 * (1 - (2.697 * NA * 4.0495e-8 ** 3) / (4 * 26.982)),
    "estequiometria-q8": Math.round(1.8 / 18.015 / (3.2 / 159.61)), "estequiometria-q10": (25 * 0.1) / 20, "estequiometria-q11": nh3, "estequiometria-q12": 700 * ((2 * 55.845) / (2 * 55.845 + 3 * 15.999)) * 0.9,
    "estequiometria-q13": (100 * mistura) / 5, "estequiometria-q14": comb,
    "ex-esteq-10": ((25 - 9) / 2) * 0.10009 * 100, "ex-esteq-11": 50 * raiz((m) => m / 24.305 + (1.5 * (2 - m)) / 26.982 - 0.1, 0, 2),
    "gases-ideais-q8": ((1000 * (750 - 23.8)) / 760) * 0.245 / (R * 298.15), "gases-ideais-q10": raiz((M) => Math.sqrt(32 / M) - 0.707, 10, 500), "gases-ideais-q11": 75000 / ((28.96 - 4.003) * (101325 / (RJ * 298.15))),
    "gases-ideais-q12": bulbos, "gases-ideais-q13": boyle, "ex-gas-9": 3 / 9, "ex-gas-10": 100 * raiz((a) => 92.01 / (1 + a) - 2.2 * R * 333.15, 0, 1),
    "equilibrio-quimico-q9": (4e-31 * 2e12) / 1e-19, "equilibrio-quimico-q10": 100 * alfa, "equilibrio-quimico-q12": 0.5 + 2 * h2s, "ex-eq-11": (200 * xHI) / 0.5, "ex-eq-12": 0.5 - 2 * xHI + 2 * yHI,
    "equilibrio-acido-base-q11": pH((50 * 0.1 - 30 * 0.15) / 80), "equilibrio-acido-base-q12": 14 - pH(cn), "equilibrio-acido-base-q13": pH(tampao), "equilibrio-acido-base-q14": pH(0.01 + so4),
    "ex-ab-12": pH(nh4), "ex-ab-13": pH((1.8e-5 * 0.12) / 0.08),
    "eletroquimica-1-q10": (2 - 6) / 2,
    "eletroquimica-1-q11": fecha("eletroquimica-1-q11", [[2, { Mn: 1, O: 4 }, -1], [5, { H: 2, O: 2 }, 0], [6, { H: 1 }, 1]], [[2, { Mn: 1 }, 2], [5, { O: 2 }, 0], [8, agua, 0]]),
    "eletroquimica-1-q13": fecha("eletroquimica-1-q13", [[8, { Al: 1 }, 0], [3, { N: 1, O: 3 }, -1], [5, { O: 1, H: 1 }, -1], [18, agua, 0]], [[8, { Al: 1, O: 4, H: 4 }, -1], [3, { N: 1, H: 3 }, 0]]) - 40,
    "eletroquimica-1-q14": 100 * 0.025 * 0.02 * 5 * 55.845,
    "ex-e1-11": fecha("ex-e1-11", [[3, { C: 2, H: 6, O: 1 }, 0], [2, { Cr: 2, O: 7 }, -2], [16, { H: 1 }, 1]], [[3, { C: 2, H: 4, O: 2 }, 0], [4, { Cr: 1 }, 3], [11, agua, 0]]),
    "ex-e1-12": ((0.0179 * 0.02 * 2.5) / 0.01) * 10 * 0.5 * 22.41,
    "eletroquimica-2-q11": (2.16 / 107.87 / 2) * 63.55, "eletroquimica-2-q12": -(0.0592 / 2) * Math.log10(0.01), "eletroquimica-2-q14": (-F * 0.77 + 2 * F * 0.44) / (-3 * F), "eletroquimica-2-q15": (0.8 - 0.22) / 0.0592,
    "ex-e2-14": raiz((x) => 0.34 - (0.0592 / 2) * Math.log10((10 ** -x) ** 2) - 0.518, 0, 14),
  };
  for (const [id, v] of Object.entries(contas)) {
    const q = qs.find((x) => x.id === id), e = exs.find((x) => x.id === id);
    refaz(id, q?.kind === "num" ? q : e, v, 0.6);
  }
  for (const q of qs) if (q.kind === "num" && (q.nivel ?? 0) >= 4 && !(q.id in contas)) err(`${q.id}: questão difícil sem conta refeita`);
}

// Estática, lote do zero ao ultra difícil: áreas e inércias por malha de pontos, forças por sistema linear e mínimos por busca,
// sem repetir a fórmula da resolução
{
  const { exercises } = await import("../src/content/exercises.ts");
  const exs = Object.values(exercises).flat();
  const qs = subjects.find((s) => s.id === "estatica")!.topics.flatMap((t) => t.quiz);
  const g = (d: number) => (d * Math.PI) / 180;
  const raiz = (f: (x: number) => number, a: number, b: number, voltas = 100) => { const s = Math.sign(f(a)); for (let i = 0; i < voltas; i++) { const m = (a + b) / 2; if (Math.sign(f(m)) === s) a = m; else b = m; } return (a + b) / 2; };
  const menor = (f: (x: number) => number, a: number, b: number) => { for (let i = 0; i < 200; i++) { const p = a + (b - a) / 3, q = b - (b - a) / 3; if (f(p) < f(q)) b = q; else a = p; } return (a + b) / 2; };
  /** resolve A·x = b por eliminação */
  const sis = (A: number[][], b: number[]) => { const n = b.length, M = A.map((l, i) => [...l, b[i]]); for (let i = 0; i < n; i++) { const p = M.slice(i).reduce((k, l, j) => (Math.abs(l[i]) > Math.abs(M[k][i]) ? i + j : k), i); [M[i], M[p]] = [M[p], M[i]]; for (let r = 0; r < n; r++) if (r !== i) { const f = M[r][i] / M[i][i]; for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c]; } } return M.map((l, i) => l[n] / l[i]); };
  const uni = (v: number[]) => { const m = Math.hypot(...v); return v.map((c) => c / m); };
  const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
  const cruz = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /** área, centroide e inércias centroidais por malha n × n */
  const malha = (dentro: (x: number, y: number) => boolean, x0: number, x1: number, y0: number, y1: number, n = 700) => {
    let A = 0, sx = 0, sy = 0, xx = 0, yy = 0, xy = 0; const dx = (x1 - x0) / n, dy = (y1 - y0) / n;
    for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * dx; for (let j = 0; j < n; j++) { const y = y0 + (j + 0.5) * dy; if (dentro(x, y)) { A++; sx += x; sy += y; xx += x * x; yy += y * y; xy += x * y; } } }
    const da = dx * dy, xc = sx / A, yc = sy / A;
    return { A: A * da, xc, yc, Ix: (yy - A * yc * yc) * da + (A * da * dy * dy) / 12, Iy: (xx - A * xc * xc) * da + (A * da * dx * dx) / 12, Ixy: (xy - A * xc * yc) * da };
  };
  /** centroide da região entre duas curvas, por Simpson fino */
  const entre = (f: (x: number) => number, h: (x: number) => number, a: number, b: number, n = 4000) => {
    const S = (k: (x: number) => number) => { let s = k(a) + k(b); const d = (b - a) / n; for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * k(a + i * d); return (s * d) / 3; };
    const A = S((x) => f(x) - h(x));
    return { A, xc: S((x) => x * (f(x) - h(x))) / A, yc: S((x) => (f(x) ** 2 - h(x) ** 2) / 2) / A };
  };
  const zero = () => 0;
  const z = malha((x, y) => (Math.abs(x) < 1 && Math.abs(y) < 5) || (x > 1 && y > 3) || (x < -1 && y < -3), -7, 7, -5, 5, 700);
  const giro = (Ix: number, Iy: number, Ixy: number, th: number) => ({ u: (Ix + Iy) / 2 + ((Ix - Iy) / 2) * Math.cos(2 * th) - Ixy * Math.sin(2 * th), uv: ((Ix - Iy) / 2) * Math.sin(2 * th) + Ixy * Math.cos(2 * th) });
  const maior = (Ix: number, Iy: number, Ixy: number) => Math.max(...Array.from({ length: 7200 }, (_, i) => giro(Ix, Iy, Ixy, (i * Math.PI) / 7200).u));
  const cabos = sis([[2 / 3, -2 / 3, 0], [-1 / 3, -1 / 3, 3 / 5], [2 / 3, 2 / 3, 4 / 5]], [0, 0, 1000]);
  const roldana = (() => { // acha onde a roldana para: o ponto mais baixo da elipse com focos nos ganchos
    const y = (x: number) => raiz((v) => Math.hypot(x, v) + Math.hypot(6 - x, 2 - v) - 10, 0.99, -20);
    const x = menor(y, 0.3, 5.7), v = y(x), e = [uni([-x, -v]), uni([6 - x, 2 - v])];
    return 400 / (e[0][1] + e[1][1]);
  })();
  const M = cruz([2, 0, 3], [10, 20, -5]);
  const momento = (x: number) => 10 * x - x * x - (x > 2 ? 6 * (x - 2) : 0);
  const lado = raiz((a) => { const t = malha((x, y) => !(x > 20 - a && y > 20 - a), 0, 20, 0, 20, 500); return t.xc - (20 - a); }, 5, 19, 14);
  const contas: Record<string, number> = {
    "vetores-forca-q8": Math.hypot(300 + 500 * Math.cos(g(60)), 500 * Math.sin(g(60))), "vetores-forca-q9": Math.hypot(900 - 400 * Math.cos(g(20)), -400 * Math.sin(g(20))),
    "vetores-forca-q11": Math.min(...Array.from({ length: 1799 }, (_, i) => (500 * Math.sin(g(30))) / Math.sin(g((i + 1) / 10)))),
    "vetores-forca-q12": Math.hypot(...cruz([40, 60, 120], uni([1, 2, 2]))),
    "ex-vet-1": 250 * Math.cos(g(210)), "momento-q1": Math.hypot(...cruz([0.25, 0, 0], [80 * Math.cos(g(60)), 80 * Math.sin(g(60)), 0])), "ex-mom-2": Math.hypot(...cruz([0.4, 0, 0], [150 * Math.cos(g(60)), 150 * Math.sin(g(60)), 0])),
    "ex-vet-2": Math.hypot(600 * Math.cos(g(30)) + 400 * Math.cos(g(150)), 600 * Math.sin(g(30)) + 400 * Math.sin(g(150))), "equilibrio-particula-q2": sis([[-Math.SQRT1_2, Math.SQRT1_2], [Math.SQRT1_2, Math.SQRT1_2]], [0, 200])[0],
    "ex-vet-4": 500 * Math.sin(Math.atan2(4, 3)), "ex-vet-5": Math.hypot(100 + 120 * Math.cos(g(225)), 80 + 120 * Math.sin(g(225))), "ex-vet-6": 750 * uni([2, 3, -6])[2],
    "ex-vet-7": (Math.acos(dot(uni([2, 3, -6]), uni([2, -3, -6]))) * 180) / Math.PI, "ex-vet-8": dot([60, -30, 40], uni([2, 1, 2])),
    "ex-vet-9": sis([[Math.cos(g(30)), Math.cos(g(45))], [Math.sin(g(30)), -Math.sin(g(45))]], [800, 0])[0],
    "ex-vet-10": (() => { const FA = (t: number) => sis([[Math.cos(g(30)), Math.cos(t)], [Math.sin(g(30)), -Math.sin(t)]], [10, 0]); const t = menor((x) => FA(x)[1], g(5), g(145)); return FA(t)[0]; })(),
    "equilibrio-particula-q9": 25 / Math.sin(Math.atan2(0.1, 5)), "equilibrio-particula-q10": sis([[1, -Math.sin(g(30))], [0, Math.cos(g(30))]], [0, 100])[0], "equilibrio-particula-q11": cabos[2], "equilibrio-particula-q12": roldana,
    "ex-part-4": 6000 / 4, "ex-part-5": 50 * Math.sin(g(35)), "ex-part-6": 1000 * (60 / 300 + 60 / 600), "ex-part-7": 900 / 4, "ex-part-8": sis([[-4 / 5, Math.SQRT1_2], [3 / 5, Math.SQRT1_2]], [0, 700])[0],
    "ex-part-9": 600 / 3 / (2 / Math.hypot(1.5, 2)), "ex-part-10": (2 * 500 * (Math.hypot(0.3, 0.4) - 0.3) * uni([0.3, 0.4])[1]) / 9.81,
    "momento-q8": 0.3 * -200 * Math.sin(g(30)) - 0.4 * 200 * Math.cos(g(30)), "momento-q9": (5 * 1 + 3 * 4 + 6) / 8, "momento-q10": Math.hypot(...M), "momento-q11": dot(M, uni([3, 0, 4])),
    "ex-mom-4": 18, "ex-mom-5": 2 * 75 * 0.2, "ex-mom-6": -200 - 900 + 1600, "ex-mom-7": cruz([0.4, 0.3, 0], [150, -200, 0])[2], "ex-mom-8": (600 * 2 + 300) / 5,
    "ex-mom-9": Math.hypot(...cruz([0.3, 0.4, 0], [0, 0, -200])), "ex-mom-10": dot(cruz([0.5, 0.2, 0.1], [0, -90, 60]), uni([2, 1, 2])),
    "equilibrio-corpo-rigido-q8": entre((x) => 2 + (4 * x) / 3, zero, 0, 3).xc, "equilibrio-corpo-rigido-q9": Math.hypot(...sis([[1, 0, -4 / 5], [0, 1, 3 / 5], [0, 0, 4 * (3 / 5)]], [0, 1200, 2400]).slice(0, 2)),
    "equilibrio-corpo-rigido-q10": Math.max(...Array.from({ length: 6001 }, (_, i) => momento(i / 1000))), "equilibrio-corpo-rigido-q11": Math.min(0.4 * 600, (600 * 0.5) / 1.5), "ex-cr-11": (8 / 2) * 2,
    "centroide-q8": malha((x, y) => Math.hypot(x, y) < 30, 0, 30, 0, 30).xc, "centroide-q9": (7.85 * 5 + 2.7 * 15) / (7.85 + 2.7), "centroide-q11": lado,
    "centroide-q12": raiz((h) => malha((x, y) => y > 0 || Math.hypot(x, y) < 10, -10, 10, -10, h, 300).yc, 4, 14, 16),
    "ex-cen-1": malha((x, y) => Math.hypot(x, y) < 20, -20, 20, 0, 20).yc,
    "ex-cen-10": malha((x, y) => Math.hypot(x, y) < 10 && Math.hypot(x, y) > 6, -10, 10, 0, 10).yc, "ex-cen-11": raiz((c) => (2000 - 9 * Math.PI * c) / (200 - 9 * Math.PI) - 9.5, 4, 17),
    "centroide-integracao-q8": entre((x) => 6 * x * x, zero, 0, 1).yc, "centroide-integracao-q9": entre(Math.sin, zero, 0, Math.PI).yc, "centroide-integracao-q12": entre((x) => Math.exp(-x), zero, 0, 40).yc,
    "ex-int-7": malha((x, y) => y * y < x, 0, 9, 0, 3).A, "ex-int-8": (1 / 3) * (0 + 4 * 2 + 2 * 3 + 4 * 3.5 + 3), "ex-int-9": entre(Math.sin, zero, 0, Math.PI / 2).xc, "ex-int-10": entre((x) => 4 - x * x, (x) => x + 2, -2, 1).yc,
    "momento-inercia-q7": Math.sqrt(malha(() => true, 0, 6, 0, 10, 200).Ix / 60), "ex-ine-5": malha((x, y) => Math.hypot(x, y) < 5, -5, 5, -5, 5).Ix, "ex-ine-6": Math.sqrt(malha(() => true, 0, 4, 0, 12, 200).Ix / 48),
    "momento-inercia-q8": malha(() => true, 0, 5, 0, 20, 200).Ix / malha(() => true, 0, 20, 0, 5, 200).Ix, "momento-inercia-q9": 1000 + 40 * (25 - 9),
    "momento-inercia-q10": malha((x, y) => { const q = x * x + y * y; return q < 100 && q > 75; }, -10, 10, -10, 10).Ix / malha((x, y) => x * x + y * y < 25, -5, 5, -5, 5).Ix,
    "momento-inercia-q11": menor((h) => -Math.sqrt(400 - h * h) * h ** 3, 1, 19.99), "ex-ine-10": malha((x, y) => Math.hypot(x, Math.abs(y) - 6) < 2, -2, 2, -8, 8).Ix,
    "ex-ine-11": 100 * ((15 * Math.sqrt(900 - 225) ** 3) / 12 / ((900 / 2) ** 2 / 12) - 1),
    "produto-inercia-q5": maior(80, 20, 30), "ex-pi-9": maior(800, 400, -200),
    "produto-inercia-q8": 100 - maior(80, 20, 30), "produto-inercia-q9": giro(80, 20, 30, g(30)).u, "produto-inercia-q10": z.Ixy, "produto-inercia-q11": raiz((t) => maior(700, 300, t) - 900, 0, 800, 40),
    "ex-pi-10": giro(800, 400, -200, g(30)).uv, "ex-pi-11": maior(z.Ix, z.Iy, z.Ixy),
  };
  for (const [id, v] of Object.entries(contas)) {
    const q = qs.find((x) => x.id === id), e = exs.find((x) => x.id === id);
    refaz(id, q?.kind === "num" ? q : e, v, 0.8);
  }
  for (const q of qs) if (q.kind === "num" && (q.nivel ?? 0) >= 4 && !(q.id in contas)) err(`${q.id}: questão difícil sem conta refeita`);
}

// EG, Redes II e Deep Learning: respostas recalculadas por conta direta (Dijkstra e backprop incluídos)
{
  const { exercises } = await import("../src/content/exercises.ts");
  const ans = (id: string) => (Object.values(exercises).flat() as { id: string; answer: number; tolerance: number }[]).find((e) => e.id === id);
  // Dijkstra sobre a topologia do ex-igp-3 / exemplo do tópico
  const arestas: [string, string, number][] = [["R1", "R2", 10], ["R1", "R3", 1], ["R3", "R4", 1], ["R4", "R2", 1], ["R2", "R5", 1], ["R4", "R5", 10]];
  const menor = (peso: (c: number) => number) => {
    const d: Record<string, number> = { R1: 0 }; const fixo = new Set<string>();
    while (fixo.size < 5) {
      const u = Object.keys(d).filter((k) => !fixo.has(k)).sort((a, b) => d[a] - d[b])[0];
      fixo.add(u);
      for (const [a, b, c] of arestas) for (const [x, y] of [[a, b], [b, a]]) if (x === u && d[u] + peso(c) < (d[y] ?? Infinity)) d[y] = d[u] + peso(c);
    }
    return d.R5;
  };
  const sig = (z: number) => 1 / (1 + Math.exp(-z));
  const E3 = await import("../src/lib/eg.ts");
  const params = (c: number[]) => c.slice(1).reduce((s, n, i) => s + n * c[i] + n, 0);
  const sm = [2, 1, 0].map(Math.exp); const p1 = sm[0] / sm.reduce((a, b) => a + b);
  const yh = sig(0.5 * 2), g = yh * yh * (1 - yh) * 2;
  const contas: Record<string, number> = {
    // perspectivas: projeta vetores da peça no plano perpendicular a (1, 1, 1), sem usar o fator √(2/3) da resolução
    ...(() => {
      const v = [1, 1, 1].map((c) => c / Math.sqrt(3));
      const proj = (p: number[]) => { const d = p[0] * v[0] + p[1] * v[1] + p[2] * v[2]; return Math.hypot(...p.map((c, i) => c - d * v[i])); };
      const k = proj([1, 0, 0]);
      const eixoMaior = 2 * Math.max(...Array.from({ length: 3600 }, (_, i) => { const t = (i * Math.PI) / 1800; return proj([20 * Math.cos(t), 20 * Math.sin(t), 0]); })) / k;
      const rad = (g: number) => (g * Math.PI) / 180;
      return {
        "ex-per-1": 50 * k, "ex-per-2": 80 / 2, "ex-per-3": 60 / 2, "ex-per-4": 45 / 3,
        "ex-per-5": (60 / 2) * Math.cos(rad(45)), "ex-per-6": 40 * Math.sin(rad(30)), "ex-per-7": eixoMaior,
      };
    })(),
    "ex-vis-1": 240 / 5, "ex-vis-2": 36 / 2, "ex-vis-3": 1200 / 240, "ex-vis-4": 4200 / 50, "ex-vis-5": (60 * 40 * 25) / 1000, "ex-vis-6": 25 / 2, "ex-vis-7": 16 * 5,
    "ex-cor-1": (Math.PI / 4) * (40 ** 2 - 30 ** 2), "ex-cor-2": 2 * 100 * 10 + (100 - 20) * 8, "ex-cor-3": 50 ** 2 - (50 - 8) ** 2, "ex-cor-4": 30 / 2, "ex-cor-5": 3 * 0.1, "ex-cor-6": 25,
    ...(() => {
      // áreas por contagem de pontos numa malha fina, comprimentos por coordenadas: sem repetir a conta da resolução
      const area = (dentro: (x: number, y: number) => boolean, R: number, n = 2000) => {
        let k = 0;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (dentro(-R + ((i + 0.5) * 2 * R) / n, -R + ((j + 0.5) * 2 * R) / n)) k++;
        return (k * (2 * R) ** 2) / n ** 2;
      };
      const cubo = area((x, y) => { const q = Math.hypot(x, y); return q < 30 && q > 20; }, 30) - 12 * 4; // o enunciado manda aproximar o rasgo por 12 × 4
      const v = [1, 1, 1].map((c) => c / Math.sqrt(3));
      const cruz = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      // área projetada de cada face do cubo no plano perpendicular a (1, 1, 1)
      const hex = [[[40, 0, 0], [0, 40, 0]], [[0, 40, 0], [0, 0, 40]], [[0, 0, 40], [40, 0, 0]]].reduce((s, [a, b]) => { const c = cruz(a, b); return s + Math.abs(c[0] * v[0] + c[1] * v[1] + c[2] * v[2]); }, 0);
      const tri = cruz([-60, 40, 0], [-60, 0, 30]);
      const faixa = (cotas: [number, number][]) => cotas.reduce((s, [n, t]) => s + n + t, 0); // soma das cotas no extremo escolhido
      return {
        "ex-vis-8": 70 / 2 + 50 / 2 + 25, "ex-vis-9": 48 * 30 * 500 ** 2 / 1e6,
        "ex-vis-10": ((80 * 60 - 50 * 40) * 40 - Math.PI * 100 * 20) / 1000, "ex-vis-11": Math.hypot(30, 40, 120), "ex-vis-12": Math.hypot(...tri) / 2,
        "ex-per-8": E3.noPapel("desenho", 70, 0, 0)[0] - E3.noPapel("desenho", 0, 50, 0)[0],
        "ex-per-9": Math.abs(E3.noPapel("desenho", 70, 0, 0)[0] * E3.noPapel("desenho", 0, 50, 0)[1] - E3.noPapel("desenho", 70, 0, 0)[1] * E3.noPapel("desenho", 0, 50, 0)[0]),
        "ex-per-10": E3.distPapel([0, 0], E3.noPapel("cavaleira", 60, 50, 40, 30, 2 / 3)), "ex-per-11": hex,
        "ex-cor-7": cubo, "ex-cor-8": (50.025 - 49.975) * 1000, "ex-cor-9": faixa([[120, -0.3], [-45, -0.1], [-50, -0.1]]),
        "ex-cor-10": (cubo * 120 * 7.85) / 1e6, "ex-cor-11": E3.areaLongitudinal(E3.revolucoes[0], "meio"),
      };
    })(),
    "ex-igp-1": 100 / 10, "ex-igp-2": 10e9 / 1e9, "ex-igp-3": menor((c) => c), "ex-igp-4": menor(() => 1), "ex-igp-5": 2 * 6 - 3, "ex-igp-6": 15,
    "ex-bgp-1": (12 * 11) / 2, "ex-bgp-2": 10 * 2 + 1, "ex-bgp-5": 24, "ex-bgp-6": 2 ** (32 - 22), "ex-bgp-7": 32 - Math.log2(4 * 256),
    "ex-mlp-1": 2 * 1 - 1 * 3 + 0.5 * 4 + 0.5, "ex-mlp-3": params([784, 128, 64, 10]), "ex-mlp-4": params([3, 4, 1]), "ex-mlp-5": 3 * 1 - 1 * 0 + 2,
    "ex-mlp-6": 1 * Math.max(0, 1 - 2) + 3 * Math.max(0, 2 + 1 - 1) + 0.5, "ex-mlp-7": [[0, 0], [0, 1], [1, 0], [1, 1]].filter(([a, b]) => a + b - 1.5 >= 0).length,
    "ex-bp-1": sig(2), "ex-bp-2": (sig(2 + 1e-5) - sig(2 - 1e-5)) / 2e-5, "ex-bp-3": p1, "ex-bp-4": -Math.log(p1), "ex-bp-5": g, "ex-bp-6": 0.5 - 0.1 * g, "ex-bp-7": 0.25 ** 10,
  };
  for (const [id, v] of Object.entries(contas)) refaz(id, ans(id), v);
}

// Expressão Gráfica: motor das simulações contra vistas desenhadas à mão, e as questões numéricas do quiz refeitas
{
  const E = await import("../src/lib/eg.ts");
  const ok = (cond: boolean, msg: string) => cond || err(`lib/eg: ${msg}`);
  const pc = (id: string) => E.pecas.find((p) => p.id === id)!;
  const oc = (id: string, v: "frontal" | "superior" | "esquerda" | "direita", oculta: boolean) =>
    E.vista(pc(id), v).linhas.filter((l) => l.oculta === oculta).map((l) => `${l.x1},${l.y1}-${l.x2},${l.y2}`).sort().join(" ");
  const caixa = (w: number, h: number) => [`0,0-0,${h}`, `${w},0-${w},${h}`, `0,0-${w},0`, `0,${h}-${w},${h}`];
  const igual = (id: string, v: "frontal" | "superior" | "esquerda" | "direita", vis: string[], hid: string[]) => {
    ok(oc(id, v, false) === [...vis].sort().join(" "), `${id}, vista ${v}: contínuas ${oc(id, v, false)}`);
    ok(oc(id, v, true) === [...hid].sort().join(" "), `${id}, vista ${v}: tracejadas ${oc(id, v, true)}`);
  };
  igual("canto", "frontal", [...caixa(6, 4), "3,2-3,4", "3,2-6,2"], []);
  igual("canto", "superior", [...caixa(6, 4), "3,0-3,2", "3,2-6,2"], []);
  igual("canto", "esquerda", caixa(4, 4), ["2,2-2,4", "2,2-4,2"]); // o recorte está do outro lado: tudo tracejado
  igual("canto", "direita", [...caixa(4, 4), "2,2-2,4", "0,2-2,2"], []); // frente da peça à esquerda, junto da frontal no 3º diedro
  igual("ele", "esquerda", caixa(4, 4), ["0,1-4,1"]);
  igual("canal", "frontal", caixa(6, 4), ["2,2-2,4", "2,2-6,2"]);
  igual("furo", "frontal", caixa(6, 3), ["2,0-2,3", "4,0-4,3"]);
  igual("furo", "superior", [...caixa(6, 4), "2,1-2,3", "4,1-4,3", "2,1-4,1", "2,3-4,3"], []);
  igual("escada", "direita", [...caixa(4, 3), "0,1-4,1", "0,2-4,2"], []);
  // a lateral de um lado é o espelho da do outro, com visível e oculta podendo trocar
  for (const p of E.pecas) {
    const contorno = (v: "esquerda" | "direita") => E.vista(p, v);
    const espelho = contorno("esquerda").linhas.map((l) => [Math.min(4 - l.x1, 4 - l.x2), Math.min(l.y1, l.y2), Math.max(4 - l.x1, 4 - l.x2), Math.max(l.y1, l.y2)].join());
    const outro = contorno("direita").linhas.map((l) => [Math.min(l.x1, l.x2), Math.min(l.y1, l.y2), Math.max(l.x1, l.x2), Math.max(l.y1, l.y2)].join());
    ok(espelho.sort().join(" ") === outro.sort().join(" "), `${p.id}: laterais esquerda e direita deveriam ser espelhadas`);
    ok(E.faces3d(p, 0, 0).every((f) => f.lado === "frente"), `${p.id}: de frente e sem inclinar, só a frente aparece`);
  }
  const perto = (a: number, b: number, tol: number, o: string) => ok(Math.abs(a - b) <= tol, `${o}: ${a} ≠ ${b}`);
  const [M, m] = E.eixosCirculo("projecao", 40);
  perto(M, 40, 1e-6, "projeção isométrica: eixo maior = d"); perto(m, 40 / Math.sqrt(3), 1e-6, "projeção isométrica: eixo menor = d/√3");
  perto(E.eixosCirculo("cavaleira", 40)[0] - E.eixosCirculo("cavaleira", 40)[1], 0, 1e-9, "cavaleira: o furo da frente é círculo");
  perto(E.areaSecao(E.revolucoes[1], 30), Math.PI * (22 ** 2 - 12 ** 2 + 52 ** 2 - 44 ** 2) + 4 * 8 * 22, 1e-9, "polia: seção pelas nervuras");
  perto(E.areaLongitudinal(E.revolucoes[1], "total"), 2 * (10 * 60 + 8 * 30), 1e-9, "polia: nervura fora da hachura no corte pelo eixo");
  const eg = subjects.find((s) => s.id === "expressao-grafica")!;
  const q = (id: string) => { const x = eg.topics.flatMap((t) => t.quiz).find((k) => k.id === id); return x?.kind === "num" ? x.answer : NaN; };
  const cabe = (X: number) => (900 + 400) / X + 40 + 2 * 20 <= 390 && (600 + 400) / X + 40 + 2 * 20 <= 277;
  const p = (x: number, y: number, z: number) => E.noPapel("desenho", x, y, z);
  for (const [id, v, tol] of [
    ["vistas-ortograficas-q10", 120 + 30 + 50, 1e-9], ["vistas-ortograficas-q11", (126 * 50 ** 2) / 1e4, 1e-9], ["vistas-ortograficas-q12", 42 * (420 / 297) * 5, 0.2],
    ["perspectivas-q3", 50 * E.K_ISO, 1e-3], ["cortes-e-secoes-q4", Array.from({ length: 500 }, (_, i) => 2 * Math.PI * (15 + (i + 0.5) / 100) * 0.01).reduce((a, b) => a + b, 0), 1e-2],
    ["vistas-ortograficas-q15", [2, 5, 10, 20].find(cabe)!, 0], ["perspectivas-q8", E.distPapel(p(50, 0, 0), p(0, 50, 0)), 0.01],
    ["perspectivas-q10", E.noPapel("cavaleira", 80, 60, 0, 45, 0.5)[0], 0.01], ["perspectivas-q11", p(60, 40, 30)[1], 1e-9],
    ["perspectivas-q13", E.distPapel(p(-30, 0, 0), p(0, 0, 30)), 0.01], ["perspectivas-q15", 40 / E.K_ISO, 0.01],
    ["cortes-e-secoes-q10", 0.1 + 0.2 + 0.1, 1e-9], ["cortes-e-secoes-q11", 100.2 - 39.9 - 34.9, 1e-9], ["cortes-e-secoes-q14", 0.15 / 2, 1e-9],
  ] as const) { perto(q(id), v, tol, `questão ${id}`); refeitas.add(id); }
}

// Redes II e Deep Learning, Unidade 1: motores das simulações por força bruta, e questões e exercícios novos refeitos por outro caminho
{
  const N = await import("../src/lib/redes.ts");
  const D = await import("../src/lib/dl.ts");
  const { exercises } = await import("../src/content/exercises.ts");
  const exs = Object.values(exercises).flat();
  const qs = subjects.filter((s) => ["redes-2", "deep-learning"].includes(s.id)).flatMap((s) => s.topics.flatMap((t) => t.quiz));
  const ok = (cond: boolean, msg: string) => cond || err(msg);
  type E = { a: string; b: string; custo: number; caiu?: boolean };
  /** todos os caminhos simples de a até b, por busca exaustiva */
  const caminhos = (es: E[], a: string, b: string, visto: string[] = [a]): string[][] => (a === b ? [visto] : es.filter((e) => !e.caiu && (e.a === a || e.b === a)).flatMap((e) => { const v = e.a === a ? e.b : e.a; return visto.includes(v) ? [] : caminhos(es, v, b, [...visto, v]); }));
  const barato = (es: E[], a: string, b: string) => Math.min(Infinity, ...caminhos(es, a, b).map((c) => N.custoDe(es, c)));
  const rede: E[] = [["R1", "R2", 10], ["R1", "R3", 1], ["R3", "R4", 1], ["R4", "R2", 1], ["R2", "R5", 1], ["R4", "R5", 10]].map(([a, b, custo]) => ({ a, b, custo }) as E);
  const ult = (es: E[], o: string) => { const p = N.dijkstra(es, o); return p[p.length - 1]; };
  ok(N.caminho(ult(rede, "R1").via, "R1", "R5")!.join() === "R1,R3,R4,R2,R5" && ult(rede, "R1").dist.R5 === 4, "dijkstra: exemplo do tópico deveria dar R1–R3–R4–R2–R5, custo 4");
  ok(N.dijkstra(rede, "R1").map((p) => p.fixado).join() === "R1,R3,R4,R2,R5", "dijkstra: ordem em que os nós são fixados");
  ok(N.menosSaltos(rede, "R1", "R5")!.join() === "R1,R2,R5", "RIP: 2 saltos, por R2");
  const sorteio = D.rng(7);
  for (let k = 0; k < 200; k++) {
    const nos = ["A", "B", "C", "D", "E", "F"], es: E[] = [];
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (sorteio() < 0.5) es.push({ a: nos[i], b: nos[j], custo: 1 + Math.floor(sorteio() * 9), caiu: sorteio() < 0.15 });
    const u = ult(es, "A");
    for (const v of nos.slice(1)) {
      const c = N.caminho(u.via, "A", v), m = barato(es, "A", v);
      ok((u.dist[v] ?? Infinity) === m && (c === null ? m === Infinity : N.custoDe(es, c) === m), `dijkstra: rede sorteada ${k}, até ${v}`);
      const r = N.menosSaltos(es, "A", v), s = Math.min(Infinity, ...caminhos(es, "A", v).map((x) => x.length));
      ok((r?.length ?? Infinity) === s, `RIP: rede sorteada ${k}, até ${v}`);
    }
  }
  // BGP: a decisão por etapas é a ordenação lexicográfica, em qualquer ordem de chegada
  const rota = (id: string, localPref: number, asPath: number, med: number, origem: 0 | 1 | 2 = 0, ebgp = true, igp = 0) => ({ id, localPref, asPath, med, origem, ebgp, igp });
  for (let k = 0; k < 500; k++) {
    const rs = ["A", "B", "C"].map((id) => rota(id, 100 + 10 * Math.floor(sorteio() * 2), 1 + Math.floor(sorteio() * 2), 10 * Math.floor(sorteio() * 2), Math.floor(sorteio() * 2) as 0 | 1, sorteio() < 0.5, Math.floor(sorteio() * 2)));
    const chave = (r: (typeof rs)[number]) => [900 - r.localPref, r.asPath, r.origem, r.med, r.ebgp ? 0 : 1, r.igp].map((v) => String(v).padStart(3, "0")).join(".");
    const min = rs.map(chave).sort()[0];
    ok(chave(rs.find((r) => r.id === N.decidirBgp(rs).vencedora)!) === min && chave(rs.find((r) => r.id === N.decidirBgp([...rs].reverse()).vencedora)!) === min, `BGP: rotas sorteadas ${k}`);
  }
  const medDe = (rs: ReturnType<typeof rota>[]) => rs.find((r) => r.id === N.decidirBgp(rs).vencedora)!.med;
  // perceptron: contagens feitas à mão (e em Python), separabilidade por busca nos pesos
  const T = (f: keyof typeof D.LOGICAS) => D.treinarPerceptron({ w: [0, 0], b: 0 }, D.LOGICAS[f], 1, 500);
  ok(T("AND").convergiu && T("AND").n.w.join() === "2,1" && T("AND").n.b === -3, "perceptron: AND termina em w = (2; 1), b = −3");
  ok(T("NAND").convergiu && !T("XOR").convergiu, "perceptron: NAND converge e XOR não");
  const tabelas = new Set<string>();
  for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) for (let c = -9; c <= 9; c++) tabelas.add(D.ENTRADAS.map((x) => D.saidaDegrau({ w: [a, b], b: c / 2 }, x)).join(""));
  // regiões de 3 dobras no plano: conta os padrões de sinal numa malha
  const dobras = [[1, 0, 0.1], [0, 1, -0.2], [1, 1, -0.7]], padroes = new Set<string>();
  for (let i = -300; i <= 300; i++) for (let j = -300; j <= 300; j++) padroes.add(dobras.map(([a, b, c]) => (a * i * 0.02 + b * j * 0.02 + c > 0 ? 1 : 0)).join(""));
  // descida do gradiente: derivada conferida por diferença, e o limite de η do vale
  const [mse, ce, vale] = D.perdas1d;
  for (const p of D.perdas1d) for (const w of [-3, -0.7, 0.4, 1.9]) ok(Math.abs(p.g(w) - (p.f(w + 1e-5) - p.f(w - 1e-5)) / 2e-5) < 1e-6, `descida: derivada de ${p.nome} em ${w}`);
  const anda = (eta: number, n: number) => Math.abs(D.descida(vale, 1, eta, n).at(-1)!);
  ok(anda(0.19, 200) < 1e-6 && anda(0.21, 200) > 1e6 && Math.abs(anda(0.2, 50) - 1) < 1e-9, "descida: L = 5w² converge abaixo de η = 0,2 e diverge acima");
  ok(D.descida(ce, -4, 2, 10).at(-1)! > 2 && D.descida(mse, -4, 2, 10).at(-1)! < -3, "descida: em 10 passos a entropia cruzada corrige o erro e a MSE quase não anda");
  const conta = (cond: (n: number) => boolean) => { let n = 0; while (!cond(n)) n++; return n; };
  const num = (f: (x: number) => number, x: number) => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
  const sg = (z: number) => 1 / (1 + Math.exp(-z));
  const rip = (() => { let b = Infinity, c = 3, n = 0; while (b !== 16) { b = Math.min(16, c + 1); n++; c = Math.min(16, b + 1); } return n; })();
  const anel: E[] = Array.from({ length: 9 }, (_, i) => ({ a: `n${i}`, b: `n${(i + 1) % 9}`, custo: 1, caiu: i === 0 }));
  const g2: E[] = [["A", "B", 4], ["A", "C", 2], ["C", "B", 1], ["B", "D", 5], ["C", "D", 8], ["D", "E", 3], ["B", "E", 10]].map(([a, b, custo]) => ({ a, b, custo }) as E);
  const contas: Record<string, number> = {
    "roteamento-interior-q8": 100 / 1 + 100 / 10 + 100 / 10, "roteamento-interior-q10": barato(g2, "A", "E"), "roteamento-interior-q12": rip,
    "ex-igp-7": (20 * 19) / 2 - (18 * 2 + 1), "ex-igp-8": barato(rede.map((e) => (e.a === "R3" && e.b === "R4" ? { ...e, caiu: true } : e)), "R1", "R5"),
    "ex-igp-9": Math.max(...[1, 2, 3, 4, 5].filter((c) => { const es = rede.map((e) => (e.a === "R1" && e.b === "R2" ? { ...e, custo: c } : e)); const m = barato(es, "R1", "R5"); const best = caminhos(es, "R1", "R5").filter((x) => N.custoDe(es, x) === m); return best.length === 1 && best[0][1] === "R2"; })),
    "ex-igp-10": barato(anel, "n0", "n4"),
    "roteamento-exterior-q10": medDe([rota("A", 100, 2, 50), rota("B", 100, 2, 10), rota("C", 90, 1, 0), rota("D", 100, 3, 5)]), "roteamento-exterior-q13": [22, 23, 24].reduce((s, n) => s + 2 ** (n - 22), 0),
    "ex-bgp-8": 5 * 9 + (5 * 4) / 2, "ex-bgp-9": conta((k) => 4 >> k === 9 >> k) === 4 ? 24 - 4 : NaN, "ex-bgp-10": conta((k) => 2 + k > 4),
    "perceptron-e-mlp-q9": (9 + 16 - 10) / Math.hypot(3, 4), "perceptron-e-mlp-q10": T("AND").correcoes, "perceptron-e-mlp-q11": conta((h) => 100 * (h + 1) + (h + 1) + 10 * (h + 1) + 10 > 5000), "perceptron-e-mlp-q13": tabelas.size,
    "ex-mlp-8": 1 - 1 - 0.5, "ex-mlp-9": T("OR").correcoes, "ex-mlp-10": padroes.size,
    "ativacao-perda-backprop-q2": Array.from({ length: 1000 }, (_, i) => 0.0002 / (0.8 + (i + 0.5) * 0.0002)).reduce((a, b) => a + b, 0), "ativacao-perda-backprop-q5": D.softmax([2, 1, 0])[0], // ∫ dp/p de 0,8 a 1
    "ativacao-perda-backprop-q8": num((z) => -Math.log(sg(z)), -4), "ativacao-perda-backprop-q10": num((z) => -Math.log(sg(z)), -4) / num((z) => 0.5 * (sg(z) - 1) ** 2, -4),
    "ativacao-perda-backprop-q11": 2 / 10, "ativacao-perda-backprop-q12": conta((n) => 0.99 ** n <= 0.01),
    "ex-bp-8": num((w) => -Math.log(sg(2 * w - 0.5)), 0.5), "ex-bp-9": num((w) => 0.5 * (2 * Math.tanh(w)) ** 2, 0.5), "ex-bp-10": conta((n) => 3 * 0.6 ** n < 0.01),
    "ex-rl-8": 1 + 0.5 * (-1 + 0.9 * 5 - 1), "ex-rl-9": Array.from({ length: 500 }, (_, n) => 0.5 * (0.5 * 0.9) ** n).reduce((a, b) => a + b, 0), "ex-rl-10": D.retorno(Array.from({ length: 800 }, (_, i) => (i % 2 ? 0 : 1)), 0.9),
    "ex-pt-8": 384 * 5 + 5, "ex-pt-9": (() => { let i = 0, u = 0; for (let x = 0; x < 13; x++) for (let y = 0; y < 12; y++) { const a = x < 10 && y < 10, b = x >= 3 && y >= 2; i += Number(a && b); u += Number(a || b); } return i / u; })(), "ex-pt-10": conta((x) => (2 * 400) / (400 + 400 + x + 1) < 0.9),
    "ex-att-9": Array.from({ length: 2048 }, (_, i) => i + 1).reduce((a, b) => a + b, 0) / 1e6, "ex-att-10": 2 / Math.log(9),
    "ex-vlm-8": -Math.log(D.softmax(Array(256).fill(0.2))[0]), "ex-vlm-9": (448 / 14) ** 2 / 4, "ex-vlm-10": 0.05 / Math.log(19),
  };
  for (const [id, v] of Object.entries(contas)) {
    const q = qs.find((x) => x.id === id), e = exs.find((x) => x.id === id);
    refaz(id, q?.kind === "num" ? q : e, v, 0.8);
  }
  // temperatura e τ dos exercícios inversos: põe de volta na softmax
  ok(Math.abs(D.softmax([2, 0], 0.9102)[0] - 0.9) < 1e-3 && Math.abs(D.softmax([0.3, 0.25], 0.01698)[0] - 0.95) < 1e-3, "ex-att-10 e ex-vlm-10: a softmax não devolve 90 % e 95 %");
}

// Deep Learning, Unidade 3: contas da lib/dl contra valores conhecidos, exercícios e quiz numérico refeitos pela conta,
// e o quiz dos 3 tópicos com os 5 níveis em ordem. Uma resposta escrita errada, ou uma conta da simulação mudada, quebra aqui.
{
  const D = await import("../src/lib/dl.ts");
  const { exercises } = await import("../src/content/exercises.ts");
  const ok = (cond: boolean, msg: string) => cond || err(`lib/dl: ${msg}`);
  const perto = (a: number, b: number, tol: number, o: string) => ok(Math.abs(a - b) <= tol, `${o}: ${a} ≠ ${b}`);
  // softmax e atenção
  const sm = D.softmax([1, 0, -1]);
  perto(sm.reduce((a, b) => a + b, 0), 1, 1e-12, "softmax soma 1");
  perto(sm[0], Math.E / (Math.E + 1 + 1 / Math.E), 1e-12, "softmax(1, 0, −1)");
  perto(D.softmax([1000, 0])[0], 1, 1e-12, "softmax estável com escore 1000");
  ok(D.softmax([0, -Infinity])[1] === 0, "−∞ na softmax tem de dar peso 0");
  const a1 = D.atencao([2, 0], [[1, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1]]);
  perto(a1.pesos[1], 1 / (1 + 2 * Math.exp(Math.SQRT2)), 1e-12, "peso de k₂ no exemplo resolvido");
  perto(a1.saida[0], 2 * Math.exp(Math.SQRT2) / (1 + 2 * Math.exp(Math.SQRT2)), 1e-12, "saída x do exemplo resolvido");
  // chaves iguais: média simples dos valores (questão de nível 5)
  const ig = D.atencao([3, -1], [[1, 2], [1, 2], [1, 2]], [[3, 0], [0, 3], [0, 0]]);
  perto(ig.saida[0], 1, 1e-12, "chaves iguais → média dos valores");
  // matriz causal: triângulo de cima zero e linhas somando 1
  const Qm = D.vetoresAleatorios(6, 16, 1), Km = D.vetoresAleatorios(6, 16, 2);
  const Ac = D.matrizAtencao(Qm, Km, { causal: true });
  ok(Ac.every((l, i) => l.every((p, j) => (j > i ? p === 0 : p > 0)) && Math.abs(l.reduce((a, b) => a + b, 0) - 1) < 1e-12), "máscara causal: zeros acima da diagonal e linhas somando 1");
  ok(Ac.flat().filter((p) => p > 0).length === 21, "máscara causal com 6 tokens deixa 21 pares");
  // escala √d: sem ela, em d = 512 a softmax satura; com ela, não
  const Q5 = D.vetoresAleatorios(8, 512, 11), K5 = D.vetoresAleatorios(8, 512, 29);
  const semEsc = D.pesoMaximoMedio(D.matrizAtencao(Q5, K5, { escalar: false })), comEsc = D.pesoMaximoMedio(D.matrizAtencao(Q5, K5));
  ok(semEsc > 0.85 && comEsc < 0.7, `sem √d a softmax deveria saturar em d = 512 (${semEsc.toFixed(3)} contra ${comEsc.toFixed(3)})`);
  const esc = Q5.flatMap((q) => K5.map((k) => D.dot(q, k)));
  ok(D.desvio(esc) > 15 && D.desvio(esc) < 30, `desvio de q·k em d = 512 deveria ficar perto de √512 ≈ 22,6: ${D.desvio(esc)}`);
  ok(D.parametrosAtencao(512) === 1050624, "parâmetros da atenção em d = 512");
  // RL
  perto(D.retorno([1, 1, 1], 0.9), 2.71, 1e-12, "retorno 1, 1, 1 com γ = 0,9");
  perto(D.retorno(Array.from({ length: 2000 }, () => 2), 0.95), 40, 1e-9, "retorno constante = r/(1 − γ)");
  const Qs = D.qOtimo(D.mundo, 0.9);
  const vIni = Math.max(...Qs[D.mundo.inicio]);
  perto(vIni, -0.04 * (1 - 0.9 ** 5) / 0.1 + 0.9 ** 5, 1e-9, "V*(início) com γ = 0,9 pela soma do caminho de 6 passos");
  ok(D.caminhoGuloso(D.mundo, Qs).length === 7 && D.caminhoGuloso(D.mundo, Qs).at(-1) === D.mundo.meta, "o caminho ótimo tem 6 passos e termina na meta");
  ok(D.passo(D.mundo, 4, 1).s2 === 4 && D.passo(D.mundo, 0, 0).s2 === 0, "parede e borda deixam o agente parado");
  // Q-learning chega à política ótima (mesma semente que a simulação)
  const r = D.rng(1);
  const Ql = D.novoQ(D.mundo);
  for (let i = 0; i < 3000; i++) D.episodioQ(D.mundo, Ql, { alfa: 0.5, gama: 0.9, eps: 0.2 }, r);
  ok(Ql.every((q, s) => D.terminal(D.mundo, s) || s === D.mundo.parede || Math.abs(Qs[s][D.gulosa(q)] - Math.max(...Qs[s])) < 1e-9), "Q-learning com 3000 episódios não chegou à política ótima");
  perto(Math.max(...Ql[D.mundo.inicio]), vIni, 0.02, "Q-learning: V(início) perto de V*");
  const r2 = D.rng(5), r3 = D.rng(5);
  ok(r2() === r3() && r2() === r3(), "rng com a mesma semente tem de repetir a sequência");
  // VLM
  ok(D.tokensVit(224, 16) === 197 && D.tokensVit(336, 14, false) === 576, "tokens do ViT");
  ok(D.parametrosPatch(16, 3, 768) === 590592, "projeção de patches do ViT-B/16");
  const zs = D.zeroShot([1, 0], [[1, 0], [0, 1]], 0.1);
  perto(zs.probs[0], 1 / (1 + Math.exp(-10)), 1e-12, "zero-shot com cossenos 1 e 0, τ = 0,1");
  // perda contrastiva com vetores que dão os cossenos do exercício: imagens e textos montados em 2D por ângulo
  const v = (g: number) => [Math.cos(g), Math.sin(g)];
  const pc = D.perdaContrastiva([v(0), v(1.2)], [v(Math.acos(0.5)), v(-Math.acos(0.3))], 0.1);
  ok(Number.isFinite(pc) && pc > 0, "perda contrastiva finita e positiva");
  const perdaS = (S: number[][], t: number) => { const ce = (l: number[], k: number) => -Math.log(D.softmax(l.map((x) => x / t))[k]); return ((ce(S[0], 0) + ce(S[1], 1)) / 2 + (ce([S[0][0], S[1][0]], 0) + ce([S[0][1], S[1][1]], 1)) / 2) / 2; };
  const S0 = [[0.5, 0.3], [0.4, 0.6]];
  // caixas como máscaras numa grade de 20 × 20 pixels, para o IoU sair da mesma função que a simulação usa
  const caixa = (x0: number, y0: number, x1: number, y1: number) => Array.from({ length: 400 }, (_, k) => { const x = k % 20, y = Math.floor(k / 20); return x >= x0 && x < x1 && y >= y0 && y < y1; });
  // interseção por força bruta: o I que dá aquele IoU entre máscaras de tamanhos a e b
  const interPorIou = (a: number, b: number, alvo: number) => Array.from({ length: Math.min(a, b) + 1 }, (_, i) => i).find((i) => Math.abs(i / (a + b - i) - alvo) < 1e-9) ?? NaN;
  perto(D.iou(caixa(0, 0, 10, 10), caixa(2, 0, 12, 10)), 80 / 120, 1e-12, "IoU do exemplo resolvido");
  perto(D.dice(caixa(0, 0, 10, 10), caixa(2, 0, 12, 10)), 0.8, 1e-12, "Dice do exemplo resolvido");
  const mA = D.mascaraElipse(20, 10, 10, 6, 4), mB = D.mascaraElipse(20, 12, 9, 5, 4);
  perto(D.dice(mA, mB), (2 * D.iou(mA, mB)) / (1 + D.iou(mA, mB)), 1e-12, "Dice = 2·IoU/(1 + IoU)");
  ok(D.iou(mA, mA) === 1 && D.iou(mA, mA.map(() => false)) === 0, "IoU de máscara com ela mesma e com a vazia");
  // 1-NN: exemplo resolvido, e características boas separam melhor que ruins
  const sup = [{ v: [1, 0], classe: 0 }, { v: [0.6, 0.8], classe: 1 }, { v: [0, 1], classe: 1 }];
  ok(D.vizinhoMaisProximo([0.8, 0.6], sup).classe === 1 && D.vizinhoMaisProximo([0.8, 0.6], [sup[0], sup[2]]).classe === 0, "1-NN do exemplo resolvido");
  const CENT = [30, 150, 270];
  const boas = D.acertoKnn(D.pontosPorClasse(CENT, 40, 12, 99), D.pontosPorClasse(CENT, 1, 12, 3));
  const ruins = D.acertoKnn(D.pontosPorClasse(CENT, 40, 60, 99), D.pontosPorClasse(CENT, 5, 60, 3));
  ok(boas > 0.95 && ruins < 0.8, `1-NN: características boas com 1 rótulo (${boas}) deveriam ganhar de ruins com 5 (${ruins})`);

  const contas: Record<string, number> = {
    "ex-att-1": (1 * 2 + 2 * 0 + 0 * 1 + 1 * 3) / 2, "ex-att-2": D.softmax([2, 0, 0])[0], "ex-att-3": 1024 / 16, "ex-att-4": D.parametrosAtencao(768),
    "ex-att-5": 2048 ** 2 / 1e6, "ex-att-6": Math.sqrt(64),
    "ex-att-8": (7e9 * 0.5) / 1e9, "ex-att-7": D.atencao([1, 1], [[1, 0], [0, 1], [-1, 0]], [[2, 0], [0, 2], [0, 0]]).saida[0],
    "ex-rl-1": D.retorno([1, 1, 1], 0.5), "ex-rl-2": 1 / (1 - 0.99), "ex-rl-3": D.retorno([0, 0, 0, 0, 5], 0.9), "ex-rl-4": 0.2 + 0.1 * (0 + 0.9 * 0.6 - 0.2),
    "ex-rl-5": 100 * (1 - 0.2 + 0.2 / 4), "ex-rl-6": vIni, "ex-rl-7": 0.2 ** (1 / 5),
    "ex-vlm-1": D.tokensVit(384, 16, false), "ex-vlm-2": D.parametrosPatch(16, 3, 768), "ex-vlm-3": D.tokensVit(512, 32, false),
    "ex-vlm-4": D.softmax([0.3, 0.25, 0.2], 0.1)[0], "ex-vlm-5": D.softmax([0.3, 0.25, 0.2, 0.29], 0.01)[0], "ex-vlm-6": D.tokensVit(336, 14, false),
    "ex-vlm-7": perdaS(S0, 0.1),
    "ex-pt-1": D.cosseno([1, 2, 2], [2, 1, 2]), "ex-pt-2": 100 * D.iou(caixa(0, 0, 10, 10), caixa(0, 0, 10, 5)), "ex-pt-3": D.dice(caixa(0, 0, 9, 10), caixa(1, 0, 10, 10)), // 8 em comum, 10 na união: IoU = 0,8
    "ex-pt-4": D.tokensVit(224, 14, false), "ex-pt-5": 1024 * 10 + 10, "ex-pt-6": (2e6 * 384 * 4) / 1e9, "ex-pt-7": interPorIou(60, 60, 0.6),
  };
  ok(Math.abs(D.retorno([-1, 0, 0, 0, 0, 5], contas["ex-rl-7"])) < 1e-12, "ex-rl-7: com o γ da resposta o retorno tem de dar zero");
  const todos = Object.values(exercises).flat() as { id: string; answer: number; tolerance: number }[];
  for (const [id, val] of Object.entries(contas)) refaz(id, todos.find((x) => x.id === id), val);
  const quizContas: Record<string, number> = {
    "transformer-e-atencao-q3": sm[0], "transformer-e-atencao-q4": 768 / 12, "transformer-e-atencao-q6": D.parametrosAtencao(512),
    "transformer-e-atencao-q9": (12 * 2048 ** 2 * 2) / 2 ** 20, "transformer-e-atencao-q13": (8e9 * 2) / 1e9, "transformer-e-atencao-q10": Ac.flat().filter((p) => p > 0).length,
    "aprendizado-por-reforco-q2": D.retorno([1, 1, 1], 0.9), "aprendizado-por-reforco-q4": 2 / (1 - 0.95), "aprendizado-por-reforco-q5": 0.2 + 0.1 * (0.9 * 0.6 - 0.2),
    "aprendizado-por-reforco-q7": 100 * (0.9 + 0.1 / 4), "aprendizado-por-reforco-q9": D.retorno([0, 0, 10], 0.9), "aprendizado-por-reforco-q11": 84 * 84 * 4 * Math.log10(256), "aprendizado-por-reforco-q14": (1 - 0.5) / D.desvio([1, 0, 0, 1]),
    "vlms-q1": D.tokensVit(224, 16, false), "vlms-q3": 16 * 16 * 3, "vlms-q5": D.softmax([0.3, 0.25, 0.2], 0.01)[0], "vlms-q7": D.parametrosPatch(14, 3, 1024),
    "vlms-q9": (D.tokensVit(336, 14) / D.tokensVit(224, 16)) ** 2, "vlms-q10": 32768 ** 2 - 32768, "vlms-q12": perdaS(S0, 0.1),
    "modelos-pre-treinados-q2": D.cosseno([3, 4], [4, 3]), "modelos-pre-treinados-q4": D.iou(caixa(0, 0, 10, 10), caixa(5, 0, 15, 10)),
    "modelos-pre-treinados-q6": 768 * 37 + 37, "modelos-pre-treinados-q7": D.dice(caixa(0, 0, 12, 10), caixa(4, 0, 16, 10)), // 8 em comum, 16 na união: IoU = 0,5 "modelos-pre-treinados-q9": (1e6 * 768 * 4) / 1e9,
    "modelos-pre-treinados-q11": interPorIou(60, 60, 0.6),
  };
  const dl = subjects.find((x) => x.id === "deep-learning")!;
  const novos = ["aprendizado-por-reforco", "modelos-pre-treinados", "transformer-e-atencao", "vlms"];
  const quizU3 = dl.topics.filter((t) => novos.includes(t.slug));
  if (quizU3.length !== 4) err(`dl u3: esperava 4 tópicos, achei ${quizU3.length}`);
  for (const [id, val] of Object.entries(quizContas)) refaz(id, quizU3.flatMap((t) => t.quiz).flatMap((q) => (q.kind === "num" && q.id === id ? [q] : []))[0], val);
  for (const t of quizU3) {
    if (t.quiz.length < 12 || t.quiz.filter((q) => q.nivel === 5).length < 2) err(`deep-learning/${t.slug}: quiz abaixo da meta (12 questões, 2 no nível 5)`);
    if (t.quiz.some((q) => q.nivel === undefined)) err(`deep-learning/${t.slug}: questão sem nível`);
    const faltam = [1, 2, 3, 4, 5].filter((n) => !t.quiz.some((q) => q.nivel === n));
    if (faltam.length) err(`deep-learning/${t.slug}: faltam os níveis ${faltam.join(", ")}`);
    if (t.quiz.some((q, i) => i > 0 && (q.nivel ?? 0) < (t.quiz[i - 1].nivel ?? 0))) err(`deep-learning/${t.slug}: quiz fora da ordem de nível`);
    if (!t.simulation || !t.moreSimulations?.length) err(`deep-learning/${t.slug}: esperava duas simulações`);
    if ((exercises[`deep-learning/${t.slug}`] ?? []).length < 7) err(`deep-learning/${t.slug}: menos de 7 exercícios`);
  }
}

// Resposta exata, de marcar (15π/2, e³, √2/4): a expressão é lida e calculada, bate com o gabarito e com a conta refeita,
// a certa vem simplificada, as erradas são outros números e tudo vira fórmula sem erro
{
  const X = await import("../src/lib/exato.ts");
  const { exercises } = await import("../src/content/exercises.ts");
  const katex = (await import("katex")).default;
  const ok = (cond: boolean, msg: string) => cond || err(`lib/exato: ${msg}`);
  // o leitor, contra valores calculados aqui
  for (const [s, v, tex] of [
    ["15π/2", 7.5 * Math.PI, "\\dfrac{15\\pi}{2}"], ["−√2/4", -Math.SQRT2 / 4, "-\\dfrac{\\sqrt{2}}{4}"], ["80/(3π)", 80 / 3 / Math.PI, "\\dfrac{80}{3\\pi}"],
    ["ln(3/2)", Math.log(1.5), "\\ln\\left(\\dfrac{3}{2}\\right)"], ["2e²/(1 + e)³", (2 * Math.E ** 2) / (1 + Math.E) ** 3, "\\dfrac{2e^{2}}{(1 + e)^{3}}"], ["5^(−1/5)", 0.2 ** 0.2, "5^{-1/5}"],
    ["1/4¹⁰", 0.25 ** 10, "\\dfrac{1}{4^{10}}"], ["1 − ln 0,8", 1 - Math.log(0.8), "1 - \\ln 0{,}8"], ["10(√5 − 1)", 10 * (Math.sqrt(5) - 1), "10(\\sqrt{5} - 1)"], ["e^(−√2)", Math.exp(-Math.SQRT2), "e^{-\\sqrt{2}}"],
  ] as [string, number, string][]) ok(Math.abs(X.valorExato(s) - v) < 1e-12 && X.texExato(s) === tex, `${s}: ${X.valorExato(s)} (esperado ${v}), ${X.texExato(s)}`);
  for (const s of ["80/3π", "2 +", "x + 1", "e^2", "(1 + e", "3 4", ""]) { let leu = true; try { X.lerExato(s); } catch { leu = false; } ok(!leu, `"${s}" devia ser recusado`); }
  ok(X.porSimplificar("√32") !== null && X.porSimplificar("6π/4") !== null && X.porSimplificar("11/√3") !== null && X.porSimplificar("4√2") === null && X.porSimplificar("15π/2") === null, "simplificação");
  // campo digitado: vírgula, ponto, potência de dez, fração e sinal de menos do teclado do celular
  for (const [t, v] of [["1,5", 1.5], ["-1.5", -1.5], ["−0,25", -0.25], ["1,2e-3", 0.0012], ["4/3", 4 / 3], [" 1 / 4 ", 0.25], ["1,8·10^-5", 1.8e-5], ["1,8 × 10⁻⁵", 1.8e-5], ["2x10^3", 2000], ["-3*10²", -300]] as [string, number][]) if (Math.abs(parseNum(t) - v) > 1e-15) err(`parseNum("${t}") = ${parseNum(t)}`);
  for (const [n, t] of [[6.12e-15, "0"], [-5.68e-14, "0"], [5.88e-7, "5,88\u00A0×\u00A010⁻⁷"], [838010, "8,38\u00A0×\u00A010⁵"], [0.93, "0,93"], [-141.42, "-141,4"], [10000, "10.000"], [Infinity, "∞"]] as [number, string][]) if (fmt(n) !== t) err(`fmt(${n}) = "${fmt(n)}", esperado "${t}"`);
  for (const t of ["", "abc", "1/0", "1/2/3", "/2", "1/", "1,5*103"]) if (!Number.isNaN(parseNum(t))) err(`parseNum("${t}") devia ser NaN`);

  const posicao = [0, 0, 0, 0]; let n = 0;
  const itens = subjects.flatMap((s) => s.topics.flatMap((t) => [
    ...t.quiz.flatMap((q) => (q.kind === "num" ? [{ ...q, onde: s.id, pergunta: q.prompt }] : [])),
    ...(exercises[`${s.id}/${t.slug}`] ?? []).map((e) => ({ ...e, onde: s.id, pergunta: e.statement })),
  ]));
  for (const q of itens) {
    if (!q.alternativas) {
      // quem arredonda para 3 algarismos, como a resolução faz, tem de acertar; nestas duas a resposta é o decimal inteiro
      if (!Number.isInteger(q.answer) && !["ex-gr-8", "ex-ext-6"].includes(q.id) && !close(Number(q.answer.toPrecision(3)), q.answer, q.tolerance)) err(`${q.id}: ${q.answer} arredondado para 3 algarismos é recusado`);
      // o formato que o Davi pediu para trocar em 24/12: valor exato pedido como número comprido
      if (["calculo-2", "deep-learning"].includes(q.onde) && /unidades de 10|casas|digite \d|valor numérico/i.test(q.pergunta)) err(`${q.id}: pede um número comprido; use alternativas com o valor exato`);
      continue;
    }
    n++;
    if (q.alternativas.length !== 4) err(`${q.id}: ${q.alternativas.length} alternativas, esperava 4`);
    let v: number[];
    try { v = q.alternativas.map((a) => X.valorExato(a)); } catch (e) { err(`${q.id}: ${(e as Error).message}`); continue; }
    if (!(Math.abs(v[0] - q.answer) <= 1e-5 * Math.abs(v[0]))) err(`${q.id}: a alternativa certa vale ${v[0]}, e o gabarito é ${q.answer}`);
    const falta = X.porSimplificar(q.alternativas[0]);
    if (falta) err(`${q.id}: "${q.alternativas[0]}" não está simplificada: ${falta}`);
    v.forEach((a, i) => v.slice(0, i).forEach((b, j) => { if (Math.abs(a - b) <= 1e-6 * Math.max(Math.abs(a), Math.abs(b))) err(`${q.id}: "${q.alternativas![i]}" e "${q.alternativas![j]}" valem o mesmo`); }));
    if (!refeitas.has(q.id)) err(`${q.id}: resposta exata sem conta refeita neste arquivo`);
    const op = X.opcoesExatas(q.id, q.alternativas, q.unit);
    if (op.filter((o) => o.certa).length !== 1 || new Set(op.map((o) => o.texto)).size !== 4) err(`${q.id}: alternativas embaralhadas errado`);
    posicao[op.findIndex((o) => o.certa)]++;
    for (const a of q.alternativas) try { katex.renderToString(X.texExato(a), { throwOnError: true, strict: (c: string, m: string) => { throw new Error(`${c}: ${m}`); } }); } catch (e) { err(`${q.id}: "${a}": ${(e as Error).message}`); }
  }
  if (Math.max(...posicao) > 0.4 * n || Math.min(...posicao) < 0.1 * n) err(`respostas exatas: posição da certa desequilibrada: ${posicao.join(", ")}`);
  console.log(`respostas exatas de marcar=${n}, posição da certa ${posicao.join("/")}`);
}

// TeX: toda fórmula ($$ em linha própria, ou $...$ inline) precisa renderizar no KaTeX
// em modo estrito. Também recusa caractere de controle em qualquer texto: em string TS,
// "\frac" vira form feed + "rac" e "\nabla" vira quebra de linha, e o KaTeX não reclama.
{
  const katex = (await import("katex")).default;
  await import("katex/contrib/mhchem");
  const { exercises } = await import("../src/content/exercises.ts");
  const { luaSpecs } = await import("../src/content/problems/lua.ts");
  let nTex = 0;
  const render = (t: string, displayMode: boolean, where: string) => {
    nTex++;
    try {
      katex.renderToString(t, { displayMode, throwOnError: true, trust: false, strict: (c: string, m: string) => { throw new Error(`${c}: ${m}`); } });
    } catch (e) {
      err(`${where}: TeX inválido "${t}": ${(e as Error).message.split("\n")[0]}`);
    }
  };
  const walk = (v: unknown, where: string) => {
    if (typeof v === "string") {
      if (/[\u0000-\u0008\u000b-\u001f]/.test(v)) err(`${where}: caractere de controle no texto (barra simples num comando TeX?)`);
      for (const line of v.split("\n")) {
        const m = line.match(/^\s*\$\$\s?(.*?)\s*(\$\$)?\s*$/);
        if (m) render(m[1], true, where);
        else for (const im of line.matchAll(/\$([^$\n]+?)\$/g)) render(im[1], false, where);
      }
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, `${where}.${k}`);
  };
  for (const s of subjects) for (const t of s.topics) walk(t, `${s.id}/${t.slug}`);
  walk(exercises, "exercícios");
  walk(problems, "problemas");
  walk(luaSpecs, "lua");
  if (nTex < 170) err(`TeX: só ${nTex} fórmulas encontradas (esperado ≥ 170); o varredor quebrou?`);
  console.log(`fórmulas TeX=${nTex}`);

  // No código-fonte: barra simples + letra numa fórmula some sem erro ("\sum" vira "sum",
  // "\cdot" vira "cdot") e o KaTeX desenha as letras em itálico. Em fórmula, a barra do TeX
  // tem de vir dobrada (\\sum). \n \t \r \f \b \v já viram caractere de controle, pegos acima.
  const { readdirSync, readFileSync, statSync } = await import("node:fs");
  const { join } = await import("node:path");
  const dir = new URL("../src/content/", import.meta.url).pathname;
  const files = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : f.endsWith(".ts") ? [join(d, f)] : []));
  for (const f of files(dir)) {
    readFileSync(f, "utf8").split("\n").forEach((line, i) => {
      const k = line.indexOf("$$");
      if (k < 0) return;
      const m = line.slice(k).match(/(?<!\\)(?:\\\\)*\\([a-mo-qsuw-zA-Z])/);
      if (m) err(`${f.slice(dir.length)}:${i + 1}: barra simples antes de "${m[1]}" numa fórmula (use \\\\ no código)`);
    });
  }
}

// arquivo de progresso (/progresso): ida e volta sem perda, junção sem perder nada, lixo recusado
{
  const P = await import("../src/lib/progress-file.ts");
  const a = { cards: { q1: { box: 2, due: 100, seen: 3, right: 2 }, q2: { box: 1, due: 90, seen: 1, right: 0 } }, solved: { p1: 500 }, quizBest: { "x/y": 0.5 }, visited: { "x/y": 10 } };
  const b = { cards: { q1: { box: 1, due: 95, seen: 2, right: 1 }, q3: { box: 3, due: 120, seen: 4, right: 4 } }, solved: { p1: 300, p2: 700 }, quizBest: { "x/y": 0.75 }, visited: { "x/y": 20, "x/z": 5 } };
  const ida = P.lerArquivo(JSON.stringify(P.montarArquivo(a, { p1: { code: "return 1" } })));
  if (!ida.ok || JSON.stringify(ida.arquivo.progresso) !== JSON.stringify(a) || ida.arquivo.lua.p1?.code !== "return 1") err("progresso: salvar e carregar não devolve o mesmo progresso");
  const j = P.juntar(a, b);
  if (j.cards.q1.seen !== 3 || !j.cards.q2 || !j.cards.q3 || j.solved.p1 !== 300 || !j.solved.p2 || j.quizBest["x/y"] !== 0.75 || j.visited["x/y"] !== 10 || !j.visited["x/z"])
    err(`progresso: juntar perdeu ou trocou algo: ${JSON.stringify(j)}`);
  if (JSON.stringify(P.juntar(a, b)) !== JSON.stringify(P.juntar(P.juntar(a, b), b))) err("progresso: juntar duas vezes muda o resultado");
  for (const lixo of ["nada", "{}", '{"app":"outro","versao":1,"progresso":{}}', '{"app":"estudos-ect","versao":99,"progresso":{}}'])
    if (P.lerArquivo(lixo).ok) err(`progresso: aceitou arquivo inválido: ${lixo}`);
  const ruim = P.lerArquivo(JSON.stringify({ app: "estudos-ect", versao: 1, progresso: { cards: { q: { box: 9, due: 1, seen: 1, right: 1 }, ok: a.cards.q1 } } }));
  if (!ruim.ok || ruim.descartados !== 1 || !ruim.arquivo.progresso.cards.ok) err("progresso: registro com formato errado não foi descartado sozinho");
  // tempo de leitura: ida e volta, junção pelo maior tempo e valor estranho descartado
  const la = { ...a, leitura: { "x/y": 120, "x/z": 30 } };
  const lb = { ...b, leitura: { "x/y": 90, "x/w": 60 } };
  const idaL = P.lerArquivo(JSON.stringify(P.montarArquivo(la, {})));
  if (!idaL.ok || JSON.stringify(idaL.arquivo.progresso.leitura) !== JSON.stringify(la.leitura)) err("progresso: o tempo de leitura não voltou igual do arquivo");
  const jl = P.juntar(la, lb).leitura ?? {};
  if (jl["x/y"] !== 120 || jl["x/z"] !== 30 || jl["x/w"] !== 60) err(`progresso: juntar a leitura tem de ficar com o maior tempo de cada tópico: ${JSON.stringify(jl)}`);
  if ("leitura" in P.juntar(a, b)) err("progresso: juntar inventou um campo de leitura que nenhum dos dois tinha");
  const ruimL = P.lerArquivo(JSON.stringify({ app: "estudos-ect", versao: 1, progresso: { ...a, leitura: { "x/y": -5, "x/z": "dez", "x/w": 40 } } }));
  if (!ruimL.ok || ruimL.descartados !== 2 || ruimL.arquivo.progresso.leitura?.["x/w"] !== 40) err("progresso: tempo de leitura negativo ou não numérico não foi descartado");

  // arquivo hostil: nome que todo objeto já tem, registros demais, código enorme e texto acima do teto
  const carta = '{"box":1,"due":1,"seen":1,"right":1}';
  const sujo = P.lerArquivo(`{"app":"estudos-ect","versao":1,"progresso":{"cards":{"__proto__":${carta},"constructor":${carta},"toString":${carta},"ok":${carta}},"solved":{"__proto__":5},"quizBest":{},"visited":{}},"lua":{"__proto__":{"code":"x"},"a":{"code":"return 1"},"b":{"code":"${"x".repeat(P.TETO.codigo + 1)}"}}}`);
  if (!sujo.ok) err("progresso: um registro estranho derrubou o arquivo inteiro");
  else {
    const c = sujo.arquivo.progresso.cards;
    if (Object.keys(c).join() !== "ok" || Object.getPrototypeOf(c) !== Object.prototype || "box" in c) err(`progresso: __proto__ passou: ${Object.keys(c)}`);
    if (Object.keys(sujo.arquivo.lua).join() !== "a") err(`progresso: códigos Lua aceitos: ${Object.keys(sujo.arquivo.lua)}`);
    if (sujo.descartados !== 6) err(`progresso: ${sujo.descartados} registros descartados, esperado 6`);
  }
  if (({} as Record<string, unknown>).box !== undefined) err("progresso: o arquivo mexeu em todos os objetos da página");
  const muitos = P.lerArquivo(JSON.stringify({ app: "estudos-ect", versao: 1, progresso: { cards: {}, solved: Object.fromEntries(Array.from({ length: P.TETO.registros + 50 }, (_, i) => [`p${i}`, 1])), quizBest: {}, visited: {} } }));
  if (!muitos.ok || Object.keys(muitos.arquivo.progresso.solved).length !== P.TETO.registros || muitos.descartados !== 50) err("progresso: o teto de registros não valeu");
  const enorme = P.lerArquivo(" ".repeat(P.TETO.texto + 1));
  if (enorme.ok || !/grande demais/.test(enorme.erro)) err("progresso: arquivo acima do teto foi lido");
}

// grade curricular (/grade): dados do SIGAA coerentes, requisitos legíveis, planejador sem violar requisito, índices
{
  const D = await import("../src/content/grade/dados.ts");
  const G = await import("../src/lib/grade.ts");
  const P = await import("../src/lib/progress-file.ts");
  const PT = await import("../src/lib/plano-turmas.ts");
  const { opcoesDeTurma } = await import("../src/lib/party.ts");
  const { choque, turmasPorCodigo } = await import("../src/lib/horario.ts");
  const porTurma = turmasPorCodigo((await import("../src/content/grade/turmas.ts")).turmas);
  const ge = (m: string) => err(`grade: ${m}`);

  // encaixe de turmas, à mão: cabe trocando de turma, par que sempre bate, e três que batem só juntas
  {
    const T = (code: string, turma: string, horario: string) => ({ code, nome: code, turma, vagas: 1, horario: `${horario} (22/02/2027 - 03/07/2027)` });
    const ver = (ts: ReturnType<typeof T>[], cods: string[]) => PT.encaixe(turmasPorCodigo(ts), cods);
    const a = ver([T("AAA0001", "01", "24M12"), T("AAA0001", "02", "35M12"), T("AAA0002", "01", "24M12")], ["AAA0001", "AAA0002", "AAA0009"]);
    if (!a?.cabe || a.turmas.AAA0001 !== "02" || a.turmas.AAA0002 !== "01") ge(`encaixe devia trocar a turma: ${JSON.stringify(a)}`);
    const b = ver([T("AAA0001", "01", "24M12"), T("AAA0002", "01", "24M23"), T("AAA0003", "01", "6N12")], ["AAA0003", "AAA0001", "AAA0002"]);
    if (!b || b.cabe || b.batem?.join() !== "AAA0001,AAA0002") ge(`par que sempre bate: ${JSON.stringify(b)}`);
    const tres = ["AAA0001", "AAA0002", "AAA0003"];
    const c = ver(tres.flatMap((x) => [T(x, "01", "24M12"), T(x, "02", "35M12")]), tres);
    if (!c || c.cabe || c.batem !== null) ge(`três matérias em dois horários: ${JSON.stringify(c)}`);
    if (PT.codigosSemTurma(G.montarGrade(D.estruturas.generalista, D.componentes), new Map()).length) ge("sem dados de turma, nenhuma matéria pode ser dada como sem turma");
  }

  // leitor de expressões: precedência (E antes de OU), parênteses e erro em lixo
  const e1 = G.lerExpr("( ECT3101 OU ECT2101 ) E ( ECT3102 )");
  if (!G.satisfaz(e1, (c) => c === "ECT2101" || c === "ECT3102") || G.satisfaz(e1, (c) => c === "ECT3101")) ge("E/OU com parênteses avaliado errado");
  const e2 = G.lerExpr("AAA0001 E AAA0002 OU AAA0003");
  if (!G.satisfaz(e2, (c) => c === "AAA0003") || G.satisfaz(e2, (c) => c === "AAA0001")) ge("precedência: E tem de ligar antes de OU");
  if (G.lerExpr("-") !== null || G.lerExpr(null) !== null) ge("\"-\" tem de virar sem requisito");
  for (const lixo of ["( ECT3101", "ECT3101 E", "foo"])
    try {
      G.lerExpr(lixo);
      ge(`aceitou expressão inválida: ${lixo}`);
    } catch {}

  for (const e of Object.values(D.estruturas)) {
    const pre = `grade ${e.id}:`;
    const codes = [...e.obrigatorias.map((o) => o.code), ...e.optativas];
    if (new Set(codes).size !== codes.length) err(`${pre} código repetido na estrutura`);
    for (const c of codes) if (!D.componentes[c]) err(`${pre} ${c} sem detalhe`);
    const chObrig = e.obrigatorias.reduce((a, o) => a + (D.componentes[o.code]?.ch ?? 0), 0);
    if (chObrig + e.chOptMin + e.chCompl !== e.chTotal) err(`${pre} obrigatórias ${chObrig} h + optativas ${e.chOptMin} h + complementares ${e.chCompl} h ≠ ${e.chTotal} h`);
    for (const c of codes)
      for (const k of ["pre", "co"] as const)
        try {
          G.lerExpr(D.componentes[c][k]);
        } catch (x) {
          err(`${pre} ${c}.${k}: ${(x as Error).message}`);
        }
    const g = G.montarGrade(e, D.componentes);
    try {
      G.arvore(g, codes);
    } catch (x) {
      err(`${pre} ${(x as Error).message}`);
    }
    // obrigatória cujo pré-requisito obrigatório (sem alternativa) está num semestre ideal igual ou posterior
    const obrig = new Map(e.obrigatorias.map((o) => [o.code, o.nivel]));
    for (const o of e.obrigatorias) {
      const r = G.precisa(g.itens.get(o.code)!.pre, () => false, (c) => obrig.has(c));
      for (const d of r ?? []) if (obrig.get(d)! >= o.nivel) err(`${pre} ${o.code} (${o.nivel}º) depende de ${d} (${obrig.get(d)}º)`);
    }

    // com as turmas do próximo semestre: nada sem turma entra nele, e o que ele põe só é dito sem choque se cabe mesmo
    const comTurmas = PT.turmasNoPlano(g, porTurma);
    const { semTurma } = comTurmas;
    if (!semTurma.length || semTurma.length > 0.75 * g.itens.size) err(`${pre} ${semTurma.length} de ${g.itens.size} matérias sem turma: os dados das turmas mudaram?`);
    for (const nivel of [0, 1, 2, 3, 4]) {
      const feitas = e.obrigatorias.filter((o) => o.nivel <= nivel).map((o) => o.code);
      const ent = G.entradaDoPerfil(g, { feitas, quero: [], ...comTurmas, sugerir: { notas: {}, outras: [] } }, "adequado");
      const p = G.planejar(g, ent);
      for (const m of G.conferirPlano(g, ent, p)) err(`${pre} com turmas, ${nivel} semestres pagos: ${m}`);
      const cods = p.semestres[0].map((v) => v.code);
      const x = PT.encaixe(porTurma, cods);
      if (!x?.cabe) err(`${pre} ${nivel} semestres pagos: as matérias do próximo semestre batem no horário: ${cods}`);
      else {
        const ps = cods.filter((c) => x.turmas[c]).map((c) => opcoesDeTurma(porTurma, c).find((o) => o.turma === x.turmas[c])!.periodos);
        if (ps.length !== cods.length || ps.some((a, i) => ps.slice(i + 1).some((b) => choque(a, b).length))) err(`${pre} encaixe com choque ou faltando matéria: ${JSON.stringify(x.turmas)}`);
      }
      for (const c of p.porChoque) if (cods.includes(c) || comTurmas.cabe([...cods, c])) err(`${pre} ${c} ficou para depois por choque, mas cabe com ${cods}`);
    }

    // planejador: do zero, no prazo padrão, tem de dar e não violar nada
    const zero = { feitas: [], quero: [], meta: e.prazoPadrao, chMax: e.chMaxPeriodo };
    const p0 = G.planejar(g, zero);
    for (const m of G.conferirPlano(g, zero, p0)) err(`${pre} plano do zero: ${m}`);
    if (!p0.metaPossivel || p0.semestres.length > e.prazoPadrao) err(`${pre} do zero não fecha em ${e.prazoPadrao} semestres (deu ${p0.semestres.length})`);
    const chPlano = p0.semestres.flat().reduce((a, v) => a + v.ch, 0);
    if (chPlano !== chObrig + e.chOptMin) err(`${pre} plano do zero soma ${chPlano} h, esperado ${chObrig + e.chOptMin} h`);
    if (p0.minimo < p0.cadeiaCritica.length) err(`${pre} mínimo ${p0.minimo} menor que a cadeia crítica ${p0.cadeiaCritica.length}`);
    // meta impossível: diz que não dá e devolve o plano mais curto, ainda válido
    const um = { ...zero, meta: 1 };
    const p1 = G.planejar(g, um);
    if (p1.metaPossivel || p1.semestres.length !== p1.minimo) err(`${pre} meta de 1 semestre deveria ser impossível`);
    for (const m of G.conferirPlano(g, um, p1)) err(`${pre} plano com meta impossível: ${m}`);

    // sorteio: históricos e escolhas aleatórias (semente fixa) nunca geram plano que viola requisito
    // (um terço dos sorteios também tem teto de matérias por semestre, como os perfis)
    let semente = 7;
    const rnd = () => ((semente = (semente * 1103515245 + 12345) % 2147483648) / 2147483648);
    for (let k = 0; k < 120; k++) {
      const ent = {
        feitas: codes.filter(() => rnd() < 0.25),
        quero: e.optativas.filter(() => rnd() < 0.03),
        meta: 1 + Math.floor(rnd() * 9),
        chMax: 120 + 30 * Math.floor(rnd() * 13),
        ...(k % 3 === 0 ? { maxMaterias: 3 + Math.floor(rnd() * 7) } : {}),
        ...(k % 2 === 0 ? comTurmas : {}),
      };
      const p = G.planejar(g, ent);
      const errs = G.conferirPlano(g, ent, p);
      if (errs.length) {
        err(`${pre} sorteio ${k}: ${errs.slice(0, 3).join("; ")}`);
        break;
      }
      if (p.metaPossivel && p.semestres.length > ent.meta) {
        err(`${pre} sorteio ${k}: disse que a meta ${ent.meta} dá, mas o plano tem ${p.semestres.length}`);
        break;
      }
    }

    // contexto de sugestão: as obrigatórias da outra estrutura, sem notas, como quem ainda não pôs o histórico
    const ctx = { notas: {} as Record<string, number>, outras: G.outrasEstruturas(Object.values(D.estruturas), e) };
    if (ctx.outras.length !== 14 || ctx.outras.some((o) => /diurno|noturno/.test(o.nome) || !/^(ênfase em [A-Z]|estrutura generalista$)/.test(o.nome))) err(`${pre} outras estruturas: ${ctx.outras.map((o) => o.nome).join(", ")}`);

    // perfis de ritmo: do zero, com metade das obrigatórias feitas e no meio do curso, com 14 pagas e 6 sendo pagas, o
    // caso em que Adequado e Trabalho davam o mesmo plano. Cada perfil respeita os tetos, não viola requisito, acaba
    // exatamente na meta que recebeu, nunca antes do mais pesado, e só empata com ele quando um semestre a mais
    // deixaria a média abaixo do mínimo da faixa.
    const meioDoCurso = ["ECT3101", "ECT3102", "ECT3103", "ECT3104", "ECT3105", "ECT3106", "ECT3107", "ECT3108", "DCO3002", "ECT3201", "ECT3202", "ECT3205", "ECT3207", "ECT3305", "ECT3302", "ECT3308", "ECT3695", "ECT3307", "ECT3414", "ECT3206"].filter((c) => g.itens.has(c));
    for (const [rotulo, feitas] of [["do zero", []], ["metade", e.obrigatorias.filter((_, i) => i % 2 === 0).map((o) => o.code)], ["meio do curso", meioDoCurso]] as const) {
      let antes = 0;
      const sems: number[] = [];
      for (const comSugestao of [false, true]) {
        antes = 0;
        for (const perfil of ["impossivel", "semvida", "adequado", "trabalho", "eterno"] as const) {
          const ent = G.entradaDoPerfil(g, { feitas: [...feitas], quero: [], ...(comSugestao ? { sugerir: ctx } : {}) }, perfil);
          const p = G.planejar(g, ent);
          const P = G.PERFIS.find((x) => x.id === perfil)!;
          const tag = `${pre} ${rotulo}, perfil ${perfil}${comSugestao ? " com sugestão" : ""}`;
          for (const m of G.conferirPlano(g, ent, p)) err(`${tag}: ${m}`);
          if (P.max && p.semestres.some((s) => s.length > P.max!)) err(`${tag}: semestre com mais de ${P.max} matérias`);
          if (!p.metaPossivel || p.semestres.length > ent.meta || p.semestres.length < p.minimo) err(`${tag}: ${p.semestres.length} semestres, meta ${ent.meta}, mínimo ${p.minimo}`);
          if (p.semestres.length < antes) err(`${tag} termina em ${p.semestres.length}, antes do perfil mais pesado (${antes})`);
          if (!comSugestao && perfil !== "impossivel" && p.semestres.length === antes && P.min && p.nFalta / (antes + 1) >= P.min)
            err(`${tag}: empatou com o mais pesado em ${antes} semestres, mas ${p.nFalta} matérias em ${antes + 1} ainda dariam ${(p.nFalta / (antes + 1)).toFixed(1)} por semestre`);
          if (perfil === "eterno" && feitas.length === 0 && p.semestres.length < Math.ceil(p.nFalta / 4)) err(`${tag}: ${p.nFalta} matérias em ${p.semestres.length} semestres com no máximo 4`);
          if (!comSugestao) sems.push(p.semestres.length);
          antes = p.semestres.length;
        }
      }
      // o pedido de 09/12: no meio do curso, Adequado e Trabalho não podem dar o mesmo número de semestres
      if (rotulo === "meio do curso" && e.id === "generalista" && sems[2] === sems[3]) err(`${pre} meio do curso: Adequado e Trabalho empataram em ${sems[2]} semestres`);
    }

    // optativas sugeridas: em sorteios de histórico, nenhuma viola requisito, nenhuma é obrigatória, parte de
    // matéria, repetida ou equivalente ao que já foi pago, e junto com o resto cobrem o mínimo de optativas
    semente = 11;
    for (let k = 0; k < 60; k++) {
      const ent = {
        feitas: codes.filter(() => rnd() < 0.3),
        quero: e.optativas.filter(() => rnd() < 0.02),
        meta: 1 + Math.floor(rnd() * 9),
        chMax: e.chMaxPeriodo,
        ...(k % 2 === 0 ? { maxMaterias: 4 + Math.floor(rnd() * 5) } : {}),
        ...(k % 3 === 0 ? comTurmas : {}),
        sugerir: { ...ctx, notas: Object.fromEntries(e.optativas.filter(() => rnd() < 0.02).map((c) => [c, 5 + Math.round(rnd() * 50) / 10])) },
      };
      const p = G.planejar(g, ent);
      const tag = `${pre} sugestão ${k}`;
      for (const m of G.conferirPlano(g, ent, p).slice(0, 2)) err(`${tag}: ${m}`);
      const todos = p.semestres.flat();
      const sug = todos.filter((v) => v.motivo === "sugerida");
      if (new Set(todos.map((v) => v.code)).size !== todos.length) err(`${tag}: código repetido no plano`);
      const pagosEq = G.ocupadosDe(g, [...ent.feitas, ...Object.keys(ent.sugerir.notas)]);
      for (const v of sug) {
        const it = g.itens.get(v.code)!;
        if (it.obrigatoria || v.code.includes(".")) err(`${tag}: ${v.code} sugerida é obrigatória ou parte de matéria`);
        if (G.equivalentes(g, v.code).some((c) => pagosEq.has(c))) err(`${tag}: ${v.code} sugerida é equivalente a algo já pago`);
        for (const w of todos) if (w.code !== v.code && G.equivalentes(g, w.code).some((c) => G.equivalentes(g, v.code).includes(c))) err(`${tag}: ${v.code} e ${w.code} são equivalentes e estão os dois no plano`);
      }
      const chOpt = (cs: string[]) => cs.reduce((a, c) => a + (g.itens.get(c) && !g.itens.get(c)!.obrigatoria ? g.itens.get(c)!.ch : 0), 0);
      const cobre = chOpt(ent.feitas) + chOpt(todos.filter((v) => v.motivo !== "livre").map((v) => v.code)) + todos.filter((v) => v.motivo === "livre").reduce((a, v) => a + v.ch, 0);
      if (p.semRequisito.length === 0 && cobre < e.chOptMin) err(`${tag}: optativas cobrem ${cobre} h, mínimo ${e.chOptMin}`);
      if (errors.length > 40) break;
    }

    // caso de quem pagou Redes I do DCO: Redes de Computadores do DCA é equivalente pelo código antigo DCO1003 e não
    // pode ser sugerida; e alguma sugestão continua Redes I
    if (e.id === "generalista") {
      const p = G.planejar(g, { feitas: meioDoCurso, quero: [], meta: 4, chMax: e.chMaxPeriodo, sugerir: { ...ctx, notas: { DCO3002: 9 } } });
      const sug = p.semestres.flat().filter((v) => v.motivo === "sugerida");
      if (sug.some((v) => v.code === "DCA3605")) err("grade: sugeriu DCA3605, equivalente a Redes I (DCO3002) pelo DCO1003");
      if (!sug.some((v) => v.porque?.some((m) => m === "continua Redes de Computadores I"))) err(`grade: nenhuma sugestão continua Redes I: ${sug.map((v) => v.code).join(",")}`);
      if (sug.length < 10) err(`grade: meio do curso na generalista devia ter umas 16 sugestões, teve ${sug.length}`);
      // o filtro direto: com Programação Avançada paga, Redes de Computadores do DCA tem o pré-requisito cumprido, e
      // mesmo assim não pode aparecer, porque é equivalente a Redes I; Inteligência Artificial, do mesmo pré, aparece
      const feitas2 = [...meioDoCurso, "DCA3303", "ECT3304"];
      const lista = G.rankearOptativas(g, { feitas: feitas2, quero: [] }, { ...ctx, notas: { DCO3002: 9 } }, { antes: new Set(feitas2), ocupados: G.ocupadosDe(g, feitas2) });
      if (!G.satisfaz(g.itens.get("DCA3605")!.pre, (c) => feitas2.includes(c))) err("grade: o caso de teste devia cumprir o pré-requisito de DCA3605");
      if (lista.some((c) => c.code === "DCA3605")) err("grade: DCA3605 apareceu na lista, mas é equivalente a Redes I, já paga");
      if (!lista.some((c) => c.code === "DCA3606")) err("grade: DCA3606 devia aparecer, o pré-requisito está pago");
      if (lista.some((c) => c.code === "DCO3002" || c.code.includes("."))) err("grade: a lista trouxe matéria já paga ou parte de matéria");
      // a ordem que a página promete: continuar uma optativa sua vale mais que ser obrigatória em outra estrutura, seja em uma ou em dez
      const soOutras = lista.filter((c) => c.porque.every((m) => m.startsWith("obrigatória")) && c.porque.length);
      const continuam = lista.filter((c) => c.porque[0]?.startsWith("continua Redes"));
      if (!soOutras.length || !continuam.length || Math.max(...soOutras.map((c) => c.pontos)) >= Math.min(...continuam.map((c) => c.pontos))) err(`grade: ser obrigatória em outras estruturas passou na frente de continuar Redes I: ${lista.slice(0, 5).map((c) => `${c.code} ${c.pontos.toFixed(1)} (${c.porque.join("; ")})`).join(" | ")}`);
      if (lista.some((c) => c.porque.join("; ").length > 260)) err("grade: motivo comprido demais numa sugestão");
    }
  }

  // planejador num caso pequeno feito à mão: A → B → C em cadeia, D correquisito de B
  {
    const comps = {
      A: { code: "AAA0001", name: "A", ch: 60, pre: null, co: null, equiv: null },
      B: { code: "AAA0002", name: "B", ch: 60, pre: "( AAA0001 )", co: "( AAA0004 )", equiv: null },
      C: { code: "AAA0003", name: "C", ch: 60, pre: "( AAA0002 )", co: null, equiv: null },
      D: { code: "AAA0004", name: "D", ch: 30, pre: null, co: null, equiv: null },
      E: { code: "AAA0005", name: "E", ch: 60, pre: "( AAA0001 OU XXX9999 )", co: null, equiv: null },
      F: { code: "AAA0006", name: "F", ch: 60, pre: "( XXX9999 )", co: null, equiv: null },
    };
    const porCode = Object.fromEntries(Object.values(comps).map((c) => [c.code, c]));
    const est = { ...Object.values(D.estruturas)[0], chOptMin: 60, obrigatorias: ["AAA0001", "AAA0002", "AAA0003", "AAA0004"].map((code, i) => ({ code, nivel: [1, 2, 3, 2][i] })), optativas: ["AAA0005", "AAA0006"] };
    const g = G.montarGrade(est, porCode);
    const p = G.planejar(g, { feitas: [], quero: ["AAA0005", "AAA0006"], meta: 2, chMax: 480 });
    if (p.metaPossivel || p.minimo !== 3) err(`grade: cadeia A→B→C precisa de 3 semestres, deu mínimo ${p.minimo}`);
    const sem = (c: string) => p.semestres.findIndex((s) => s.some((v) => v.code === c));
    if (!(sem("AAA0001") < sem("AAA0002") && sem("AAA0002") < sem("AAA0003"))) err("grade: cadeia fora de ordem no plano");
    if (sem("AAA0004") > sem("AAA0002")) err("grade: correquisito D ficou depois de B");
    if (!p.semRequisito.some((s) => s.code === "AAA0006") || sem("AAA0006") !== -1) err("grade: F depende de código fora da grade e não podia entrar no plano");
    if (sem("AAA0005") < 1) err("grade: E (A ou fora da grade) tem de vir depois de A");
    if (p.chOptFalta !== 0) err(`grade: E cobre as 60 h de optativa, sobrou ${p.chOptFalta}`);
    const p3 = G.planejar(g, { feitas: [], quero: [], meta: 3, chMax: 480 });
    if (!p3.metaPossivel || p3.semestres.flat().filter((v) => v.motivo === "livre").length !== 1) err("grade: sem optativa marcada, falta 1 \"optativa a escolher\" de 60 h");
    const pa = G.planejar(g, { feitas: ["AAA0001"], quero: [], meta: 1, chMax: 90 });
    for (const m of G.conferirPlano(g, { feitas: ["AAA0001"], quero: [], meta: 1, chMax: 90 }, pa)) err(`grade: teto de 90 h: ${m}`);
    // teto de matérias: o conferidor acusa semestre acima dele, e o plano com teto 1 põe uma matéria por semestre
    const um = G.planejar(g, { feitas: [], quero: [], meta: 1, chMax: 480, maxMaterias: 1 });
    if (um.semestres.some((s) => s.length > 1) || G.conferirPlano(g, { feitas: [], quero: [], meta: 1, chMax: 480, maxMaterias: 1 }, um).length) err("grade: teto de 1 matéria por semestre não foi respeitado");
    const estourado = { ...um, semestres: [um.semestres.flat()] };
    if (!G.conferirPlano(g, { feitas: [], quero: [], meta: 1, chMax: 9999, maxMaterias: 2 }, estourado).some((m) => /acima do teto de 2/.test(m))) err("grade: conferirPlano não acusou semestre com matérias demais");
  }

  // índices: caso sintético conferido à mão (Python)
  // aprovadas: 8,0×60, 6,5×90, 9,0×30, sem nota×30; reprovada 60; trancada 30; P = 2, CHM 2400, DP 6
  {
    const r = G.indices(
      [
        { ch: 60, nota: 8, situacao: "aprovado" },
        { ch: 90, nota: 6.5, situacao: "aprovado" },
        { ch: 30, nota: 9, situacao: "aprovado" },
        { ch: 30, nota: null, situacao: "aprovado" },
        { ch: 60, nota: 3.2, situacao: "reprovado" },
        { ch: 30, nota: null, situacao: "trancado" },
      ],
      2,
      2400,
      6,
    );
    const perto = (a: number | null, b: number) => a !== null && Math.abs(a - b) < 1e-9;
    if (!perto(r.mc, (8 * 60 + 6.5 * 90 + 9 * 30) / 180)) err(`grade: MC ${r.mc}`);
    if (!perto(r.fech, 210 / 300)) err(`grade: FECH ${r.fech}`);
    if (!perto(r.fepl, 210 / 800)) err(`grade: FEPL ${r.fepl}`);
    if (!perto(r.iea, ((8 * 60 + 6.5 * 90 + 9 * 30) / 180) * (210 / 300) * (210 / 800))) err(`grade: IEA ${r.iea}`);
    // IRA: aprovadas com nota e a reprovada com 3,2; trancada e aprovada sem nota ficam de fora
    if (!perto(r.ira, (8 * 60 + 6.5 * 90 + 9 * 30 + 3.2 * 60) / 240)) err(`grade: IRA ${r.ira}`);
    if (G.indices([], 0, 2400, 6).iea !== null) err("grade: sem linha, IEA tem de ficar vazio");
    if (G.indices([], 0, 2400, 6).ira !== null) err("grade: sem linha, IRA tem de ficar vazio");
    const soReprov = G.indices([{ ch: 60, nota: 2, situacao: "reprovado" }], 1, 2400, 6);
    if (soReprov.mc !== null || !perto(soReprov.ira, 2)) err(`grade: só reprovação, MC vazia e IRA 2, deu ${soReprov.mc} e ${soReprov.ira}`);
    if (r.somaMC !== 8 * 60 + 6.5 * 90 + 9 * 30 || r.chMC !== 180 || !perto(r.somaIRA, r.somaMC + 3.2 * 60) || r.chIRA !== 240) err(`grade: somas da conta ${r.somaMC}/${r.chMC} e ${r.somaIRA}/${r.chIRA}`);
    // P contado pelos períodos das matérias
    const sem = (d: string) => G.semestreDe(new Date(`${d}T12:00:00`));
    if ([sem("2026-01-20"), sem("2026-02-02"), sem("2026-07-31"), sem("2026-08-01"), sem("2026-12-17")].join() !== "2025.2,2026.1,2026.1,2026.2,2026.2") err("grade: semestreDe errado");
    if (G.semestreAnterior("2026.1") !== "2025.2" || G.semestreAnterior("2026.2") !== "2026.1") err("grade: semestreAnterior errado");
    const ps = ["2025.1", "2025.2", "2025.1", undefined, "2025", "2026.2", "2027.1"];
    if (G.contarPeriodos(ps, "2026.2", false).join() !== "2025.1,2025.2") err(`grade: contarPeriodos sem o atual: ${G.contarPeriodos(ps, "2026.2", false)}`);
    if (G.contarPeriodos(ps, "2026.2", true).join() !== "2025.1,2025.2,2026.2") err(`grade: contarPeriodos com o atual: ${G.contarPeriodos(ps, "2026.2", true)}`);
    if (G.contarPeriodos(["2025.1"], "2026.1", true).join() !== "2025.1,2026.1") err("grade: com o atual, ele entra mesmo sem matéria lançada");
  }

  // arquivo de progresso com a grade: ida e volta, junção e arquivo antigo sem grade
  {
    const vazio = { cards: {}, solved: {}, quizBest: {}, visited: {} };
    const ga = { estrutura: "computacao" as const, marcas: { ECT3101: "feita" as const, DCA3606: "quero" as const, ECT3302: "cursando" as const, ECT3201: "cursando" as const }, meta: 5, chMax: 360, periodos: 3, pManual: true, contarAtual: true, contarCursando: false, perfil: "trabalho" as const, linhas: [{ id: "a", code: "ECT3101", nome: "x", ch: 60, nota: "7,5", situacao: "aprovado" as const, periodo: "2025.2" }] };
    const gb = { estrutura: "generalista" as const, marcas: { DCA3606: "feita" as const, ECT3102: "quero" as const, ECT3302: "quero" as const, ECT3201: "feita" as const }, meta: 3, chMax: 0, periodos: 1, pManual: false, contarAtual: false, contarCursando: true, perfil: "adequado" as const, linhas: [] };
    const ida = P.lerArquivo(JSON.stringify(P.montarArquivo(vazio, {}, ga)));
    if (!ida.ok || JSON.stringify(ida.arquivo.grade) !== JSON.stringify(ga)) err("grade: salvar e carregar não devolve a mesma grade (com Pagando, contarCursando, perfil e período da linha)");
    const j = P.juntarGrade(ga, gb)!;
    if (j.marcas.DCA3606 !== "feita" || j.marcas.ECT3101 !== "feita" || j.marcas.ECT3102 !== "quero" || j.estrutura !== "computacao" || j.linhas.length !== 1) err(`grade: juntar grades errado: ${JSON.stringify(j)}`);
    if (j.marcas.ECT3302 !== "cursando" || j.marcas.ECT3201 !== "feita") err(`grade: ao juntar, vale paguei > pagando > quero: ${JSON.stringify(j.marcas)}`);
    const semCampo = P.lerArquivo(JSON.stringify({ app: "estudos-ect", versao: 1, progresso: vazio, grade: { ...gb, contarCursando: undefined, perfil: undefined } }));
    if (!semCampo.ok || semCampo.arquivo.grade?.contarCursando !== true) err("grade: arquivo sem contarCursando tem de contar o que está pagando (padrão)");
    if (semCampo.ok && semCampo.arquivo.grade?.perfil !== "personalizado") err("grade: arquivo de antes dos perfis tem de abrir no personalizado (mantém a meta escolhida)");
    const semP = P.lerArquivo(JSON.stringify({ app: "estudos-ect", versao: 1, progresso: vazio, grade: { ...ga, pManual: undefined, contarAtual: undefined, linhas: [{ ...ga.linhas[0], periodo: undefined }] } }));
    if (!semP.ok || semP.arquivo.grade?.pManual !== true || semP.arquivo.grade?.contarAtual !== false) err("grade: arquivo de antes do P automático, com P digitado e linha sem período, tem de manter o P à mão");
    const perfilRuim = P.lerArquivo(JSON.stringify({ app: "estudos-ect", versao: 1, progresso: vazio, grade: { ...gb, perfil: "turbo" } }));
    if (!perfilRuim.ok || perfilRuim.arquivo.grade?.perfil !== "personalizado") err("grade: perfil desconhecido tem de virar personalizado");
    const antigo = P.lerArquivo(JSON.stringify({ app: "estudos-ect", versao: 1, progresso: vazio, lua: {} }));
    if (!antigo.ok || antigo.arquivo.grade !== undefined) err("grade: arquivo antigo sem grade tem de continuar valendo");
    const sujo = P.lerArquivo(JSON.stringify({ app: "estudos-ect", versao: 1, progresso: vazio, grade: { ...ga, marcas: { A: "talvez", B: "feita" }, linhas: [{ id: 1 }] } }));
    if (!sujo.ok || sujo.descartados !== 2 || sujo.arquivo.grade?.marcas.B !== "feita") err("grade: marca ou linha estranha não foi descartada sozinha");
  }

  // retrato do curso (grade-resumo.ts): o caminho feito, o que está liberado e o semestre inteiro num toque
  {
    const R = await import("../src/lib/grade-resumo.ts");
    const re = (m: string) => err(`retrato da grade: ${m}`);
    for (const e of Object.values(D.estruturas)) {
      const g = G.montarGrade(e, D.componentes);
      const hObrig = e.obrigatorias.reduce((a, o) => a + D.componentes[o.code].ch, 0);
      const vazio = R.caminho(g, {});
      if (vazio.pct !== 0 || vazio.h !== 0 || vazio.hTotal !== hObrig + e.chOptMin || vazio.obrig !== e.obrigatorias.length) re(`${e.id}: caminho vazio ${JSON.stringify(vazio)}`);
      const tudoObrig = Object.fromEntries(e.obrigatorias.map((o) => [o.code, "feita" as const]));
      if (R.caminho(g, tudoObrig).pct !== Math.floor((100 * hObrig) / (hObrig + e.chOptMin))) re(`${e.id}: só com as obrigatórias, ${R.caminho(g, tudoObrig).pct}%`);
      const tudo = Object.fromEntries([...g.itens.keys()].map((c) => [c, "feita" as const]));
      if (R.caminho(g, tudo).pct !== 100 || R.caminho(g, tudo).hOptFaltam !== 0) re(`${e.id}: com tudo pago, ${R.caminho(g, tudo).pct}%`); // optativa além do mínimo não passa de 100
      // o que está liberado é o que o planejador aceita no primeiro semestre: pré-requisito todo pago
      const ate2 = Object.fromEntries(e.obrigatorias.filter((o) => o.nivel <= 2).map((o) => [o.code, "feita" as const]));
      const livres = R.jaPode(g, ate2, false);
      for (const it of livres) if (ate2[it.code] || !it.obrigatoria || !G.satisfaz(it.pre, (c) => ate2[c] === "feita")) re(`${e.id}: ${it.code} não devia estar liberada`);
      const presas = [...g.itens.values()].filter((it) => it.obrigatoria && !ate2[it.code] && !livres.some((l) => l.code === it.code));
      for (const it of presas) if (G.satisfaz(it.pre, (c) => ate2[c] === "feita")) re(`${e.id}: ${it.code} devia estar liberada`);
      // semestre inteiro: um toque marca, outro tira, e o resto fica como estava
      const [, its] = R.niveis(g)[0];
      const um = R.semestreInteiro(its, { XX: "quero", [its[0].code]: "cursando" });
      if (!its.every((it) => um[it.code] === "feita") || um.XX !== "quero") re(`${e.id}: marcar o semestre inteiro`);
      if (JSON.stringify(R.semestreInteiro(its, um)) !== '{"XX":"quero"}') re(`${e.id}: tirar o semestre inteiro`);
    }
    const g = G.montarGrade(D.estruturas.generalista, D.componentes);
    const pg = Object.fromEntries(D.estruturas.generalista.obrigatorias.filter((o) => o.nivel === 1).map((o) => [o.code, "cursando" as const]));
    if (R.jaPode(g, pg, true).length <= R.jaPode(g, pg, false).length) re("contando o que está pagando, o próximo semestre libera mais matérias");
    if (R.jaPode(g, pg, true).some((it) => pg[it.code])) re("o que já está pagando não é o que falta pagar");
    for (const [s, v] of [["7,5", 7.5], ["", null], ["10", 10]] as const) if (R.lerNota(s) !== v) re(`nota "${s}" lida como ${R.lerNota(s)}`);
    for (const s of ["11", "-1", "abc", "7,5,2"]) if (!Number.isNaN(R.lerNota(s))) re(`nota "${s}" devia ser inválida`);
  }

  // histórico do SIGAA em PDF: leitor de PDF próprio, interpretação e aplicação na grade, com um PDF sintético
  // no mesmo formato (scripts/grade/historico-sintetico.ts). O histórico real só é conferido fora do repositório.
  {
    const T = await import("../src/lib/pdf-texto.ts");
    const H = await import("../src/lib/historico.ts");
    const S = await import("./grade/historico-sintetico.ts");
    const he = (m: string) => err(`histórico: ${m}`);
    const h = H.lerHistorico(await T.textoDoPdf(S.pdfHistoricoSintetico()));
    if (h.linhas.length !== S.LINHAS_SINTETICAS.length) he(`leu ${h.linhas.length} linhas, esperado ${S.LINHAS_SINTETICAS.length} (o ENADE, sem código, não conta)`);
    for (const [i, l] of S.LINHAS_SINTETICAS.entries()) {
      const x = h.linhas[i];
      const media = l.media === "--" ? null : Number(l.media.replace(",", "."));
      if (!x || x.periodo !== l.periodo || x.code !== l.code || x.nome !== l.nome || x.ch !== l.ch || x.media !== media || x.sigla !== l.sigla || x.marca !== (l.marca ?? "")) {
        he(`linha ${i} lida errado (acento WinAnsi, coluna ou marca): ${JSON.stringify(x)}`);
        break;
      }
    }
    if (h.periodos !== 2 || h.periodosLista.join() !== "2025.1,2025.2,2026.1") he(`períodos: P=${h.periodos} (2026.1 está em aberto, P tem de ser 2), lista ${h.periodosLista}`);
    if (h.mcOficial !== Number(S.MC_SINTETICA) || h.curriculo !== "03 - 2024.1" || h.desconhecidas.length) he(`cabeçalho: MC ${h.mcOficial}, currículo ${h.curriculo}, siglas desconhecidas ${h.desconhecidas}`);
    for (const [s, d] of [["APR", "aprovado"], ["APRN", "aprovado"], ["REPF", "reprovado"], ["REPMF", "reprovado"], ["TRANC", "trancado"], ["CANC", "cancelado"], ["MATR", "cursando"], ["DISP", "fora"], ["XPTO", null]] as const)
      if (H.destinoDe(s) !== d) he(`sigla ${s} → ${H.destinoDe(s)}, esperado ${d}`);

    const g = G.montarGrade(D.estruturas.generalista, D.componentes);
    const antes = { ECT3203: "feita" as const, DCA3606: "quero" as const, ECT3302: "quero" as const, ECT3301: "feita" as const };
    const a = H.aplicarHistorico(h, g, antes);
    const ord = (xs: string[]) => [...xs].sort().join();
    if (ord(a.pagas) !== "ECT3101,ECT3102,ECT3103,ECT3105,ECT3108,ECT3207") he(`pagas: ${ord(a.pagas)} (reprovada e depois aprovada conta; dispensa conta)`);
    if (ord(a.cursando) !== "ECT3206,ECT3302,ECT3414") he(`pagando: ${ord(a.cursando)}`);
    if (a.marcas.ECT3302 !== "cursando" || a.marcas.ECT3101 !== "feita" || a.marcas.ECT3105 !== "feita") he(`marcas: ${JSON.stringify(a.marcas)}`);
    if (a.marcas.ECT3203 !== undefined || a.desmarcadas.join() !== "ECT3203") he(`ECT3203 só foi trancada: tem de perder o Paguei (${a.marcas.ECT3203}, ${a.desmarcadas})`);
    if (a.marcas.DCA3606 !== "quero" || a.marcas.ECT3301 !== "feita" || a.mantidas !== 2) he(`marcas de códigos fora do histórico têm de ficar como estavam (${a.mantidas})`);
    if (a.foraDaGrade.map((x) => x.code).join() !== "XYZ9001") he(`fora da grade: ${JSON.stringify(a.foraDaGrade)}`);
    if (a.linhas.length !== 8 || a.linhas.some((l) => l.code === "ECT3302" || l.code === "ECT3105")) he(`linhas dos índices: ${a.linhas.length} (sem matrícula em aberto e sem dispensa)`);
    if (a.linhas[0].nome !== g.itens.get("ECT3101")!.name || a.linhas[0].nota !== "8,5" || a.linhas[0].periodo !== "2025.1") he(`linha 0: ${JSON.stringify(a.linhas[0])}`);
    if (a.equivalentes.length) he(`histórico todo do currículo atual não usa equivalência: ${JSON.stringify(a.equivalentes)}`);
    // currículo antigo: uma vale por duas obrigatórias, duas juntas valem por uma, em curso marca Pagando, e a eletiva fica de fora
    {
      const l = (code: string, destino: "aprovado" | "reprovado" | "cursando", periodo = "2023.1") => ({ periodo, code, nome: code, ch: 60, media: destino === "aprovado" ? 8 : null, sigla: destino === "aprovado" ? "APR" : destino === "cursando" ? "MATR" : "REP", marca: "", destino });
      const antigo = { ...h, linhas: [l("ECT2104", "aprovado"), l("ECT1112", "aprovado"), l("ECT1211", "aprovado"), l("ECT2201", "cursando"), l("ECT3207", "reprovado"), l("ECT2103", "aprovado", "2023.2"), l("ECT2206", "reprovado"), l("XYZ9001", "aprovado")] };
      const q = H.aplicarHistorico(antigo as never, g, { ECT3207: "cursando" });
      const eq = Object.fromEntries(q.equivalentes.filter((x) => g.itens.get(x.code)!.obrigatoria).map((x) => [x.code, `${x.marca}:${x.por.join("+")}`]));
      const quer = { ECT3102: "feita:ECT1112+ECT1211", ECT3202: "feita:ECT1211", ECT3206: "feita:ECT2104", ECT3301: "feita:ECT2104", ECT3207: "feita:ECT2103", ECT3302: "cursando:ECT2201" };
      const so = (o: Record<string, string>) => JSON.stringify(Object.entries(o).sort());
      if (so(eq) !== so(quer)) he(`equivalências do currículo antigo: ${JSON.stringify(eq)}`);
      if (q.marcas.ECT3207 !== "feita" || q.desmarcadas.length || q.marcas.ECT3303) he(`reprovar na nova e passar na antiga vale; reprovar na antiga não vale: ${JSON.stringify([q.marcas, q.desmarcadas])}`);
      if (q.foraDaGrade.map((x) => x.code).join() !== "ECT2206,XYZ9001") he(`fora da grade no currículo antigo: ${q.foraDaGrade.map((x) => x.code)}`);
    }
    const r = G.indices(a.linhas.map((l) => ({ ch: l.ch, nota: l.nota ? Number(l.nota.replace(",", ".")) : null, situacao: l.situacao })), a.periodos, 2400, 6);
    const perto = (x: number | null, y: number, tol = 1e-9) => x !== null && Math.abs(x - y) < tol;
    if (!perto(r.mc, 2467.5 / 330) || !perto(r.mc, h.mcOficial!, 5e-5)) he(`MC ${r.mc}, esperado 2467,5/330 e igual ao cabeçalho (${h.mcOficial})`);
    // IRA: a MC mais a reprovação de VGA em 2025.1, 4,0 × 60 h; a trancada fica de fora. 2707,5/390, conferido em Python
    if (!perto(r.ira, 2707.5 / 390)) he(`IRA ${r.ira}, esperado 2707,5/390`);
    if (!perto(r.fech, 330 / 450) || !perto(r.fepl, 330 / 800)) he(`FECH ${r.fech} (330/450) ou FEPL ${r.fepl} (330/800)`);

    for (const [bytes, msg] of [
      [new TextEncoder().encode("isto não é um pdf"), /não é um PDF/],
      [new TextEncoder().encode("%PDF-1.4\ntrailer << /Encrypt 5 0 R /Root 1 0 R >>"), /senha/],
    ] as const)
      try {
        await T.textoDoPdf(bytes);
        he(`aceitou arquivo que devia recusar (${msg})`);
      } catch (x) {
        if (!msg.test((x as Error).message)) he(`mensagem errada: ${(x as Error).message}`);
      }

    // PDF hostil ou estragado: tem de virar erro (ou texto nenhum) depressa, sem travar a aba nem encher a memória
    {
      const { deflateSync } = await import("node:zlib");
      const pdf = (...partes: (string | Uint8Array)[]) => new Uint8Array(Buffer.concat(["%PDF-1.4\n", ...partes].map((x) => Buffer.from(x as string, typeof x === "string" ? "latin1" : undefined))));
      const fluxo = (conteudo: string | Uint8Array) => {
        const z = deflateSync(conteudo);
        return [`1 0 obj <</Filter/FlateDecode/Length ${z.length}>>stream\n`, new Uint8Array(z), "\nendstream endobj\n"];
      };
      const MB = 1024 * 1024;
      const hostis: [string, Uint8Array, RegExp | null][] = [
        ["bomba: 64 MB de zeros em 64 KB", pdf(...fluxo(new Uint8Array(64 * MB))), /grande demais/],
        ["quatro fluxos de 10 MB", pdf(...[1, 2, 3, 4].flatMap(() => fluxo(new Uint8Array(10 * MB).fill(32)))), /grande demais/],
        ["arquivo acima do teto", pdf(new Uint8Array(T.LIMITES.arquivo)), /grande demais/],
        ["um dicionário que nunca fecha", pdf("<<", "a".repeat(6 * MB)), null],
        ["um milhão de <<", pdf("<<".repeat(MB)), null],
        ["dicionários dentro de um que nunca fecha", pdf("<<", "<<a>>".repeat(MB)), null],
        ["listas dentro de listas", pdf(...fluxo("[".repeat(2 * MB))), /malformado/],
        ["um texto de 2 milhões de letras", pdf(...fluxo(`BT [(${"a".repeat(2 * MB)})] TJ ET`)), null],
        ["100 mil textos soltos", pdf(...fluxo("BT 1 0 0 1 9 9 Tm (a) Tj ET ".repeat(100_000))), /grande demais/],
        ["parêntese que não fecha", pdf(...fluxo("BT (abc")), null],
        ["escape no fim do arquivo", pdf(...fluxo("BT (abc\\")), null],
        ["tamanho indireto que aponta para si", pdf("7 0 obj 7 0 obj <</Filter/FlateDecode/Length 7 0 R>>stream\nxx"), null],
        ["tamanho maior que o arquivo", pdf("<</Filter/FlateDecode/Length 999999999>>stream\nxx"), null],
      ];
      for (const [nome, bytes, esperado] of hostis) {
        const t0 = performance.now();
        let msg = "";
        try {
          H.lerHistorico(await T.textoDoPdf(bytes));
        } catch (x) {
          msg = (x as Error).message;
          if (x instanceof RangeError) he(`PDF hostil (${nome}): estourou a pilha ou a memória: ${msg}`);
        }
        const ms = performance.now() - t0;
        if (esperado ? !esperado.test(msg) : msg !== "") he(`PDF hostil (${nome}): mensagem "${msg}"`);
        if (ms > 4000) he(`PDF hostil (${nome}): levou ${Math.round(ms)} ms`);
      }
      // estragos ao acaso num histórico bom: 300 cópias com bytes trocados ou cortadas; nenhuma pode travar nem lançar erro interno
      const bom = S.pdfHistoricoSintetico();
      let semente = 7;
      const acaso = (n: number) => (semente = (semente * 48271) % 2147483647) % n;
      const t0 = performance.now();
      for (let i = 0; i < 300; i++) {
        const b = bom.slice(0, i % 3 === 0 ? 1 + acaso(bom.length) : bom.length);
        for (let k = 0; k < 1 + acaso(12); k++) b[acaso(b.length)] = acaso(256);
        try {
          H.lerHistorico(await T.textoDoPdf(b));
        } catch (x) {
          if (!/PDF/.test((x as Error).message)) he(`histórico estragado (${i}): erro interno "${(x as Error).message}"`);
        }
      }
      if (performance.now() - t0 > 8000) he(`300 históricos estragados levaram ${Math.round(performance.now() - t0)} ms`);
    }

    // estrutura pelo histórico: campo "Ênfase:" e lista de obrigatórias pendentes (as duas vêm da estrutura do aluno)
    const ler = async (op: Parameters<typeof S.pdfHistoricoSintetico>[1]) => H.lerHistorico(await T.textoDoPdf(S.pdfHistoricoSintetico(S.LINHAS_SINTETICAS, op)));
    const pendGen = S.pendentesDe(D.estruturas.generalista.obrigatorias);
    const pendComp = S.pendentesDe(D.estruturas.computacao.obrigatorias);
    const casos: [string, Parameters<typeof S.pdfHistoricoSintetico>[1], string | null, RegExp][] = [
      ["só o campo, sem ênfase", {}, "generalista", /campo Ênfase/],
      ["campo '-' e pendentes da generalista", { enfase: "-", pendentes: pendGen }, "generalista", /campo Ênfase.*pendentes/],
      ["campo da ênfase e pendentes dela", { enfase: "TECNOLOGIA DE COMPUTAÇÃO", pendentes: pendComp }, "computacao", /campo Ênfase.*pendentes.*DCA/],
      ["sem o campo, só pendentes da ênfase", { enfase: null, pendentes: pendComp }, "computacao", /^obrigatórias pendentes/],
      ["campo e pendentes discordam", { enfase: "-", pendentes: pendComp }, null, /discord|mas as obrigatórias/],
      ["ênfase que o site não tem", { enfase: "BIOTECNOLOGIA" }, null, /não está neste site/],
      ["campo de outra ênfase (Mecatrônica)", { enfase: "TECNOLOGIA MECATRÔNICA" }, "mecatronica", /campo Ênfase/],
      ["campo e pendentes de Computação Aplicada", { enfase: "COMPUTAÇÃO APLICADA", pendentes: S.pendentesDe(D.estruturas["computacao-aplicada"].obrigatorias) }, "computacao-aplicada", /campo Ênfase.*pendentes/],
      ["Materiais noturno: campo casa os dois turnos, fica o primeiro", { enfase: "TECNOLOGIA DE MATERIAIS", pendentes: S.pendentesDe(D.estruturas["materiais-noturno"].obrigatorias) }, "materiais", /campo Ênfase.*pendentes/],
      ["nem campo nem pendentes", { enfase: null }, null, /não diz a ênfase/],
    ];
    for (const [nome, op, id, motivo] of casos) {
      const hx = await ler(op);
      const r = H.estruturaDoHistorico(hx, D.estruturas);
      if (r.id !== id || !motivo.test(r.motivo)) he(`estrutura (${nome}): ${JSON.stringify(r)}`);
    }
    const hc = await ler({ enfase: "TECNOLOGIA DE COMPUTAÇÃO", pendentes: pendComp });
    if (hc.enfase !== "TECNOLOGIA DE COMPUTAÇÃO" || hc.pendentes.join() !== pendComp.map((x) => x[0]).join() || hc.linhas.length !== S.LINHAS_SINTETICAS.length)
      he(`pendentes lidas errado (o ENADE CONCLUINTE não tem código e não entra): ${hc.pendentes.join()}`);
  }
}

// turmas do semestre (scripts/grade/raspar-turmas.py) e o leitor de horários do SIGAA (src/lib/horario.ts)
{
  const T = await import("../src/content/grade/turmas.ts");
  const H = await import("../src/lib/horario.ts");
  const he = (m: string) => err(`horário: ${m}`);
  const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

  // leitor: dias × aulas, vários períodos, datas em ISO
  const um = H.lerHorario("35T12 (22/02/2027 - 10/07/2027)");
  if (!igual(um, [{ blocos: ["3T1", "3T2", "5T1", "5T2"], inicio: "2027-02-22", fim: "2027-07-10" }])) he(`35T12 lido errado: ${JSON.stringify(um)}`);
  const lab = H.lerHorario("46M34 (22/02/2027 - 28/03/2027), 46M34 2T34 (29/03/2027 - 15/05/2027), 46M34 (16/05/2027 - 05/06/2027)");
  if (lab.length !== 3 || !igual(lab[1].blocos, ["2T3", "2T4", "4M3", "4M4", "6M3", "6M4"])) he(`subturma com três períodos lida errado: ${JSON.stringify(lab)}`);
  if (!igual(H.lerHorario("3N12 5N34 (23/02/2027 - 29/06/2027)")[0].blocos, ["3N1", "3N2", "5N3", "5N4"])) he("dois códigos no mesmo período");
  if (H.lerHorario("").length !== 0) he("horário vazio tem de virar lista vazia");
  for (const lixo of ["8T12 (22/02/2027 - 10/07/2027)", "3N5 (22/02/2027 - 10/07/2027)", "3X1 (22/02/2027 - 10/07/2027)", "35T12", "35T12 (10/07/2027 - 22/02/2027)"])
    try {
      H.lerHorario(lixo);
      he(`aceitou horário inválido: ${lixo}`);
    } catch {}

  // choque: mesma aula só conta se as datas se cruzam
  const termo = H.lerHorario("35M34 (22/02/2027 - 24/04/2027)");
  const fluidos = H.lerHorario("35M34 (26/04/2027 - 03/07/2027)");
  const cheia = H.lerHorario("35M34 (22/02/2027 - 10/07/2027)");
  if (H.choque(termo, fluidos).length) he("Termodinâmica até abril e Fluidos depois, no mesmo 35M34, não se chocam");
  if (!igual(H.choque(termo, cheia), ["3M3", "3M4", "5M3", "5M4"])) he(`35M34 contra 35M34 no mesmo período: ${H.choque(termo, cheia)}`);
  if (H.choque(um, H.lerHorario("35T34 (22/02/2027 - 10/07/2027)")).length) he("T12 e T34 não se chocam");
  if (!igual(H.choque(H.lerHorario("24M12 (22/02/2027 - 10/07/2027)"), H.lerHorario("4M2 6T1 (22/02/2027 - 10/07/2027)")), ["4M2"])) he("choque de uma aula só");

  // em português
  const d1 = H.descreverHorario(um);
  if (d1 !== "terça e quinta à tarde (T12)") he(`descrição de 35T12: "${d1}"`);
  const d2 = H.descreverBlocos(H.lerCodigo("46M34").concat(H.lerCodigo("2T34")));
  if (d2 !== "segunda à tarde (T34); quarta e sexta de manhã (M34)") he(`descrição de 46M34 2T34: "${d2}"`);
  const d3 = H.descreverHorario(termo, { inicio: "2027-02-22", fim: "2027-07-10" });
  if (d3 !== "terça e quinta de manhã (M34), até 24/04") he(`descrição de turma que acaba antes: "${d3}"`);
  if (H.descreverHorario(fluidos, { inicio: "2027-02-22", fim: "2027-07-10" }) !== "terça e quinta de manhã (M34), a partir de 26/04") he("descrição de turma que começa depois");
  if (H.descreverBlocos(H.lerCodigo("246N12")) !== "segunda, quarta e sexta à noite (N12)") he("três dias");
  // laboratório em três períodos: quarta e sexta são uma aula só do começo ao fim, e a segunda entra no meio
  const d4 = H.descreverHorario(lab, { inicio: "2027-02-22", fim: "2027-07-10" });
  if (d4 !== "quarta e sexta de manhã (M34), até 05/06 · segunda à tarde (T34), de 29/03 a 15/05") he(`laboratório em três períodos: "${d4}"`);
  const d5 = H.descreverHorario(H.lerHorario("3M12 (22/02/2027 - 20/03/2027), 5M12 (22/03/2027 - 17/04/2027), 3M12 (19/04/2027 - 15/05/2027)"), { inicio: "2027-02-22", fim: "2027-07-10" });
  if (d5 !== "terça de manhã (M12), até 20/03 e de 19/04 a 15/05 · quinta de manhã (M12), de 22/03 a 17/04") he(`aula que para e volta: "${d5}"`);

  // situação do semestre
  const lim = { inicio: "2027-02-22", fim: "2027-07-10" };
  if (H.situacaoDoSemestre(lim, "2026-12-16") !== "futuro" || H.situacaoDoSemestre(lim, "2027-03-01") !== "andamento" || H.situacaoDoSemestre(lim, "2027-07-11") !== "passado") he("situação do semestre");

  // os dados raspados: todo horário lido, código e turma únicos, semestre coerente
  if (!/^\d{4}\.[1-6]$/.test(T.turmasConsulta.semestre) || !/^\d{4}-\d\d-\d\d$/.test(T.turmasConsulta.data)) he(`consulta: ${JSON.stringify(T.turmasConsulta)}`);
  if (T.turmas.length < 50) he(`só ${T.turmas.length} turmas: a raspagem veio incompleta?`);
  const vistos = new Set<string>();
  for (const t of T.turmas) {
    const k = `${t.code} ${t.turma}`;
    if (vistos.has(k)) he(`turma repetida: ${k}`);
    vistos.add(k);
    if (!/^[A-Z]{3}\d{4}(\.\d)?$/.test(t.code) || !/^\d\d[A-Z]?$/.test(t.turma) || !Number.isInteger(t.vagas) || t.vagas < 0) he(`turma estranha: ${JSON.stringify(t)}`);
    try {
      const ps = H.lerHorario(t.horario);
      const ano = T.turmasConsulta.semestre.slice(0, 4);
      if (ps.some((p) => !p.inicio.startsWith(ano) || !p.fim.startsWith(ano))) he(`${k}: datas fora de ${ano}: ${t.horario}`);
    } catch (e) {
      he(`${k}: ${(e as Error).message}`);
    }
  }
  // juntar os períodos não pode perder nem inventar aula: cada aula de cada período está num trecho, e só entra intervalo de até uma semana
  let juntou = 0;
  for (const t of T.turmas) {
    const ps = H.lerHorario(t.horario);
    const tr = H.trechosDoHorario(ps);
    const dia = (x: string) => Date.parse(x) / 86_400_000;
    const soma = (b: string) => tr.filter((x) => x.blocos.includes(b)).flatMap((x) => x.datas).reduce((a, [i, f]) => a + dia(f) - dia(i) + 1, 0);
    for (const p of ps) for (const b of p.blocos) if (!tr.some((x) => x.blocos.includes(b) && x.datas.some(([i, f]) => i <= p.inicio && p.fim <= f))) he(`${t.code} ${t.turma}: ${b} de ${p.inicio} sumiu`);
    for (const b of new Set(ps.flatMap((p) => p.blocos))) {
      const dela = ps.filter((p) => p.blocos.includes(b));
      if (soma(b) > dela.reduce((a, p) => a + dia(p.fim) - dia(p.inicio) + 1, 0) + 6 * (dela.length - 1)) he(`${t.code} ${t.turma}: ${b} ganhou dias`);
    }
    if (tr.length < ps.length) juntou++;
  }
  if (juntou < 20) he(`só ${juntou} turmas tiveram períodos juntados: o SIGAA mudou o formato?`);
  const porCod = H.turmasPorCodigo(T.turmas);
  const lim2 = H.limitesDoSemestre([...porCod.values()].flat());
  if (!lim2 || lim2.inicio >= lim2.fim) he(`limites do semestre: ${JSON.stringify(lim2)}`);
  // as matérias do 1º semestre da generalista têm turma em todo semestre; se nenhuma tem, a raspagem pegou o curso errado
  const D = await import("../src/content/grade/dados.ts");
  const primeiro = D.estruturas.generalista.obrigatorias.filter((o) => o.nivel === 1).map((o) => o.code);
  if (!primeiro.some((c) => porCod.has(c))) he("nenhuma obrigatória do 1º semestre tem turma: curso errado?");
  // componente em partes: o código-pai junta as turmas da teoria e da prática
  const sd = H.turmasDoComponente(porCod, "DCA3301");
  if (porCod.has("DCA3301.0") && (!sd.length || sd.some((t) => !t.parte) || !sd.some((t) => t.parte === "teoria") || !sd.some((t) => t.parte === "prática"))) he(`DCA3301 em partes: ${JSON.stringify(sd.map((t) => [t.code, t.turma, t.parte]))}`);
  if (H.turmasDoComponente(porCod, "ECT3302").some((t) => t.parte)) he("componente inteiro não tem parte");
  console.log(`turmas ${T.turmasConsulta.semestre}=${T.turmas.length} componentes=${porCod.size}`);
}

// professores das turmas (src/content/grade/docentes.ts, src/lib/docentes.ts) e o peso deles na party
{
  const N = await import("../src/lib/docentes.ts");
  const X = await import("../src/content/grade/docentes.ts");
  const T = await import("../src/content/grade/turmas.ts");
  const H = await import("../src/lib/horario.ts");
  const P = await import("../src/lib/party.ts");
  const L = await import("../src/lib/party-link.ts");
  const F = await import("../src/lib/progress-file.ts");
  const de = (m: string) => err(`professores: ${m}`);
  const real = { docentes: X.docentes, porTurma: X.docentesDaTurma, media: X.docentesConsulta.media };

  // os dados: mesmo semestre das turmas, toda referência existe, nota na faixa e só com avaliações suficientes
  if (X.docentesConsulta.semestre !== T.turmasConsulta.semestre || X.docentesConsulta.data !== T.turmasConsulta.data) de("docentes.ts é de outra consulta: rode gerar-docentes.py depois de raspar-turmas.py");
  const chaves = new Set(T.turmas.map((t) => `${t.code}/${t.turma}`));
  for (const [k, ids] of Object.entries(X.docentesDaTurma)) {
    if (!chaves.has(k)) de(`turma que não existe: ${k}`);
    if (!ids.length || new Set(ids).size !== ids.length || ids.some((id) => !X.docentes[id])) de(`${k}: ${ids}`);
  }
  const usados = new Set(Object.values(X.docentesDaTurma).flat());
  for (const [id, d] of Object.entries(X.docentes)) {
    if (!N.ID_DOCENTE.test(id) || !usados.has(id) || !d.nome.trim()) de(`docente estranho: ${id}`);
    if ((d.nota === undefined) !== (d.n === undefined)) de(`${id}: nota sem número de avaliações`);
    if (d.nota !== undefined && (d.nota < 0 || d.nota > 10 || d.n! < X.docentesConsulta.minimo)) de(`${id}: nota ${d.nota} com ${d.n} avaliações`);
  }
  if (Object.keys(X.docentesDaTurma).length < T.turmas.length * 0.7) de("turmas demais sem professor: a raspagem veio incompleta?");

  // pontos: mais nota vale mais, sem nota é neutro, poucas avaliações pesam menos, preferido passa na frente
  const base = { docentes: { boa: { nome: "Boa", nota: 9.5, n: 500 }, media: { nome: "Média", nota: 9, n: 500 }, baixa: { nome: "Baixa", nota: 8.2, n: 500 }, pouca: { nome: "Pouca", nota: 9.5, n: 20 }, nova: { nome: "Nova" } }, porTurma: { "AAA0001/01": ["baixa"], "AAA0001/02": ["boa"], "AAA0001/03": ["nova"], "BBB0001.0/01": ["boa"], "BBB0001.1/02": ["baixa", "boa"] } as Record<string, string[]>, media: 9 };
  const pts = (id: string) => N.pontosAvaliacao((base.docentes as Record<string, { nome: string; nota?: number; n?: number }>)[id], 9);
  if (!(pts("boa") > pts("pouca") && pts("pouca") > pts("media") && pts("media") > pts("baixa"))) de("ordem dos pontos");
  if (Math.abs(pts("nova") - pts("media")) > 1e-9) de("professor sem nota tem de valer a mediana");
  if (pts("boa") > N.PESO_DOCENTE.avaliacao || pts("baixa") < 0) de("pontos fora de 0 a 5");
  if (N.docentesDe(base, "BBB0001", "01+02").join() !== "boa,baixa") de(`matéria em partes: ${N.docentesDe(base, "BBB0001", "01+02")}`);
  const tres = ["01", "02", "03"].map((turma) => ({ code: "AAA0001", turma }));
  const sug = (g: string[]) => JSON.stringify([...N.turmasSugeridas(base, tres, new Set(g))]);
  if (sug([]) !== '[["AAA0001/02","avaliacao"]]') de(`sugestão pela nota: ${sug([])}`);
  if (sug(["baixa"]) !== '[["AAA0001/01","preferido"]]') de(`sugestão pelo preferido: ${sug(["baixa"])}`);
  if (N.turmasSugeridas(base, tres.slice(0, 1), new Set(["baixa"])).size) de("com uma turma só não há o que sugerir");

  // na party: a nota escolhe a turma, o preferido vence a nota, choque e bloqueio continuam valendo
  const sem = "(22/02/2027 - 10/07/2027)";
  const comps = { AAA0001: { code: "AAA0001", name: "Alfa", ch: 60, pre: null, co: null, equiv: null } };
  const est = { id: "generalista", nome: "teste", turno: "", matriz: "", codigo: "", vigor: "", chTotal: 60, chOptMin: 0, chCompl: 0, chEletMax: 0, chMaxPeriodo: 480, prazoMin: 1, prazoPadrao: 1, prazoMax: 2, obrigatorias: [{ code: "AAA0001", nivel: 1 }], optativas: [] };
  const lidas = H.turmasPorCodigo(["24M12", "35M12", "24T12"].map((h, i) => ({ code: "AAA0001", nome: "ALFA", turma: `0${i + 1}`, vagas: 1, horario: `${h} ${sem}` })));
  const ctx = P.montarContexto({ generalista: est } as never, comps as never, lidas, base);
  const qual = (extra: object) => P.montarParty(ctx, [{ apelido: "Ana", estrutura: "generalista", marcas: {}, bloqueios: [], chMax: 480, ...extra }]).pessoas[0].opcoes[0]?.escolhas[0]?.turma;
  if (qual({}) !== "02") de(`party sem preferido devia ir na maior nota: ${qual({})}`);
  if (qual({ professores: ["baixa"] }) !== "01") de(`party devia ir no preferido: ${qual({ professores: ["baixa"] })}`);
  if (qual({ professores: ["baixa"], bloqueios: H.lerCodigo("2M1") }) !== "02") de("preferido em horário bloqueado não pode entrar");

  // o link e o arquivo de progresso levam os preferidos; lixo cai fora
  const algum = Object.keys(real.docentes).slice(0, 3);
  const pf = { apelido: "Ana", estrutura: "generalista" as const, marcas: {}, bloqueios: [], chMax: 300 };
  const volta = await L.decodificarPerfil(await L.codificarPerfil({ ...pf, professores: algum }));
  if (!volta.ok || volta.perfil.professores?.join() !== algum.join()) de("o código de perfil perdeu os preferidos");
  const semProf = await L.decodificarPerfil(await L.codificarPerfil({ ...pf, professores: ["<script>", "X"] }));
  if (!semProf.ok || semProf.perfil.professores !== undefined) de("id estranho passou no código de perfil");
  const vazio = { cards: {}, solved: {}, quizBest: {}, visited: {} };
  const grade = { estrutura: "generalista", marcas: {}, meta: 4, chMax: 0, periodos: 0, pManual: false, contarAtual: false, contarCursando: true, perfil: "adequado", linhas: [] } as const;
  const arq = F.lerArquivo(JSON.stringify(F.montarArquivo(vazio, {}, { ...grade, linhas: [], professores: [...algum, algum[0]] })));
  if (!arq.ok || arq.arquivo.grade?.professores?.join() !== algum.join()) de("o arquivo de progresso perdeu os preferidos");
  const junta = F.juntarGrade({ ...grade, linhas: [], professores: [algum[0]] }, { ...grade, linhas: [], professores: [algum[1]] });
  if (junta?.professores?.join() !== `${algum[0]},${algum[1]}`) de("juntar duas grades tem de somar os preferidos");
  console.log(`professores=${Object.keys(X.docentes).length} turmas com professor=${Object.keys(X.docentesDaTurma).length}`);
}

// ajustes e perguntas da party (src/lib/party-ajustes.ts, src/lib/party-perguntas.ts)
{
  const H = await import("../src/lib/horario.ts");
  const P = await import("../src/lib/party.ts");
  const A = await import("../src/lib/party-ajustes.ts");
  const Q = await import("../src/lib/party-perguntas.ts");
  const J = await import("../src/lib/party-jogo.ts");
  const L = await import("../src/lib/party-link.ts");
  const D = await import("../src/content/grade/dados.ts");
  const T = await import("../src/content/grade/turmas.ts");
  const X = await import("../src/content/grade/docentes.ts");
  const ae = (m: string) => err(`agenda da party: ${m}`);
  const t = (h: string) => ({ periodos: H.lerHorario(h) });
  const S = "(22/02/2027 - 10/07/2027)";
  // carga: soma aulas e matérias do dia; turmas em metades diferentes do semestre não somam
  const c1 = JSON.stringify(A.carga([t(`24M12 ${S}`), t(`2M34 ${S}`), t(`3T12 ${S}`)]));
  if (c1 !== '{"diaN":2,"diaH":4,"semN":3}') ae(`carga: ${c1}`);
  const c2 = JSON.stringify(A.carga([t("35M34 (22/02/2027 - 24/04/2027)"), t("35M34 (26/04/2027 - 03/07/2027)")]));
  if (c2 !== '{"diaN":1,"diaH":2,"semN":1}') ae(`turmas em metades do semestre: ${c2}`);
  if (A.estoura({ diaN: 1 }, [t(`2M1 ${S}`), t(`2M2 ${S}`)]) !== "limite de 1 matéria por dia" || A.estoura({ diaN: 2, diaH: 2, semN: 2 }, [t(`2M1 ${S}`), t(`2M2 ${S}`)]) !== null || A.estoura({}, [t(`2M123456 ${S}`)]) !== null) ae("estoura");
  if (A.pontosEstilo("janela", [t(`2M1 ${S}`), t(`2M4 ${S}`)]) !== -3 || A.pontosEstilo("leve", [t(`2M123456 ${S}`)]) !== -3 || A.pontosEstilo(undefined, [t(`2M1 ${S}`), t(`2N4 ${S}`)]) !== 0) ae("pontos do estilo");
  const dez = [t(`2M123456 ${S}`), t(`2T1234 ${S}`)]; // dia cheio desconta em todo estilo, menos no de quem quer ir menos dias
  if (A.pontosEstilo(undefined, dez) !== -3 || A.pontosEstilo("janela", dez) !== -3 || A.pontosEstilo("leve", dez) !== -9 || A.pontosEstilo("dias", dez) !== 0) ae("dia de 10 aulas");
  // o que vem de fora: lixo cai, o bom fica, e link e mensagem devolvem o mesmo
  const bom = { diaN: 3, diaH: 6, semN: 5, estilo: "dias" as const, aceitas: { ECT3302: "04" }, rejeitadas: ["ECT3301/03", "DCA3506/01+02"], puladas: ["ECT3307"] };
  if (JSON.stringify(A.limparAjustes({ ...bom, x: 1 })) !== JSON.stringify(bom)) ae("ajustes bons mudaram");
  if (JSON.stringify(A.limparAjustes({ diaN: 0, diaH: 99, semN: "3", estilo: "x", aceitas: { "<b>": "01", ECT3302: "<i>" }, rejeitadas: ["a/b", 3, "ECT3302"], puladas: ["x"] })) !== "{}" || JSON.stringify(A.limparAjustes(null)) !== "{}") ae("lixo passou");
  const ida = await L.decodificarPerfil(await L.codificarPerfil({ apelido: "Ana", estrutura: "generalista", marcas: {}, bloqueios: [], chMax: 300, ajustes: bom }));
  if (!ida.ok || JSON.stringify(ida.perfil.ajustes) !== JSON.stringify(bom)) ae("o código de perfil perdeu os ajustes");
  const msg = J.lerMsgCliente({ t: "livre", b: "2M12", h: 300, pronto: true, j: { ...bom, diaN: -1 }, p: ["helton-maia-peixoto", "<x>"] });
  if (msg?.t !== "livre" || msg.j?.diaN !== undefined || msg.j?.diaH !== 6 || msg.p?.join() !== "helton-maia-peixoto") ae(`mensagem livre: ${JSON.stringify(msg)}`);

  // com os dados reais: os limites valem na grade, cada resposta faz o que diz, e as perguntas acabam
  const ctx = P.montarContexto(D.estruturas, D.componentes, H.turmasPorCodigo(T.turmas), { docentes: X.docentes, porTurma: X.docentesDaTurma, media: X.docentesConsulta.media });
  const pagas = (n: number) => Object.fromEntries(D.estruturas.generalista.obrigatorias.filter((o) => o.nivel <= n).map((o) => [o.code, "feita" as const]));
  const novo = (ajustes: object) => ({ apelido: "Ana", estrutura: "generalista" as const, marcas: pagas(2), bloqueios: [] as string[], chMax: 360, ajustes: A.limparAjustes(ajustes) });
  for (const lim of [{ diaN: 2 }, { diaH: 4 }, { semN: 4 }, { diaN: 3, diaH: 6, semN: 5 }]) {
    const p = novo(lim);
    const r = P.montarParty(ctx, [p, { ...p, apelido: "Bia" }]);
    for (const pe of r.pessoas) {
      if (!pe.opcoes.length) ae(`${JSON.stringify(lim)} não deixou grade nenhuma`);
      for (const o of pe.opcoes) for (const m of P.conferirOpcao(ctx, { ...p, apelido: pe.apelido }, o)) ae(`${JSON.stringify(lim)}: ${m}`);
    }
  }
  let feitas = 0;
  for (const seq of [["quero"], ["professor", "quero"], ["horario", "quero", "depois"], ["depois"]] as const) {
    let p = novo({ diaN: 3 });
    let i = 0;
    for (; i < 60; i++) {
      const { previa, pergunta: q } = Q.proximaPergunta(ctx, p);
      if (previa) for (const m of P.conferirOpcao(ctx, p, previa)) ae(`prévia: ${m}`);
      if (previa) for (const [c, tu] of Object.entries(p.ajustes.aceitas ?? {})) if (previa.escolhas.find((e) => e.code === c)?.turma !== tu) ae(`turma aceita ${c}/${tu} saiu da agenda`);
      if (!q) break;
      feitas++;
      let r: (typeof seq)[number] | "quero" = seq[i % seq.length];
      if ((r === "professor" && !q.outroProfessor.length) || (r === "horario" && !q.outroHorario.length)) r = "quero";
      p = { ...p, ajustes: Q.responder(ctx, p, q, r) };
      const nova = Q.proximaPergunta(ctx, p).previa?.escolhas.find((e) => e.code === q.code);
      if (r === "quero" && nova?.turma !== q.turma) ae(`${q.code}: aceitou ${q.turma} e ficou ${nova?.turma}`);
      if (r === "depois" && nova) ae(`${q.code} foi deixada para depois e continuou`);
      if (r === "professor" && nova && (X.docentesDaTurma[`${q.code}/${nova.turma}`] ?? []).some((d) => q.docentes.includes(d))) ae(`${q.code}: pediu outro professor e veio o mesmo`);
      if (r === "horario" && nova && JSON.stringify(nova.periodos) === JSON.stringify(q.periodos)) ae(`${q.code}: pediu outro horário e veio o mesmo`);
    }
    if (i >= 60) ae(`as perguntas não acabam com ${seq}`);
  }
  if (Q.respondidas(bom) !== 4 || JSON.stringify(Q.semRespostas(bom)) !== '{"diaN":3,"diaH":6,"semN":5,"estilo":"dias"}') ae("refazer as perguntas tem de manter os limites");
  console.log(`agenda da party: ${feitas} perguntas simuladas`);
}

// onde a galera deve estar (src/lib/party-chances.ts): a chance de cada um pagar cada matéria e em qual turma
{
  const H = await import("../src/lib/horario.ts");
  const P = await import("../src/lib/party.ts");
  const C = await import("../src/lib/party-chances.ts");
  const V = await import("../src/lib/party-materias.ts");
  const J = await import("../src/lib/party-jogo.ts");
  const D = await import("../src/content/grade/dados.ts");
  const T = await import("../src/content/grade/turmas.ts");
  const X = await import("../src/content/grade/docentes.ts");
  const { chances: M, chancesFonte: F } = await import("../src/content/grade/chances.ts");
  const ce = (m: string) => err(`chances da party: ${m}`);
  type Perfil = Parameters<typeof C.chancesDe>[2];
  const base = { docentes: X.docentes, porTurma: X.docentesDaTurma, media: X.docentesConsulta.media };
  const ctx = P.montarContexto(D.estruturas, D.componentes, H.turmasPorCodigo(T.turmas), base);
  const nivel = (n: number, m: "feita" | "cursando") => Object.fromEntries(D.estruturas.generalista.obrigatorias.filter((o) => o.nivel === n).map((o) => [o.code, m]));
  const perf = (extra: Partial<Perfil> = {}): Perfil => ({ apelido: "Ana", estrutura: "generalista", marcas: { ...nivel(1, "feita"), ...nivel(2, "feita") }, bloqueios: [], chMax: 360, ...extra });
  const de = (p: Perfil) => new Map(C.chancesDe(ctx, M, p).map((x) => [x[0], x]));
  const chance = (p: Perfil, c: string) => de(p).get(c)?.[1] ?? 0;
  if (F.auc < 0.65 || F.decisoes < 5000) ce(`ajuste fraco: ${JSON.stringify(F)}`);
  if (!(M.folga > 0 && M.recente > 0 && M.nota > 0 && M.feito < 0 && M.frente2 < M.frente1 && M.frente1 < 0)) ce(`sinais do ajuste trocados: ${JSON.stringify(M)}`);

  // perfis variados: porcentagem coerente, só turma que cabe, e o mesmo perfil dá sempre o mesmo número
  const noite = J.TODAS_AULAS.filter((b) => b[1] !== "N");
  const perfis: Perfil[] = [
    perf(),
    perf({ marcas: {} }),
    perf({ bloqueios: noite, chMax: 240, estrutura: "generalista-noturno", marcas: nivel(1, "feita") }),
    perf({ marcas: { ...nivel(1, "feita"), ...nivel(2, "cursando"), ECT3402: "quero", ECT3414: "quero" }, bloqueios: H.lerCodigo("24M123456"), professores: ["maxwell-santana-liborio"] }),
    perf({ ajustes: { diaN: 2, diaH: 4 } }),
    ...D.estruturas ? Object.values(D.estruturas).map((e) => perf({ estrutura: e.id, marcas: Object.fromEntries(e.obrigatorias.filter((o) => o.nivel <= 2).map((o) => [o.code, "feita" as const])), chMax: 300 })) : [],
  ];
  let linhas = 0;
  for (const p of perfis) {
    const r = C.chancesDe(ctx, M, p);
    if (JSON.stringify(r) !== JSON.stringify(C.chancesDe(ctx, M, p))) ce(`${p.estrutura}: o mesmo perfil deu dois resultados`);
    if (!r.length) ce(`${p.estrutura}: nenhuma chance`);
    const horas = r.reduce((a, [c, q]) => a + (q / 100) * D.componentes[c].ch, 0);
    if (horas > p.chMax) ce(`${p.estrutura}: espera ${Math.round(horas)} h com teto de ${p.chMax}`);
    const bloq = [{ blocos: p.bloqueios, inicio: "0000-00-00", fim: "9999-99-99" }];
    for (const [c, q, ts] of r) {
      linhas++;
      if (!Number.isInteger(q) || q < C.CHANCE_MINIMA || q > 100) ce(`${c}: ${q}%`);
      if (P.porQueNao(ctx, p, c)) ce(`${p.estrutura}: ${c} não podia (${P.porQueNao(ctx, p, c)})`);
      const soma = ts.reduce((a, x) => a + x[1], 0);
      if (soma > q + ts.length) ce(`${c}: as turmas somam ${soma}% e a matéria tem ${q}%`);
      for (const [t] of ts) {
        const o = P.opcoesDeTurma(ctx.turmas, c).find((x) => x.turma === t);
        if (!o) ce(`${c}/${t} não existe`);
        else if (H.choque(bloq, o.periodos).length) ce(`${c}/${t} cai num horário bloqueado`);
      }
    }
  }
  // cada coisa que a pessoa diz puxa a chance para o lado certo
  const livre = perf();
  if (chance(livre, "ECT3302") < 40 || chance(livre, "ECT3207")) ce(`Cálculo II ${chance(livre, "ECT3302")}%, e Cálculo I já pago ${chance(livre, "ECT3207")}%`);
  const aceitou = de(perf({ ajustes: { aceitas: { ECT3302: "04" } } })).get("ECT3302");
  if (!aceitou || aceitou[1] < 88 || aceitou[2].length !== 1 || aceitou[2][0][0] !== "04") ce(`turma aceita: ${JSON.stringify(aceitou)}`);
  if (chance(perf({ ajustes: { puladas: ["ECT3302"] } }), "ECT3302")) ce("matéria deixada para depois continua na lista");
  const recente = chance(perf({ marcas: { ...nivel(1, "feita"), ...nivel(2, "feita"), ECT3207: "cursando" } }), "ECT3302");
  if (recente < chance(livre, "ECT3302") + 5) ce(`acabar de liberar devia subir a chance: ${recente}% contra ${chance(livre, "ECT3302")}%`);
  if (chance(perf({ chMax: 120 }), "ECT3302") >= chance(livre, "ECT3302")) ce("teto menor devia baixar a chance");
  if (chance(perf({ marcas: { ...livre.marcas, ECT3414: "quero" } }), "ECT3414") < 60 || chance(livre, "ECT3414")) ce("Quero devia pôr a optativa na lista, e só ele");
  // teto e choque mandam mais do que a vontade: oito Quero não cabem em 180 h, e duas aceitas no mesmo horário se excluem
  const muitas = [...new Set(T.turmas.map((x) => x.code))].filter((c) => /^ECT3[46]\d\d$/.test(c) && P.porQueNao(ctx, { ...livre, marcas: { ...livre.marcas, [c]: "quero" } }, c) === null).slice(0, 8);
  const cheio = C.chancesDe(ctx, M, perf({ marcas: { ...livre.marcas, ...Object.fromEntries(muitas.map((c) => [c, "quero" as const])) }, chMax: 180 }));
  const esperadas = cheio.reduce((x, [c, q]) => x + (q / 100) * D.componentes[c].ch, 0);
  if (muitas.length < 8 || esperadas > 180 || esperadas < 120) ce(`teto de 180 h com ${muitas.length} Quero: espera ${Math.round(esperadas)} h`);
  const mesmaHora = de(perf({ ajustes: { aceitas: { ECT3302: "01", ECT3306: "02" } } }));
  const [m1, m2] = [mesmaHora.get("ECT3302")?.[1] ?? 0, mesmaHora.get("ECT3306")?.[1] ?? 0];
  if (!H.choque(ctx.turmas.get("ECT3302")!.find((x) => x.turma === "01")!.periodos, ctx.turmas.get("ECT3306")!.find((x) => x.turma === "02")!.periodos).length) ce("o teste de choque precisa de duas turmas no mesmo horário");
  if (m1 + m2 > 100) ce(`duas aceitas no mesmo horário: ${m1}% e ${m2}%`);
  const duasNaSemana = C.chancesDe(ctx, M, perf({ ajustes: { semN: 2 } })).reduce((x, m) => x + m[1], 0);
  if (duasNaSemana > 205 || duasNaSemana < 120) ce(`limite de 2 matérias por semana: as chances somam ${duasNaSemana}%`);
  const calouro = de(perf({ marcas: {} }));
  if ([...calouro.keys()].some((c) => !D.estruturas.generalista.obrigatorias.some((o) => o.code === c && o.nivel === 1)) || calouro.size !== 7) ce(`calouro: ${[...calouro.keys()]}`);
  const naTurma = (p: Perfil, t: string) => de(p).get("ECT3302")?.[2].find((x) => x[0] === t)?.[1] ?? 0;
  const prof = X.docentesDaTurma["ECT3302/02"][0];
  if (naTurma(perf({ professores: [prof] }), "02") < 2 * naTurma(livre, "02")) ce("a estrela devia puxar para a turma do professor");
  const [boa, ruim] = ["04", "03"].map((t) => X.docentes[X.docentesDaTurma[`ECT3302/${t}`][0]].nota ?? 0);
  if (boa - ruim > 0.5 && naTurma(livre, "04") <= naTurma(livre, "03")) ce("a nota maior devia puxar a turma");

  // a lista de quem está olhando
  const todos = [
    { a: "Ana", m: C.chancesDe(ctx, M, livre) },
    { a: "Bia", m: C.chancesDe(ctx, M, perf({ ajustes: { aceitas: { ECT3302: "04" } } })) },
    { a: "Caio", m: C.chancesDe(ctx, M, perf({ marcas: {} })) },
  ];
  const lista = V.galera(ctx, perf({ bloqueios: H.lerCodigo("24N34") }), V.genteDe(todos, "Ana"));
  if (lista[0]?.code !== "ECT3302" || lista[0].quem[0].apelido !== "Bia" || lista[0].professores[0].turmas[0].turma !== "04" || lista[0].professores[0].turmas[0].cabe) ce(`a primeira da lista: ${JSON.stringify(lista[0]).slice(0, 300)}`);
  if (lista.some((m) => m.quem.some((q) => q.apelido === "Ana"))) ce("a própria pessoa apareceu na lista dela");
  if (lista.some((m) => Math.max(...m.quem.map((q) => q.p)) < C.CHANCE_ALTA)) ce("matéria sem ninguém com chance alta");
  if (lista.findIndex((m) => m.porque) < lista.findLastIndex((m) => !m.porque)) ce("as que ela não pode pagar deviam vir no fim");
  if (lista.find((m) => m.code === "ECT3104")?.porque !== "já pagou") ce("faltou dizer que ela já pagou Lógica");
  for (const m of lista) if (m.professores.flatMap((g) => g.turmas).length !== P.opcoesDeTurma(ctx.turmas, m.code).length) ce(`${m.code}: faltou turma na lista`);
  // optativa de outra estrutura: sem o requisito, não é "marque Quero"
  const op = V.galera(ctx, perf({ marcas: nivel(1, "feita") }), V.genteDe([{ a: "Bia", m: [["ECT3402", 90, [["01", 90]]], ["ECT3414", 90, [["01", 90]]]] }], "Ana"));
  if (!/^falta /.test(op.find((m) => m.code === "ECT3402")?.porque ?? "") || op.find((m) => m.code === "ECT3414")?.porque !== null) ce(`Cálculo III sem Cálculo II, e a optativa que ela já pode: ${JSON.stringify(op.map((m) => [m.code, m.porque]))}`);
  console.log(`chances da party: ${perfis.length} perfis, ${linhas} chances conferidas`);
}

// optativas sugeridas, horas no automático, mínimo de matérias e a lista de turmas (party-optativas.ts, party-materias.ts)
{
  const H = await import("../src/lib/horario.ts");
  const P = await import("../src/lib/party.ts");
  const A = await import("../src/lib/party-ajustes.ts");
  const C = await import("../src/lib/party-chances.ts");
  const Q = await import("../src/lib/party-perguntas.ts");
  const O = await import("../src/lib/party-optativas.ts");
  const V = await import("../src/lib/party-materias.ts");
  const J = await import("../src/lib/party-jogo.ts");
  const G = await import("../src/lib/grade.ts");
  const D = await import("../src/content/grade/dados.ts");
  const T = await import("../src/content/grade/turmas.ts");
  const X = await import("../src/content/grade/docentes.ts");
  const { chances: M } = await import("../src/content/grade/chances.ts");
  const oe = (m: string) => err(`optativas da party: ${m}`);
  type Perfil = Parameters<typeof O.sugerirOptativas>[1];
  const base = { docentes: X.docentes, porTurma: X.docentesDaTurma, media: X.docentesConsulta.media };
  const ctx = P.montarContexto(D.estruturas, D.componentes, H.turmasPorCodigo(T.turmas), base);
  const estruturas = Object.values(D.estruturas);
  let semente = 11;
  const acaso = (n: number) => (semente = (semente * 48271) % 2147483647) % n;
  const sabe = (p: Perfil, notas: Record<string, string> = {}) => G.contextoDasLinhas(Object.entries(notas).map(([code, nota]) => ({ code, nome: D.componentes[code]?.name ?? code, nota, situacao: "aprovado" as const })), estruturas, D.estruturas[p.estrutura]);
  const comSug = (p: Perfil, s = O.sugerirOptativas(ctx, p, sabe(p))): Perfil => ({ ...p, ajustes: { ...p.ajustes, sugeridas: s.map((x) => x.code) } });
  const perfis: Perfil[] = [];
  for (const e of estruturas)
    for (const ate of [1, 2, 4]) {
      const marcas = Object.fromEntries(e.obrigatorias.filter((o) => o.nivel <= ate).map((o) => [o.code, acaso(6) ? ("feita" as const) : ("cursando" as const)]));
      for (const c of e.optativas) if (acaso(40) === 0) marcas[c] = "quero" as never;
      const p = { apelido: "Ana", estrutura: e.id, marcas, bloqueios: J.TODAS_AULAS.filter((b) => (ate === 2 ? b[1] === "N" : acaso(6) === 0)), chMax: 0, ajustes: A.limparAjustes([{}, { diaN: 3 }, { estilo: "leve" }, { estilo: "dias", semMin: 6 }, { semMin: 8 }][acaso(5)]) };
      perfis.push({ ...p, chMax: P.tetoDeHoras(ctx, p, [0, 0, 240, 600][acaso(4)]) });
    }
  // nestas duas, a grade sem uma obrigatória pontua mais que a melhor com ela ou quase igual, e a sugestão poderia tomar o lugar
  for (const [id, chMax, estilo] of [["aeroespacial", 390, "dias"], ["mecanica", 300, "janela"]] as const)
    perfis.push({ apelido: "Ana", estrutura: id, marcas: Object.fromEntries(D.estruturas[id].obrigatorias.filter((o) => o.nivel <= 4).map((o) => [o.code, "feita" as const])), bloqueios: J.TODAS_AULAS.filter((b) => b[1] === "N"), chMax, ajustes: { estilo } });

  // o que é sugerido: só optativa que ela já pode, com turma que serve, sem repetir nada do que ela já tem nem entre si
  let sugeridas = 0, entraram = 0, avisadas = 0;
  for (const p of perfis) {
    const g = ctx.grades.get(p.estrutura)!;
    const s = O.sugerirOptativas(ctx, p, sabe(p));
    if (JSON.stringify(s) !== JSON.stringify(O.sugerirOptativas(ctx, p, sabe(p)))) oe(`${p.estrutura}: o mesmo perfil deu duas listas`);
    if (s.length > O.N_SUGERIDAS || new Set(s.map((x) => x.code)).size !== s.length) oe(`${p.estrutura}: lista estranha`);
    const tem = G.ocupadosDe(g, [...Object.keys(p.marcas), ...g.estrutura.obrigatorias.map((o) => o.code)]);
    for (const { code } of s) {
      sugeridas++;
      if (g.itens.get(code)?.obrigatoria !== false) oe(`${p.estrutura}: ${code} não é optativa`);
      if (G.equivalentes(g, code).some((c) => tem.has(c))) oe(`${p.estrutura}: ${code} repete o que ela já tem ou ainda deve`);
      if (!G.satisfaz(g.itens.get(code)!.pre, (c) => P.feitasDe(p).has(c))) oe(`${p.estrutura}: ${code} sem o requisito`);
      if (!P.opcoesDeTurma(ctx.turmas, code).some((o) => !o.periodos.some((x) => x.blocos.some((b) => p.bloqueios.includes(b))) && !A.estoura(p.ajustes, [o]))) oe(`${p.estrutura}: ${code} não tem turma que serve`);
    }
    for (const [i, a] of s.entries()) for (const b of s.slice(i + 1)) if (G.equivalentes(g, a.code).some((c) => G.equivalentes(g, b.code).includes(c))) oe(`${p.estrutura}: ${a.code} e ${b.code} são a mesma matéria`);
    // na grade: nenhuma tira a vaga de obrigatória ou de Quero, tudo continua valendo, e o mínimo é cumprido ou avisado
    const sem = P.montarParty(ctx, [{ ...p, ajustes: { ...p.ajustes, semMin: undefined } }]).pessoas[0].opcoes[0];
    const r = P.montarParty(ctx, [comSug(p, s)]).pessoas[0];
    const com = r.opcoes[0];
    const pedidas = (o: typeof com) => o?.escolhas.filter((x) => x.motivo !== "sugerida").length ?? 0;
    if (pedidas(com) < pedidas(sem)) oe(`${p.estrutura}: sugestão tirou a vaga de matéria pedida (${pedidas(sem)} → ${pedidas(com)})`);
    for (const o of r.opcoes) for (const m of P.conferirOpcao(ctx, comSug(p, s), o)) oe(`${p.estrutura}: ${m}`);
    entraram += com?.escolhas.filter((x) => x.motivo === "sugerida").length ?? 0;
    const min = p.ajustes?.semMin ?? 0;
    const avisou = r.avisos.some((a) => a.startsWith(`mínimo de ${min} matérias`));
    if (min && (com?.escolhas.length ?? 0) < min !== avisou) oe(`${p.estrutura}: mínimo de ${min}, entraram ${com?.escolhas.length}, aviso=${avisou}`);
    avisadas += Number(avisou);
    // sugestão que ela não aceitou não muda a chance que os outros veem
    if (JSON.stringify(C.chancesDe(ctx, M, p, 60)) !== JSON.stringify(C.chancesDe(ctx, M, comSug(p, s), 60))) oe(`${p.estrutura}: a sugestão mudou as chances`);
  }
  if (sugeridas < 300 || entraram < 25) oe(`poucas sugestões: ${sugeridas} na lista, ${entraram} na semana`);

  // horas no automático: um semestre cheio, ou mais se o mínimo pedir; o que a pessoa escolhe manda, e o SIGAA manda nela
  for (const e of estruturas) {
    const g = ctx.grades.get(e.id)!;
    const cheio = P.semestreCheio(g);
    const maior = Math.max(...e.obrigatorias.map((o) => e.obrigatorias.filter((x) => x.nivel === o.nivel).reduce((a, x) => a + D.componentes[x.code].ch, 0)));
    if (cheio % 30 || cheio < Math.min(e.chMaxPeriodo, maior) || cheio < (e.chTotal - e.chCompl) / e.prazoPadrao || cheio > e.chMaxPeriodo) oe(`semestre cheio da ${e.id}: ${cheio} h, e o nível mais pesado tem ${maior} h`);
    const p = { apelido: "Ana", estrutura: e.id, marcas: {}, bloqueios: [] };
    if (P.tetoDeHoras(ctx, p, 0) !== cheio || P.tetoDeHoras(ctx, p, 240) !== 240 || P.tetoDeHoras(ctx, p, 600) !== e.chMaxPeriodo) oe(`teto da ${e.id}`);
  }
  const nivel = (n: number) => Object.fromEntries(D.estruturas.generalista.obrigatorias.filter((o) => o.nivel <= n).map((o) => [o.code, "feita" as const]));
  const ana = (extra: Partial<Perfil> = {}): Perfil => ({ apelido: "Ana", estrutura: "generalista", marcas: nivel(2), bloqueios: [], chMax: 390, ...extra });
  for (const semMin of [7, 8]) {
    const p = ana({ marcas: nivel(4), ajustes: { semMin } });
    const chMax = P.tetoDeHoras(ctx, p, 0);
    const o = P.montarParty(ctx, [comSug({ ...p, chMax })]).pessoas[0].opcoes[0];
    if (!o || o.escolhas.length < semMin || chMax > 480) oe(`mínimo de ${semMin} no automático: ${o?.escolhas.length} matérias, teto de ${chMax} h`);
  }

  // o limite de horas por dia vale para a turma sugerida; e a mesma matéria em dois departamentos é sugerida uma vez só
  const curtas = ana({ marcas: nivel(3), ajustes: { diaH: 2 } });
  for (const { code } of O.sugerirOptativas(ctx, curtas, sabe(curtas), [], 60)) if (!P.opcoesDeTurma(ctx.turmas, code).some((o) => !A.estoura({ diaH: 2 }, [o]))) oe(`${code} só tem dia de mais de 2 aulas`);
  const progs = O.sugerirOptativas(ctx, ana(), sabe(ana()), [], 90).filter((s) => D.componentes[s.code].name === "Programação Avançada");
  if (progs.length !== 1) oe(`Programação Avançada sugerida ${progs.length} vezes`);
  // completar a melhor grade não basta aqui: 7 matérias em 300 h, só trocando uma grande por duas pequenas
  const comp: Perfil = { ...ana({ chMax: 300, ajustes: { semMin: 7 } }), estrutura: "computacao", marcas: Object.fromEntries(D.estruturas.computacao.obrigatorias.filter((o) => o.nivel === 1).map((o) => [o.code, "feita" as const])) };
  const troca = P.montarParty(ctx, [comSug(comp)]).pessoas[0];
  if (troca.opcoes[0]?.escolhas.length !== 7 || troca.opcoes[0].ch > 300 || troca.avisos.some((a) => /^mínimo/.test(a))) oe(`7 matérias em 300 h: ${troca.opcoes[0]?.escolhas.length}, ${troca.avisos}`);
  // com poucas horas, o mínimo troca matéria grande por pequenas, mas nunca a turma que ela já escolheu (Cálculo I, 90 h)
  for (const [semMin, chMax, cabem] of [[5, 180, 4], [6, 240, 6], [8, 240, 6]]) {
    const p = comSug(ana({ marcas: nivel(1), chMax, ajustes: { semMin, aceitas: { ECT3207: P.opcoesDeTurma(ctx.turmas, "ECT3207")[0].turma } } }));
    const o = P.montarParty(ctx, [p]).pessoas[0].opcoes[0];
    if (o?.escolhas.find((e) => e.code === "ECT3207")?.turma !== p.ajustes?.aceitas?.ECT3207) oe(`mínimo de ${semMin} em ${chMax} h tirou a turma escolhida: ${JSON.stringify(o?.escolhas.map((e) => e.name))}`);
    if ((o?.escolhas.length ?? 0) < cabem) oe(`mínimo de ${semMin} em ${chMax} h: ${o?.escolhas.length} matérias, e cabem ${cabem}`);
  }

  // o que puxa uma optativa para cima: continuar o que ela fez, um amigo que deve pagar, um professor com estrela
  const lista = O.sugerirOptativas(ctx, ana(), sabe(ana()), [], 60).map((s) => s.code);
  const alvo = lista[lista.length - 1];
  const doAlvo = P.opcoesDeTurma(ctx.turmas, alvo).flatMap((o) => X.docentesDaTurma[`${alvo}/${o.turma}`] ?? [])[0];
  const amigos = O.sugerirOptativas(ctx, ana(), sabe(ana()), [{ a: "Bia", m: [[alvo, 90, []]] }, { a: "Caio", m: [[alvo, 55, []]] }, { a: "Ana", m: [[lista[5], 95, []]] }], 60);
  if (amigos.findIndex((s) => s.code === alvo) > 3 || amigos.find((s) => s.code === alvo)?.amigos.join() !== "Bia,Caio" || amigos.some((s) => s.amigos.includes("Ana"))) oe(`amigos: ${JSON.stringify(amigos.slice(0, 5))}`);
  const comEstrela = doAlvo ? O.sugerirOptativas(ctx, ana({ professores: [doAlvo] }), sabe(ana()), [], 60) : [];
  if (doAlvo && (comEstrela.findIndex((s) => s.code === alvo) >= lista.indexOf(alvo) || !/que você marcou$/.test(comEstrela.find((s) => s.code === alvo)?.porque[0] ?? ""))) oe(`estrela: ${JSON.stringify(comEstrela.find((s) => s.code === alvo))}`);
  const continua = O.sugerirOptativas(ctx, ana({ marcas: { ...nivel(2), DCO3001: "feita" } }), sabe(ana(), { DCO3001: "9,5" }));
  if (!continua.slice(0, 3).some((s) => s.porque.some((t) => t === "continua Sinais e Sistemas Lineares"))) oe(`continuar o que ela fez: ${JSON.stringify(continua.slice(0, 3))}`);
  if (O.sugerirOptativas(ctx, ana({ ajustes: { soMinhas: true } }), sabe(ana())).length) oe("quem pediu só as que marcou recebeu sugestão");
  if (O.sugerirOptativas(ctx, ana({ ajustes: { puladas: [lista[0]] } }), sabe(ana())).some((s) => s.code === lista[0])) oe("a que ela não quis voltou");

  // a ordem de entrada não muda nada, e a mesma sugestão para dois amigos vira turma junta
  const grupo = ["Ana", "Bia", "Caio"].map((apelido, i) => comSug(ana({ apelido, marcas: nivel(i === 2 ? 2 : 3) })));
  const ida = JSON.stringify(P.montarParty(ctx, grupo));
  if (ida !== JSON.stringify(P.montarParty(ctx, [grupo[2], grupo[0], grupo[1]]))) oe("a ordem de entrada mudou o resultado");
  const junta = P.montarParty(ctx, grupo);
  if (!junta.juntas.some((t) => ctx.grades.get("generalista")!.itens.get(t.code)?.obrigatoria === false)) oe("dois amigos com as mesmas sugestões deviam cair na mesma optativa");
  // pela rede: a semana diz o que foi sugerido, e só aceita isso como verdadeiro
  const semana = J.semanaPublica(junta, grupo, null);
  if (!semana.pessoas.some((p) => p.escolhas.some((e) => e.sugerida === true))) oe("a semana não diz qual optativa foi sugerida");

  // perguntas: a sugerida vem com esse nome, "não quero" traz outra, e a aceita fica
  let p = comSug(ana({ marcas: nivel(3) }));
  const vistas = new Set<string>();
  let trocas = 0;
  for (let i = 0; i < 40; i++) {
    const { pergunta: q } = Q.proximaPergunta(ctx, p);
    if (!q) break;
    if (q.motivo === "sugerida") {
      if (vistas.has(q.code)) oe(`${q.code} foi recusada e voltou`);
      vistas.add(q.code);
      const r = trocas++ < 2 ? "depois" : "quero";
      p = { ...p, ajustes: Q.responder(ctx, p, q, r) };
      const tem = Q.proximaPergunta(ctx, p).previa?.escolhas.find((e) => e.code === q.code);
      if (r === "quero" ? tem?.turma !== q.turma || tem.motivo !== "quero" : tem) oe(`${q.code}: respondeu ${r} e ficou ${JSON.stringify(tem)}`);
    } else p = { ...p, ajustes: Q.responder(ctx, p, q, "quero") };
  }
  if (vistas.size < 3) oe(`recusar duas sugestões devia trazer uma terceira: ${[...vistas]}`);

  // a lista de turmas: todas, por quem dá, com o que impede a pessoa de pegar; as sem professor no fim
  let turmas = 0;
  for (const code of new Set(T.turmas.map((t) => t.code.replace(/\.\d$/, "")))) {
    const m = V.verMateria(ctx, ana({ bloqueios: H.lerCodigo("23456N1234") }), code);
    if (!m) continue;
    const todas = P.opcoesDeTurma(ctx.turmas, code);
    const nela = m.professores.flatMap((g) => g.turmas);
    turmas += nela.length;
    if (nela.length !== todas.length || new Set(nela.map((t) => t.turma)).size !== todas.length) oe(`${code}: a lista tem ${nela.length} de ${todas.length} turmas`);
    if (new Set(m.professores.map((g) => g.ids.join())).size !== m.professores.length || m.professores.slice(0, -1).some((g) => !g.ids.length)) oe(`${code}: professor repetido, ou turma sem professor antes das outras`);
    for (const g of m.professores) for (const t of g.turmas) if (t.cabe === t.periodos.some((x) => x.blocos.some((b) => b[1] === "N" && b[0] !== "7"))) oe(`${code}/${t.turma}: cabe=${t.cabe}`);
  }
  if (turmas < 300) oe(`só ${turmas} turmas na lista`);
  // turma sem professor fica no fim mesmo quando um amigo deve estar nela
  const semProf = P.opcoesDeTurma(ctx.turmas, "ECT3107").filter((o) => !X.docentesDaTurma[`ECT3107/${o.turma}`]).map((o) => o.turma);
  const comAmigo = V.verMateria(ctx, ana(), "ECT3107", V.genteDe([{ a: "Bia", m: [["ECT3107", 90, [[semProf[0], 90]]]] }], "Ana"))!.professores;
  if (comAmigo.length < 2 || comAmigo[0].ids.length === 0 || comAmigo[comAmigo.length - 1].turmas[0].quem[0]?.apelido !== "Bia") oe(`turma sem professor com amigo: ${JSON.stringify(comAmigo.map((g) => [g.ids, g.turmas.map((t) => t.turma)]))}`);
  // escolher na lista vale como aceitar, desfaz o "não quero", e o choque aparece nas outras
  const antes = { puladas: ["ECT3302", "ECT3306"], rejeitadas: ["ECT3302/01", "ECT3302/04"] };
  const pega = V.escolherTurma(antes, "ECT3302", "01");
  if (JSON.stringify([pega.aceitas, pega.puladas, pega.rejeitadas]) !== '[{"ECT3302":"01"},["ECT3306"],["ECT3302/04"]]' || Object.keys(V.escolherTurma(pega, "ECT3302", null).aceitas ?? {}).length) oe(`escolher na lista: ${JSON.stringify(pega)}`);
  const duas = V.escolherTurma(V.escolherTurma({}, "ECT3302", "01"), "ECT3306", "02");
  const vista = V.verMateria(ctx, ana({ ajustes: duas }), "ECT3306")!.professores.flatMap((g) => g.turmas).find((t) => t.turma === "02");
  if (!vista?.escolhida || vista.bate !== D.componentes.ECT3302.name) oe(`choque com a já escolhida: ${JSON.stringify(vista)}`);
  const pd = ana({ ajustes: duas });
  const fora = Q.escolhidasDeFora(ctx, pd, P.montarSozinho(ctx, pd));
  if (fora.length !== 1 || !/^choca com |^pegou a turma /.test(fora[0].porque)) oe(`duas escolhidas no mesmo horário: ${JSON.stringify(fora)}`);
  // a busca: sem acento, pelo nome, pelo código e por quem dá; as que ela pode pagar primeiro
  const achou = (t: string, q = ana()) => V.procurar(ctx, q, t);
  if (achou("calculo dif")[0] !== "ECT3302" || !achou("ect3302").includes("ECT3302") || achou("c").length || achou("zzzz").length) oe(`busca: ${achou("calculo dif")}`);
  const prof = X.docentesDaTurma["ECT3302/04"][0];
  if (!achou(X.docentes[prof].nome.toLowerCase()).includes("ECT3302")) oe(`busca por ${X.docentes[prof].nome}`);
  const abertas = V.obrigatoriasAbertas(ctx, ana());
  if (abertas.length < 4 || abertas.some((c) => P.porQueNao(ctx, ana(), c) !== null || !ctx.grades.get("generalista")!.itens.get(c)?.obrigatoria)) oe(`obrigatórias abertas: ${abertas}`);
  // as optativas dela mesma, marcadas na Grade ou escolhidas aqui, e só as que já pode pagar
  if (!D.estruturas.generalista.optativas.includes("ECT3402") || !/^falta /.test(P.porQueNao(ctx, ana({ marcas: { ...nivel(2), ECT3402: "quero" } }), "ECT3402") ?? "")) oe("o teste precisa de uma optativa sem o requisito cumprido");
  const livre3 = O.sugerirOptativas(ctx, ana(), sabe(ana()), [], 60).map((s) => s.code);
  const dela = V.optativasMinhas(ctx, ana({ marcas: { ...nivel(2), [livre3[0]]: "quero", ECT3402: "quero" }, ajustes: { aceitas: { [livre3[1]]: P.opcoesDeTurma(ctx.turmas, livre3[1])[0].turma, ECT3302: "04" } } }));
  if ([...dela].sort().join() !== [livre3[0], livre3[1]].sort().join()) oe(`optativas dela: ${dela}`);
  // o que vem de fora
  const lixo = A.limparAjustes({ semMin: 0, soMinhas: "sim", sugeridas: ["<b>", 3, "ect3302"] });
  const cheia = A.limparAjustes({ semMin: 7, semN: 5, soMinhas: true, sugeridas: [...Array.from({ length: 40 }, (_, i) => `ECT3${100 + i}`), "ECT3100"] });
  if (JSON.stringify(lixo) !== "{}" || cheia.semMin !== 5 || cheia.sugeridas?.length !== A.MAX_SUGERIDAS || cheia.soMinhas !== true) oe(`ajustes de fora: ${JSON.stringify([lixo, cheia])}`);
  console.log(`optativas da party: ${perfis.length} perfis, ${sugeridas} sugestões, ${entraram} na semana, ${avisadas} mínimos avisados, ${turmas} turmas listadas`);
}

// party da grade (src/lib/party.ts): sem choque, sem bloqueio, dentro do teto, requisito cumprido, juntos de verdade
{
  const H = await import("../src/lib/horario.ts");
  const P = await import("../src/lib/party.ts");
  const pe = (m: string) => err(`party: ${m}`);

  // caso à mão: A (obrigatória, duas turmas), B depende de A, C optativa que choca com a turma 01 de A
  const comps = {
    AAA0001: { code: "AAA0001", name: "Alfa", ch: 60, pre: null, co: null, equiv: null },
    AAA0002: { code: "AAA0002", name: "Beta", ch: 60, pre: "AAA0001", co: null, equiv: null },
    AAA0003: { code: "AAA0003", name: "Gama", ch: 60, pre: null, co: null, equiv: null },
    AAA0004: { code: "AAA0004", name: "Delta", ch: 60, pre: null, co: null, equiv: null },
  };
  const est = { id: "generalista", nome: "teste", turno: "", matriz: "", codigo: "", vigor: "", chTotal: 240, chOptMin: 60, chCompl: 0, chEletMax: 0, chMaxPeriodo: 480, prazoMin: 1, prazoPadrao: 1, prazoMax: 2, obrigatorias: [{ code: "AAA0001", nivel: 1 }, { code: "AAA0002", nivel: 2 }, { code: "AAA0004", nivel: 1 }], optativas: ["AAA0003"] };
  const sem = "(22/02/2027 - 10/07/2027)";
  const turmasTeste = H.turmasPorCodigo([
    { code: "AAA0001", nome: "ALFA", turma: "01", vagas: 1, horario: `24M12 ${sem}` },
    { code: "AAA0001", nome: "ALFA", turma: "02", vagas: 1, horario: `35M12 ${sem}` },
    { code: "AAA0002", nome: "BETA", turma: "01", vagas: 1, horario: `6M12 ${sem}` },
    { code: "AAA0003", nome: "GAMA", turma: "01", vagas: 1, horario: `24M12 ${sem}` },
  ]); // Delta (obrigatória) sem turma no semestre
  const ctx0 = P.montarContexto({ generalista: est } as never, comps as never, turmasTeste);
  const novo = (apelido: string, extra: Partial<Parameters<typeof P.montarParty>[1][number]> = {}) => ({ apelido, estrutura: "generalista" as const, marcas: {}, bloqueios: [], chMax: 480, ...extra });
  const r1 = P.montarParty(ctx0, [novo("Ana"), novo("Bia", { bloqueios: H.lerCodigo("2M12") })]);
  const op = (r: typeof r1, quem: string) => r.pessoas.find((x) => x.apelido === quem)!.opcoes[0];
  const turmaDe = (o: { escolhas: { code: string; turma: string }[] } | undefined, c: string) => o?.escolhas.find((e) => e.code === c)?.turma;
  if (op(r1, "Ana").escolhas.some((e) => e.code === "AAA0002")) pe("sugeriu Beta sem Alfa pago");
  if (P.porQueNao(ctx0, novo("Ana"), "AAA0002") !== "falta Alfa") pe(`motivo de Beta: ${P.porQueNao(ctx0, novo("Ana"), "AAA0002")}`);
  if (turmaDe(op(r1, "Bia"), "AAA0001") !== "02") pe("Bia bloqueou segunda de manhã e não podia ficar na turma 01 de Alfa");
  if (turmaDe(op(r1, "Ana"), "AAA0001") !== "02" || !op(r1, "Ana").escolhas.find((e) => e.code === "AAA0001")!.juntos.includes("Bia")) pe("Ana devia ir para a turma 02 de Alfa, junto com Bia");
  if (op(r1, "Ana").escolhas.some((e) => e.code === "AAA0003")) pe("sugeriu optativa que a pessoa não marcou Quero");
  if (P.porQueNao(ctx0, novo("Ana"), "AAA0004") !== "sem turma no semestre") pe(`Delta sem turma: ${P.porQueNao(ctx0, novo("Ana"), "AAA0004")}`);
  // Quero em Gama: Gama só tem 24M12, então Ana pega Alfa 02 e Gama; o teto de 120 h deixa só duas matérias
  const r2 = P.montarParty(ctx0, [novo("Ana", { marcas: { AAA0003: "quero" }, chMax: 120 })]);
  const o2 = op(r2, "Ana");
  if (o2.ch > 120 || o2.escolhas.length !== 2) pe(`teto de 120 h: ${JSON.stringify(o2.escolhas.map((e) => e.code))}`);
  // Alfa paga: Beta liberada; Alfa some das candidatas
  const r3 = P.montarParty(ctx0, [novo("Ana", { marcas: { AAA0001: "feita" } })]);
  if (!op(r3, "Ana").escolhas.some((e) => e.code === "AAA0002") || op(r3, "Ana").escolhas.some((e) => e.code === "AAA0001")) pe("com Alfa paga, Beta entra e Alfa não");
  // Pagando conta como pago, a não ser que a pessoa diga que não
  if (!op(P.montarParty(ctx0, [novo("Ana", { marcas: { AAA0001: "cursando" } })]), "Ana").escolhas.some((e) => e.code === "AAA0002")) pe("Pagando Alfa devia liberar Beta");
  if (op(P.montarParty(ctx0, [novo("Ana", { marcas: { AAA0001: "cursando" }, contarCursando: false })]), "Ana").escolhas.some((e) => e.code === "AAA0002")) pe("sem contar o que está pagando, Beta não podia entrar");
  // quem ficou de fora de uma turma junta tem o motivo
  const r4 = P.montarParty(ctx0, [novo("Ana"), novo("Bia"), novo("Caio", { bloqueios: H.lerCodigo("2345M12") })]);
  const jA = r4.juntas.find((j) => j.code === "AAA0001");
  const caio = jA?.fora.find((f) => f.apelido === "Caio");
  if (!jA || jA.quem.length !== 2 || !caio || !/horário bloqueado de (segunda|terça)/.test(caio.porque)) pe(`Caio fora de Alfa sem motivo certo: ${JSON.stringify(jA)}`);
  // apelido repetido não se mistura
  const r5 = P.montarParty(ctx0, [novo("Ana"), novo("Ana")]);
  if (r5.pessoas.map((p) => p.apelido).join(",") !== "Ana,Ana (2)") pe(`apelido repetido: ${r5.pessoas.map((p) => p.apelido)}`);
  if (P.blocosParaCodigo(H.lerCodigo("35T12").concat(H.lerCodigo("2M1"))) !== "2M1 35T12") pe(`blocos em código: ${P.blocosParaCodigo(H.lerCodigo("35T12").concat(H.lerCodigo("2M1")))}`);

  // grupos sorteados com os dados reais: nada viola o perfil, o resultado não depende da ordem e "juntos" é verdade
  const D = await import("../src/content/grade/dados.ts");
  const T = await import("../src/content/grade/turmas.ts");
  const X = await import("../src/content/grade/docentes.ts");
  const ctx = P.montarContexto(D.estruturas, D.componentes, H.turmasPorCodigo(T.turmas), { docentes: X.docentes, porTurma: X.docentesDaTurma, media: X.docentesConsulta.media });
  let semente = 23;
  const rnd = () => (semente = (semente * 1103515245 + 12345) % 2147483648) / 2147483648;
  const ids = Object.keys(D.estruturas) as (keyof typeof D.estruturas)[];
  const nomes = ["Ana", "Bia", "Caio", "Davi", "Edu", "Fê"];
  const todos = [...H.lerCodigo("234567M123456"), ...H.lerCodigo("234567T123456"), ...H.lerCodigo("234567N1234")];
  let opcoes = 0;
  let juntas = 0;
  for (let k = 0; k < 10; k++) {
    const n = 2 + Math.floor(rnd() * 3);
    const perfis = Array.from({ length: n }, (_, i) => {
      const e = D.estruturas[ids[Math.floor(rnd() * 3) === 0 ? Math.floor(rnd() * ids.length) : 0]];
      const ate = 1 + Math.floor(rnd() * 3);
      const marcas: Record<string, "feita" | "cursando" | "quero"> = {};
      for (const o of e.obrigatorias) if (o.nivel <= ate && rnd() < 0.9) marcas[o.code] = rnd() < 0.15 ? "cursando" : "feita";
      for (const c of e.optativas) if (rnd() < 0.03) marcas[c] = "quero";
      return { apelido: nomes[i], estrutura: e.id, marcas, bloqueios: todos.filter(() => rnd() < 0.15), chMax: [180, 240, 300, 360, 420, 480][Math.floor(rnd() * 6)], ...(i % 2 ? { ajustes: { diaN: 3, estilo: (["dias", "leve", "janela"] as const)[k % 3] } } : {}) };
    });
    const r = P.montarParty(ctx, perfis);
    const r2 = P.montarParty(ctx, [...perfis].reverse());
    if (JSON.stringify(r) !== JSON.stringify(r2)) pe(`sorteio ${k}: a ordem dos perfis mudou o resultado`);
    for (const pr of r.pessoas) {
      const perfil = perfis.find((x) => x.apelido === pr.apelido)!;
      if (pr.opcoes.length > 3) pe(`sorteio ${k}: ${pr.apelido} com ${pr.opcoes.length} opções`);
      for (const o of pr.opcoes) {
        opcoes++;
        for (const m of P.conferirOpcao(ctx, perfil, o)) pe(`sorteio ${k}: ${m}`);
      }
      const chaves = pr.opcoes.map((o) => o.escolhas.map((e) => `${e.code}/${e.turma}`).sort().join(","));
      if (new Set(chaves).size !== chaves.length) pe(`sorteio ${k}: ${pr.apelido} com opções repetidas`);
    }
    for (const j of r.juntas) {
      juntas++;
      for (const q of j.quem) if (!r.pessoas.find((x) => x.apelido === q)!.opcoes[0]?.escolhas.some((e) => e.code === j.code && e.turma === j.turma)) pe(`sorteio ${k}: ${q} listada em ${j.code} ${j.turma} sem estar nela`);
      if (j.quem.length < 2) pe(`sorteio ${k}: turma junta com uma pessoa só`);
    }
  }
  if (opcoes < 30 || juntas < 5) pe(`sorteios fracos demais para testar alguma coisa: ${opcoes} opções, ${juntas} turmas juntas`);
  console.log(`party: ${opcoes} opções sorteadas, ${juntas} turmas juntas`);
  // perfil por link: ida e volta igual, código curto, lixo recusado com motivo
  const L = await import("../src/lib/party-link.ts");
  const perfilReal = { apelido: "  Ana\n Clara ", estrutura: "computacao" as const, marcas: Object.fromEntries([...D.estruturas.computacao.obrigatorias.filter((o) => o.nivel <= 3).map((o) => [o.code, "feita"]), ["ECT3401", "cursando"], ["DCA3606", "quero"]]) as Record<string, "feita" | "cursando" | "quero">, bloqueios: H.lerCodigo("246T123456").concat(H.lerCodigo("7M1234")), chMax: 300, contarCursando: false };
  const cod = await L.codificarPerfil(perfilReal);
  const volta = await L.decodificarPerfil(cod);
  if (!volta.ok) pe(`perfil não voltou: ${volta.erro}`);
  else {
    const esperado = { ...perfilReal, apelido: "Ana Clara", bloqueios: [...perfilReal.bloqueios].sort(H.ordemBloco) };
    const obtido = { ...volta.perfil, bloqueios: [...volta.perfil.bloqueios].sort(H.ordemBloco) };
    if (obtido.apelido !== esperado.apelido || JSON.stringify(obtido.bloqueios) !== JSON.stringify(esperado.bloqueios)) pe(`perfil voltou diferente: ${obtido.apelido} ${obtido.bloqueios}`);
    if (Object.keys(obtido.marcas).length !== Object.keys(esperado.marcas).length) pe("perfil voltou com outro número de marcas");
    for (const [c, m] of Object.entries(esperado.marcas)) if (obtido.marcas[c] !== m) pe(`marca de ${c} voltou ${obtido.marcas[c]}`);
    if (obtido.contarCursando !== false || obtido.chMax !== 300 || obtido.estrutura !== "computacao" || obtido.bloqueios.length !== 22) pe(`perfil voltou com campo errado: ${JSON.stringify({ ...obtido, marcas: undefined })}`);
  }
  if (cod.length > 400) pe(`código de perfil longo demais para mandar no grupo: ${cod.length} caracteres`);
  if (!/^[A-Za-z0-9_-]+$/.test(cod)) pe("código com caractere que quebra o link");
  const ruins: [string, string][] = [["isto-nao-e-codigo-nenhum", "não é um código"], [cod.slice(0, -10), "não é um código"]];
  const fazer = async (o: object) => {
    const bytes = new Uint8Array(await new Response(new Blob([new TextEncoder().encode(JSON.stringify(o))]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  ruins.push([await fazer({ v: 2, a: "x", e: 0, h: 300 }), "outra versão"]);
  ruins.push([await fazer({ v: 1, a: "x", e: 99, h: 300 }), "estrutura desconhecida"]);
  ruins.push([await fazer({ v: 1, a: "x", e: 0, h: 9999 }), "teto de horas"]);
  ruins.push([await fazer({ v: 1, a: "x", e: 0, h: 300, f: "ECT3101 <script>" }), "código de matéria estranho"]);
  ruins.push([await fazer({ v: 1, a: "x", e: 0, h: 300, b: "9Z99" }), "horário bloqueado estranho"]);
  ruins.push([await fazer({ v: 1, a: "   ", e: 0, h: 300 }), "sem apelido"]);
  for (const [c, motivo] of ruins) {
    const r = await L.decodificarPerfil(c);
    if (r.ok || !r.erro.includes(motivo)) pe(`código ruim (${motivo}) ${r.ok ? "foi aceito" : `deu outro erro: ${r.erro}`}`);
  }
  // bomba: um código que cabe numa mensagem da rede e abre em 5 MB para na metade do caminho
  const bomba = await fazer({ v: 1, a: "x".repeat(5_000_000), e: 0, h: 300 });
  const rb = await L.decodificarPerfil(bomba);
  if (bomba.length > 8000 || rb.ok || !/grande demais/.test(rb.erro)) pe(`código que abre em 5 MB (${bomba.length} caracteres): ${rb.ok ? "aceito" : rb.erro}`);
  // apelido aparece na tela dos outros: nada invisível, invertido ou empilhado, e emoji não é cortado ao meio
  for (const [entra, sai] of [["\u202eanA\u202c", "anA"], ["\u200b\u2060\u3164\u2800", ""], ["A\u0301\u0301\u0301\u0301\u0301\u0301na", "A\u0301\u0301\u0301na"], ["João", "João"], ["x".repeat(23) + "🦊", "x".repeat(23)], ["Ana\tClara\n", "Ana Clara"]] as const)
    if (L.limparApelido(entra) !== sai) pe(`apelido ${JSON.stringify(entra)} virou ${JSON.stringify(L.limparApelido(entra))}, esperado ${JSON.stringify(sai)}`);
  console.log(`party: código de perfil com ${cod.length} caracteres`);
}

// jogo da party (src/lib/party-jogo.ts e party-sessao.ts): pactos e vetos no motor, mensagens da rede, e uma party
// inteira com três jogadores na rede local (BroadcastChannel do próprio node)
{
  const D = await import("../src/content/grade/dados.ts");
  const T = await import("../src/content/grade/turmas.ts");
  const X = await import("../src/content/grade/docentes.ts");
  const H = await import("../src/lib/horario.ts");
  const P = await import("../src/lib/party.ts");
  const J = await import("../src/lib/party-jogo.ts");
  const S = await import("../src/lib/party-sessao.ts");
  const R = await import("../src/lib/party-rede.ts");
  const je = (m: string) => err(`jogo da party: ${m}`);
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const por = H.turmasPorCodigo(T.turmas);
  const ctx = P.montarContexto(D.estruturas, D.componentes, por, { docentes: X.docentes, porTurma: X.docentesDaTurma, media: X.docentesConsulta.media });
  const lim = H.limitesDoSemestre([...por.values()].flat());
  const ate = (est: keyof typeof D.estruturas, n: number) => Object.fromEntries(D.estruturas[est].obrigatorias.filter((o) => o.nivel <= n).map((o) => [o.code, "feita" as const]));
  const perf = (apelido: string, extra: Partial<Parameters<typeof P.montarParty>[1][number]> = {}) => ({ apelido, estrutura: "generalista" as const, marcas: ate("generalista", 2), bloqueios: [] as string[], chMax: 360, ...extra });

  // TURN: só vale credencial no prazo e com endereço turn/turns
  const turnOk = { urls: ["turns:turn.exemplo:443?transport=tcp"], username: "u", credential: "c" };
  if (R.lerTurn({ expira: 2000, servidores: [turnOk] }, 1000).length !== 1) je("credencial TURN boa recusada");
  for (const ruim of [null, {}, { expira: 500, servidores: [turnOk] }, { expira: 2000, servidores: "x" }, { expira: 2000, servidores: [null, { ...turnOk, urls: [] }, { ...turnOk, urls: ["http://x"] }, { ...turnOk, credential: 1 }] }])
    if (R.lerTurn(ruim, 1000).length) je(`credencial TURN ruim aceita: ${JSON.stringify(ruim)}`);

  // vitrine: a falha de rede aparece, e some quando alguém conecta
  {
    let falhar = (_: string) => {};
    let chegar = (_: string) => {};
    const pares: string[] = [];
    const v = new S.Vitrine({ meuId: "eu", enviar() {}, aoReceber: () => () => {}, aoEntrar: (f) => ((chegar = f), () => {}), aoSair: () => () => {}, aoErro: (f) => ((falhar = f), () => {}), pares: () => pares, sair: async () => {} });
    falhar("rede restrita");
    if (v.get().erro !== "rede restrita") je("a vitrine não mostrou o erro de rede");
    pares.push("bia");
    chegar("bia");
    if (v.get().erro !== null || v.get().pessoas !== 1) je("o erro de rede ficou depois de alguém conectar");
    await v.fechar();
  }

  // freio: uma pessoa pode mandar 40 mensagens de uma vez e mais 10 por segundo; as outras não pagam por ela
  {
    const f = new S.Freio();
    const passam = (de: string, n: number, t: number) => Array.from({ length: n }, () => f.passa(de, t)).filter(Boolean).length;
    const r = [passam("eva", 1000, 0), passam("bia", 5, 0), passam("eva", 1000, 1000), passam("eva", 1000, 60_000)];
    if (r.join() !== "40,5,10,40") je(`freio: ${r}`);
  }

  // lobby aberto: uma pessoa só não enche a lista nem mexe no anúncio de outra
  {
    let receber = (_m: unknown, _de: string) => {};
    const v = new S.Vitrine({ meuId: "eu", enviar() {}, aoReceber: (f) => ((receber = f), () => {}), aoEntrar: () => () => {}, aoSair: () => () => {}, aoErro: () => () => {}, pares: () => [], sair: async () => {} });
    const anuncio = (sala: string, nome: string, seq: number, jogadores = 1) => ({ t: "anuncio", a: { v: J.PROTO, sala, host: "h1", nome, emoji: "🎉", comSenha: false, jogadores, fase: "sala", seq } });
    const daBia = "B".repeat(22);
    receber(anuncio(daBia, "Turma da Bia", 1), "bia");
    receber(anuncio(daBia, "Golpe", 999_999), "eva");
    receber({ t: "retirar", sala: daBia }, "eva");
    receber(anuncio(daBia, "Turma da Bia", 2, 4), "bia");
    if (v.get().anuncios.map((a) => `${a.nome}/${a.jogadores}`).join() !== "Turma da Bia/4") je(`outra pessoa mexeu no anúncio: ${JSON.stringify(v.get().anuncios)}`);
    for (let i = 0; i < 30; i++) receber(anuncio(`${"E".repeat(20)}${String(i).padStart(2, "0")}`, "x", 1), "eva");
    if (v.get().anuncios.length !== 4) je(`uma pessoa pôs ${v.get().anuncios.length - 1} parties no lobby, o teto é 3`);
    for (let k = 0; k < 40; k++) for (let i = 0; i < 3; i++) receber(anuncio(`${"F".repeat(18)}${String(k).padStart(2, "0")}${String(i).padStart(2, "0")}`, "x", 1), `robo${k}`);
    if (v.get().anuncios.length !== 60) je(`o lobby guardou ${v.get().anuncios.length} anúncios, o teto é 60`);
    await v.fechar();
  }

  // pacto e veto no motor: o pacto põe a turma combinada mesmo sem ninguém junto; o veto tira a matéria
  const base = P.montarParty(ctx, [perf("Ana")]);
  const alvo = base.pessoas[0].opcoes[0].escolhas[0];
  const outra = P.opcoesDeTurma(por, alvo.code).find((o) => o.turma !== alvo.turma);
  if (!outra) je(`${alvo.code} devia ter mais de uma turma para o teste`);
  else {
    const comPacto = P.montarParty(ctx, [perf("Ana", { fixas: { [alvo.code]: outra.turma } })]).pessoas[0].opcoes[0];
    const e = comPacto.escolhas.find((x) => x.code === alvo.code);
    if (e?.turma !== outra.turma) je(`pacto em ${alvo.code} turma ${outra.turma} virou ${e?.turma ?? "nada"}`);
    for (const erro of P.conferirOpcao(ctx, perf("Ana"), comPacto)) je(`com pacto: ${erro}`);
  }
  const comVeto = P.montarParty(ctx, [perf("Ana", { vetos: [alvo.code] })]).pessoas[0].opcoes[0];
  if (comVeto.escolhas.some((x) => x.code === alvo.code)) je(`veto em ${alvo.code} não tirou a matéria`);
  const dois = P.montarParty(ctx, [perf("Ana"), perf("Bia", { vetos: [alvo.code] })]);
  const fora = dois.juntas.flatMap((t) => (t.code === alvo.code ? t.fora : [])).find((f) => f.apelido === "Bia");
  if (dois.juntas.some((t) => t.code === alvo.code) && fora?.porque !== "preferiu não pagar agora") je(`quem vetou devia aparecer como "preferiu não pagar agora": ${JSON.stringify(fora)}`);

  // votos: Bora com 2 ou mais fecha pacto; Passo vira veto; sozinho não fecha
  const prop = { n: 1, code: "ECT3301", name: "X", turma: "01", horario: "", blocos: [], quem: ["Ana", "Bia", "Caio"], ja: [], votos: { Ana: true, Bia: false } as Record<string, boolean>, fim: null };
  const f1 = J.resolverVotos(prop);
  if (f1.fechou || f1.sim.join() !== "Ana" || f1.nao.join() !== "Bia") je(`1 Bora e 1 Passo: ${JSON.stringify(f1)}`);
  const f2 = J.resolverVotos({ ...prop, ja: ["Duda"] });
  if (!f2.fechou) je("1 Bora mais quem já topou devia fechar");
  const ap = J.aplicarVotos(prop, f2, new Map([["Bia", { ECT3301: "02" }]]), new Map());
  if (ap.pactos.get("Ana")?.ECT3301 !== "01" || ap.pactos.get("Bia")?.ECT3301 || !ap.vetos.get("Bia")?.has("ECT3301")) je(`aplicar votos: ${JSON.stringify([...ap.pactos])} ${JSON.stringify([...ap.vetos].map(([a, v]) => [a, [...v]]))}`);
  const ap0 = J.aplicarVotos(prop, f1, new Map(), new Map());
  if (ap0.pactos.size) je("sem fechar, ninguém devia ganhar pacto");
  // proposta: pula turma já decidida e põe quem já tem pacto em "ja"
  const rr = P.montarParty(ctx, [perf("Ana"), perf("Bia")]);
  const p1 = J.proximaProposta(rr, new Set(), new Map(), 1, lim);
  if (!p1 || p1.quem.length !== 2 || !p1.horario || !p1.blocos.length) je(`primeira proposta: ${JSON.stringify(p1)}`);
  else {
    const p2 = J.proximaProposta(rr, new Set([J.chaveTurma(p1)]), new Map(), 2, lim);
    if (p2 && J.chaveTurma(p2) === J.chaveTurma(p1)) je("propôs de novo uma turma já decidida");
    const p3 = J.proximaProposta(rr, new Set(), new Map([["Ana", { [p1.code]: p1.turma }]]), 3, lim);
    if (p3 && J.chaveTurma(p3) === J.chaveTurma(p1) && (p3.ja.join() !== "Ana" || p3.quem.join() !== "Bia")) je(`com pacto da Ana, ela devia estar em "ja": ${JSON.stringify(p3)}`);
  }
  if (J.apelidoLivre("Ana", ["Ana", "Ana 2"]) !== "Ana 3" || J.apelidoLivre("Bia", ["Ana"]) !== "Bia") je("apelido repetido");

  // mensagens: o que chega da rede é conferido antes de usar
  const ruins: unknown[] = [
    null, "oi", [], { t: "voto" }, { t: "voto", n: 0, sim: true }, { t: "voto", n: 1, sim: "sim" }, { t: "livre", b: "8T12", h: 300, pronto: true },
    { t: "livre", b: "", h: 9999, pronto: true }, { t: "entrar", v: 1, perfil: "a b", avatar: { e: "🦊", c: 0 } }, { t: "entrar", v: 1, perfil: "abc", avatar: { e: "💩", c: 0 } },
    { t: "entrar", v: 1, perfil: "abc", avatar: { e: "🦊", c: 9 } }, { t: "promover", quem: "eu" },
  ];
  for (const m of ruins) if (J.lerMsgCliente(m)) je(`mensagem ruim aceita: ${JSON.stringify(m)}`);
  if (!J.lerMsgCliente({ t: "livre", b: "246T12 3M1", h: 300, pronto: true }) || !J.lerMsgCliente({ t: "voto", n: 3, sim: false })) je("mensagem boa recusada");
  if (J.lerReacao({ t: "reacao", e: "<script>" }) || !J.lerReacao({ t: "reacao", e: "🔥" })) je("reação");
  const an = { v: J.PROTO, sala: "A".repeat(22), host: "h1", nome: "Party\nda  turma", emoji: "🎉", comSenha: false, jogadores: 2, fase: "sala", seq: 1 };
  const la = J.lerMsgLobby({ t: "anuncio", a: an });
  if (la?.t !== "anuncio" || la.a.nome !== "Party da turma") je(`anúncio: ${JSON.stringify(la)}`);
  for (const ruim of [{ ...an, sala: "curta" }, { ...an, emoji: "💣" }, { ...an, nome: "x".repeat(40) }, { ...an, nome: "   " }, { ...an, fase: "fim" }, { ...an, v: 99 }])
    if (J.lerMsgLobby({ t: "anuncio", a: ruim })) je(`anúncio ruim aceito: ${JSON.stringify(ruim)}`);
  // convite: sala e host vão juntos; a senha não vai
  const sala = R.novoId();
  const cv = J.lerConvite(`https://x.github.io/caderno/grade/party?rede=local#${J.textoConvite(sala, "Hst9abc", true)}`);
  if (cv?.sala !== sala || cv.host !== "Hst9abc" || !cv.comSenha) je(`convite: ${JSON.stringify(cv)}`);
  if (J.lerConvite(`#${J.textoConvite(sala, "Hst9abc", false)}`)?.comSenha !== false || J.lerConvite("#entrar=curto.h") || J.lerConvite("oi")) je("convite sem senha ou inválido");
  if (sala.length !== 22 || !R.ehIdSala(sala) || R.novoId() === sala) je(`id de sala: ${sala}`);

  // uma party inteira na rede local
  const { chances } = await import("../src/content/grade/chances.ts");
  const jogo = { motor: ctx, lim, semestre: T.turmasConsulta.semestre, nomeEstrutura: (id: string) => D.estruturas[id as keyof typeof D.estruturas].nome, chances };
  const vit = await S.abrirVitrine("local");
  const host = await S.criarParty({ rede: "local", nome: "Teste", emoji: "🎉", publica: true, senha: "segredo", eu: { perfil: perf("Ana"), avatar: { e: "🦊", c: 0 } }, jogo, pausaResultadoMs: 20, pausaMotorMs: 5 });
  await sleep(250);
  if (vit.get().anuncios.map((a) => `${a.nome}/${a.jogadores}/${a.comSenha}`).join() !== "Teste/1/true") je(`vitrine: ${JSON.stringify(vit.get().anuncios)}`);
  const cvh = J.lerConvite(host.convite)!;
  const entra = (apelido: string, senha: string, extra = {}, esperaMs = 25_000) => S.entrarParty({ rede: "local", sala: cvh.sala, host: cvh.host, senha, eu: { perfil: perf(apelido, extra), avatar: { e: "🐸", c: 1 } }, esperaMs });
  const bia = await entra("Bia", "segredo", { bloqueios: H.lerCodigo("246T123456"), chMax: 300 });
  const ana2 = await entra("Ana", "segredo");
  const errada = await entra("Zé", "outra", {}, 800);
  const falso = await S.entrarParty({ rede: "local", sala: cvh.sala, host: "naoehost", senha: "segredo", eu: { perfil: perf("Eva"), avatar: { e: "🐸", c: 1 } }, esperaMs: 800 });
  await sleep(1300);
  const nomes = (bia.get().estado?.jogadores ?? []).map((j) => j.apelido).join();
  if (nomes !== "Ana,Bia,Ana 2") je(`jogadores: ${nomes}`);
  if (errada.get().status !== "perdido") je(`senha errada devia não achar a party: ${errada.get().status}`);
  if (falso.get().status !== "perdido") je(`convite com outro host devia não aceitar o estado de ninguém: ${falso.get().status}`);
  if (vit.get().anuncios[0]?.jogadores !== 3) je(`a vitrine devia ver 3 pessoas: ${JSON.stringify(vit.get().anuncios)}`);
  // ninguém além do host vê as marcas de ninguém
  const pub = JSON.stringify(bia.get().estado);
  if (/marcas|feita|ECT3101/.test(pub)) je("o estado público vazou as marcas de alguém");
  // intruso com a senha manda fim e estado forjados: só o host do convite manda na party
  const intruso = await R.abrirSalaLocal(cvh.sala, "segredo");
  await sleep(100);
  intruso.enviar({ t: "fim", motivo: "forjado" });
  intruso.enviar({ t: "estado", s: { ...bia.get().estado!, ver: 99_999, fase: "semana" } });
  intruso.enviar({ t: "voto", n: 1, sim: true });
  await sleep(100);
  if (bia.get().status !== "dentro" || bia.get().estado!.fase !== "sala") je(`Bia obedeceu um intruso: ${bia.get().status} ${bia.get().estado?.fase}`);
  intruso.sair();
  bia.votar(1, true); // fora de hora: ignorado
  host.comecar!();
  await sleep(50);
  bia.livre(H.lerCodigo("246T123456"), 300, true);
  ana2.livre([], 360, true);
  host.livre([], 360, true);
  await sleep(80);
  if (!host.get().estado!.jogadores.every((j) => j.pronto)) je("os três deviam estar prontos");
  // as chances chegam a quem não é o host, de todo mundo, sem as marcas de ninguém, e acompanham as respostas
  const daAna = () => bia.get().estado?.chances?.find((c) => c.a === "Ana")?.m.find((m) => m[0] === "ECT3302");
  for (let i = 0; i < 60 && (bia.get().estado?.chances?.length ?? 0) < 3; i++) await sleep(50);
  if (bia.get().estado?.chances?.map((c) => c.a).join() !== "Ana,Bia,Ana 2" || !daAna()) je(`chances na tela da Bia: ${JSON.stringify(bia.get().estado?.chances)?.slice(0, 200)}`);
  if (/marcas|feita|cursando|bloqueios/.test(JSON.stringify(bia.get().estado))) je("o estado com as chances vazou o perfil de alguém");
  const antes = daAna()![1];
  host.livre([], 360, true, { aceitas: { ECT3302: "04" } });
  for (let i = 0; i < 60 && daAna()?.[1] === antes; i++) await sleep(50);
  if ((daAna()?.[1] ?? 0) <= antes || daAna()?.[2].map((t) => t[0]).join() !== "04") je(`a Ana aceitou a turma 04 e a Bia vê ${JSON.stringify(daAna())}`);
  const est = bia.get().estado!;
  if (!J.lerMsgHost({ t: "estado", s: est })) je("estado com chances recusado");
  for (const ruim of [[{ a: "x", m: [["ECT3302", 101, []]] }], [{ a: "x", m: [["ECT3302", 50, [["01", "9"]]]] }], [{ a: 3, m: [] }], "x", [{ a: "x", m: [["ECT3302"]] }]])
    if (J.lerMsgHost({ t: "estado", s: { ...est, chances: ruim } })) je(`chances forjadas passaram: ${JSON.stringify(ruim)}`);
  const tarde = await entra("Gil", "segredo", {}, 3000);
  host.rodar!();
  await sleep(300);
  if (tarde.get().status === "dentro" && tarde.get().estado?.jogadores.some((j) => j.apelido === "Gil") && host.get().estado!.fase !== "horarios") je("Gil entrou depois da votação começar");
  const vistos: number[] = [];
  let passou = "";
  const t0 = Date.now();
  while (Date.now() - t0 < 60_000 && host.get().estado!.fase !== "semana") {
    await sleep(20);
    const p = host.get().estado!.proposta;
    if (!p || p.fim || vistos.includes(p.n)) continue;
    vistos.push(p.n);
    for (const [ses, nome] of [[host, "Ana"], [bia, "Bia"], [ana2, "Ana 2"]] as const)
      if (p.quem.includes(nome)) {
        const sim = !(nome === "Bia" && p.n === 2);
        if (!sim) passou = p.code;
        ses.votar(p.n, sim);
      }
    ana2.votar(p.n, false); // voto repetido: ignorado
  }
  await sleep(100);
  const fim = bia.get().estado!;
  if (fim.chances) je("as chances continuam no estado depois da fase 1");
  if (fim.fase !== "semana" || !fim.semana) je(`a party não chegou nas semanas: ${fim.fase}`);
  else {
    if (vistos.length < 2 || vistos.length > J.MAX_PROPOSTAS) je(`propostas: ${vistos.length}`);
    const sb = fim.semana.pessoas.find((x) => x.apelido === "Bia")!;
    if (!passou || sb.escolhas.some((e) => e.code === passou)) je(`Bia passou em ${passou} e a matéria ficou na semana dela`);
    if (sb.ch > 300) je(`Bia passou do teto: ${sb.ch}`);
    for (const pa of fim.pactos)
      for (const a of pa.quem) {
        const pe2 = fim.semana.pessoas.find((x) => x.apelido === a);
        if (pe2 && !pe2.escolhas.some((e) => e.code === pa.code && e.turma === pa.turma)) je(`${a} fechou ${pa.code} ${pa.turma} e a turma não está na semana`);
      }
    if (fim.pactos.length === 0) je("nenhum pacto fechou");
    // a semana como imagem: XML certo mesmo com apelido maldoso (ele vem da rede), nada fora da folha, altura que cresce com as pessoas
    {
      const { svgDaSemana, caber, LARGURA } = await import("../src/lib/party-imagem.ts");
      const { larguraTexto } = await import("../src/lib/largura-texto.ts");
      const mau = '</text><script>alert("x")</script>&amp;\u0007\ud800 ' + "W".repeat(60);
      const pessoas = [...fim.semana.pessoas, { ...fim.semana.pessoas[0], apelido: mau }, { ...fim.semana.pessoas[0], apelido: "Zé", escolhas: [], ch: 0 }];
      const dados = { titulo: 'Turma "do" <fundão> & cia', semestre: "2027.1", cores: ["#5b9cff", "#ff6fae"], corDaPessoa: () => "#4fd18b", sigla: (n: string) => n.slice(0, 4) };
      const { svg, w, h } = svgDaSemana({ ...dados, pessoas });
      const uma = svgDaSemana({ ...dados, pessoas: [pessoas[0]] });
      const pilha: string[] = [];
      let bom = true;
      const resto = svg.replace(/<(\/?)([a-z]+)((?: [a-z-]+="[^"<]*")*) ?(\/?)>/gi, (_, fecha, nome, _a, so) => {
        if (fecha) bom &&= pilha.pop() === nome;
        else if (!so) pilha.push(nome);
        return "";
      });
      if (!bom || pilha.length || /[<>]|&(?!(amp|lt|gt|quot|#39);)|[\u0000-\u001f\ud800-\udfff]/.test(resto)) je(`imagem da semana: XML quebrado (${pilha.join()} ${resto.match(/.{0,30}[<>].{0,30}/)?.[0]})`);
      if (/NaN|undefined|Infinity/.test(svg)) je("imagem da semana: número inválido no SVG");
      if (w !== LARGURA || !(h > 2 * uma.h)) je(`imagem da semana: ${w}×${h} com ${pessoas.length} pessoas, ${uma.h} com uma`);
      for (const m of svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)" font-size="(\d+)"([^>]*)>([^<]*)</g)) {
        const lado = /anchor="end"/.test(m[4]) ? 0 : larguraTexto(m[5].replace(/&[a-z#0-9]+;/g, "x"), +m[3]) / (/middle/.test(m[4]) ? 2 : 1);
        if (+m[1] + lado > LARGURA || +m[2] > h) je(`imagem da semana: "${m[5].slice(0, 30)}" sai da folha`);
      }
      if (larguraTexto(caber("Fundamentos de Matemática para Engenharia", 200, 22), 22) > 200) je("caber() deixou passar do limite");
      if (!pessoas[0].escolhas.every((e) => svg.includes(`Turma ${e.turma} · ${e.horario}`))) je("imagem da semana: faltou turma na lista");
    }
    for (const pe2 of fim.semana.pessoas) {
      const bs = pe2.escolhas.flatMap((e) => e.blocos);
      const mesmaData = pe2.escolhas.every((e) => !/até|a partir/.test(e.horario));
      if (mesmaData && new Set(bs).size !== bs.length) je(`${pe2.apelido}: duas matérias na mesma aula`);
    }
    if (ana2.get().estado!.ver !== host.get().estado!.ver) je("o convidado ficou com um estado velho");
  }
  // reação, saída e fim
  bia.reagir("🔥");
  await sleep(80);
  if (!host.get().reacoes.some((r) => r.e === "🔥" && r.de === "Bia") || !ana2.get().reacoes.some((r) => r.de === "Bia")) je("a reação da Bia não chegou");
  ana2.sair();
  await sleep(150);
  if (host.get().estado!.jogadores.some((j) => j.apelido === "Ana 2")) je("quem saiu continua na party");
  host.sair();
  await sleep(450);
  if (bia.get().status !== "fim" || !/host fechou/.test(bia.get().motivo)) je(`Bia devia ver o fim: ${bia.get().status} ${bia.get().motivo}`);
  if (vit.get().anuncios.length) je("a party fechada continua na vitrine");
  for (const x of [bia, tarde, errada, falso]) x.sair();
  vit.fechar();
  // apelido igual a um nome que todo objeto tem ("constructor"): o voto é dele, e a votação espera por ele
  {
    const h = await S.criarParty({ rede: "local", nome: "T", emoji: "🎉", publica: false, senha: "", eu: { perfil: perf("Ana"), avatar: { e: "🦊", c: 0 } }, jogo, pausaResultadoMs: 60_000, pausaMotorMs: 5 });
    const c = J.lerConvite(h.convite)!;
    const x = await S.entrarParty({ rede: "local", sala: c.sala, host: c.host, senha: "", eu: { perfil: perf("constructor"), avatar: { e: "🐸", c: 1 } } });
    await sleep(300);
    h.comecar();
    h.rodar();
    await sleep(900);
    const p = h.get().estado!.proposta;
    if (!p || !p.quem.includes("constructor") || !p.quem.includes("Ana")) je(`proposta para Ana e constructor: ${JSON.stringify(p?.quem)}`);
    else {
      h.votar(p.n, true);
      await sleep(120);
      if (h.get().estado!.proposta!.fim) je('a votação fechou sem o voto de quem se chama "constructor"');
      x.votar(p.n, true);
      await sleep(120);
      const q = h.get().estado!.proposta!;
      if (!q.fim?.fechou || q.fim.sim.length !== 2) je(`o voto de "constructor" não contou: ${JSON.stringify(q.fim)}`);
    }
    x.sair();
    await h.sair();
  }
  console.log(`jogo da party: ${vistos.length} propostas, ${fim.pactos.length} pactos, ${fim.passes.length} passe(s)`);
}

// vídeos de revisão (public/videos): arquivos presentes, duração do MP4 igual à declarada, capítulos e legenda coerentes
{
  const { videos } = await import("../src/content/videos.ts");
  const { existsSync, readFileSync } = await import("node:fs");
  const ve = (m: string) => err(`vídeos: ${m}`);
  // duração lida do próprio MP4, na caixa mvhd (timescale e duration), sem depender de ffprobe na máquina do CI
  const duracaoMp4 = (buf: Buffer) => {
    const i = buf.indexOf("mvhd");
    if (i < 0) return NaN;
    const versao = buf[i + 4];
    return versao === 1 ? Number(buf.readBigUInt64BE(i + 4 + 4 + 16 + 4)) / buf.readUInt32BE(i + 4 + 4 + 16) : buf.readUInt32BE(i + 4 + 4 + 8 + 4) / buf.readUInt32BE(i + 4 + 4 + 8);
  };
  const seg = (t: string) => t.split(":").reduce((a, x) => a * 60 + Number(x), 0);
  for (const v of videos) {
    if (!subjects.some((s) => s.id === v.materia && s.units.some((u) => u.n === v.unidade))) ve(`${v.arquivo}: matéria ou unidade inexistente`);
    const base = `public/videos/${v.arquivo}`;
    for (const ext of ["mp4", "vtt", "jpg"]) if (!existsSync(`${base}.${ext}`)) ve(`falta ${base}.${ext}`);
    if (!existsSync(`${base}.mp4`) || !existsSync(`${base}.vtt`)) continue;
    const mp4 = readFileSync(`${base}.mp4`);
    if (mp4.length > 20 * 1024 * 1024) ve(`${v.arquivo}.mp4 passa de 20 MiB`);
    // faststart: o moov antes do mdat deixa o vídeo começar a tocar antes de baixar inteiro
    if (mp4.indexOf("moov") > mp4.indexOf("mdat")) ve(`${v.arquivo}.mp4 sem faststart: o moov vem depois do mdat`);
    const d = duracaoMp4(mp4);
    if (!(Math.abs(d - v.duracao) <= 0.5)) ve(`${v.arquivo}: o MP4 dura ${d.toFixed(2)} s e o site diz ${v.duracao} s`);
    const c = v.capitulos;
    if (c[0]?.t !== 0 || c.some((x, i) => i > 0 && x.t <= c[i - 1].t) || c.at(-1)!.t >= v.duracao) ve(`${v.arquivo}: capítulos fora de ordem ou fora do vídeo`);
    const vtt = readFileSync(`${base}.vtt`, "utf8");
    if (!vtt.startsWith("WEBVTT")) ve(`${v.arquivo}.vtt não começa com WEBVTT`);
    const cues = [...vtt.matchAll(/(\d\d:\d\d:\d\d\.\d{3}) --> (\d\d:\d\d:\d\d\.\d{3})\n(.+)/g)].map((m) => ({ a: seg(m[1]), b: seg(m[2]), t: m[3] }));
    if (cues.length < 20) ve(`${v.arquivo}.vtt com só ${cues.length} legendas`);
    if (cues.some((q, i) => q.b <= q.a || (i > 0 && q.a < cues[i - 1].b))) ve(`${v.arquivo}.vtt com legenda sobreposta ou de duração zero`);
    if (cues.at(-1)!.b > v.duracao + 0.05) ve(`${v.arquivo}.vtt passa do fim do vídeo: ${cues.at(-1)!.b} s`);
    // cada capítulo começa junto de uma legenda: a narração da cena abre o capítulo
    for (const x of c) if (!cues.some((q) => Math.abs(q.a - x.t) < 0.05)) ve(`${v.arquivo}: o capítulo "${x.titulo}" (${x.t} s) não começa junto de nenhuma legenda`);
  }
}

// Estudar sem internet: o service worker e o download, com rede e cache de mentira
{
  const vm = await import("node:vm");
  const { readFileSync } = await import("node:fs");
  const { createHash } = await import("node:crypto");
  const ok = (c: boolean, m: string) => c || err(`sem internet: ${m}`);
  const ORIGEM = "https://exemplo.github.io";
  const RAIZ = "/caderno-do-davi/";
  class CacheFalso {
    itens = new Map<string, Response>();
    chave = (r: string | { url: string }) => (typeof r === "string" ? r : r.url);
    async match(r: string | { url: string }) { return this.itens.get(this.chave(r))?.clone(); }
    async put(r: string | { url: string }, v: Response) { this.itens.set(this.chave(r), v); }
    async keys() { return [...this.itens.keys()].map((url) => ({ url })); }
  }
  const cachesFalsos = () => {
    const nomes = new Map<string, CacheFalso>();
    return {
      nomes,
      open: async (n: string) => { if (!nomes.has(n)) nomes.set(n, new CacheFalso()); return nomes.get(n)!; },
      keys: async () => [...nomes.keys()],
      delete: async (n: string) => nomes.delete(n),
      match: async (r: string) => { for (const c of nomes.values()) { const x = await c.match(r); if (x) return x; } },
    };
  };
  // service worker: cada pedido, com a rede em cada estado
  {
    const caches = cachesFalsos();
    const c = await caches.open("caderno-a");
    for (const f of ["index.html", "calculo-2.html", "calculo-2/sequencias.html", "revisao.html", "index.txt", "_next/static/chunks/a1.js", "_next/static/chunks/%5Bt%5D/p.js"]) await c.put(ORIGEM + RAIZ + f, new Response(`copia de ${f}`));
    let rede: (url: string) => Promise<Response> = async () => new Response("rede");
    let pedidos: string[] = [];
    const ouvintes: Record<string, (e: unknown) => void> = {};
    vm.runInNewContext(readFileSync(new URL("../public/sw.js", import.meta.url), "utf8"), {
      self: { location: new URL(`${ORIGEM}${RAIZ}sw.js`), addEventListener: (n: string, f: (e: unknown) => void) => { ouvintes[n] = f; }, skipWaiting() {}, clients: { claim() {} } },
      caches, URL, Response, Promise,
      fetch: (r: { url: string }) => { pedidos.push(r.url); return rede(r.url); },
      setTimeout: (f: (x: unknown) => void, _ms: number, x: unknown) => setTimeout(f, 30, x), // os 4 s viram 30 ms
    });
    const pede = async (url: string, mode = "navigate", method = "GET", headers = new Headers()): Promise<string> => {
      pedidos = [];
      let r: Promise<Response> | null = null;
      ouvintes.fetch({ request: { url: url.startsWith("http") ? url : ORIGEM + url, mode, method, headers }, respondWith: (x: Promise<Response>) => { r = x; } });
      if (!r) return "passou direto";
      const x = await (r as Promise<Response>);
      return x.type === "error" ? "erro" : `${x.status} ${(await x.text()).replace(/\s+/g, " ")}`;
    };
    const cai = async () => { throw new TypeError("Failed to fetch"); };
    const quer = async (que: string, veio: Promise<string>, esperado: string | RegExp) => { const v = await veio; ok(typeof esperado === "string" ? v === esperado : esperado.test(v), `${que}: veio "${v.slice(0, 80)}"`); };
    await quer("com rede, a página vem da rede", pede(`${RAIZ}calculo-2`), "200 rede");
    await quer("chunk do build vem do aparelho", pede(`${RAIZ}_next/static/chunks/a1.js`, "no-cors"), "200 copia de _next/static/chunks/a1.js");
    ok(pedidos.length === 0, "chunk guardado não devia ir à rede");
    await quer("chunk que não está no aparelho vem da rede", pede(`${RAIZ}_next/static/chunks/b2.js`, "no-cors"), "200 rede");
    rede = async () => new Response("falhou", { status: 502 });
    await quer("erro do servidor cai na cópia", pede(`${RAIZ}calculo-2`), "200 copia de calculo-2.html");
    rede = async () => new Response("não existe", { status: 404 });
    await quer("página que saiu do site continua 404", pede(`${RAIZ}calculo-2`), "404 não existe");
    rede = () => new Promise(() => {});
    await quer("rede que não responde perde para a cópia", pede(`${RAIZ}calculo-2/sequencias`), "200 copia de calculo-2/sequencias.html");
    rede = cai;
    await quer("sem rede, página com barra no fim", pede(`${RAIZ}calculo-2/`), "200 copia de calculo-2.html");
    await quer("sem rede, página inicial", pede(RAIZ), "200 copia de index.html");
    // o link para a página inicial não tem a barra: o Next pergunta por HEAD e depois pede os dados
    await quer("sem rede, HEAD da página inicial", pede("/caderno-do-davi", "cors", "HEAD"), "200 ");
    await quer("sem rede, HEAD de um tópico", pede(`${RAIZ}calculo-2`, "cors", "HEAD"), "200 ");
    await quer("sem rede, HEAD do que não foi baixado", pede(`${RAIZ}nova`, "cors", "HEAD"), "erro");
    await quer("sem rede, dados da página inicial", pede("/caderno-do-davi.txt?_rsc=1", "cors"), "200 copia de index.txt");
    for (const u of ["[t]", "%5Bt%5D"]) await quer(`chunk em pasta com colchete (${u})`, pede(`${RAIZ}_next/static/chunks/${u}/p.js`, "no-cors"), "200 copia de _next/static/chunks/%5Bt%5D/p.js");
    await quer("sem rede, endereço com parâmetros", pede(`${RAIZ}revisao?materia=calculo-2&unidade=3`), "200 copia de revisao.html");
    await quer("sem rede, página que não foi baixada", pede(`${RAIZ}nova`), /^503 .*Esta página não está na cópia que você baixou.*href="\/caderno-do-davi\/"/);
    await quer("sem rede, dado que não foi baixado", pede(`${RAIZ}calculo-2.txt?_rsc=1`, "cors"), "erro");
    for (const [que, v] of [["vídeo", pede(`${RAIZ}videos/x.mp4`, "no-cors")], ["lista de arquivos", pede(`${RAIZ}sem-internet.json`, "cors")], ["outro site", pede("https://outro.com/x")], ["outra página do mesmo domínio", pede("/outro-repo/")], ["POST", pede(`${RAIZ}x`, "cors", "POST")], ["a página baixando a versão nova", pede(`${RAIZ}calculo-2.html`, "cors", "GET", new Headers({ "x-baixar": "1" }))]] as const)
      await quer(`${que}: o service worker não se mete`, v, "passou direto");
  }
  // download: completo, interrompido, retomado, versão nova e site publicado no meio
  {
    const caches = cachesFalsos();
    const g = globalThis as Record<string, unknown>;
    const antes = { caches: g.caches, location: g.location, fetch: g.fetch, base: process.env.NEXT_PUBLIC_BASE_PATH };
    const navAntes = Object.getOwnPropertyDescriptor(globalThis, "navigator");
    let site: Record<string, string> = {}, versao = "v1", registros = 0, buscados: string[] = [], quebraEm = "";
    // na lista vai o nome do arquivo no disco ([t]); no endereço, o colchete vai escrito como %5B
    const lista = () => JSON.stringify({ versao, bytes: Object.values(site).reduce((s, x) => s + x.length, 0), arquivos: Object.entries(site).map(([k, v]) => [decodeURIComponent(k), v.length, createHash("sha256").update(v).digest("hex").slice(0, 12)]) });
    let mentira: string | null = null; // lista de uma versão com arquivos de outra
    g.caches = caches; g.location = new URL(`${ORIGEM}${RAIZ}`); process.env.NEXT_PUBLIC_BASE_PATH = "/caderno-do-davi";
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: { serviceWorker: { register: async (u: URL) => { registros++; if (u.href !== `${ORIGEM}${RAIZ}sw.js`) err(`sem internet: registrou ${u.href}`); }, getRegistration: async () => ({ unregister: async () => { registros = 0; } }) } } });
    let demora: Record<string, number> = {};
    g.fetch = async (u: URL | string, op?: { headers?: Record<string, string> }) => {
      const f = String(u).slice((ORIGEM + RAIZ).length);
      if (f === "sem-internet.json") return new Response(mentira ?? lista());
      if (op?.headers?.["x-baixar"] !== "1") err(`sem internet: ${f} foi pedido sem avisar o service worker`);
      buscados.push(f);
      if (demora[f]) await new Promise((r) => setTimeout(r, demora[f]));
      if (f === quebraEm) throw new TypeError("Failed to fetch");
      return f in site ? new Response(site[f]) : new Response("", { status: 404 });
    };
    const S = await import("../src/lib/sem-internet.ts");
    let andou = 0;
    const tenta = async () => { try { let ultimo = 0; const c = await S.baixar((b, t) => { ultimo = b / t; andou++; }, new AbortController().signal); return `${c.versao} ${ultimo}`; } catch (e) { return `falha ${(e as InstanceType<typeof S.ErroAoBaixar>).falha}`; } };
    site = { "index.html": "a".repeat(10), "calculo-2.html": "b".repeat(20), "_next/static/a1.js": "c".repeat(30), "_next/static/%5Bt%5D/p.js": "e".repeat(7) };
    ok((await S.copiaGuardada()) === null && !(await S.pelaMetade()), "começa sem cópia");
    quebraEm = "calculo-2.html";
    ok((await tenta()) === "falha rede" && (await S.copiaGuardada()) === null && (await S.pelaMetade()), "queda no meio não pode contar como cópia pronta");
    await new Promise((r) => setTimeout(r, 30)); // os que estavam no ar terminam de chegar e ficam guardados
    quebraEm = ""; buscados = [];
    ok((await tenta()) === "v1 1" && (await S.copiaGuardada())?.versao === "v1" && !(await S.pelaMetade()), "retomar devia completar");
    ok(buscados.join() === "calculo-2.html", `retomar devia buscar só o que faltava, buscou ${buscados}`);
    // versão nova: página muda, chunk igual é aproveitado, e o cache antigo some só no fim
    site = { "index.html": "A".repeat(11), "calculo-2.html": "B".repeat(21), "_next/static/a1.js": "c".repeat(30), "_next/static/b2.js": "d".repeat(5) };
    versao = "v2"; buscados = []; quebraEm = "_next/static/b2.js";
    ok((await tenta()) === "falha rede" && (await S.copiaGuardada())?.versao === "v1", "atualização que cai no meio mantém a cópia antiga");
    quebraEm = "";
    ok((await tenta()) === "v2 1" && (await caches.keys()).join() === "caderno-v2" && !buscados.includes("_next/static/a1.js"), `atualizar: caches ${await caches.keys()}, buscou ${buscados}`);
    ok((await (await caches.match(`${ORIGEM}${RAIZ}index.html`))?.text())?.startsWith("A") === true, "atualizar deixou a página antiga");
    ok(!(await caches.match(`${ORIGEM}${RAIZ}_next/static/%5Bt%5D/p.js`)), "arquivo que saiu do site continuou na cópia nova");
    // o site foi publicado de novo entre a lista e os arquivos: nada de cópia misturada
    versao = "v3"; mentira = lista(); site = { ...site, "index.html": "Z".repeat(99) };
    ok((await tenta()) === "falha mudou" && (await S.copiaGuardada())?.versao === "v2" && (await caches.keys()).join() === "caderno-v2", "arquivo de outra versão tem de ser recusado, sem perder a cópia boa");
    // do mesmo tamanho: só o resumo do conteúdo acusa
    site = { ...site, "index.html": "A".repeat(11) }; mentira = lista(); site = { ...site, "index.html": "Y".repeat(11) };
    ok((await tenta()) === "falha mudou" && (await S.copiaGuardada())?.versao === "v2", "arquivo de outra versão com o mesmo tamanho tem de ser recusado");
    // depois da falha, o que ainda estava no ar chega e não pode mexer no andamento, senão o cartão volta para "Baixando"
    demora = { "calculo-2.html": 40 }; quebraEm = "index.html"; mentira = null; versao = "v4"; andou = 0;
    ok((await tenta()) === "falha rede", "a queda no meio devia falhar");
    const naFalha = andou; await new Promise((r) => setTimeout(r, 90));
    ok(andou === naFalha, `o andamento andou ${andou - naFalha} vez(es) depois da falha`);
    demora = {}; quebraEm = ""; versao = "v3";
    ok((await S.versaoPublicada()) === "v3", "versão publicada");
    await S.apagar();
    ok((await caches.keys()).length === 0 && registros === 0 && (await S.copiaGuardada()) === null, "apagar deixou coisa no aparelho");
    g.caches = antes.caches; g.location = antes.location; g.fetch = antes.fetch;
    if (antes.base === undefined) delete process.env.NEXT_PUBLIC_BASE_PATH; else process.env.NEXT_PUBLIC_BASE_PATH = antes.base;
    if (navAntes) Object.defineProperty(globalThis, "navigator", navAntes);
  }
  // instalar como aplicativo: o manifesto aponta para arquivos que existem, com endereço relativo (o site mora numa pasta)
  const m = JSON.parse(readFileSync(new URL("../public/manifest.webmanifest", import.meta.url), "utf8"));
  ok(m.start_url === "./" && m.scope === "./" && m.display === "standalone", "manifesto: início e alcance relativos");
  for (const i of m.icons) {
    const png = readFileSync(new URL(`../public/${i.src}`, import.meta.url));
    if (`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}` !== i.sizes) err(`sem internet: ${i.src} não tem ${i.sizes}`);
  }
}

// Playground de Lua: bibliotecas, exemplos e o desenho dos gráficos
await (await import("./check-playground.ts")).conferirPlayground(err, subjects.flatMap((s) => s.topics.map((t) => `${s.id}/${t.slug}`)));

const nt = subjects.reduce((a, s) => a + s.topics.length, 0);
console.log(`matérias=${subjects.length} tópicos=${nt} questões=${[...ids].length - problems.length} exercícios=${nEx} problemas=${problems.length}`);
if (errors.length) {
  console.error(errors.map((e) => "✗ " + e).join("\n"));
  process.exit(1);
}
console.log("✓ conteúdo ok");
