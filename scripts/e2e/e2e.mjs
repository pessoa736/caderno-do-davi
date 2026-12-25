// E2E no celular (viewport 412x892, toque real via Input.dispatchTouchEvent): rotas, abas do tópico,
// exercícios e Lua Lab completo (todos os problemas montados por blocos + armadilha + editor).
// Não rode direto: `npm run e2e` (scripts/e2e/run.sh) sobe app + 1 Chromium e derruba tudo no fim.
// Seções: ONLY=rotas,leitura,exercicios,lua,playground,sims,varredura,grade,party,offline (padrão: todas; offline só com E2E_ESTATICO=1).
import fs from "node:fs";
const BASE = process.env.E2E_BASE ?? "http://localhost:3123";
const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const OUT = (process.env.E2E_OUT ?? `${ROOT}/.e2e`) + "/shots";
fs.mkdirSync(OUT, { recursive: true });

const targets = await (await fetch(`http://127.0.0.1:${process.env.E2E_CDP ?? 9333}/json/list`)).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
const errors = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
  else if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description?.slice(0, 300) ?? d.params.exceptionDetails.text);
  else if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") errors.push("console.error: " + d.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300));
  else if (d.method === "Log.entryAdded" && d.params.entry.level === "error" && !/favicon/.test(d.params.entry.url ?? "")) errors.push(`log[${d.params.entry.source}]: ${d.params.entry.text.slice(0, 200)} ${d.params.entry.url ?? ""}`);
};
const cdp = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ev = async (expr) => { const r = await cdp("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); return r.result?.exceptionDetails ? { EXC: r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text } : r.result?.result?.value; };
const shot = async (name) => { const r = await cdp("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.result.data, "base64")); };
const go = async (p, wait = 1800) => { await cdp("Page.navigate", { url: BASE + p }); await sleep(wait); };
const waitFor = async (expr, ms = 8000, step = 150) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await ev(expr); if (v && !v.EXC) return v; await sleep(step); } return null; };

// toque real: acha o elemento, rola para o centro e dispara touchStart/touchEnd (vira click com emulação mobile)
const tap = async (predSrc, sel = "button") => {
  const pt = await ev(`(()=>{const el=[...document.querySelectorAll(${JSON.stringify(sel)})].find(${predSrc});if(!el)return null;el.scrollIntoView({block:"center"});const b=el.getBoundingClientRect();return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2),w:Math.round(b.width),h:Math.round(b.height)}})()`);
  if (!pt || pt.EXC) return null;
  await sleep(60);
  await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: pt.x, y: pt.y }] });
  await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  return pt;
};
const tapText = (txt, sel = "button,[role=tab]") => tap(`(b)=>b.innerText.trim().includes(${JSON.stringify(txt)}) && b.offsetParent`, sel);

const only = (sec) => !process.env.ONLY || process.env.ONLY.split(",").includes(sec);
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok: !!ok, detail }); };
const errCount = () => errors.length;
// o que a pessoa lê, SVG incluído, fora de código e do TeX escondido do KaTeX: "x_C", "e^2", "**" e "$" não podem aparecer
const TEXTO_CRU = `(()=>{const p=[...document.querySelectorAll("[role=tabpanel]")].find(p=>p.dataset.state==="active")||document.querySelector("main");const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);const out=[];
  while(w.nextNode()){const e=w.currentNode.parentElement;if(!e||e.closest("code,pre,.katex-mathml,script,style,textarea,.font-mono button"))continue;const m=w.currentNode.data.match(/[A-Za-z\\u0100-\\u03ff)]_[A-Za-z(]\\S*|\\S\\^[\\w(∞−]\\S*|\\*\\*\\S+|\\$\\S+\\$/g);if(m)out.push(...m.filter(x=>!/^(S_PATH|F_PREF|L_PREF|P_HOP)/.test(x)))}return out.slice(0,8)})()`;

// Em emulação mobile o innerWidth CRESCE junto com o conteúdo (o layout viewport estica e a página "dá zoom out"),
// então `scrollWidth > innerWidth` nunca dispara. A comparação tem que ser com a largura emulada.
const VW = 412;
await cdp("Runtime.enable"); await cdp("Page.enable"); await cdp("Log.enable");
await cdp("Emulation.setDeviceMetricsOverride", { width: VW, height: 892, deviceScaleFactor: 1, mobile: true });
await cdp("Emulation.setTouchEmulationEnabled", { enabled: true });
await cdp("Emulation.setFocusEmulationEnabled", { enabled: true }); // headless sem foco: o cronômetro de leitura pausaria
// as abas de prática abrem só depois do tempo de leitura; o resto do E2E entra nelas direto (a trava tem teste próprio, abaixo)
const LIVRE = "window.__E2E_LEITURA_LIVRE = true";
let livreId = (await cdp("Page.addScriptToEvaluateOnNewDocument", { source: LIVRE })).result.identifier;

const topicsU12 = ["quimica/estrutura-atomica", "quimica/ligacoes-quimicas", "quimica/orbital-molecular", "quimica/solidos-liquidos", "quimica/estequiometria", "quimica/gases-ideais", "quimica/equilibrio-quimico", "quimica/equilibrio-acido-base", "quimica/eletroquimica-1", "quimica/eletroquimica-2", "estatica/vetores-forca", "estatica/equilibrio-particula", "estatica/momento", "estatica/equilibrio-corpo-rigido", "estatica/centroide", "estatica/centroide-integracao", "estatica/momento-inercia", "estatica/produto-inercia"];
// matérias novas (lote 1 da seção 9 do ROADMAP): sem Lua Lab ainda, e CTS sem exercícios
// sem TOPICOS_NOVOS, entram todos os tópicos do build fora de Química e Estática (lidos do manifesto do next build)
const topicsNovos = process.env.TOPICOS_NOVOS
  ? process.env.TOPICOS_NOVOS.split(",").filter(Boolean)
  : Object.keys(JSON.parse(fs.readFileSync(".next/prerender-manifest.json", "utf8")).routes)
      .filter((r) => /^\/[a-z0-9-]+\/[a-z0-9-]+$/.test(r) && !/^\/(lua|quimica|estatica|grade)\//.test(r))
      .map((r) => r.slice(1))
      .sort();
const topics = [...topicsU12, ...topicsNovos];
// o que a aba Ler de cada tópico tem de mostrar, lido do conteúdo
const conteudo = await Promise.all([...new Set(topics.map((t) => t.split("/")[0]))].map(async (m) => Object.values(await import(`${ROOT}/src/content/${m}/index.ts`)).find((x) => x?.topics)));
const topicoDe = (rota) => conteudo.find((s) => rota.startsWith(`/${s.id}/`))?.topics.find((t) => rota.endsWith(`/${t.slug}`));
const ajudas = new Map(topics.map((t) => { const x = topicoDe(`/${t}`); return [`/${t}`, x && { antes: x.antes.length, pausas: x.sections.filter((s) => s.pausa).length, exemplos: x.workedExamples.length }]; }));
if (only("rotas")) for (const t of ["/", "/quimica", "/estatica", ...[...new Set(topicsNovos.map((x) => x.split("/")[0]))].map((s) => "/" + s), "/lua", "/lua/playground", "/revisao", "/metodologia", "/sobre", "/livro", "/progresso", "/termos", "/grade", "/grade/party", ...topics.map((x) => "/" + x)]) {
  const e0 = errCount();
  await go(t);
  const sw = await ev("document.documentElement.scrollWidth");
  const isTopic = topics.some((x) => "/" + x === t);
  const tabs = await ev(`[...document.querySelectorAll("[role=tab]")].map(x=>x.innerText.trim()).join("|")`);
  check(`rota ${t}: sem erro de runtime`, errCount() === e0, errors.slice(e0).join(" || "));
  check(`rota ${t}: sem rolagem horizontal`, sw <= VW, `scrollWidth=${sw} > ${VW}`);
  // quem ouve a página em vez de ver anda pelos títulos: um h1, e nenhum nível pulado
  const niveis = await ev(`[...document.querySelectorAll("main :is(h1,h2,h3,h4,h5,h6)")].map(h=>[Number(h.tagName[1]),h.textContent.trim().slice(0,40)])`);
  const pulo = niveis.find(([n], i) => n > (niveis[i - 1]?.[0] ?? 0) + 1);
  check(`rota ${t}: títulos em ordem`, !pulo && niveis.filter(([n]) => n === 1).length === 1, JSON.stringify(pulo ?? niveis.filter(([n]) => n === 1)));
  if (isTopic) {
    const quer = ajudas.get(t);
    const tem = await ev(`({antes:document.querySelectorAll("#ler-antes dt").length,pausas:document.querySelectorAll("details[data-pausa]").length,exemplos:document.querySelectorAll("[data-exemplo]").length,abertas:document.querySelectorAll("#ler-antes[open],details[data-pausa][open]").length})`);
    check(`rota ${t}: lembretes, pausas e exemplos do conteúdo, tudo fechado`, quer && tem && tem.antes === quer.antes && tem.pausas === quer.pausas && tem.exemplos === quer.exemplos && tem.abertas === 0, `${JSON.stringify(tem)} esperado ${JSON.stringify(quer)}`);
    const novo = topicsNovos.some((x) => "/" + x === t);
    // tópicos antigos têm as 6 abas; os novos podem não ter Simular/Exercícios, mas as outras são obrigatórias (a Lua tem ao menos o playground)
    if (novo) check(`rota ${t}: abas Ler, Quiz, Curiosidades e Lua`, ["Ler", "Quiz", "Curiosidades", "Lua"].every((x) => tabs.split("|").includes(x)), tabs);
    else check(`rota ${t}: abas Ler|Simular|Quiz|Exercícios|Curiosidades|Lua`, tabs === "Ler|Simular|Quiz|Exercícios|Curiosidades|Lua", tabs);
    // cada aba tem conteúdo próprio: o transbordo pode estar em qualquer uma
    for (const tb of tabs.split("|")) {
      await tapText(tb, "[role=tab]"); await sleep(tb === "Simular" ? 1200 : 300);
      const swt = await ev("document.documentElement.scrollWidth");
      check(`rota ${t} [${tb}]: sem rolagem horizontal`, swt <= VW, `scrollWidth=${swt} > ${VW}`);
      const crus = await ev(TEXTO_CRU);
      check(`rota ${t} [${tb}]: nenhum índice, expoente ou marca crus na tela`, Array.isArray(crus) && !crus.length, JSON.stringify(crus));
      if (tb === "Simular") {
        const sim = await ev(`!!document.querySelector("[role=tabpanel]:not([hidden]) svg, [role=tabpanel]:not([hidden]) canvas")`);
        check(`rota ${t}: simulação renderiza`, sim === true);
      }
      if (tb === "Lua") {
        const href = await ev(`document.querySelector("[role=tabpanel][data-state=active] [data-playground]")?.getAttribute("href")`);
        check(`rota ${t}: a aba Lua leva ao programa do tópico no playground`, String(href).endsWith(`/lua/playground?exemplo=${t.slice(1)}`), href);
      }
    }
  }
}
if (only("rotas")) {
// dados do celular: as páginas dos outros links só vêm quando a pessoa encosta num deles (src/components/ui/link.tsx)
{
  const buscas = () => ev(`performance.getEntriesByType("resource").filter(r=>/[?&]_rsc=/.test(r.name)).map(r=>decodeURIComponent(new URL(r.name).pathname))`);
  for (const t of ["/", "/quimica", "/quimica/gases-ideais", "/grade"]) {
    await go(t, 2500);
    const antes = await buscas();
    check(`links ${t}: nenhuma outra página é buscada antes do toque`, Array.isArray(antes) && antes.filter((p) => !p.startsWith(t === "/" ? "/__next" : t)).length === 0, JSON.stringify(antes).slice(0, 300));
  }
  await go("/", 1500);
  const dedo = await ev(`(()=>{const a=[...document.querySelectorAll("main a")].find(a=>a.getAttribute("href").endsWith("/quimica"));a.scrollIntoView({block:"center"});const r=a.closest("[class*=relative]")?.getBoundingClientRect()??a.getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+20)}})()`);
  await sleep(100);
  await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [dedo] }); await sleep(900);
  const depois = await buscas();
  check("links: encostar no cartão já busca a página dele", depois.some((p) => p.startsWith("/quimica")), JSON.stringify(depois).slice(0, 300));
  await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  check("links: soltar o dedo abre a página", (await waitFor(`location.pathname.endsWith("/quimica")&&/Química/.test(document.querySelector("h1")?.innerText||"")`, 6000)) === true, await ev("location.href"));
}
// nada pula enquanto a página carrega (CLS abaixo de 0,1), nem na Grade de quem já marcou matérias ou veio por um link para uma aba
{
  const PULOS = `window.__pulos=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__pulos+=e.value}).observe({type:"layout-shift",buffered:true})`;
  const { identifier } = (await cdp("Page.addScriptToEvaluateOnNewDocument", { source: PULOS })).result;
  const usada = JSON.stringify({ estrutura: "generalista", marcas: { ECT3101: "feita", ECT3102: "feita" }, perfil: "adequado", meta: 4, chMax: 0, linhas: [], comecou: true });
  for (const [nome, t, grade] of [["início", "/", null], ["matéria", "/quimica", null], ["tópico", "/calculo-2/gradiente-e-plano-tangente", null], ["Lua Lab", "/lua/quimica-massa-molar", null], ["Playground", "/lua/playground?exemplo=estatica/equilibrio-corpo-rigido", null], ["Revisão", "/revisao", null], ["Grade, primeira visita", "/grade", null], ["Grade de quem já marcou", "/grade", usada], ["Grade, link para o Plano", "/grade#plano", usada]]) {
    await go("/sobre", 400); await ev(`(${JSON.stringify(grade)}?localStorage.setItem("caderno:grade:v1",${JSON.stringify(grade ?? "")}):localStorage.removeItem("caderno:grade:v1"),true)`);
    await go(t, 2200);
    const p = await ev("window.__pulos");
    check(`carregar ${nome}: a página não pula`, typeof p === "number" && p < 0.1, `CLS ${typeof p === "number" ? p.toFixed(3) : JSON.stringify(p)}`);
  }
  await ev(`localStorage.removeItem("caderno:grade:v1")`);
  await cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier });
}
await go("/"); await shot("home");
await go("/quimica"); await shot("subject");
await go("/lua"); await shot("playground-index");
await go("/estatica/equilibrio-corpo-rigido"); await shot("t-ler");
await tapText("Simular"); await sleep(1500); await shot("t-simular");
await tapText("Quiz"); await sleep(500); await shot("t-quiz");
await tapText("Curiosidades"); await sleep(500); await shot("t-curiosidades");
await tapText("Lua"); await sleep(500); await shot("t-lua");
// unidades: página da matéria agrupa por unidade, com âncora; nada de data de prova (o site é público)
await go("/calculo-2");
const un = await ev(`(()=>{const u=document.getElementById("unidade-2");return {u2:!!u, link:!!u?.querySelector('a[href$="/calculo-2/derivadas-parciais"]'), foco:/Foco/.test(u?.innerText||""), falta:/Ainda não está no site/.test(document.getElementById("unidade-1")?.innerText||"")}})()`);
check("matéria: Unidade 2 com âncora, tópico, foco e lacunas da Unidade 1", un && un.u2 && un.link && un.foco && un.falta, JSON.stringify(un));
await shot("subject-unidades");
await go("/");
const home = await ev(`(()=>({provas:!!document.querySelector('[aria-labelledby="proximas-provas"]'), data:/\\b\\d{2}\\/\\d{2}\\b/.test(document.body.innerText), ids:new Set([...document.querySelectorAll("[id^=unidade-]")].map(e=>e.id)).size===document.querySelectorAll("[id^=unidade-]").length}))()`);
check("home: sem lista de provas, sem data dd/mm, sem id repetido", home && !home.provas && !home.data && home.ids, JSON.stringify(home));
await shot("home-unidades");
// revisão com recorte: matéria × unidade, contagens conferidas contra o conteúdo
{
  const e0 = errCount();
  const mods = await Promise.all(["quimica", "estatica", "calculo-2", "redes-2", "cts-2", "deep-learning", "expressao-grafica"].map((m) => import(`${ROOT}/src/content/${m}/index.ts`)));
  const subs = mods.map((m) => Object.values(m).find((x) => x && x.topics)).filter((s) => s.topics.length);
  const qUnidade = (s, n) => s.units.filter((u) => u.n === n).flatMap((u) => u.topics).reduce((a, sl) => a + s.topics.find((t) => t.slug === sl).quiz.length, 0);
  const calc = subs.find((s) => s.id === "calculo-2");
  const esperadoCalcU3 = qUnidade(calc, 3);
  const esperadoTodasU3 = subs.reduce((a, s) => a + qUnidade(s, 3), 0);
  const resumo = () => ev(`document.querySelector('[aria-live="polite"]')?.innerText||""`);
  const nQuestoes = (t) => Number((t.match(/:\s*(\d+) questões/) || [])[1]);
  await go("/revisao?materia=calculo-2&unidade=3");
  const r1 = await resumo();
  check(`revisão: link de Cálculo II, unidade 3, abre o recorte com ${esperadoCalcU3} questões`, nQuestoes(r1) === esperadoCalcU3 && /Cálculo II, unidade 3/.test(r1), r1);
  await tapText("Todas"); await sleep(300);
  const r2 = await resumo();
  check(`revisão: unidade 3 em todas as matérias tem ${esperadoTodasU3} questões`, nQuestoes(r2) === esperadoTodasU3 && /Todas as matérias, unidade 3/.test(r2), r2);
  await shot("revisao-recorte");
  await tapText("Revisão geral"); await sleep(400);
  const q = await ev(`(()=>{const t=document.body.innerText;return {pos:/\\b1\\/\\d+/.test(t), href:[...document.querySelectorAll("main a")].map(a=>a.getAttribute("href")).find(h=>/^\\/[a-z0-9-]+\\/[a-z0-9-]+$/.test(h)||/estudos-ect\\/[a-z0-9-]+\\/[a-z0-9-]+$/.test(h))}})()`);
  const slugU3 = new Set(subs.flatMap((s) => s.units.filter((u) => u.n === 3).flatMap((u) => u.topics.map((sl) => `/${s.id}/${sl}`))));
  check("revisão geral: abre uma questão da unidade 3 de alguma matéria", q && q.pos && slugU3.has(String(q.href).replace(/^\/(estudos-ect|caderno-do-davi)/, "")), JSON.stringify(q));
  await shot("revisao-sessao");
  // exercícios de papel na mesma fila: só entram quando a pessoa pede, e o texto deles é baixado na hora
  const { exercises } = await import(`${ROOT}/src/content/exercises.ts`);
  const est = subs.find((x) => x.id === "estatica");
  const exU1 = est.units.find((u) => u.n === 1).topics.reduce((a, sl) => a + exercises[`estatica/${sl}`].length, 0);
  await ev(`localStorage.removeItem("estudos-ect:v1")`);
  await go("/revisao?materia=estatica&unidade=1&tipo=exercicios");
  const r3 = await resumo();
  check(`revisão: tipo=exercicios conta os ${exU1} exercícios da unidade, sem questões`, r3.includes(`: ${exU1} exercícios.`) && !/quest/.test(r3), r3);
  await tapText("Revisão geral");
  const cartao = await waitFor(`(()=>{const t=document.querySelector("main").innerText;return /Exercício 1/.test(t)&&/1\\/5/.test(t)?t.slice(0,160):null})()`, 8000);
  check("revisão: a sessão de exercícios abre com o primeiro de 5", !!cartao, String(cartao));
  await shot("revisao-exercicio");
  await tapText("Não sei fazer"); await sleep(300);
  const fila = await ev(`(()=>{const c=JSON.parse(localStorage.getItem("estudos-ect:v1")||"{}").cards||{};return {n:Object.keys(c).length,ex:Object.keys(c).every(k=>k.startsWith("ex-")),erro:Object.values(c).every(x=>x.right===0&&x.seen===1),passo:/1\\.\\n/.test(document.querySelector("main").innerText)||!!document.querySelector("main ol li")}})()`);
  check("revisão: 'Não sei fazer' abre o 1º passo e conta como erro na fila", fila && fila.n === 1 && fila.ex && fila.erro && fila.passo, JSON.stringify(fila));
  await tapText("Continuar"); await sleep(300);
  check("revisão: 'Continuar' leva ao segundo exercício", /2\/5/.test(await ev(`document.querySelector("main").innerText`)));
  await go("/");
  const inicio = await ev(`(()=>{const a=[...document.querySelectorAll("main a")].find(a=>a.innerText.trim()==="Revisar");return {t:document.querySelector("main").innerText.match(/[^\\n]*vence[^\\n]*/)?.[0],h:a&&a.getAttribute("href")}})()`);
  check("home: diz que 1 exercício vence hoje, e o botão abre a revisão de exercícios", inicio && /^1 exercício vence hoje/.test(inicio.t || "") && /tipo=exercicios$/.test(inicio.h || ""), JSON.stringify(inicio));
  await ev(`localStorage.removeItem("estudos-ect:v1")`);
  // recorte por unidade na página da matéria: vale para o mapa, para a lista e para o atalho da revisão
  await go("/estatica");
  const estado = () => ev(`({secoes:[...document.querySelectorAll('section[id^="unidade-"]')].filter(x=>x.offsetParent).map(x=>x.id).join(),mapa:document.querySelector("[data-mapa-materia] svg").textContent,revisar:document.querySelector("[data-revisar]").getAttribute("href")})`);
  const u0 = await estado();
  await tapText("Unidade 2:"); await sleep(300);
  const u2 = await estado();
  check("matéria: escolher a unidade 2 filtra a lista, o mapa e o atalho da revisão", u0.secoes === "unidade-1,unidade-2" && u2.secoes === "unidade-2" && /Unidade 1/.test(u0.mapa) && !/Unidade 1/.test(u2.mapa) && /Unidade 2/.test(u2.mapa) && /unidade=2$/.test(u2.revisar) && !/unidade/.test(u0.revisar), JSON.stringify([u0, u2]).slice(0, 400));
  await shot("materia-recorte");
  await tapText("Tudo"); await sleep(300);
  check("matéria: 'Tudo' desfaz o recorte", (await estado()).secoes === u0.secoes);
  // o Lua Lab mudou de /playground para /lua: o endereço antigo cai no 404 e segue para o novo
  { const antes = errors.length; await go("/playground/quimica-nernst", 2500);
    check("rota antiga: /playground/… leva a /lua/…", /\/lua\/quimica-nernst$/.test(await ev("location.pathname")), await ev("location.pathname")); errors.length = antes; }
  await go("/calculo-2");
  const links = await ev(`[...document.querySelectorAll("a")].map(a=>a.getAttribute("href")).filter(h=>h&&h.includes("/revisao?"))`);
  check("matéria: atalhos para revisar a matéria e cada unidade com tópicos", Array.isArray(links) && links.some((h) => h.endsWith("materia=calculo-2")) && links.filter((h) => /unidade=\d/.test(h)).length === calc.units.filter((u) => u.topics.length).length, JSON.stringify(links));
  check("revisão: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || "));
}
// nenhum nome de professor, fontes só publicadas; "Em breve" com as matérias já cursadas
{
  const { cursadas } = await import(`${ROOT}/src/content/cursadas.ts`);
  await go("/");
  const eb = await ev(`(()=>{const s=document.querySelector('[aria-labelledby="em-breve"]');return s?{n:s.querySelectorAll("li").length, periodos:[...s.querySelectorAll("h3")].map(h=>h.innerText)}:null})()`);
  check(`home: Em breve com as ${cursadas.length} matérias já cursadas, por período`, eb && eb.n === cursadas.length && eb.periodos.join() === "2025.2,2026.1", JSON.stringify(eb));
  const prof = await ev(`[...document.querySelectorAll('[aria-labelledby="materias"] article')].some(a=>/prof\\.|docente/i.test(a.innerText))`);
  check("home: nenhum cartão de matéria cita professor", prof === false);
  // contorno por categoria: obrigatória cheia, optativa dupla, eletiva tracejada (cartões e Em breve)
  const bordas = await ev(`[...document.querySelectorAll("[data-categoria]")].map(e=>[e.dataset.categoria,getComputedStyle(e).borderTopStyle])`);
  const esperado = { obrigatoria: "solid", optativa: "double", eletiva: "dashed" };
  const tipos = new Set(bordas.map(([c]) => c));
  const cores = await ev(`Object.fromEntries([...document.querySelectorAll("[data-categoria]")].map(e=>[e.dataset.categoria,getComputedStyle(e).borderTopColor]))`);
  check("home: cada tipo de matéria tem uma cor de contorno diferente", new Set(Object.values(cores)).size === 3, JSON.stringify(cores));
  check("home: contorno de cada matéria segue a categoria, com as três presentes", bordas.length === cursadas.length + 7 && tipos.size === 3 && bordas.every(([c, b]) => esperado[c] === b), JSON.stringify(bordas.filter(([c, b]) => esperado[c] !== b)));
  const leg = await ev(`document.querySelector('[aria-label="Tipos de matéria"]')?.innerText||""`);
  check("home: legenda dos tipos de matéria", /Obrigatória/.test(leg) && /Optativa/.test(leg) && /Eletiva/.test(leg), leg);
  await go("/cts-2");
  const f = await ev(`(()=>{const t=document.body.innerText;const s=document.querySelector('[aria-labelledby="fontes"]');const li=s?[...s.querySelectorAll("[data-referencias] li")]:[];return {turma:/ECT3308, obrigatória, cursada em 2026.2/.test(t), semNome:!/prof\\.|permiss/i.test(t), motivo:/Por motivos legais, não usei os materiais disponibilizados pelos professores/.test(s?.innerText||""), refs:li.length, destaque:li.every(l=>l.querySelectorAll("strong").length===1), abnt:/NBR 6023/.test(s?.innerText||"")}})()`);
  check("matéria: motivo legal, sem nome de professor, 7 referências ABNT com título em destaque", f && f.turma && f.semNome && f.motivo && f.refs === 7 && f.destaque && f.abnt, JSON.stringify(f));
  // simulações de Cálculo II: as duas de cada tópico aparecem já com gráfico (sem palpite), e um botão muda a leitura como a conta diz
  for (const [t, botao, espera] of [["sequencias", null, null], ["series-e-testes", null, null], ["series-de-potencia-e-taylor", "x = R", "diverge (extremo)"], ["derivadas-parciais", null, null], ["gradiente-e-plano-tangente", null, null], ["extremos-e-lagrange", "Sela", "sela"]]) {
    await go(`/calculo-2/${t}#simular`, 3000);
    const r = await ev(`(async()=>{const p=document.querySelector('[role="tabpanel"][data-state="active"]');if(!p)return null;const b=${JSON.stringify(botao)}&&[...p.querySelectorAll("button")].find(x=>x.innerText.trim()===${JSON.stringify(botao)});if(b){b.click();await new Promise(r=>setTimeout(r,400));}return {preveja:p.querySelectorAll("[data-preveja]").length,svg:p.querySelectorAll("svg[role=img]").length,dl:p.querySelectorAll("dl").length,resposta:p.querySelectorAll("details").length,leitura:${JSON.stringify(espera)}===null||[...p.querySelectorAll("dl")].some(d=>d.innerText.includes(${JSON.stringify(espera)})),largura:document.documentElement.scrollWidth<=window.innerWidth+1}})()`);
    for (let i = 0; i < 2; i++) {
      await ev(`[...document.querySelectorAll('[role="tabpanel"][data-state="active"] .rounded-xl.border.p-3')][${i}]?.scrollIntoView({block:"start"})`);
      await sleep(300); await shot(`calc-${t}-${i + 1}`);
    }
    check(`simulações de calculo-2/${t}: 2 gráficos no ar sem palpite${botao ? `, "${botao}" leva a ${espera}` : ""}`, r && r.preveja === 0 && r.svg >= 3 && r.dl >= 2 && r.resposta >= 1 && r.leitura && r.largura, JSON.stringify(r));
  }
  // simulações de CTS II: o gráfico e as leituras aparecem sem palpite, e um botão de cada tópico muda a leitura como o modelo diz
  for (const [t, nSims, botao, espera] of [["desenvolvimento", 2, "Só renda", "Região A"], ["tecnologia-social", 2, "Grande empresa", "geração 4"], ["modulacao-algoritmica", 3, null, null]]) {
    await go(`/cts-2/${t}#simular`, 3000);
    const r = await ev(`(async()=>{const p=document.querySelector('[role="tabpanel"][data-state="active"]');if(!p)return null;const b=${JSON.stringify(botao)}&&[...p.querySelectorAll("button")].find(x=>x.innerText.includes(${JSON.stringify(botao)}));if(b){b.click();await new Promise(r=>setTimeout(r,400));}return {preveja:p.querySelectorAll("[data-preveja]").length,svg:p.querySelectorAll("svg[role=img]").length,dl:p.querySelectorAll("dl").length,leitura:${JSON.stringify(espera)}===null||[...p.querySelectorAll("dl")].some(d=>d.innerText.includes(${JSON.stringify(espera)})),largura:document.documentElement.scrollWidth<=window.innerWidth+1}})()`);
    // uma captura por simulação, com ela centralizada na tela do celular
    for (let i = 0; i < nSims; i++) {
      await ev(`[...document.querySelectorAll('[role="tabpanel"][data-state="active"] .rounded-xl.border.p-3')][${i}]?.scrollIntoView({block:"start"})`);
      await sleep(300); await shot(`cts-${t}-${i + 1}`);
    }
    check(`simulações de cts-2/${t}: ${nSims} gráficos no ar sem palpite${botao ? `, "${botao}" leva a ${espera}` : ""}`, r && r.preveja === 0 && r.svg >= nSims && r.dl >= nSims && r.leitura && r.largura, JSON.stringify(r));
  }
  // Leitura antes da prática: Simular, Quiz e Exercícios travados com cadeado; o cronômetro só conta na aba Ler com o texto na tela;
  // pausa em outra aba e com o texto fora da tela; no fim do tempo (relógio acelerado) as abas abrem
  {
    await cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: livreId });
    // o tempo de leitura fica salvo: começa sem nada salvo deste tópico, para a contagem partir do zero
    const limpaLeitura = `(()=>{const k="estudos-ect:v1";const s=JSON.parse(localStorage.getItem(k)||"{}");if(s.leitura)delete s.leitura["calculo-2/sequencias"];localStorage.setItem(k,JSON.stringify(s));return true})()`;
    await go("/calculo-2/sequencias", 800);
    await ev(limpaLeitura);
    await ev(`localStorage.removeItem("caderno:trava-leitura:v1")`);
    await go("/calculo-2/sequencias", 2500);
    // a trava é opção da pessoa: desligada por padrão, sem cadeado e sem cronômetro; ligar pede confirmação
    const t0 = await ev(`(()=>{const d=document.querySelector("[data-leitura]");return {trava:d?.dataset.travaLeitura,cadeados:document.querySelectorAll("[data-travada]").length,timer:!!document.querySelector('[role="timer"]'),convite:!!document.querySelector('[data-acao="ligar-trava"]')}})()`);
    await tapText("Quiz");
    await sleep(800);
    const qLivre = await ev(`(()=>{const p=document.querySelector('[role="tabpanel"][data-state="active"]');return {trava:!!p?.querySelector("[data-trava]"),primeira:(p?.innerText??"").includes("1/15")}})()`);
    check("leitura: sem escolher nada, não há trava: sem cadeado, sem cronômetro e o quiz abre direto", t0.trava === "desligada" && t0.cadeados === 0 && !t0.timer && t0.convite && !qLivre.trava && qLivre.primeira, JSON.stringify([t0, qLivre]));
    await tapText("Ler");
    await sleep(500);
    await tap(`(b)=>b.dataset.acao==="ligar-trava"`);
    await sleep(300);
    const semConfirmar = await ev(`({cadeados:document.querySelectorAll("[data-travada]").length,confirmar:!!document.querySelector('[data-acao="confirmar-trava"]'),salvo:localStorage.getItem("caderno:trava-leitura:v1")})`);
    await tap(`(b)=>b.dataset.acao==="cancelar-trava"`);
    await sleep(300);
    const cancelou = await ev(`({cadeados:document.querySelectorAll("[data-travada]").length,salvo:localStorage.getItem("caderno:trava-leitura:v1")})`);
    check("leitura: 'Quero ler antes' só pergunta; Agora não deixa tudo aberto", semConfirmar.cadeados === 0 && semConfirmar.confirmar && semConfirmar.salvo === null && cancelou.cadeados === 0 && cancelou.salvo === null, JSON.stringify([semConfirmar, cancelou]));
    await tap(`(b)=>b.dataset.acao==="ligar-trava"`);
    await sleep(300);
    await tap(`(b)=>b.dataset.acao==="confirmar-trava"`);
    await sleep(500);
    const ligou = await ev(`({cadeados:document.querySelectorAll("[data-travada]").length,salvo:localStorage.getItem("caderno:trava-leitura:v1")})`);
    check("leitura: confirmar liga a trava, salva a escolha e põe cadeado nas 3 abas", ligou.cadeados === 3 && ligou.salvo === "1", JSON.stringify(ligou));
    await go("/calculo-2/sequencias", 2500);
    const lt = () => ev(`(()=>{const d=document.querySelector("[data-leitura]");return d?{lib:d.dataset.liberado,s:+(d.dataset.segundos??-1),cont:d.dataset.contando,txt:d.innerText.replace(/\\s+/g," ").slice(0,160),cadeados:document.querySelectorAll("[data-travada]").length,travas:document.querySelectorAll("[data-trava]").length}:null})()`);
    await ev(`document.querySelector("[data-leitura-texto] h2")?.scrollIntoView({block:"start"})`);
    await sleep(3600);
    const l0 = await lt();
    await shot("leitura-contando");
    check("leitura: aviso, cronômetro contando na aba Ler e cadeado em Simular, Quiz e Exercícios", l0 && l0.lib === "false" && l0.s >= 2 && l0.cont === "true" && l0.cadeados === 3 && /tela não pode apagar/.test(await ev(`document.querySelector("[data-leitura-texto]").parentElement.innerText`)), JSON.stringify(l0));
    await tapText("Quiz");
    await sleep(2500);
    const l1 = await lt();
    const trava = await ev(`(()=>{const p=document.querySelector('[role="tabpanel"][data-state="active"]');return {trava:!!p?.querySelector("[data-trava]"),questoes:p?.querySelectorAll("[data-question],fieldset").length??0,texto:p?.querySelector("[data-trava]")?.innerText.replace(/\\s+/g," ")}})()`);
    check("leitura: na aba Quiz o tempo para e só aparece o cadeado com o tempo que falta", l1.s - l0.s <= 1.5 && trava.trava && /Faltam/.test(trava.texto ?? ""), JSON.stringify([l0.s, l1.s, trava]));
    await tapText("Ir para a leitura", "button");
    await sleep(600);
    // no fim da página o último pedaço do texto ainda ocupa a tela, e aí o tempo conta: um espaço embaixo tira o texto de vista
    await ev(`(()=>{const d=document.createElement("div");d.style.height="100vh";document.body.append(d);window.scrollTo(0, document.documentElement.scrollHeight);return true})()`);
    await sleep(2500);
    const l2 = await lt();
    await sleep(2000);
    const l3 = await lt();
    check("leitura: com o texto fora da tela o tempo pausa e diz por quê", l3.s === l2.s && l3.cont === "false" && /pausado/.test(l3.txt), JSON.stringify([l2, l3]));
    // recarregar não zera: o tempo volta de onde parou, lido do localStorage
    const salvo = () => ev(`JSON.parse(localStorage.getItem("estudos-ect:v1")||"{}").leitura?.["calculo-2/sequencias"] ?? null`);
    await go("/calculo-2/sequencias", 1500);
    const l5 = await lt();
    const s5 = await salvo();
    check("leitura: recarregar a página mantém o tempo já contado", l5 && l5.lib === "false" && l3.s >= 2 && Math.abs(l5.s - l3.s) <= 2 && Math.abs(s5 - l3.s) <= 1, JSON.stringify({ antes: l3.s, depois: l5?.s, salvo: s5 }));
    // Zerar volta o cronômetro a 0 e apaga o salvo do tópico
    await tap(`(b)=>b.dataset.acao==="zerar-leitura"`);
    await sleep(300);
    const l6 = await lt();
    const s6 = await salvo();
    await go("/calculo-2/sequencias", 1200);
    const l7 = await lt();
    check("leitura: Zerar volta o cronômetro a 0, apaga o salvo e o zero continua depois de recarregar", l6.s === 0 && s6 === null && l7.s <= 1, JSON.stringify({ zerado: l6.s, salvo: s6, recarregado: l7?.s }));
    await ev(`document.querySelector("[data-leitura-texto] h2")?.scrollIntoView({block:"start"})`);
    await sleep(300);
    // relógio acelerado 200× (só o E2E define, antes de a página carregar): os minutos de leitura passam em segundos, ainda batida a batida
    const rapido = (await cdp("Page.addScriptToEvaluateOnNewDocument", { source: "window.__E2E_LEITURA_ESCALA = 200" })).result.identifier;
    await go("/calculo-2/sequencias", 2000);
    await ev(`document.querySelector("[data-leitura-texto] h2")?.scrollIntoView({block:"start"})`);
    await waitFor(`document.querySelector("[data-leitura]")?.dataset.liberado==="true"`, 20000, 300);
    await cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: rapido });
    const l4 = await lt();
    await tapText("Quiz");
    await sleep(800);
    const q = await ev(`(()=>{const p=document.querySelector('[role="tabpanel"][data-state="active"]');return {trava:!!p?.querySelector("[data-trava]"),primeira:(p?.innerText??"").includes("1/15")}})()`);
    check("leitura: cumprido o tempo, o aviso vira 'liberados', os cadeados somem e o quiz aparece", l4 && l4.lib === "true" && l4.cadeados === 0 && !q.trava && q.primeira, JSON.stringify([l4, q]));
    await shot("leitura-liberada");
    // liberado continua liberado depois de recarregar, sem o relógio acelerado
    await go("/calculo-2/sequencias", 1500);
    const l8 = await lt();
    check("leitura: depois de recarregar, a leitura cumprida continua liberada", l8 && l8.lib === "true" && l8.cadeados === 0, JSON.stringify(l8));
    // Zerar a partir da leitura cumprida trava as abas de novo
    await tap(`(b)=>b.dataset.acao==="zerar-leitura"`);
    await sleep(500);
    const l9 = await lt();
    check("leitura: Zerar depois de cumprida trava Simular, Quiz e Exercícios de novo", l9 && l9.lib === "false" && l9.s <= 1 && l9.cadeados === 3, JSON.stringify(l9));
    await shot("leitura-zerada");
    // desligar a trava abre tudo de novo, sem confirmação, e vale depois de recarregar
    await tap(`(b)=>b.dataset.acao==="desligar-trava"`);
    await sleep(400);
    await go("/calculo-2/sequencias", 1500);
    const ld = await ev(`({trava:document.querySelector("[data-leitura]")?.dataset.travaLeitura,cadeados:document.querySelectorAll("[data-travada]").length,salvo:localStorage.getItem("caderno:trava-leitura:v1")})`);
    check("leitura: Desligar a trava abre as abas e a escolha some do navegador", ld.trava === "desligada" && ld.cadeados === 0 && ld.salvo === null, JSON.stringify(ld));
    await ev(limpaLeitura);
    livreId = (await cdp("Page.addScriptToEvaluateOnNewDocument", { source: LIVRE })).result.identifier;
  }
  // vídeos de revisão na página da matéria: o MP4 carrega com a duração declarada, a legenda entra e o capítulo pula para o trecho
  for (const [materia, arquivo, nCap] of [["estatica", "estatica-geral-revisao", 18], ["estatica", "estatica-revisao", 12], ["quimica", "quimica-revisao", 14]]) {
    await go(`/${materia}`, 1500);
    await waitFor(`(()=>{const v=document.querySelector("[data-video='${arquivo}'] video");return v&&v.readyState>=1&&v.textTracks[0]?.cues?.length>0})()`, 15000, 300);
    const vi = await ev(`(()=>{const v=document.querySelector("[data-video='${arquivo}'] video");if(!v)return null;const r=v.getBoundingClientRect();return {src:v.currentSrc,dur:v.duration,cues:v.textTracks[0]?.cues?.length??0,modo:v.textTracks[0]?.mode,caps:document.querySelectorAll("[data-video='${arquivo}'] [data-capitulo]").length,largura:Math.round(r.width),vw:innerWidth,poster:v.poster,pagina:document.documentElement.scrollWidth<=innerWidth+1}})()`);
    const capT = await ev(`(async()=>{const v=document.querySelector("[data-video='${arquivo}'] video");v.muted=true;document.querySelector('[data-video="${arquivo}"] [data-capitulo="3"]').click();await new Promise(r=>setTimeout(r,700));const t=v.currentTime;v.pause();return {t,atual:document.querySelector('[data-video="${arquivo}"] [aria-current="true"]')?.dataset.capitulo}})()`);
    const esperado = await ev(`(async()=>{const r=await fetch(location.origin+"/videos/${arquivo}.vtt");return r.ok})()`);
    check(`vídeo ${arquivo}: MP4 carrega com a duração do site, ${nCap} capítulos, legenda em português ligada e capa`, vi && vi.src.endsWith(`/videos/${arquivo}.mp4`) && vi.dur > 400 && vi.cues > 20 && vi.modo === "showing" && vi.caps === nCap && vi.poster.endsWith(`/videos/${arquivo}.jpg`) && vi.pagina && esperado, JSON.stringify(vi));
    const cap3 = (await ev(`[...document.querySelectorAll("[data-video='${arquivo}'] [data-capitulo]")][3].innerText`)) ?? "";
    // o rótulo corta os segundos (100,86 s vira 1:40) e o vídeo toca 0,7 s antes da medida: até +2 s
    const [mm, ss] = cap3.split(/\s+/)[0].split(":").map(Number);
    check(`vídeo ${arquivo}: o capítulo 4 pula para o início dele e fica marcado`, capT && capT.t - (mm * 60 + ss) >= -0.5 && capT.t - (mm * 60 + ss) <= 2 && capT.atual === "3", JSON.stringify({ capT, cap3 }));
    await shot(`video-${arquivo}`);
  }
  // Rascunho: abre em tela cheia no celular; caneta desenha com pressão, dedo só move depois da caneta (palma não risca),
  // dois dedos dão zoom, borracha apaga, desfazer/refazer, retângulo, e fechar/abrir não perde o desenho
  {
    await go("/calculo-2/derivadas-parciais", 2500);
    await tap(`(b)=>b.hasAttribute("data-rascunho-abrir")`);
    await waitFor(`!!document.querySelector("[data-rascunho] canvas")?.width`, 8000);
    await sleep(400);
    const qd = () => ev(`(()=>{const s=document.querySelector("[data-rascunho]");const c=s&&s.querySelector("[data-elementos]");return s&&c?{vis:getComputedStyle(s).display!=="none",largura:Math.round(s.getBoundingClientRect().width),n:+c.dataset.elementos,vista:c.dataset.vista}:null})()`);
    const canv = await ev(`(()=>{const b=document.querySelector("[data-rascunho] canvas").getBoundingClientRect();return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)}})()`);
    const ink = () => ev(`(()=>{const c=document.querySelector("[data-rascunho] canvas");const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4*7)if(d[i]>200)n++;return n})()`);
    const caneta = async (pts, botoes = 1) => {
      const [x0, y0] = pts[0];
      await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: canv.x + x0, y: canv.y + y0, button: "none", buttons: 0, pointerType: "pen" }); // a caneta chega pairando
      await cdp("Input.dispatchMouseEvent", { type: "mousePressed", x: canv.x + x0, y: canv.y + y0, button: "left", buttons: botoes, clickCount: 1, pointerType: "pen", force: 0.8 });
      for (const [x, y] of pts.slice(1)) await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: canv.x + x, y: canv.y + y, button: "left", buttons: botoes, pointerType: "pen", force: 0.8 });
      const [x1, y1] = pts[pts.length - 1];
      await cdp("Input.dispatchMouseEvent", { type: "mouseReleased", x: canv.x + x1, y: canv.y + y1, button: "left", buttons: 0, clickCount: 1, pointerType: "pen" });
      await sleep(150);
    };
    const linha = (xa, ya, xb, yb, n = 12) => Array.from({ length: n + 1 }, (_, i) => [Math.round(xa + ((xb - xa) * i) / n), Math.round(ya + ((yb - ya) * i) / n)]);
    const clica = (rotulo) => ev(`(()=>{const b=document.querySelector('[data-rascunho] button[aria-label=${JSON.stringify(rotulo)}]');if(!b||b.disabled)return false;b.click();return true})()`);
    const q0 = await qd();
    const tinta0 = await ink();
    await caneta(linha(60, 200, 300, 260));
    const q1 = await qd();
    const tinta1 = await ink();
    check("rascunho: abre em tela cheia no celular e a caneta desenha", q0 && q0.vis && q0.largura === VW && q0.n === 0 && q1.n === 1 && tinta1 > tinta0 + 20, JSON.stringify([q0, q1, tinta0, tinta1]));
    // um dedo depois da caneta: move o quadro, não risca
    const cx = canv.x + 200, cy = canv.y + 400;
    await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: cx, y: cy, id: 1 }] });
    for (let k = 1; k <= 6; k++) await cdp("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: cx + 10 * k, y: cy + 8 * k, id: 1 }] });
    await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await sleep(150);
    const q2 = await qd();
    // dois dedos afastando: zoom
    await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: cx - 30, y: cy, id: 1 }, { x: cx + 30, y: cy, id: 2 }] });
    for (let k = 1; k <= 6; k++) await cdp("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: cx - 30 - 8 * k, y: cy, id: 1 }, { x: cx + 30 + 8 * k, y: cy, id: 2 }] });
    await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await sleep(150);
    const q3 = await qd();
    const z = (q) => +q.vista.split(",")[2];
    check("rascunho: com caneta, o dedo move sem riscar e dois dedos dão zoom", q2.n === 1 && q2.vista !== q1.vista && z(q3) > z(q2) * 1.3, JSON.stringify([q1.vista, q2, q3.vista]));
    await clica("Zoom 100 %");
    await sleep(150);
    const desf = await clica("Desfazer");
    await sleep(150);
    const q4 = await qd();
    await clica("Refazer");
    await sleep(150);
    const q5 = await qd();
    check("rascunho: desfazer e refazer", desf && q4.n === 0 && q5.n === 1, JSON.stringify([q4, q5]));
    await clica("Borracha");
    await caneta(linha(180, 150, 180, 320));
    const q6 = await qd();
    await clica("Retângulo");
    await caneta(linha(80, 420, 260, 520, 6));
    await clica("Caneta");
    await caneta(linha(90, 600, 330, 560).map(([x, y], i) => [x, y + (i % 2 ? 14 : -14)]));
    const q7 = await qd();
    await shot("rascunho");
    await clica("Fechar rascunho");
    await sleep(200);
    const fechado = await ev(`getComputedStyle(document.querySelector("[data-rascunho]")).display`);
    await tap(`(b)=>b.hasAttribute("data-rascunho-abrir")`);
    await sleep(300);
    const q8 = await qd();
    check("rascunho: borracha apaga, retângulo entra, e fechar e abrir de novo não perde o desenho", q6.n === 0 && q7.n === 2 && fechado === "none" && q8.vis && q8.n === 2, JSON.stringify([q6, q7, fechado, q8]));
    await clica("Fechar rascunho");
  }
  // "Como isso surgiu": slides dentro da aba Ler; só um visível, o botão avança, a última alegoria diz onde falha
  await go("/calculo-2/sequencias");
  const h0 = await ev(`(()=>{const d=document.querySelector("[data-historia]");if(!d)return null;const v=[...d.querySelectorAll("article")].filter(a=>!a.hidden);return {n:d.querySelectorAll("article").length,vis:v.length,cont:d.querySelector("[aria-live]").textContent.trim()}})()`);
  await ev(`(()=>{const b=document.querySelector('[aria-label="Próximo slide"]');for(let i=0;i<20;i++)b.click();})()`);
  await sleep(300);
  const h1 = await ev(`(()=>{const d=document.querySelector("[data-historia]");const v=[...d.querySelectorAll("article")].filter(a=>!a.hidden);return {cont:d.querySelector("[aria-live]").textContent.trim(),falha:/Onde a comparação falha/.test(v[0]?.innerText||""),fim:document.querySelector('[aria-label="Próximo slide"]').disabled}})()`);
  check("tópico: história em slides, um por vez, avança até a alegoria com onde falha", h0 && h0.vis === 1 && h0.cont === `1 / ${h0.n}` && h1.cont === `${h0.n} / ${h0.n}` && h1.falha && h1.fim, JSON.stringify([h0, h1]));
  await go("/quimica/eletroquimica-2");
  const h2 = await ev(`(()=>{const d=document.querySelector("[data-historia]");return d&&{katex:d.querySelectorAll(".katex").length,erro:d.querySelectorAll(".katex-error").length,cru:/\\\\ce|\\$/.test([...d.querySelectorAll("article")].map(a=>{const c=a.cloneNode(true);c.querySelectorAll("annotation").forEach(x=>x.remove());return c.textContent}).join(" "))}})()`);
  check("tópico: história com fórmula química desenhada, sem TeX cru", h2 && h2.katex >= 3 && h2.erro === 0 && !h2.cru, JSON.stringify(h2));
  await shot("materia-fontes");
  await go("/");
  const aviso = await ev(`[...document.querySelectorAll("p")].find(p=>p.innerText.startsWith("Aviso:"))?.innerText||""`);
  check("home: o aviso do topo diz que nem todo conteúdo está no site e que a prioridade é onde há dificuldade", /nem todo o conteúdo delas está aqui/.test(aviso) && /mais dificuldade/.test(aviso), aviso.slice(0, 300));
  const home = await ev(`document.body.innerText`);
  check("home: nada de nome de professor nem de pedido de permissão", !/prof\\.|permiss|docente/i.test(home), (home.match(/.{0,40}(prof\.|permiss|docente).{0,40}/i) || [""])[0]);
  for (const s of ["quimica", "calculo-2", "deep-learning", "livro"]) {
    await go("/" + s);
    const tx = await ev(`document.body.innerText`);
    check(`/${s}: nenhum professor citado nem pedido de permissão`, !/prof\\.|professora? da turma|docente|permiss/i.test(tx), (tx.match(/.{0,40}(prof\.|professora? da turma|docente|permiss).{0,40}/i) || [""])[0]);
  }
  await go("/termos");
  const termos = await ev(`({h2:[...document.querySelectorAll("main h2")].length, t:document.body.innerText})`);
  check("termos: sem fins lucrativos e nenhum link para /apoiar no site", /sem fins lucrativos/.test(termos.t) && !(await ev(`!!document.querySelector('a[href$="/apoiar"]')`)));
  check("termos: 7 seções, armazenamento local, professores e GitHub Pages", termos.h2 === 7 && /localStorage/.test(termos.t) && /não participaram da criação/.test(termos.t) && /não usa\s+slides/.test(termos.t) && /GitHub Pages/.test(termos.t), String(termos.h2));
  check("termos: a grade e o PDF do histórico estão no que o site guarda", /paga, pagando ou quero/.test(termos.t) && /PDF do histórico[^.]*não é enviado/.test(termos.t));
  check("termos: a party diz que é P2P, quem vê o IP e o que vai para o host", /relays\s+públicos do Nostr/.test(termos.t) && /STUN do Google e da Cloudflare/.test(termos.t) && /vê o endereço IP dos outros/.test(termos.t) && /vão só para quem criou a party/.test(termos.t));
  await go("/sobre");
  const sobre = await ev(`document.body.innerText`);
  check("sobre: por que não tem login e por que é estático", /Por que não tem login/.test(sobre) && /condições financeiras/.test(sobre) && /estático/.test(sobre));
  // modo livro: capa, sumário com número de página, setas, botão Livro/Site nos dois sentidos, e todas as páginas sem erro
  {
    const e0 = errCount();
    await go("/livro");
    const num = () => ev(`document.querySelector("[data-numero-pagina]")?.innerText`);
    const pag = () => ev(`document.querySelector("[data-pagina]")?.dataset.pagina`);
    check("livro: abre na capa com o nome do caderno", (await pag()) === "capa" && /Caderno do Davi/.test(await ev("document.querySelector('[data-pagina]').innerText")));
    await tap(`(b)=>b.closest('[aria-label="Páginas do livro"]') && !b.disabled && b===b.parentElement.lastElementChild`); await sleep(400);
    check("livro: Próxima vai para o sumário, página 2", (await pag()) === "sumario" && /p\. 2 de/.test(await num()), await num());
    const alvo = await ev(`(()=>{const a=[...document.querySelectorAll('[data-pagina=sumario] li li a')].find(a=>a.innerText==="Momento de inércia de área");return a.parentElement.lastElementChild.innerText})()`);
    // o sumário ocupa várias folhas: vira até a folha em que o link aparece, como quem lê
    const linkVisivel = `(()=>{const a=[...document.querySelectorAll("[data-pagina=sumario] li li a")].find(a=>a.innerText==="Momento de inércia de área");const c=document.querySelector("[data-caixa]").getBoundingClientRect();const r=a.getBoundingClientRect();return r.left>=c.left-1&&r.right<=c.right+1})()`;
    for (let k = 0; k < 8 && !(await ev(linkVisivel)); k++) { await ev(`document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true})); true`); await sleep(550); }
    await tap(`(a)=>a.innerText==="Momento de inércia de área"`, "[data-pagina=sumario] a"); await sleep(500);
    check("livro: link do sumário abre o tópico na página que o sumário diz", (await pag()) === "estatica/momento-inercia" && (await num()) === `p. ${alvo} de ${(await num()).split(" de ")[1]}`, `${alvo} ${await num()}`);
    // a página da abertura pode ocupar mais de uma folha: avança até sair dela
    let guarda = 0;
    while ((await pag()) === "estatica/momento-inercia" && guarda++ < 6) {
      await ev(`document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true})); true`);
      await sleep(550);
    }
    check("livro: seta para a direita vira a página e atualiza o link", (await pag()) === "estatica/momento-inercia/historia" && (await ev("location.hash")) === "#estatica/momento-inercia/historia", await pag());
    await go("/livro#estatica/momento-inercia/sim1");
    await tap(`(b)=>b.dataset.livroToggle!==undefined`); await sleep(2000);
    check("livro → site: a simulação do livro abre a aba Simular do tópico", (await ev("location.pathname+location.hash")).endsWith("/estatica/momento-inercia#simular"), await ev("location.pathname+location.hash"));
    await go("/quimica/eletroquimica-2#quiz");
    await tap(`(b)=>b.dataset.livroToggle!==undefined`); await sleep(2500);
    check("site → livro: a aba Quiz abre a página de quiz do mesmo tópico", (await pag()) === "quimica/eletroquimica-2/quiz", await pag());
    // virada com animação: um clone da folha antiga aparece e some; voltar cai na última folha da página anterior
    await go("/livro#quimica/ligacoes-quimicas/s1", 2200);
    const folhasS1 = Number(await ev(`document.querySelector("[data-pagina]").dataset.folhas`));
    await ev(`document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true})); true`);
    await sleep(120);
    const anim = await ev(`(()=>{const c=document.querySelector("[data-camada-virada]");const f=c?.firstElementChild;return {tem:!!f,rotate:f?getComputedStyle(f).transform:"",clones:c?c.children.length:0}})()`);
    await sleep(700);
    const depois = await ev(`document.querySelector("[data-camada-virada]").children.length`);
    check("livro: virar tem animação da folha antiga, que some no fim", anim.tem === true && anim.rotate !== "none" && anim.clones === 1 && depois === 0, JSON.stringify(anim) + " depois " + depois);
    await go("/livro#quimica/ligacoes-quimicas/s2", 2200);
    await ev(`document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowLeft",bubbles:true})); true`); await sleep(700);
    const volta = await ev(`(()=>{const a=document.querySelector("[data-pagina]");return {id:a.dataset.pagina,f:+a.dataset.folha,n:+a.dataset.folhas}})()`);
    check("livro: voltar abre a última folha da página anterior", volta.id === "quimica/ligacoes-quimicas/s1" && volta.f === volta.n && volta.n === folhasS1, JSON.stringify(volta));
    // menu discreto de formato: abre no ícone, troca a proporção, e a folha continua com o mesmo tamanho entre páginas
    await ev(`document.querySelector('[data-acao="formato"]').click(); true`); await sleep(250);
    check("livro: o ícone abre o menu com cinco formatos", (await ev(`document.querySelectorAll("[data-menu-formato] [data-formato]").length`)) === 5);
    await ev(`document.querySelector('[data-formato="quadrado"]').click(); true`); await sleep(500);
    const quad = await ev(`(()=>{const r=document.querySelector("[data-pagina]").getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})()`);
    check("livro: a opção Quadrada deixa a folha quadrada", Math.abs(quad[0] - quad[1]) <= 1 && quad[0] === 388, quad.join("x"));
    await ev(`document.querySelector('[data-acao="formato"]').click(); true`); await sleep(200);
    await ev(`document.querySelector('[data-formato="tela"]').click(); true`); await sleep(500);
    await ev(`window.scrollTo(0,0); true`); await sleep(200);
    const tela = await ev(`(()=>{const r=document.querySelector("[data-pagina]").getBoundingClientRect();const n=document.querySelector('[aria-label="Páginas do livro"]').getBoundingClientRect();const fl=document.querySelector("[data-rascunho-botao]");return {w:Math.round(r.width),h:Math.round(r.height),nav:Math.round(n.bottom),vh:innerHeight,flutuante:fl?getComputedStyle(fl).display:"sem",naBarra:!!document.querySelector('[aria-label="Páginas do livro"] [data-acao="rascunho-livro"]')}})()`);
    check("livro: Tela inteira usa toda a largura e a barra fica no pé da tela", tela.w === 388 && tela.h > 700 && tela.nav <= tela.vh && tela.vh - tela.nav <= 8, JSON.stringify(tela));
    check("livro: o Rascunho fica na barra de páginas e o botão flutuante some", tela.flutuante === "none" && tela.naBarra, JSON.stringify(tela));
    await tap(`(b)=>b.dataset.acao==="rascunho-livro"`); await sleep(900);
    const abriu = await ev(`!!document.querySelector("[data-rascunho]") && getComputedStyle(document.querySelector("[data-rascunho]")).display !== "none"`);
    await ev(`window.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"})); true`); await sleep(400);
    check("livro: o Rascunho da barra abre o quadro, e Esc fecha", abriu === true && !(await ev(`!!document.querySelector("[data-rascunho]") && getComputedStyle(document.querySelector("[data-rascunho]")).display !== "none" && document.querySelector("[data-rascunho]").offsetParent !== null`)), String(abriu));
    await ev(`document.querySelector('[data-acao="formato"]').click(); true`); await sleep(200);
    await ev(`document.querySelector('[data-formato="a4"]').click(); true`); await sleep(500);
    check("livro: voltar para A4 em pé devolve a folha de 388×548", (await ev(`(()=>{const r=document.querySelector("[data-pagina]").getBoundingClientRect();return Math.round(r.width)===388&&Math.round(r.height)===548})()`)) === true);
    // simulação rola dentro da folha, sem cortar o gráfico dos controles
    await go("/livro#estatica/momento-inercia/sim1", 2400);
    check("livro: a simulação fica numa folha só com rolagem interna", (await ev(`document.querySelector("[data-pagina]").dataset.rolagem`)) === "true" && (await ev(`document.querySelector("[data-caixa]").scrollHeight`)) > (await ev(`document.querySelector("[data-caixa]").clientHeight`)));
    // folheia o livro inteiro desde a capa, folha por folha: nenhuma quebra, nenhuma estoura a largura, nenhuma corta
    // texto na borda
    await go("/livro#sumario");
    const total = Number((await num()).split(" de ")[1]);
    await go("/livro");
    const paginasVistas = new Set();
    const tamanhos = new Set();
    let largura = 0, largaEm = "", corte = 0, corteEm = "";
    // texto que passa da borda conta como corte só se nada antes o recorta: fórmula larga rola dentro da própria caixa e
    // a cópia em MathML para leitor de tela fica num quadro de 1 px; os dois têm overflow próprio
    const corteExpr = `(()=>{const a=document.querySelector("[data-pagina]");if(a.dataset.rolagem)return 0;const fl=document.querySelector("[data-fluxo]");const c=document.querySelector("[data-caixa]").getBoundingClientRect();const w=document.createTreeWalker(fl,NodeFilter.SHOW_TEXT);let pior=0;while(w.nextNode()){const t=w.currentNode;if(!t.textContent.trim())continue;let el=t.parentElement,clip=null;while(el&&el!==fl){if(getComputedStyle(el).overflowX!=="visible"){clip=el.getBoundingClientRect();break}el=el.parentElement}const r=document.createRange();r.selectNodeContents(t);for(let q of r.getClientRects()){let L=q.left,Rr=q.right;if(clip){L=Math.max(L,clip.left);Rr=Math.min(Rr,clip.right)}if(Rr-L<1||Rr<c.left-1||L>c.right+1)continue;const d=Math.max(c.left-L,Rr-c.right);if(d>pior)pior=d}}return +pior.toFixed(2)})()`;
    for (let k = 0; k < 4000; k++) {
      const a = await ev(`(()=>{const p=document.querySelector("[data-pagina]");const r=p.getBoundingClientRect();return {id:p.dataset.pagina,f:p.dataset.folha,n:p.dataset.folhas,w:Math.round(r.width),h:Math.round(r.height),fim:document.querySelector('[aria-label="Páginas do livro"] button:last-child').disabled}})()`);
      if (typeof a !== "object" || a === null || !a.id) break;
      paginasVistas.add(a.id);
      tamanhos.add(`${a.w}x${a.h}`);
      if (a.fim) break;
      await ev(`document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true})); true`);
      await sleep(40);
      const w = await ev("document.documentElement.scrollWidth");
      if (w > largura) { largura = w; largaEm = await pag(); }
      const c = await ev(corteExpr);
      if (typeof c === "number" && c > 0.5 && !corteEm) { corte = c; corteEm = `${await pag()} folha ${a.f}`; }
    }
    await sleep(600);
    check("livro: a última página é a das referências", /^referencias\//.test(await pag()) && (await num()) === `p. ${total} de ${total}`, `${await pag()} ${await num()}`);
    check(`livro: as ${total} páginas abrem sem erro e sem rolagem lateral`, paginasVistas.size === total && errCount() === e0 && largura <= VW, `${paginasVistas.size}/${total} páginas; ${largura}px em ${largaEm}; ${errors.slice(e0).join(" || ").slice(0, 300)}`);
    check("livro: a folha tem o mesmo tamanho em todas as páginas e a razão de A4 em pé", tamanhos.size === 1 && [...tamanhos][0] === "388x548", [...tamanhos].join(", "));
    check("livro: nenhuma folha corta texto na borda da caixa", corteEm === "", `${corte}px em ${corteEm}`);
  }
  // gavetas laterais no celular: tópicos à esquerda, índice da leitura à direita, por toque
  {
    const e0 = errCount();
    await go("/calculo-2/series-e-testes#quiz");
    const estado = (lado) => ev(`document.querySelector('[data-gaveta="${lado}"]')?.dataset.aberta`);
    await tap(`(b)=>b.dataset.gavetaAba==="direita"`); await sleep(400);
    const itens = await ev(`[...document.querySelectorAll('[data-gaveta="direita"] li button')].map(b=>b.innerText)`);
    check("gaveta direita: abre com o índice da aba Ler", (await estado("direita")) === "true" && itens.includes("Exemplos resolvidos"), JSON.stringify(itens));
    await tap(`(b)=>b.closest('[data-gaveta="direita"]') && b.innerText==="Exemplos resolvidos"`); await sleep(1200);
    const r = await ev(`({aba: location.hash, top: Math.round(document.getElementById("ler-exemplos").getBoundingClientRect().top), sw: document.documentElement.scrollWidth, ov: document.documentElement.style.overflow})`);
    check("gaveta direita: item fecha a gaveta, volta para Ler e rola até a seção", (await estado("direita")) === "false" && r.aba === "#ler" && r.top >= 0 && r.top < 300 && r.ov === "", JSON.stringify(r));
    await tap(`(b)=>b.dataset.gavetaAba==="esquerda"`); await sleep(400);
    const atual = await ev(`document.querySelector('[data-gaveta="esquerda"] [aria-current=page]')?.innerText||""`);
    check("gaveta esquerda: abre com os tópicos da matéria e o atual marcado", (await estado("esquerda")) === "true" && /Séries Infinitas/.test(atual), atual);
    await shot("gaveta-topicos");
    await ev(`document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"})); true`); await sleep(300);
    check("gaveta: Esc fecha", (await estado("esquerda")) === "false");
    await tap(`(b)=>b.dataset.gavetaAba==="esquerda"`); await sleep(400);
    await tap(`(a)=>a.closest('[data-gaveta="esquerda"]') && /Sequências$/.test(a.innerText.trim()) && !/Séries/.test(a.innerText)`, "a"); await sleep(1800);
    check("gaveta esquerda: tocar num tópico abre o tópico", /\/calculo-2\/sequencias$/.test(await ev("location.pathname")), await ev("location.pathname"));
    const sw = await ev("document.documentElement.scrollWidth");
    check("gaveta: sem rolagem horizontal e sem erro de runtime", sw <= VW && errCount() === e0, `${sw} ${errors.slice(e0).join(" || ")}`);
  }
}
// salvar e carregar o progresso, pela interface: copiar texto, apagar, colar, substituir; depois juntar
{
  const e0 = errCount();
  const A = { cards: { "q-a": { box: 2, due: 20000, seen: 3, right: 2 } }, solved: { "p-a": 1 }, quizBest: { "quimica/x": 0.5 }, visited: { "quimica/x": 1 } };
  await go("/progresso");
  await ev(`localStorage.clear(); localStorage.setItem("estudos-ect:v1", ${JSON.stringify(JSON.stringify(A))}); localStorage.setItem("lua:prob-a", JSON.stringify({mode:"editor",placed:[],code:"return 42"})); true`);
  await go("/progresso");
  await tapText("Copiar como texto"); await sleep(400);
  const salvo = await ev(`document.querySelector('textarea[aria-label="Progresso como texto"]')?.value||""`);
  check("progresso: Copiar como texto gera o arquivo com o progresso e o código Lua", /"q-a"/.test(salvo) && /return 42/.test(salvo), salvo.slice(0, 160));
  await ev(`localStorage.clear(); true`);
  await go("/progresso");
  const setTa = (v) => ev(`(()=>{const t=document.getElementById("texto-progresso");Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value").set.call(t,${JSON.stringify(v)});t.dispatchEvent(new Event("input",{bubbles:true}));return true})()`);
  await setTa("isso não é um arquivo"); await sleep(150); await tapText("Ler o texto"); await sleep(300);
  const erroTxt = await ev(`document.querySelector('[role=alert]')?.innerText||""`);
  check("progresso: texto inválido dá erro legível e não muda nada", /não é um arquivo de progresso/.test(erroTxt) && (await ev(`localStorage.getItem("estudos-ect:v1")`)) === null, erroTxt);
  await setTa(salvo); await sleep(150); await tapText("Ler o texto"); await sleep(300);
  await ev(`window.confirm = () => true; true`);
  await tapText("Substituir o deste navegador"); await sleep(400);
  const depois = await ev(`({p: JSON.parse(localStorage.getItem("estudos-ect:v1")||"{}"), lua: localStorage.getItem("lua:prob-a")})`);
  check("progresso: carregar de volta restaura igual ao salvo", JSON.stringify(depois.p) === JSON.stringify(A) && /return 42/.test(depois.lua || ""), JSON.stringify(depois));
  // juntar: um arquivo com outra questão soma, sem apagar a q-a
  const B = JSON.parse(salvo); B.progresso = { cards: { "q-b": { box: 1, due: 20001, seen: 1, right: 1 } }, solved: {}, quizBest: { "quimica/x": 0.9 }, visited: {} }; B.lua = {};
  await setTa(JSON.stringify(B)); await sleep(150); await tapText("Ler o texto"); await sleep(300);
  await tapText("Juntar com o deste navegador"); await sleep(400);
  const junto = await ev(`JSON.parse(localStorage.getItem("estudos-ect:v1")||"{}")`);
  check("progresso: juntar soma as questões e fica com a melhor nota", junto.cards?.["q-a"] && junto.cards?.["q-b"] && junto.quizBest?.["quimica/x"] === 0.9 && junto.solved?.["p-a"], JSON.stringify(junto));
  await shot("progresso");
  // caminho do arquivo: Baixar grava o .json; escolher esse arquivo no outro "aparelho" traz tudo de volta
  {
    const { mkdtempSync, readdirSync, readFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const dir = mkdtempSync(tmpdir() + "/e2e-progresso-");
    await cdp("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dir });
    await tapText("Baixar arquivo de progresso");
    let nome = null;
    for (let i = 0; i < 30 && !nome; i++) { await sleep(200); nome = readdirSync(dir).find((f) => /^caderno-do-davi-progresso-\d{4}-\d{2}-\d{2}\.json$/.test(f)); }
    const conteudo = nome ? readFileSync(`${dir}/${nome}`, "utf8") : "";
    check("progresso: Baixar grava caderno-do-davi-progresso-AAAA-MM-DD.json com o progresso", !!nome && /"q-b"/.test(conteudo), nome ?? readdirSync(dir).join());
    await ev(`localStorage.clear(); true`);
    await go("/progresso");
    const doc = await cdp("DOM.getDocument", {});
    const { nodeId } = (await cdp("DOM.querySelector", { nodeId: doc.result.root.nodeId, selector: "#arquivo-progresso" })).result;
    if (nome) await cdp("DOM.setFileInputFiles", { nodeId, files: [`${dir}/${nome}`] });
    await sleep(500);
    await tapText("Juntar com o deste navegador"); await sleep(400);
    const doArquivo = await ev(`JSON.parse(localStorage.getItem("estudos-ect:v1")||"{}")`);
    check("progresso: escolher o arquivo baixado e juntar traz tudo de volta", doArquivo.cards?.["q-a"] && doArquivo.cards?.["q-b"], JSON.stringify(doArquivo));
  }
  await ev(`localStorage.clear(); true`);
  check("progresso: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || "));
}
await go("/calculo-2/extremos-e-lagrange"); await shot("t-novo-calculo");
await go("/expressao-grafica/perspectivas"); await shot("t-novo-eg");
}

// ---------- 2) exercícios (sem código) ----------
if (only("leitura")) {
  const e0 = errCount();
  const topico = topicoDe("/calculo-2/gradiente-e-plano-tangente");
  await go("/calculo-2/gradiente-e-plano-tangente");
  // Antes de começar: fechado; abre com os lembretes e o link do tópico anterior
  const vis = (sel) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const b=e.getBoundingClientRect();return b.height>0&&(!e.checkVisibility||e.checkVisibility({contentVisibilityAuto:true}))})()`);
  check("leitura: lembretes fechados no começo", (await vis("#ler-antes dl")) === false);
  await tapText("Antes de começar", "#ler-antes summary"); await sleep(200);
  check("leitura: o toque abre os lembretes", (await vis("#ler-antes dl")) === true);
  const pre = await ev(`[...document.querySelectorAll("#ler-antes p a")].map(a=>a.getAttribute("href").replace(/^\\/(estudos-ect|caderno-do-davi)/,"").replace(/\\/$/,"")+"|"+a.innerText)`);
  const querPre = topico.prerequisites.map((p) => `/calculo-2/${p}|${topicoDe(`/calculo-2/${p}`).title}`);
  check("leitura: os tópicos anteriores aparecem pelo título, com link", JSON.stringify(pre) === JSON.stringify(querPre), JSON.stringify(pre));
  await shot("leitura-antes");
  // Pare e responda: a resposta só aparece depois do toque, e o Ouvir não a lê
  const pausa = topico.sections.find((s) => s.pausa).pausa;
  check("leitura: a resposta da pausa começa escondida", (await vis("details[data-pausa] > div")) === false);
  await tap(`(e)=>true`, "details[data-pausa] summary"); await sleep(250);
  check("leitura: o toque mostra a resposta da pausa", (await vis("details[data-pausa] > div")) === true && (await ev(`document.querySelector("details[data-pausa] > div").innerText.length`)) > pausa.resposta.length * 0.7);
  await shot("leitura-pausa");
  check("leitura: o Ouvir não lê as pausas", (await ev(`[...document.querySelectorAll("[data-ouvir] :is(h3, p, li, td, th, [data-nota], .katex-display)")].filter(e=>e.closest("[data-pausa]")).length`)) === 0);
  // Exemplo: passo a passo, explicação, e as rodadas com passos apagados
  const ex = topico.workedExamples[0];
  const n = ex.steps.length;
  const passos = () => ev(`document.querySelector("[data-exemplo]").querySelectorAll("ol > li").length`);
  const noExemplo = (txt) => tapText(txt, "[data-exemplo]:first-of-type button");
  const textoEx = () => ev(`document.querySelector("[data-exemplo]").innerText`);
  check("exemplo: começa só com o enunciado", (await passos()) === 0 && !(await vis("[data-explique]")));
  for (let i = 1; i <= n; i++) { await tap(`(b)=>/Próximo passo/.test(b.innerText)`, "[data-exemplo] button"); await sleep(120); if ((await passos()) !== i) { check(`exemplo: passo ${i} aparece`, false, String(await passos())); break; } }
  check("exemplo: no fim aparece a pergunta do porquê, sem a resposta", (await vis("[data-explique]")) === true && /Ver a explicação/.test(await textoEx()) && !(await textoEx()).includes(ex.porque.resposta.slice(0, 30)), String(await textoEx()).slice(-200));
  await ev(`(()=>{const t=document.querySelector("[data-explique] textarea");Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value").set.call(t,"porque a taxa e por unidade");t.dispatchEvent(new Event("input",{bubbles:true}));})()`); await sleep(150);
  check("exemplo: com texto escrito, o botão vira Comparar", /Comparar/.test(await textoEx()));
  await tapText("Comparar", "[data-explique] button"); await sleep(200);
  check("exemplo: Comparar mostra a explicação e mantém o que a pessoa escreveu", (await ev(`(()=>{const d=document.querySelector("[data-explique]");return d.querySelector("textarea").value.startsWith("porque a taxa")&&d.innerText.length>${Math.round(ex.porque.pergunta.length + ex.porque.resposta.length * 0.6)}})()`)) === true);
  await shot("leitura-explique");
  const { rodadas } = await import(`${ROOT}/src/lib/rodadas.ts`);
  for (const k of rodadas(n)) {
    const nome = k === n ? "só com o enunciado" : k === 1 ? "com o último passo apagado" : `com os ${k} últimos passos apagados`;
    await tapText(`Refazer ${nome}`, "[data-exemplo] button"); await sleep(200);
    const t = await textoEx();
    check(`exemplo: refazer ${nome} apaga ${k} de ${n} passos`, (await passos()) === n - k && new RegExp(`Faça o passo ${n - k + 1} de ${n}`).test(t), `${await passos()} passos`);
    const topo = await ev(`Math.round(document.querySelector("[data-exemplo]").getBoundingClientRect().top)`);
    check(`exemplo: ao refazer ${nome}, o enunciado fica na tela, abaixo das barras`, topo >= 140 && topo < 500, `topo=${topo}`);
    if (k === n) await shot("leitura-refazer");
    for (let i = 0; i < k; i++) { await tapText(`Conferir o passo ${n - k + 1 + i}`, "[data-exemplo] button"); await sleep(120); }
    check(`exemplo: conferindo, os ${n} passos voltam`, (await passos()) === n && !/Conferir o passo/.test(await textoEx()), `${await passos()} passos`);
  }
  await tapText("Voltar ao exemplo", "[data-exemplo] button"); await sleep(200);
  check("exemplo: ao voltar, a explicação escrita continua lá", (await vis("[data-explique]")) === true && (await ev(`document.querySelector("[data-explique] textarea").value.startsWith("porque a taxa")`)) === true);
  check("exemplo: o que a pessoa escreveu não fica salvo no aparelho", (await ev(`!JSON.stringify({...localStorage,...sessionStorage}).includes("porque a taxa")`)) === true);
  // Começando do zero, na página de cada matéria: todos os lembretes, sem repetir, sem marca crua e sem passar da tela
  for (const s of conteudo) {
    await go(`/${s.id}`, 1200);
    const temas = new Set(s.topics.flatMap((t) => t.antes.map((a) => a.tema)));
    const fechado = await vis("#do-zero dl");
    await tapText("Começando do zero", "#do-zero summary"); await sleep(200);
    const z = await ev(`({n:document.querySelectorAll("#do-zero dt").length,links:document.querySelectorAll("#do-zero h3 a").length,sw:document.documentElement.scrollWidth})`);
    const crus = await ev(TEXTO_CRU);
    check(`matéria ${s.id}: Começando do zero abre com ${temas.size} lembretes`, fechado === false && z.n === temas.size && z.links > 0 && z.sw <= VW, JSON.stringify({ fechado, ...z }));
    check(`matéria ${s.id}: nada cru nos lembretes`, Array.isArray(crus) && !crus.length, JSON.stringify(crus));
    if (s.id === "calculo-2") await shot("leitura-do-zero");
  }
  check("leitura: nenhum erro de runtime", errCount() === e0, errors.slice(e0).join(" || "));
}

if (only("exercicios")) {
await go("/estatica/equilibrio-corpo-rigido");
await tapText("Exercícios"); await sleep(400);
const ex = await ev(`(async()=>{const panel=[...document.querySelectorAll("[role=tabpanel]")].find(p=>!p.hidden && p.dataset.state==="active");const inputs=panel.querySelectorAll("input");const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set;
  set.call(inputs[1],"3");inputs[1].dispatchEvent(new Event("input",{bubbles:true}));await new Promise(r=>setTimeout(r,150));inputs[1].form.requestSubmit();await new Promise(r=>setTimeout(r,250));
  set.call(inputs[0],"10");inputs[0].dispatchEvent(new Event("input",{bubbles:true}));await new Promise(r=>setTimeout(r,150));inputs[0].form.requestSubmit();await new Promise(r=>setTimeout(r,250));return panel.innerText})()`);
check("exercício certo (3 kN) abre a resolução", typeof ex === "string" && /RB = 15\/5 = 3 kN/.test(ex), typeof ex === "string" ? ex.slice(0, 200) : JSON.stringify(ex));
check("exercício errado (10) dá feedback sem entregar resposta", typeof ex === "string" && /Ainda não/.test(ex) && !/12 kN·m/.test(ex.split("Exercício 2")[0]));
await shot("t-exercicios");
const exFila = await ev(`(()=>{const c=JSON.parse(localStorage.getItem("estudos-ect:v1")||"{}").cards||{};return Object.entries(c).filter(([k])=>k.startsWith("ex-")).map(([k,x])=>x.right+"/"+x.seen).sort().join()})()`);
check("a primeira resposta de cada exercício vai para a fila da revisão: um certo, um errado", exFila === "0/1,1/1", exFila);

// resposta digitada: o ± põe e tira o menos (o teclado de números do iPhone não tem), e o que não é número ganha aviso
{
  const { exercises } = await import(ROOT + "/src/content/exercises.ts");
  const negativo = exercises["quimica/eletroquimica-2"].findIndex((e) => e.id === "ex-e2-4");
  await go("/quimica/eletroquimica-2#exercicios", 1800);
  const passo = (js) => ev(`(async()=>{const c=[...document.querySelectorAll('[role=tabpanel][data-state=active] .rounded-xl.border')].find(d=>/^Exercício ${negativo + 1}\\b/.test(d.innerText));if(!c)return null;const i=c.querySelector("form input"),mais=c.querySelector('[aria-label="Trocar o sinal"]');const poe=(v)=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(i,v);i.dispatchEvent(new Event("input",{bubbles:true}))};${js};await new Promise(r=>setTimeout(r,150));return {v:i.value,menos:mais.getAttribute("aria-pressed"),aviso:c.querySelector("[role=alert]")?.innerText??"",t:c.innerText}})()`);
  const p1 = await passo(`poe("abc");await new Promise(r=>setTimeout(r,80));i.form.requestSubmit()`);
  check("resposta digitada: o que não é número ganha aviso, e não conta como erro", /Não li um número/.test(p1?.aviso ?? "") && !/Ainda não/.test(p1.t) && (await ev(`!JSON.parse(localStorage.getItem("estudos-ect:v1")||"{}").cards?.["ex-e2-4"]`)) === true, JSON.stringify(p1));
  const p2 = await passo(`poe("82,99")`), p3 = await passo(`mais.click()`), p4 = await passo(`mais.click()`), p5 = await passo(`mais.click();await new Promise(r=>setTimeout(r,80));i.form.requestSubmit()`);
  check("resposta digitada: ± põe e tira o sinal de menos", p2?.v === "82,99" && p2.aviso === "" && p3?.v === "-82,99" && p3.menos === "true" && p4?.v === "82,99" && p4.menos === "false", JSON.stringify([p2, p3, p4].map((x) => x && [x.v, x.menos, x.aviso])));
  check("resposta digitada: com o menos do botão, a resposta certa é aceita", /ΔG° = −n F E°/.test(p5?.t ?? ""), JSON.stringify(p5)?.slice(0, 300));
  await shot("t-exercicio-sinal");
}

// valor exato de marcar: a errada trava e a pessoa tenta outra; a certa abre a resolução; só a primeira conta na fila
{
  const { opcoesExatas } = await import(ROOT + "/src/lib/exato.ts");
  const { exercises } = await import(ROOT + "/src/content/exercises.ts");
  const { topic } = await import(ROOT + "/src/content/calculo-2/sequencias.ts");
  await ev(`localStorage.removeItem("estudos-ect:v1")`);
  await go("/calculo-2/sequencias#exercicios", 1800);
  const e2 = exercises["calculo-2/sequencias"].findIndex((e) => e.id === "ex-seq-2"), exato = exercises["calculo-2/sequencias"][e2];
  const ops = opcoesExatas(exato.id, exato.alternativas, exato.unit), certa = ops.findIndex((o) => o.certa), errada = ops.findIndex((o) => !o.certa);
  const marca = (i) => ev(`(async()=>{const c=[...document.querySelectorAll('[role=tabpanel][data-state=active] .rounded-xl.border')].find(d=>/^Exercício ${e2 + 1}\\b/.test(d.innerText));const b=c?.querySelectorAll('[aria-label="Alternativas"] button');if(!b)return null;if(${i}>=0){b[${i}].click();await new Promise(r=>setTimeout(r,200))}return {n:b.length,formula:[...b].every(x=>x.querySelector(".katex")),campo:!!c.querySelector("input"),travadas:[...b].map(x=>+x.disabled).join(""),icones:[...b].map(x=>x.querySelector("svg[role=img]")?.getAttribute("aria-label")||"-").join(),texto:c.innerText}})()`);
  const [z, m1, m2] = [await marca(-1), await marca(errada), await marca(certa)];
  check("valor exato: quatro alternativas em fórmula, sem campo de digitar", z && z.n === 4 && z.formula && !z.campo && z.travadas === "0000", JSON.stringify(z));
  check("valor exato: a errada fica marcada e travada, sem entregar a certa", m1 && m1.travadas === ops.map((_, i) => (i === errada ? "1" : "0")).join("") && m1.icones === ops.map((_, i) => (i === errada ? "errada" : "-")).join() && /Ainda não/.test(m1.texto) && !/1\/e²/.test(m1.texto), JSON.stringify(m1));
  check("valor exato: marcar a certa depois abre a resolução", m2 && m2.travadas === "1111" && m2.icones.split(",")[certa] === "certa" && /Limite = e⁻² = 1\/e²/.test(m2.texto), JSON.stringify(m2));
  await shot("t-exercicio-exato");
  const f2 = await ev(`JSON.stringify(JSON.parse(localStorage.getItem("estudos-ect:v1")||"{}").cards?.["ex-seq-2"]??null)`);
  check("valor exato: só a primeira marcação conta na fila", /"right":0/.test(f2 ?? "") && /"seen":1/.test(f2 ?? ""), f2);
  // quiz: responde até chegar em (1 + 3/n)ⁿ e marca e³
  await go("/", 500); await go("/calculo-2/sequencias#quiz", 1800);
  const k = topic.quiz.findIndex((q) => q.id === "sequencias-q3"), q3 = topic.quiz[k], c3 = opcoesExatas(q3.id, q3.alternativas).findIndex((o) => o.certa);
  const passo = (i) => ev(`(async()=>{const p=document.querySelector('[role=tabpanel][data-state=active]');const c=p.querySelector("form input");const espera=(t)=>new Promise(r=>setTimeout(r,t));if(c){Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(c,"1/3");c.dispatchEvent(new Event("input",{bubbles:true}));await espera(80);c.form.requestSubmit()}else p.querySelectorAll('[aria-label="Alternativas"] button')[${i}].click();await espera(200);const t=p.innerText;const b=[...p.querySelectorAll("button")].find(b=>b.innerText.trim()==="Próxima");if(${i}===0&&b){b.click();await espera(200)}return t})()`);
  let t = ""; for (let i = 0; i < k; i++) t = await passo(0);
  t = await passo(c3);
  check("quiz com valor exato: marcar e³ é aceito e a explicação aparece", /1 \+ 3\/n/.test(t) && /Correto/.test(t) && /Responder e é esquecer o 3/.test(t), t.slice(0, 400));
  await shot("t-quiz-exato");
}
}

// ---------- 3) Lua Lab, todos os problemas, por toque ----------
const { luaSpecs } = await import(ROOT + "/src/content/problems/lua.ts");
const poolTap = (text) => tap(`(b)=>!b.hasAttribute("aria-label") && b.textContent===${JSON.stringify(text)}`);
const examplesState = () => ev(`(()=>{const t=[...document.querySelectorAll("div")].filter(d=>d.innerText?.startsWith("Exemplos")).pop()?.innerText||"";return {obtido:(t.match(/obtido:/g)||[]).length}})()`);
const verdictText = () => ev(`[...document.querySelectorAll("div")].find(d=>/^Testes:/.test(d.innerText||""))?.innerText||null`);
const luaOut = {};
if (only("lua")) for (const [pid, spec] of Object.entries(luaSpecs)) {
  const e0 = errCount();
  await go(`/lua/${pid}`, 1500);
  await ev(`localStorage.clear()`); await go(`/lua/${pid}`, 1500);
  let missing = 0;
  for (const b of spec.blocks) { if (!(await poolTap(b))) missing++; await sleep(60); }
  await tapText("Testar");
  const exs = await waitFor(`(()=>{const t=[...document.querySelectorAll("div")].filter(d=>d.innerText?.startsWith("Exemplos")).pop()?.innerText||"";return /obtido:/.test(t)?t:null})()`, 8000);
  const nObt = exs ? (exs.match(/obtido:/g) || []).length : 0;
  await tapText("Conferir");
  const v = await waitFor(`[...document.querySelectorAll("div")].find(d=>/^Testes:/.test(d.innerText||""))?.innerText||null`, 10000);
  const m = v?.match(/Testes: (\d+)\/(\d+)/);
  const solved = m && m[1] === m[2];
  const hasRef = await ev(`!![...document.querySelectorAll("summary")].find(s=>s.innerText.includes("Solução de referência"))`);
  luaOut[pid] = { missing, exemplosComObtido: nObt, verdict: m ? `${m[1]}/${m[2]}` : null };
  check(`lua ${pid}: todos os blocos encontrados por toque`, missing === 0, `faltaram ${missing}`);
  check(`lua ${pid}: Testar mostra 'obtido' nos exemplos`, nObt > 0);
  check(`lua ${pid}: Conferir → todos os testes passam, no navegador`, solved, v?.slice(0, 160) ?? "sem veredito");
  check(`lua ${pid}: solução de referência só aparece ao acertar`, solved ? hasRef === true : hasRef === false);
  if (pid === "estatica-reacoes-viga") await shot("lua-ok");
  await tapText("Conserte"); await sleep(200);
  const comDefeito = await ev(`[...document.querySelectorAll("[data-conserte] [data-bloco]")].map(b=>b.textContent)`);
  const fora = Array.isArray(comDefeito) && comDefeito.length === spec.blocks.length ? spec.blocks.map((b, i) => (b === comDefeito[i] ? -1 : i)).filter((i) => i >= 0) : null;
  check(`lua ${pid}: o Conserte mostra o programa com um bloco errado, que é uma armadilha`, fora?.length === 1 && spec.distractors.includes(comDefeito[fora[0]]), JSON.stringify(fora));
  check(`lua ${pid}: sem erro de runtime`, errCount() === e0, errors.slice(e0).join(" || "));
}

// Conserte: errado não passa; a dica aperta o cerco; corrigido no texto, passa; nada fica salvo e o problema não conta como feito
if (only("lua")) for (const pid of ["quimica-massa-molar", "estatica-reacoes-viga"]) {
  const { comErro } = await import(ROOT + "/src/lib/lua-pecas.ts");
  const spec = luaSpecs[pid];
  const e0 = errCount();
  await go(`/lua/${pid}`, 1500); await ev(`localStorage.clear()`); await go(`/lua/${pid}`, 1500);
  await tapText("Conserte"); await sleep(250);
  const veredito = async () => { await waitFor(`document.querySelector("[data-fatal]")||[...document.querySelectorAll("div")].find(d=>/^Testes:/.test(d.innerText||""))?1:0`, 8000); const v = await verdictText(); const m = v?.match(/Testes: (\d+)\/(\d+)/); return { passou: !!m && m[1] === m[2], v: v?.slice(0, 100) ?? null }; };
  const digitar = (texto) => ev(`(()=>{const t=document.querySelector("[data-conserte] textarea");if(!t)return false;Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value").set.call(t,${JSON.stringify(texto)});t.dispatchEvent(new Event("input",{bubbles:true}));return true})()`);
  for (let q = 0; q < Math.min(2, spec.distractors.length); q++) {
    const d = comErro(spec, q);
    await tapText("Conferir");
    const antes = await veredito();
    check(`conserte ${pid}, erro ${q + 1}: com o erro, os testes não passam`, !antes.passou, antes.v);
    if (q === 0) await shot(`lua-conserte-${pid}`);
    await tapText("Dica"); await sleep(150);
    const s1 = await ev(`[...document.querySelectorAll("[data-conserte] [data-bloco]")].map((b,i)=>/suspeito/.test(b.innerText)?i:-1).filter(i=>i>=0)`);
    check(`conserte ${pid}, erro ${q + 1}: a primeira dica marca mais de um suspeito, com o errado entre eles`, s1.length > 1 && s1.length < spec.blocks.length && s1.includes(d.onde), JSON.stringify(s1));
    await tapText("Dica"); await sleep(150);
    const s2 = await ev(`[...document.querySelectorAll("[data-conserte] [data-bloco]")].map((b,i)=>/o erro está aqui/.test(b.innerText)?i:-1).filter(i=>i>=0)`);
    check(`conserte ${pid}, erro ${q + 1}: a segunda dica marca só o bloco errado`, s2.join() === String(d.onde), JSON.stringify(s2));
    if (q === 0) await shot(`lua-conserte-dica-${pid}`);
    await tap(`(b)=>b.dataset.bloco==="${d.onde}"`, "[data-conserte] [data-bloco]"); await sleep(250);
    const aberto = await ev(`({v:document.querySelector("[data-conserte] textarea")?.value,foco:document.activeElement===document.querySelector("[data-conserte] textarea"),sw:document.documentElement.scrollWidth})`);
    check(`conserte ${pid}, erro ${q + 1}: o toque abre o bloco para escrever`, aberto.v === d.errado && aberto.foco && aberto.sw <= VW, JSON.stringify(aberto));
    if (q === 0) await shot(`lua-conserte-aberto-${pid}`);
    await digitar(d.certo); await sleep(120);
    await tapText("Pronto", "[data-conserte] button"); await sleep(150);
    await tapText("Conferir");
    const v2 = await waitFor(`document.querySelector("[data-era-isto]")?.innerText||null`, 8000);
    check(`conserte ${pid}, erro ${q + 1}: corrigido, passa e mostra o que estava errado`, (await veredito()).passou && !!v2 && v2.includes(d.errado.trim().split("\n")[0].trim()) && v2.includes(d.certo.trim().split("\n")[0].trim()), String(v2).slice(0, 160));
    if (spec.distractors.length > 1) { await tapText("Outro erro"); await sleep(250); }
  }
  const salvo = await ev(`JSON.stringify({...localStorage})`);
  check(`conserte ${pid}: o texto corrigido não fica salvo, e o problema não conta como resolvido`, !salvo.includes("trocas") && !new RegExp(`solved[^}]*${pid}`).test(salvo), salvo.slice(0, 300));
  check(`conserte ${pid}: sem erro de runtime`, errCount() === e0, errors.slice(e0).join(" || "));
}

// Facilitar: só depois de dois Conferir errados; tira as armadilhas, junta blocos, e o que sobra ainda monta o programa certo
if (only("lua")) {
  const pid = "quimica-massa-molar"; const spec = luaSpecs[pid];
  await go(`/lua/${pid}`, 1500); await ev(`localStorage.clear()`); await go(`/lua/${pid}`, 1500);
  const noMonte = () => ev(`[...document.querySelectorAll("button")].filter(b=>!b.hasAttribute("aria-label")&&b.parentElement.className.includes("font-mono")&&!b.closest("[data-conserte]")&&b.offsetParent).map(b=>b.textContent)`);
  const conferir = async () => { await tapText("Conferir"); await sleep(200); await waitFor(`document.querySelector("[data-fatal]")||[...document.querySelectorAll("div")].find(d=>/^Testes:/.test(d.innerText||""))?1:0`, 8000); await sleep(150); };
  await poolTap(spec.distractors[0]); await sleep(80); await poolTap(spec.blocks[0]); await sleep(80);
  await conferir();
  check("facilitar: não aparece depois de um erro só", (await ev(`!!document.querySelector("[data-facilitar]")`)) === false);
  await conferir();
  check("facilitar: aparece no segundo erro", (await ev(`!!document.querySelector("[data-facilitar]")`)) === true);
  await shot("lua-facilitar");
  await tapText("Tirar uma armadilha"); await sleep(250);
  const pos = await ev(`({texto:document.body.innerText.includes("Tirei uma armadilha que estava no seu programa"),postos:document.querySelectorAll('[aria-label="remover bloco"]').length})`);
  check("facilitar: a primeira armadilha a sair é a que estava no programa", pos.texto && pos.postos === 1, JSON.stringify(pos));
  // repete errar e facilitar até não haver mais o que facilitar
  let toques = 1;
  for (; toques < 30; toques++) {
    await conferir();
    const rotulo = await ev(`document.querySelector("[data-facilitar] button")?.innerText||null`);
    if (!rotulo) break;
    await tapText(rotulo, "[data-facilitar] button"); await sleep(200);
  }
  const total = spec.distractors.length + Math.max(0, spec.blocks.length - 3);
  check(`facilitar: termina depois de ${total} toques, com 3 peças no máximo`, toques === total && (await noMonte()).length + (await ev(`document.querySelectorAll('[aria-label="remover bloco"]').length`)) <= Math.min(3, spec.blocks.length), `${toques} toques, ${(await noMonte()).length} no monte`);
  await tapText("limpar"); await sleep(150);
  // com as peças que restam, na ordem da solução, o programa passa
  const pecas = await noMonte();
  const inteiro = spec.blocks.join("\n");
  for (const t of pecas.sort((a, b) => inteiro.indexOf(a) - inteiro.indexOf(b))) { await poolTap(t); await sleep(80); }
  await conferir();
  const v = await verdictText(); const m = v?.match(/Testes: (\d+)\/(\d+)/);
  check("facilitar: as peças que restam montam o programa certo", m && m[1] === m[2], v?.slice(0, 120));
  await shot("lua-facilitar-fim");
}

// armadilha: blocos certos + 1 distrator no fim não pode passar
if (only("lua")) {
  const pid = "quimica-massa-molar"; const spec = luaSpecs[pid];
  await go(`/lua/${pid}`, 1500); await ev(`localStorage.clear()`); await go(`/lua/${pid}`, 1500);
  for (const b of [...spec.blocks, spec.distractors[0]]) { await poolTap(b); await sleep(60); }
  await tapText("Conferir");
  await waitFor(`[...document.querySelectorAll("div")].find(d=>/^Testes:/.test(d.innerText||""))?.innerText || document.querySelector("[data-fatal]")?.innerText`, 8000);
  const v = await verdictText(); const pre = await ev(`document.querySelector("[data-fatal]")?.innerText||null`);
  const m = v?.match(/Testes: (\d+)\/(\d+)/);
  check("armadilha (distrator no fim) não passa", (m && m[1] !== m[2]) || !!pre, `${v?.slice(0, 80) ?? ""} | ${pre?.slice(0, 120) ?? ""}`);
}

// editor: laço infinito morre sozinho; erro de sintaxe é legível; código certo passa
if (only("lua")) {
  const pid = "quimica-massa-molar";
  await go(`/lua/${pid}`, 1500); await ev(`localStorage.clear()`); await go(`/lua/${pid}`, 1500);
  const setCode = (src) => ev(`(()=>{const t=document.querySelector("textarea");const set=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value").set;set.call(t,${JSON.stringify(src)});t.dispatchEvent(new Event("input",{bubbles:true}));return true})()`);
  await tapText("Editor"); await sleep(300);
  await setCode("function massaMolar(f)\n  while true do end\nend"); await sleep(150);
  const t0 = Date.now(); await tapText("Testar");
  const loop = await waitFor(`document.querySelector("[data-fatal]")?.innerText?.includes("nunca termina")?document.querySelector("[data-fatal]").innerText:null`, 12000);
  check("editor: laço infinito para em 4 s e diz a linha", loop?.trim() === "linha 2: passou de 4 segundos. Tem um laço que nunca termina?" && Date.now() - t0 < 6000, `${Date.now() - t0} ms ${loop ?? ""}`);
  await setCode("function massaMolar(f)\n  return f.H +\nend"); await sleep(150); await tapText("Testar");
  const syn = await waitFor(`(()=>{const p=document.querySelector("[data-fatal]")?.innerText||"";return p&&!p.includes("nunca termina")?p:null})()`, 8000);
  check("editor: erro de sintaxe mostra mensagem do Lua (e não a do laço)", !!syn, syn ?? "");
  await setCode("function massaMolar(f)\n  local m = { H = 1.008, O = 15.999, C = 12.011 }\n  local s = 0\n  for k, n in pairs(f) do s = s + (m[k] or 0) * n end\n  return s\nend"); await sleep(150); await tapText("Testar");
  const ok = await waitFor(`(()=>{const t=[...document.querySelectorAll("div")].filter(d=>d.innerText?.startsWith("Exemplos")).pop()?.innerText||"";return /obtido:/.test(t)?t:null})()`, 8000);
  check("editor: código válido roda e mostra 'obtido'", !!ok);
  // editor: Tab indenta e fica no editor, cores, sugestão pelos tipos e erro de sintaxe
  await setCode(""); await sleep(100);
  await ev(`(()=>{const t=document.querySelector("textarea");t.focus();t.setSelectionRange(0,0);return true})()`);
  await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  await sleep(150);
  const tab = await ev(`({v:document.querySelector("textarea").value, foco:document.activeElement===document.querySelector("textarea")})`);
  check("editor: Tab põe dois espaços e o foco fica no editor", tab.v === "  " && tab.foco === true, JSON.stringify(tab));
  await setCode("local m = 2\nfor k, v in pairs(formula) do\n  m = m + v\nend\nreturn m -- fim"); await sleep(200);
  const cores = await ev(`[...document.querySelectorAll("pre[aria-hidden] span")].map(s=>s.className.match(/lua-(kw|num|com|lib)/)?.[1]).filter(Boolean).join()`);
  check("editor: palavra-chave, número, biblioteca e comentário coloridos", ["kw", "num", "lib", "com"].every((c) => cores.split(",").includes(c)), cores);
  await setCode("function massaMolar(formula)\n  if x then\n    return 1\nend"); await sleep(1500);
  const sint = await ev(`({t:document.querySelector("[data-erro-sintaxe]")?.innerText||null, linha:!!document.querySelector("[data-linha-erro]")})`);
  check("editor: erro de sintaxe aparece sozinho, com a linha, em português", !!sint.t && /Linha 4: falta 'end'/.test(sint.t) && sint.linha, JSON.stringify(sint));
  // sugestões: o código da pessoa declara a classe; c. lista só os campos dela
  await setCode("---@class Carga\n---@field P number\n---@field a number\n---@param cargas Carga[]\nfunction f(cargas)\n  for _, c in ipairs(cargas) do\n    local y = c"); await sleep(100);
  await ev(`(()=>{const t=document.querySelector("textarea");t.focus();t.setSelectionRange(t.value.length,t.value.length);document.execCommand("insertText",false,".");return true})()`);
  await sleep(300);
  const sug = await ev(`[...document.querySelectorAll("[data-sugestoes] [role=option]")].map(o=>o.innerText.replace(/\\s+/g," ")).join(" | ")`);
  check("editor: c. sugere os campos de Carga, com o tipo", /^P number \| a number$/.test(sug), sug);
  await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 });
  await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 });
  await sleep(200);
  check("editor: Enter aceita a sugestão", (await ev(`document.querySelector("textarea").value.endsWith("c.P")`)) === true);
  await shot("lua-editor-sugestao");
  // a caixa de sugestões fica logo embaixo da linha do cursor e anda com ele (seta para a esquerda)
  await setCode("---@class Carga\n---@field P number\n---@field a number\n---@param cargas Carga[]\nfunction f(cargas)\n  y=math.sq"); await sleep(100);
  await ev(`(()=>{const t=document.querySelector("textarea");t.scrollIntoView({block:"center"});t.focus();t.setSelectionRange(t.value.length,t.value.length);document.execCommand("insertText",false,"r");return true})()`);
  await sleep(300);
  const posCaixa = `(()=>{const b=document.querySelector("[data-sugestoes]");const l=document.querySelectorAll("pre[aria-hidden] > div > div")[5];if(!b||!l)return null;const rb=b.getBoundingClientRect(),rl=l.getBoundingClientRect();return {dy:Math.round(rb.top-rl.bottom),x:rb.left,itens:b.innerText.replace(/\\s+/g," ")}})()`;
  const c1 = await ev(posCaixa);
  await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowLeft", code: "ArrowLeft", windowsVirtualKeyCode: 37 });
  await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowLeft", code: "ArrowLeft", windowsVirtualKeyCode: 37 });
  await sleep(300);
  const c2 = await ev(posCaixa);
  check("editor: a caixa de sugestões fica embaixo da linha do cursor e anda com ele", c1 && c2 && c1.dy >= 0 && c1.dy <= 6 && c2.dy === c1.dy && c2.x < c1.x - 4 && /sqrt/.test(c2.itens), JSON.stringify({ c1, c2 }));
  // anotações coloridas e caixa do mouse com o tipo
  await ev(`(()=>{document.querySelector("textarea").blur();return true})()`);
  await setCode("---@class Carga\n---@field P number\n---@field a number\n---@param cargas Carga[]\nfunction f(cargas)\n  return #cargas\nend"); await sleep(300);
  const corAnot = await ev(`[...document.querySelectorAll("pre[aria-hidden] span")].filter(s=>/lua-typ/.test(s.className)).map(s=>s.textContent).join()`);
  check("editor: anotações ---@ coloridas, com o tipo numa cor própria", corAnot === "Carga,number,number,Carga[]", corAnot);
  const sobreEm = (lin, col) => ev(`(async()=>{const t=document.querySelector("textarea");const r=t.getBoundingClientRect();const cw=document.querySelector("span.invisible[aria-hidden]").getBoundingClientRect().width/20;t.dispatchEvent(new PointerEvent("pointermove",{bubbles:true,pointerType:"mouse",clientX:r.left+48+(${col}+0.5)*cw,clientY:r.top+12+(${lin}+0.5)*20}));await new Promise(x=>setTimeout(x,600));return document.querySelector("[data-sobre]")?.innerText.replace(/\\s+/g," ")??null})()`);
  const h1 = await sobreEm(5, 12);
  check("editor: mouse em cima de cargas mostra o tipo e os campos", h1 === "cargas: Carga[] parâmetro; cada item tem: P: number a: number", h1);
  const h2 = await sobreEm(1, 5);
  check("editor: mouse em cima de @field explica a anotação", /^@field anotação/.test(h2 ?? ""), h2);
  await shot("lua-editor-mouse");
  // avisos pelas anotações: nome errado sublinhado, listado embaixo e explicado no mouse
  await setCode("---@class Carga\n---@field P number\n---@param cargas Carga[]\nfunction f(cargas)\n  local s = 0\n  for _, c in ipairs(carga) do s = s + c.P end\n  return s\nend"); await sleep(1200);
  const av = await ev(`({lista:document.querySelector("[data-avisos]")?.innerText??null,trechos:[...document.querySelectorAll("[data-aviso-trecho]")].map(s=>s.textContent).join()})`);
  check("editor: aviso de nome que não existe, com a sugestão, sublinhado no trecho", av.lista === "⚠ Linha 6: carga não existe aqui. Você quis dizer cargas?" && av.trechos === "carga", JSON.stringify(av));
  const h3 = await sobreEm(5, 22);
  check("editor: mouse no trecho sublinhado mostra o aviso", /^⚠ carga não existe aqui/.test(h3 ?? ""), h3);
  await shot("lua-editor-aviso");
  await tapText("Ideia"); await sleep(300); await shot("lua-ideia");
  await tapText("Editor"); await sleep(300); await shot("lua-editor");
}

// ---------- playground: todos os exemplos, editor com as bibliotecas, controles, saída e limites ----------
if (only("playground")) {
  const { exemplos } = await import(`${ROOT}/src/content/playground.ts`);
  const estado = () => ev(`(()=>{const s=document.querySelector("[data-saida]");return {s:s?.dataset.saida,vez:Number(s?.dataset.vez||0),texto:[...document.querySelectorAll("[data-saida-texto]")].map(p=>p.innerText).join("\\n"),erro:document.querySelector("[data-erro]")?.innerText.replace(/\\s+/g," ")??null,figuras:document.querySelectorAll("[data-figura] svg[role=img]").length,tabelas:document.querySelectorAll("[data-saida] table").length,codigo:document.querySelector("textarea")?.value}})()`);
  /** Espera terminar uma rodada depois da de número `vez`. */
  const rodou = async (vez = 0, ms = 12000) => { await waitFor(`Number(document.querySelector("[data-saida]")?.dataset.vez||0)>${vez}`, ms, 60); await sleep(120); return estado(); };
  const setCode = (src) => ev(`(()=>{const t=document.querySelector("textarea");const set=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value").set;set.call(t,${JSON.stringify(src)});t.dispatchEvent(new Event("input",{bubbles:true}));return true})()`);
  const escolhe = (id) => ev(`(()=>{const s=document.querySelector("select");const set=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value").set;set.call(s,${JSON.stringify(id)});s.dispatchEvent(new Event("change",{bubbles:true}));return true})()`);
  const roda = async (src) => { const { vez } = await estado(); if (src !== undefined) { await setCode(src); await sleep(80); } await tapText("Rodar"); return rodou(vez); };
  // medido no navegador, com a fonte de verdade: nenhum texto fora do desenho, e nenhum em cima do outro
  const TEXTOS = `(()=>{const out=[];for(const svg of document.querySelectorAll("[data-figura] svg[role=img]")){const q=svg.getBoundingClientRect();const ts=[...svg.querySelectorAll("text")].map(t=>({t:t.textContent,r:t.getBoundingClientRect(),giro:/rotate/.test(t.getAttribute("transform")||"")}));
    for(const {t,r} of ts)if(r.left<q.left-2||r.right>q.right+2||r.top<q.top-3||r.bottom>q.bottom+3)out.push("fora: "+t);
    for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){const a=ts[i],b=ts[j];if(a.giro||b.giro)continue;const w=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),h=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);if(w>2&&h>5)out.push("encavalados: "+a.t+" / "+b.t)}}return out.slice(0,6)})()`;

  const e0 = errCount();
  for (const largura of [VW, 320]) {
    await cdp("Emulation.setDeviceMetricsOverride", { width: largura, height: 892, deviceScaleFactor: 1, mobile: true });
    for (const [id, x] of Object.entries(exemplos)) {
      await go(`/lua/playground?exemplo=${id}`, 250);
      const r = await rodou();
      const quer = `playground ${id}${largura === VW ? "" : `, ${largura} px`}`;
      check(`${quer}: abre o programa do tópico, roda e mostra alguma coisa`, r.s === "ok" && r.erro === null && r.codigo === x.codigo && (r.figuras > 0 || r.tabelas > 0) && (await ev(`document.querySelector("[data-desafio]")?.innerText.length>10&&document.querySelector("select").value`)) === id, JSON.stringify({ ...r, codigo: undefined }));
      const [sw, fora, crus, resta] = [await ev("document.documentElement.scrollWidth"), await ev(TEXTOS), await ev(TEXTO_CRU), await ev(`document.querySelectorAll("[data-avisos],[data-erro-sintaxe]").length`)];
      check(`${quer}: nada passa da tela nem se encavala`, sw <= largura && Array.isArray(fora) && fora.length === 0, `${sw}px ${JSON.stringify(fora)}`);
      if (largura === VW) check(`${quer}: sem marca crua na tela e sem aviso do editor`, Array.isArray(crus) && crus.length === 0 && resta === 0, JSON.stringify([crus, resta]));
    }
  }
  await cdp("Emulation.setDeviceMetricsOverride", { width: VW, height: 892, deviceScaleFactor: 1, mobile: true });

  // controle deslizante: troca o número no código e roda de novo, sem tocar em Rodar
  await go("/lua/playground?exemplo=quimica/gases-ideais", 300);
  let r = await rodou();
  check("playground: 300 K dão 2,46 atm em 10 L", /em 10 L:\s+2\.46171/.test(r.texto), r.texto);
  await ev(`document.querySelector("[data-controles] [role=slider]").focus()`);
  for (let i = 0; i < 6; i++) { await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 }); await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 }); }
  const dobro = await waitFor(`/em 10 L:\\s+4\\.92342/.test(document.querySelector("[data-saida-texto]")?.innerText||"")`, 8000);
  r = await estado();
  check("playground: o controle muda o T do código para 600, e a pressão dobra", dobro === true && r.codigo.startsWith("local T = 600 -- temperatura (K): 100 a 900, passo 50"), r.codigo.slice(0, 80) + " | " + r.texto);
  await ev(`document.querySelector("[data-saida]").scrollIntoView({block:"start"})`); await sleep(200); await shot("playground-controle");
  // arrastar com o dedo: dezenas de pedidos, e no fim vale o último
  const trilho = await ev(`(()=>{const s=document.querySelector("[data-controles] [data-slot=slider]").getBoundingClientRect();return {x:s.x,y:s.y+s.height/2,w:s.width}})()`);
  await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: trilho.x + trilho.w * 0.6, y: trilho.y }] });
  for (let i = 0; i <= 30; i++) { await cdp("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: trilho.x + trilho.w * (0.6 - 0.02 * i), y: trilho.y }] }); await sleep(12); }
  await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await sleep(1200); r = await estado();
  const T = Number(r.codigo.match(/^local T = (\d+)/)?.[1]);
  check("playground: depois de arrastar, a saída é a do último valor", T >= 100 && T < 300 && Math.abs(Number(r.texto.match(/em 10 L:\s+([\d.]+)/)?.[1]) - 0.0082057 * T) < 1e-3, `T=${T} ${r.texto}`);

  // ler o gráfico com o dedo, e a tabela que serve para quem não vê o desenho
  const alvo = await ev(`(()=>{const s=document.querySelector("[data-figura] svg[role=img]");s.scrollIntoView({block:"center"});const b=s.getBoundingClientRect();return {x:Math.round(b.x+b.width*0.3),y:Math.round(b.y+b.height*0.5)}})()`);
  await sleep(150);
  await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [alvo] }); await sleep(120); await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(200);
  const lido = await ev(`document.querySelector("[data-leitura-caixa]")?.innerText.replace(/\\s+/g," ")??null`);
  check("playground: tocar no gráfico mostra o valor naquele ponto", /^V \(L\) = \d+ [\d,]+ P \(atm\)$/.test(lido ?? ""), lido);
  await tapText("Ver os números", "summary"); await sleep(250);
  const tab = await ev(`(()=>{const t=document.querySelector("[data-figura] table");return t?{l:t.querySelectorAll("tbody tr").length,c:[...t.querySelectorAll("th")].map(x=>x.innerText).join()}:null})()`);
  check("playground: Ver os números abre a tabela com os 20 pontos", tab?.l === 20 && tab.c === "V (L),P (atm)", JSON.stringify(tab));
  // a imagem sai em PNG, com as cores do tema e o triplo do tamanho
  await ev(`(()=>{const c=HTMLAnchorElement.prototype.click,u=URL.createObjectURL;URL.createObjectURL=(b)=>{if(b.type==="image/png")window.__blob=b;return u.call(URL,b)};HTMLAnchorElement.prototype.click=function(){if(this.download)window.__png=this.download;else c.call(this)};return true})()`);
  await tapText("Salvar imagem"); await waitFor("!!window.__png", 6000);
  const png = await ev(`(async()=>{const b=window.__blob;if(!window.__png||!b)return null;const i=await createImageBitmap(b);const c=new OffscreenCanvas(i.width,i.height).getContext("2d");c.drawImage(i,0,0);const p=c.getImageData(0,0,i.width,i.height).data;const cores=new Set();for(let k=0;k<p.length;k+=4)cores.add((p[k]>>4)*256+(p[k+1]>>4)*16+(p[k+2]>>4));return {nome:window.__png,tipo:b.type,w:i.width,fundo:[p[0],p[1],p[2]],cores:cores.size}})()`);
  const largFig = await ev(`document.querySelector("[data-figura] svg[role=img]").getBoundingClientRect().width`);
  check("playground: Salvar imagem gera um PNG com o gráfico, 3 vezes maior que na tela", png?.tipo === "image/png" && png.nome === "grafico.png" && Math.abs(png.w - 3 * largFig) < 4 && png.fundo.join() === "245,239,227" && png.cores > 8, JSON.stringify(png));

  // escrever no editor: as bibliotecas aparecem nas sugestões, e aceitar põe a chamada pronta
  await go("/lua/playground?exemplo=do-zero", 300); r = await rodou();
  check("playground: do zero, o editor abre vazio e diz como mostrar alguma coisa", r.codigo === "" && r.s === "ok" && /não mostrou nada/.test(await ev(`document.querySelector("[data-saida]").innerText`)), JSON.stringify(r));
  await setCode("local P = quimica.pr"); await sleep(100);
  await ev(`(()=>{const t=document.querySelector("textarea");t.scrollIntoView({block:"center"});t.focus();t.setSelectionRange(t.value.length,t.value.length);document.execCommand("insertText",false,"e");return true})()`); await sleep(300);
  const sug = await ev(`[...document.querySelectorAll("[data-sugestoes] [role=option]")].map(o=>o.innerText.split("\\n")[0].trim()).join()`);
  check("playground: quimica.pre sugere pressao e pressaoVapor", sug === "pressao,pressaoVapor", sug);
  await shot("playground-sugestoes");
  await tap(`(o)=>/^pressao\\s/.test(o.innerText+" ")`, "[data-sugestoes] [role=option]"); await sleep(250);
  check("playground: aceitar a sugestão põe a chamada pronta, com os valores", (await estado()).codigo === "local P = quimica.pressao{ n = 1, T = 300, V = 24.6 }", (await estado()).codigo);
  const teclas = await ev(`(()=>{const b=[...document.querySelectorAll("[data-teclas] button")];return {n:b.length,visivel:!!b[0]?.offsetParent,alto:Math.round(b[0]?.getBoundingClientRect().height||0)}})()`);
  check("playground: no toque, aparece a fileira de símbolos do Lua", teclas.n > 12 && teclas.visivel && teclas.alto >= 40, JSON.stringify(teclas));
  await tap(`(b)=>b.innerText.trim()==="#"`, "[data-teclas] button"); await sleep(200);
  check("playground: o símbolo entra no cursor, e o editor não perde o foco", (await estado()).codigo.endsWith("}#") && (await ev(`document.activeElement===document.querySelector("textarea")`)) === true, (await estado()).codigo);
  await setCode("print(quimica.presao{ n = 1 })"); await sleep(1000);
  check("playground: nome errado de função vira aviso, com a sugestão certa", (await ev(`document.querySelector("[data-avisos]")?.innerText`)) === "⚠ Linha 1: quimica não tem presao. Você quis dizer pressao?", await ev(`document.querySelector("[data-avisos]")?.innerText`));

  // erro: em português, com a linha certa, e sem perder o que já tinha saído
  r = await roda('print("antes")\nplot.pontos({ {1, 2}, {2, 3} })\nlocal x = 1 + nada');
  check("playground: o erro diz a linha e o motivo, e o que já saiu continua na tela", r.s === "erro" && r.erro === "Linha 3: tentou fazer conta com 'nada', que é nil" && r.texto === "antes" && r.figuras === 1, JSON.stringify(r));
  await sleep(700); // a página ainda está rolando até a saída
  await tapText("Linha 3", "[data-erro] button"); await sleep(250);
  check("playground: tocar na linha do erro leva o cursor até ela", (await ev(`(()=>{const t=document.querySelector("textarea");return document.activeElement===t&&t.value.slice(0,t.selectionStart).split("\\n").length})()`)) === 3, await ev(`document.activeElement?.tagName`));
  await shot("playground-erro");
  r = await roda("quimica.pressao{ n = 1, T = 300 }");
  check("playground: esquecer um valor diz qual falta", r.erro === "Linha 1: quimica.pressao: falta V", r.erro);

  // laço sem fim: dá para parar, a página não trava, e o próximo programa roda
  await setCode("while true do end"); await sleep(80);
  const antes = (await estado()).vez;
  await tapText("Rodar");
  check("playground: programa que demora oferece Parar", (await waitFor(`[...document.querySelectorAll("[data-barra-lua] button")].some(b=>b.innerText.trim()==="Parar")`, 4000)) === true);
  await tapText("Parar"); r = await rodou(antes, 4000);
  check("playground: Parar para na hora", r.s === "parado" && /Parado/.test(await ev(`document.querySelector("[data-saida]").innerText`)), JSON.stringify(r));
  r = await roda('print("de novo")');
  check("playground: depois de parar, o próximo roda", r.s === "ok" && r.texto === "de novo", JSON.stringify(r));
  let t0 = Date.now(), v0 = (await estado()).vez;
  await setCode("local i = 1\nwhile i < 5 do\n  print(i)\nend"); await sleep(80); await tapText("Rodar"); r = await rodou(v0, 16000);
  check("playground: sem Parar, o laço para em 10 s, diz a linha e mostra o que já tinha saído", r.s === "erro" && r.erro === "Linha 3: passou de 10 segundos. Tem um laço que nunca termina?" && /^1\s+1\s+1/.test(r.texto) && Date.now() - t0 < 12500, `${Date.now() - t0} ms ${r.erro} ${r.texto.slice(0, 60)}`);
  await sleep(700);
  const vista = await ev(`(()=>{const e=document.querySelector("[data-erro]").getBoundingClientRect(),b=document.querySelector("[data-barra-lua]").getBoundingClientRect(),t=document.querySelector("[data-saida-texto]");return {topo:Math.round(e.top),fim:Math.round(e.bottom),barra:Math.round(b.top),alto:t.clientHeight,rola:t.scrollHeight>5000,foco:t.tabIndex===0}})()`);
  check("playground: com mil linhas de texto, o erro fica à vista, e o texto rola na caixa dele", vista?.topo >= 0 && vista.fim <= vista.barra && vista.alto <= 384 && vista.rola && vista.foco, JSON.stringify(vista));
  t0 = Date.now(); v0 = (await estado()).vez;
  await setCode("while true do pcall(function() while true do end end) end"); await sleep(80); await tapText("Rodar"); r = await rodou(v0, 16000);
  check("playground: um laço que engole o erro é parado por fora", r.s === "erro" && r.erro === "Passou de 10 segundos. Tem um laço que nunca termina?" && Date.now() - t0 < 14000, `${Date.now() - t0} ms ${r.erro}`);
  // memória: a lista que cresce sem parar para antes de derrubar a aba, e o código da pessoa continua lá
  const cheio = "local t = {}\nwhile true do\n  t[#t + 1] = { 1, 2 }\nend";
  t0 = Date.now(); r = await roda(cheio);
  check("playground: lista sem fim para com 'memória cheia' e a linha, antes dos 10 s", r.erro === "Linha 3: memória cheia: tem uma lista que cresce sem parar?" && r.codigo === cheio && Date.now() - t0 < 9000, `${Date.now() - t0} ms ${JSON.stringify(r)}`);
  r = await roda("table = { 7 }\nstring = 'oi'\nprint(table[1], string, ('é'):sub(1, 1))\nplot.pontos({ {1, 2} })");
  check("playground: variável com nome de biblioteca e letra cortada ao meio não tiram a saída", r.s === "ok" && r.figuras === 1 && r.texto.replace(/\s+/g, " ") === "7 oi �", JSON.stringify(r));
  // um código colado de outra pessoa não alcança a página nem a rede
  r = await roda("print(package, debug, io.open, os.execute)\nprint(pcall(require, 'js'))");
  check("playground: o programa não sai da VM", /nil\s+nil\s+nil\s+nil/.test(r.texto) && /false/.test(r.texto) && /não existe a biblioteca js/.test(r.texto), r.texto);

  // o que a pessoa mudou fica enquanto a página está aberta; Voltar ao original desfaz; e nada vai para o aparelho
  await go("/lua/playground?exemplo=quimica/gases-ideais", 300); await rodou();
  const guardado = await ev(`JSON.stringify(Object.keys(localStorage).sort())`);
  await setCode("print('meu')"); await sleep(80);
  await escolhe("estatica/momento"); await sleep(900);
  check("playground: trocar de exemplo muda o endereço", (await ev("location.search")) === "?exemplo=estatica/momento", await ev("location.search"));
  await escolhe("quimica/gases-ideais"); await sleep(900); r = await estado();
  check("playground: voltar ao exemplo traz o que a pessoa tinha escrito", r.codigo === "print('meu')" && r.texto === "meu", JSON.stringify(r));
  await tap(`(b)=>b.getAttribute("aria-label")==="Voltar ao código original"`); await sleep(900); r = await estado();
  check("playground: Voltar ao original desfaz tudo", r.codigo === exemplos["quimica/gases-ideais"].codigo && r.figuras === 1, r.codigo.slice(0, 60));
  await setCode("print('some')"); await sleep(100);
  check("playground: nada fica salvo no aparelho", (await ev(`JSON.stringify(Object.keys(localStorage).sort())`)) === guardado, await ev(`JSON.stringify(Object.keys(localStorage))`));
  await go("/lua/playground?exemplo=quimica/gases-ideais", 300); r = await rodou();
  check("playground: recarregar volta ao programa original", r.codigo === exemplos["quimica/gases-ideais"].codigo);

  // o bloco das bibliotecas, dobrado, e a lista do que cada uma tem
  const dobrado = await ev(`!/require "ect/.test(document.querySelector("main").innerText)`);
  await tapText("8 bibliotecas já carregadas"); await sleep(200);
  check("playground: as 8 linhas de require vêm dobradas e abrem com um toque", dobrado === true && ((await ev(`document.querySelector("main").innerText`)).match(/require "ect\.\w+"/g) ?? []).length === 8);
  await tapText("estatica", "#bibliotecas button"); await sleep(250);
  const bib = await ev(`(()=>{const d=document.querySelector("[data-biblioteca]");return {nome:d?.dataset.biblioteca,itens:d?.querySelectorAll("li").length,viga:/estatica\\.viga\\{/.test(d?.innerText||"")}})()`);
  check("playground: a biblioteca aberta lista as funções com uma chamada pronta", bib.nome === "estatica" && bib.itens === 13 && bib.viga, JSON.stringify(bib));
  await shot("playground-biblioteca");
  await tap(`(b)=>b.getAttribute("aria-label")==="Usar estatica.modulo"`); await sleep(300);
  r = await roda();
  check("playground: Usar põe a linha no programa, e ela roda", r.codigo.trimEnd().endsWith("print(estatica.modulo(estatica.vetor(3, 4)))") && /(^|\n)5$/.test(r.texto.trimEnd()), r.codigo.slice(-60) + " | " + r.texto);
  await tapText("Ver o código", "[data-biblioteca] button"); await sleep(250);
  check("playground: o código da biblioteca está ali para ler", /function estatica\.viga\(op\)/.test(await ev(`document.querySelector("[data-biblioteca] pre")?.innerText`)));

  // animação: anda sozinha, para no fim e responde ao controle
  await go("/lua/playground?exemplo=deep-learning/ativacao-perda-backprop", 300); await rodou();
  const quadroDe = () => ev(`document.querySelector("[data-quadro]")?.innerText`);
  const q1 = await quadroDe(); await sleep(700); const q2 = await quadroDe();
  check("playground: a animação anda sozinha", /^\d+\/60$/.test(q1) && parseInt(q2) > parseInt(q1), `${q1} ${q2}`);
  check("playground: e para no último quadro", (await waitFor(`document.querySelector("[data-quadro]")?.innerText==="60/60"&&!!document.querySelector('[aria-label="Animar"]')`, 9000)) === true, await quadroDe());
  await tap(`(b)=>b.getAttribute("aria-label")==="Animar"`); await sleep(500); await tap(`(b)=>b.getAttribute("aria-label")==="Pausar"`); await sleep(150);
  const p1 = await quadroDe(); await sleep(500);
  check("playground: Animar recomeça, e Pausar segura", parseInt(p1) < 40 && p1 === (await quadroDe()), p1);
  // Ctrl+Enter, para quem tem teclado
  const v1 = (await estado()).vez;
  await ev(`document.querySelector("textarea").focus()`);
  await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, modifiers: 2 }); await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, modifiers: 2 });
  r = await rodou(v1, 5000);
  check("playground: Ctrl+Enter roda, sem pôr linha no código", r.vez > v1 && r.codigo === exemplos["deep-learning/ativacao-perda-backprop"].codigo, `${v1} ${r.vez}`);
  check("playground: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || "));
}

// ---------- 4) simulações de seção plana: números conferidos contra cálculo independente (Python/Green) ----------
if (only("sims")) {
  const panel = "[role=tabpanel][data-state=active]";
  const readout = (label) => ev(`(()=>{const d=[...document.querySelectorAll("${panel} dl > div")].find(x=>x.querySelector("dt")?.innerText.trim()===${JSON.stringify(label.replace(/([A-Za-zĪΣθ])_/g, "$1"))});return d?d.querySelector("dd").innerText.replace(/\\u00a0/g," ").trim():null})()`);
  const keyCode = { PageUp: 33, PageDown: 34, ArrowLeft: 37, ArrowRight: 39 };
  // teclado no thumb do slider (PageUp = +10 passos, ArrowRight = +1): é o que o Radix trata de verdade
  const pressKeys = async (idx, keys) => {
    await ev(`document.querySelectorAll("${panel} [role=slider]")[${idx}]?.focus()`);
    for (const k of keys) {
      await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: k, code: k, windowsVirtualKeyCode: keyCode[k] });
      await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: k, code: k, windowsVirtualKeyCode: keyCode[k] });
    }
    await sleep(200);
  };
  const num = (s) => parseFloat(String(s ?? "").replace(/\./g, "").replace(",", ".").replace("−", "-"));
  const openSim = async (t) => { await go("/" + t); await tapText("Simular"); await sleep(1200); };
  // nenhum valor do quadro de leituras pode quebrar em duas linhas (ex.: "2.250" em cima e "cm⁴" embaixo).
  // Mede as linhas do TEXTO (Range), não a altura do <dd>: o dd estica quando o rótulo ao lado quebra.
  const noWrap = async (nome) => {
    const w = await ev(`[...document.querySelectorAll("${panel} dl dd")].filter(d=>{const r=document.createRange();r.selectNodeContents(d);const t=[...r.getClientRects()].map(x=>x.top);return t.length>1&&Math.max(...t)-Math.min(...t)>6}).map(d=>d.innerText.replace(/\\u00a0/g," ").trim())`);
    check(`sim ${nome}: nenhum valor do quadro quebra em duas linhas`, Array.isArray(w) && w.length === 0, JSON.stringify(w));
  };

  // os rótulos (dt) também: "n(e⁻) = Q / F" em meia largura quebrava em duas linhas e só o olho via
  const noWrapLabels = async (nome) => {
    const w = await ev(`[...document.querySelectorAll("${panel} dl dt")].filter(d=>{const r=document.createRange();r.selectNodeContents(d);const t=[...r.getClientRects()].map(x=>x.top);return t.length>1&&Math.max(...t)-Math.min(...t)>6}).map(d=>d.innerText.trim())`);
    check(`sim ${nome}: nenhum rótulo do quadro quebra em duas linhas`, Array.isArray(w) && w.length === 0, JSON.stringify(w));
  };

  // centroide: placa 40×30 com furo r=5 em (30; 15) → x_C = 19,30 cm (exemplo resolvido)
  { const e0 = errCount(); await openSim("estatica/centroide");
    await noWrap("centroide");
    const xc = await readout("x_C"), yc = await readout("y_C");
    check("sim centroide: x_C = 19,3 cm (placa furada)", /^19,3\b/.test(xc), xc);
    check("sim centroide: y_C = 15 cm", /^15\b/.test(yc), yc);
    check("sim centroide: resíduo Σ A·(x − x_C) = 0", (await readout("Σ A·(x − x_C)")) === "0");
    await shot("sim-centroide");
    await tapText("Reforço"); await sleep(300);
    check("sim centroide: com reforço o centroide passa para o outro lado (x_C > 20)", num(await readout("x_C")) > 20.5, await readout("x_C"));
    check("sim centroide: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }

  // faixas: y = x², N = 4 → A +3,13 %, x_C/b = 0,7273, y_C/h = 0,2912; N = 8 → erro ÷ 4; meio-seno → subestima
  { const e0 = errCount(); await openSim("estatica/centroide-integracao");
    await noWrap("faixas");
    check("sim faixas: n = 2, N = 4 → erro em A ≈ +3,13 %", /^\+3,1[23] %$/.test(await readout("erro em A")), await readout("erro em A"));
    check("sim faixas: x_C/b soma = 0,7273 e y_C/h soma = 0,2912", (await readout("x_C/b soma")) === "0,7273" && (await readout("y_C/h soma")) === "0,2912", `${await readout("x_C/b soma")} ${await readout("y_C/h soma")}`);
    await shot("sim-faixas");
    await pressKeys(1, ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight"]);
    check("sim faixas: N = 8 → erro em A ≈ +0,78 % (cai 4×)", /^\+0,78\d? %$/.test(await readout("erro em A")), await readout("erro em A"));
    await tapText("sen(πx/b)"); await sleep(300);
    check("sim faixas: meio-seno (côncava) → a soma subestima a área", /^−/.test((await readout("erro em A")) ?? ""), await readout("erro em A"));
    check("sim faixas: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }

  // perfil I: mesas 100×10 e alma 10×80 mm → Ī_x = 449,33 cm⁴; 1,93× o retângulo de mesma área e altura
  { const e0 = errCount(); await openSim("estatica/momento-inercia");
    await noWrap("perfil I");
    check("sim perfil I: Ī_x = 449,3 cm⁴", /^449,3 cm⁴/.test(await readout("Ī_x")), await readout("Ī_x"));
    check("sim perfil I: 1,93× o retângulo equivalente", /^1,92\d* ?×/.test(await readout("Ī_x / Ī_retângulo")), await readout("Ī_x / Ī_retângulo"));
    check("sim perfil I: Ī_y = 167,3 cm⁴", /^167,3 cm⁴/.test(await readout("Ī_y")), await readout("Ī_y"));
    await shot("sim-perfil");
    await pressKeys(3, ["PageUp"]); // t_w: 10 → 20 mm
    check("sim perfil I: alma 20 mm → Ī_x = 492 cm⁴ (+9,5 %)", /^492 cm⁴/.test(await readout("Ī_x")), await readout("Ī_x"));
    check("sim perfil I: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }

  // cantoneira 10×10×2: Ī_x = Ī_y = 314,22; Ī_xy = −177,78; I_máx = 492 a 45°; em θ = 45° I_uv = 0
  { const e0 = errCount(); await openSim("estatica/produto-inercia");
    await noWrap("Mohr");
    check("sim Mohr: Ī_x = 314,2 cm⁴", /^314,2 cm⁴/.test(await readout("Ī_x")), await readout("Ī_x"));
    check("sim Mohr: Ī_xy = −177,8 cm⁴", /^[-−]177,8 cm⁴/.test(await readout("Ī_xy")), await readout("Ī_xy"));
    check("sim Mohr: I_máx = 492 cm⁴ e I_mín = 136,4 cm⁴", /^492 cm⁴/.test(await readout("I_máx (I₁)")) && /^136,4 cm⁴/.test(await readout("I_mín (I₂)")), `${await readout("I_máx (I₁)")} ${await readout("I_mín (I₂)")}`);
    check("sim Mohr: θp = 45°", (await readout("θp (eixo de I_máx)")) === "45°", await readout("θp (eixo de I_máx)"));
    await shot("sim-mohr-0");
    await pressKeys(3, ["PageUp", "PageUp", "PageUp", "PageUp", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight"]); // θ: 0 → 45°
    check("sim Mohr: θ = 45° → I_uv = 0 e I_u = I_máx = 492 cm⁴", (await readout("I_uv")) === "0 cm⁴" && /^492 cm⁴/.test(await readout("I_u")), `${await readout("I_uv")} ${await readout("I_u")}`);
    check("sim Mohr: I_u + I_v = I_x + I_y em qualquer θ", (await readout("I_u + I_v")) === (await readout("I_x + I_y")), `${await readout("I_u + I_v")} vs ${await readout("I_x + I_y")}`);
    await shot("sim-mohr-45");
    check("sim Mohr: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }

  // Expressão Gráfica: vistas nos dois diedros, perspectivas medidas no papel e áreas de hachura (valores feitos à mão)
  { const e0 = errCount(); await openSim("expressao-grafica/vistas-ortograficas");
    await noWrap("vistas"); await noWrapLabels("vistas");
    const yv = (n) => ev(`document.querySelector('${panel} [data-vista="${n}"]')?.getBoundingClientRect().top`);
    check("sim vistas: canto recortado tem 2 tracejadas, as da lateral esquerda", (await readout("tracejadas")) === "2" && (await ev(`document.querySelectorAll('${panel} [data-vista="lateral"] line[stroke-dasharray]').length`)) === 2);
    check("sim vistas: no 1º diedro a superior fica abaixo da frontal", (await yv("superior")) > (await yv("frontal")));
    await shot("sim-vistas-1");
    await tapText("3º diedro"); await sleep(300);
    check("sim vistas: no 3º diedro a superior sobe, a lateral vira a direita e não sobra tracejada", (await yv("superior")) < (await yv("frontal")) && (await readout("tracejadas")) === "0" && (await ev(`document.querySelector("${panel}").innerText.includes("lateral direita") || [...document.querySelectorAll("${panel} svg text")].some(t=>t.textContent==="lateral direita")`)));
    await tapText("furo quadrado"); await sleep(300);
    check("sim vistas: o furo dá 2 tracejadas na frontal e 2 na lateral", (await readout("tracejadas")) === "4", await readout("tracejadas"));
    check("sim vistas: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }
  { const e0 = errCount(); await openSim("expressao-grafica/perspectivas");
    await noWrap("perspectivas"); await noWrapLabels("perspectivas");
    check("sim perspectivas: no desenho isométrico a diagonal de 72,11 mm mede 87,18 no papel", (await readout("diag. real")) === "72,11 mm" && (await readout("diag. papel")) === "87,18 mm", `${await readout("diag. real")} ${await readout("diag. papel")}`);
    await tapText("projeção isométrica"); await sleep(300);
    check("sim perspectivas: na projeção o eixo maior do furo é o diâmetro real (24)", /^24 × 13,9$/.test(await readout("furo Ø24")), await readout("furo Ø24"));
    await tapText("cavaleira"); await sleep(300);
    check("sim perspectivas: na cavaleira a diagonal da frente sai real e o furo é círculo", (await readout("diag. papel")) === "72,11 mm" && (await readout("furo Ø24")) === "círculo", `${await readout("diag. papel")} ${await readout("furo Ø24")}`);
    await shot("sim-perspectivas");
    check("sim perspectivas: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }
  { const e0 = errCount(); await openSim("expressao-grafica/cortes-e-secoes");
    await noWrap("cortes"); await noWrapLabels("cortes");
    check("sim cortes: sem corte não há hachura na vista", (await readout("vista")) === "nenhuma", await readout("vista"));
    await tapText("meio corte"); await sleep(300);
    check("sim cortes: meio corte da bucha tem 1.375 mm² (exercício ex-cor-11)", (await readout("vista")) === "1.375 mm²", await readout("vista"));
    await shot("sim-cortes");
    await tapText("polia com nervuras"); await tapText("corte total"); await sleep(300);
    check("sim cortes: no corte total da polia as nervuras ficam fora da hachura (1.680 mm²)", (await readout("vista")) === "1.680 mm²", await readout("vista"));
    check("sim cortes: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }

  // Deep Learning e Redes II: contagens de correções feitas à mão, 10 passos de descida e o exemplo de Dijkstra e do BGP
  { const e0 = errCount(); await openSim("deep-learning/perceptron-e-mlp");
    await tapText("treinar do zero"); await sleep(300);
    check("sim perceptron: AND aprendido em 11 correções", (await readout("acertos")) === "4 de 4" && (await readout("correções")) === "11", `${await readout("acertos")} ${await readout("correções")}`);
    await shot("sim-perceptron");
    await tapText("XOR"); await tapText("treinar do zero"); await sleep(300);
    check("sim perceptron: XOR não converge com uma reta", (await readout("acertos")) !== "4 de 4" && (await ev(`/nenhuma reta separa/.test(document.querySelector("${panel}").innerText)`)), await readout("acertos"));
    await tapText("com camada oculta"); await sleep(300);
    check("sim perceptron: com camada oculta o XOR sai certo", (await readout("acertos")) === "4 de 4", await readout("acertos"));
    await noWrap("perceptron");
    check("sim perceptron: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }
  { const e0 = errCount(); await openSim("deep-learning/ativacao-perda-backprop");
    await tapText("10 passos"); await sleep(300);
    const mse = num(await readout("saída ŷ"));
    await tapText("entropia cruzada"); await tapText("10 passos"); await sleep(300);
    const ce = num(await readout("saída ŷ"));
    check("sim treino: em 10 passos a MSE quase não sai do lugar e a entropia cruzada passa de 0,9", mse < 0.05 && ce > 0.9, `${mse} ${ce}`);
    await noWrap("treino"); await noWrapLabels("treino"); await shot("sim-treino");
    check("sim treino: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }
  { const e0 = errCount(); await openSim("redes-2/roteamento-interior");
    for (let i = 0; i < 4; i++) await tapText("próximo passo");
    await sleep(300);
    check("sim Dijkstra: R1–R3–R4–R2–R5 com custo 4; o RIP faz 2 saltos", (await readout("OSPF até R5")) === "custo 4" && (await readout("RIP até R5")) === "2 saltos", `${await readout("OSPF até R5")} ${await readout("RIP até R5")}`);
    await shot("sim-dijkstra");
    await tap(`(b)=>(b.getAttribute("aria-label")||"").startsWith("Enlace R3–R4")`, `${panel} svg [role=button]`); await sleep(200);
    await tapText("derrubar R3–R4"); for (let i = 0; i < 4; i++) await tapText("próximo passo");
    await sleep(300);
    check("sim Dijkstra: sem R3–R4 o custo vai a 11 (exercício ex-igp-8)", (await readout("OSPF até R5")) === "custo 11", await readout("OSPF até R5"));
    await noWrap("Dijkstra");
    check("sim Dijkstra: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }
  { const e0 = errCount(); await openSim("redes-2/roteamento-exterior");
    const decide = () => ev(`document.querySelector("${panel} tr[data-decide]")?.dataset.decide + ":" + [...document.querySelectorAll("${panel} th")].find(t=>/✓/.test(t.innerText))?.innerText.trim()[0]`);
    check("sim BGP: no exemplo ganha C, pelo LOCAL_PREF", (await decide()) === "LOCAL_PREF:C", await decide());
    await tapText("LOCAL_PREF 100 em todas"); await sleep(300);
    check("sim BGP: com LOCAL_PREF igual ganha B, pelo AS_PATH", (await decide()) === "AS_PATH:B", await decide());
    await shot("sim-bgp");
    check("sim BGP: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }

  // equilíbrio: N₂O₄ ⇌ 2 NO₂ (V = 10 L, Kc = 4,6e-3): comprimir à metade → Q = 2K → ← reagentes; aquecer → K ×23,5 → → produtos
  // (valores conferidos em Python, resolvendo Kc = [NO₂]²/[N₂O₄] por bisseção, sem passar pelo motor do site)
  { const e0 = errCount(); await openSim("quimica/equilibrio-quimico");
    await noWrap("equilíbrio");
    await tapText("N₂O₄ ⇌ 2 NO₂"); await sleep(300); await shot("sim-equilibrio-0");
    const tx = () => ev(`document.querySelector("${panel}").innerText`);
    const t0 = await tx();
    check("sim equilíbrio: N₂O₄ parte do equilíbrio ([N₂O₄] = 0,0898 e [NO₂] = 0,0203 mol/L)", /N₂O₄\(g\)\s*0,0898 mol\/L/.test(t0) && /NO₂\(g\)\s*0,0203 mol\/L/.test(t0), t0.slice(0, 200));
    check("sim equilíbrio: K = 0,0046 e Q = K", (await readout("K")) === "0,0046" && (await readout("Q")) === "0,0046", `${await readout("K")} ${await readout("Q")}`);
    await tapText("V ÷ 2"); await sleep(300);
    check("sim equilíbrio: depois da perturbação Q e Q/K ficam ocultos até o palpite", (await readout("Q")) === "?" && (await readout("Q / K")) === "?");
    await tapText("← reagentes"); await sleep(1000);
    const t1 = await tx();
    check("sim equilíbrio: comprimir → Q = 0,0092 > K = 0,0046 → ← reagentes (acertou)", /Acertou/.test(t1) && /Q = 0,0092 > K = 0,0046/.test(t1), t1.slice(0, 400));
    check("sim equilíbrio: reequilibra em V = 5 L com [N₂O₄] = 0,1854 e [NO₂] = 0,0292 mol/L", /N₂O₄\(g\)\s*0,1854 mol\/L/.test(t1) && /NO₂\(g\)\s*0,0292 mol\/L/.test(t1), t1.slice(0, 200));
    check("sim equilíbrio: depois de reagir, Q/K = 1", (await readout("Q / K")) === "1", await readout("Q / K"));
    await shot("sim-equilibrio");
    await tapText("T + 50 K"); await sleep(300); await tapText("→ produtos"); await sleep(1000);
    const t2 = await tx();
    check("sim equilíbrio: aquecer (ΔH > 0) → K sobe para 0,1083 e a reação vai para os produtos (acertou)", /Acertou/.test(t2) && /Q = 0,0046 < K = 0,1083/.test(t2), t2.slice(0, 400));
    await tapText("H₂ + I₂ ⇌ 2 HI"); await sleep(300); await tapText("V ÷ 2"); await sleep(300); await tapText("nenhum"); await sleep(800);
    const t3 = await tx();
    check("sim equilíbrio: Δn = 0 → comprimir não desloca (Q = K = 50,5)", /Acertou/.test(t3) && /Q = 50,5 = K = 50,5/.test(t3), t3.slice(0, 300));
    await tapText("N₂ + 3 H₂ ⇌ 2 NH₃"); await sleep(300); await tapText("+ H₂"); await sleep(300); await tapText("← reagentes"); await sleep(800);
    const t4 = await tx();
    check("sim equilíbrio: errar o palpite é dito (NH₃ + H₂: Q = K/1,5³ = 0,1481 < K = 0,5 → → produtos)", /Não: você previu/.test(t4) && /Q = 0,1481 < K = 0,5/.test(t4), t4.slice(0, 300));
    await shot("sim-equilibrio-errou");
    check("sim equilíbrio: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }

  // orbital molecular: O₂ → ordem 2 e 2 desemparelhados (paramagnética); B₂ só é paramagnético com a mistura s-p
  { const e0 = errCount(); await openSim("quimica/orbital-molecular");
    const tx = () => ev(`document.querySelector("${panel}").innerText`);
    const tapExact = (txt) => tap(`(b)=>b.innerText.trim()===${JSON.stringify(txt)} && b.offsetParent`, "button");
    check("sim OM: antes do palpite não há diagrama", !(await readout("ordem de ligação")));
    await tapExact("paramagnética"); await sleep(300);
    let t = await tx();
    check("sim OM: O₂ é paramagnética (acertou): 2 desemparelhados", /Acertou/.test(t) && /O₂ tem 2 elétrons desemparelhados/.test(t), t.slice(0, 300));
    check("sim OM: O₂ → 8 ligantes, 4 antiligantes, ordem 2", (await readout("e⁻ ligantes")) === "8" && (await readout("e⁻ antiligantes")) === "4" && (await readout("ordem de ligação")) === "2" && (await readout("desemparelhados")) === "2", `${await readout("ordem de ligação")} ${await readout("desemparelhados")}`);
    await noWrap("OM"); await noWrapLabels("OM");
    await shot("sim-om");
    await tapExact("B₂"); await sleep(250);
    await tapExact("diamagnética"); await sleep(300);
    t = await tx();
    check("sim OM: B₂, palpite errado é dito: 2 desemparelhados com mistura s-p, ordem 1", /Não: você previu diamagnética/.test(t) && (await readout("desemparelhados")) === "2" && (await readout("ordem de ligação")) === "1", t.slice(0, 300));
    await tapText("testar sem a mistura"); await sleep(300);
    t = await tx();
    check("sim OM: B₂ sem mistura s-p → 0 desemparelhados, mesma ordem 1, e o aviso de comparação", (await readout("desemparelhados")) === "0" && (await readout("ordem de ligação")) === "1" && /só a ordem com mistura s-p explica/.test(t), `${await readout("desemparelhados")}`);
    await tapExact("O₂²⁻"); await sleep(250); await tapExact("diamagnética"); await sleep(300);
    check("sim OM: O₂²⁻ (peróxido) → ordem 1, diamagnética (acertou)", /Acertou/.test(await tx()) && (await readout("ordem de ligação")) === "1" && (await readout("desemparelhados")) === "0");
    check("sim OM: sem rolagem horizontal e sem erro de runtime", (await ev("document.documentElement.scrollWidth")) <= VW && errCount() === e0, errors.slice(e0).join(" || ")); }

  // célula unitária: Cu (CFC, a = 361,49 pm) → 4 átomos, coordenação 12, 74,05 %, ρ ≈ 8,935 g/cm³; Fe (CCC) → 2, 8, r = 124,1 pm; Po (CS) → 1, 6, 52,36 %
  // pressão de vapor: água a 34 kPa → 71,33 °C; 2 atm → 120,8 °C; etanol a 1 atm → 78,4 °C (Python, Clausius-Clapeyron)
  { const e0 = errCount(); await openSim("quimica/solidos-liquidos");
    const tx = () => ev(`document.querySelector("${panel}").innerText`);
    const tapExact = (txt) => tap(`(b)=>b.innerText.trim()===${JSON.stringify(txt)} && b.offsetParent`, "button");
    const setSelect = (aria, v) => ev(`(()=>{const s=document.querySelector('select[aria-label="${aria}"]');if(!s)return false;Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value").set.call(s,${JSON.stringify(v)});s.dispatchEvent(new Event("change",{bubbles:true}));return true})()`);
    await tapExact("4"); await sleep(300);
    let t = await tx();
    check("sim célula: Cu, 4 átomos por célula (acertou) com a conta 8 × ⅛ + 6 × ½", /Acertou/.test(t) && t.includes("8 vértices × ⅛ + 6 faces × ½ = 4 átomos"), t.slice(0, 300));
    check("sim célula: Cu → coordenação 12, empacotamento 74,05 %, ρ ≈ 8,93 g/cm³", (await readout("coordenação")) === "12" && (await readout("empacotamento")) === "74,05 %" && /^8,93\d g\/cm³$/.test((await readout("ρ calc.")) ?? ""), `${await readout("empacotamento")} ${await readout("ρ calc.")}`);
    await noWrap("célula"); await noWrapLabels("célula");
    await shot("sim-celula");
    await setSelect("metal", "Fe"); await sleep(250);
    await tapExact("1"); await sleep(300);
    t = await tx();
    check("sim célula: Fe (CCC), palpite 1 errado é dito; 2 átomos, coordenação 8, r = 124,1 pm, 68,02 %", /Não: você marcou 1/.test(t) && (await readout("átomos/célula")) === "2" && (await readout("coordenação")) === "8" && (await readout("raio r")) === "124,1 pm" && (await readout("empacotamento")) === "68,02 %", `${await readout("raio r")} ${await readout("empacotamento")}`);
    await setSelect("metal", "Po"); await sleep(250); await tapExact("1"); await sleep(300);
    check("sim célula: Po (CS) → 1 átomo, coordenação 6, 52,36 %", (await readout("átomos/célula")) === "1" && (await readout("coordenação")) === "6" && (await readout("empacotamento")) === "52,36 %", await readout("empacotamento"));
    await tapText("abaixo de 100 °C"); await sleep(300);
    t = await tx();
    check("sim vapor: Everest → abaixo de 100 °C (acertou), cerca de 71,33 °C", /Acertou/.test(t) && /cerca de 71,33 °C/.test(t), t.slice(-500));
    check("sim vapor: 34 kPa → T de ebulição 71,33 °C", (await readout("T de ebulição")) === "71,33 °C", await readout("T de ebulição"));
    await tapText("panela de pressão"); await sleep(250);
    check("sim vapor: panela (2 atm) → 120,8 °C", (await readout("T de ebulição")) === "120,8 °C", await readout("T de ebulição"));
    await tapText("nível do mar"); await sleep(250);
    check("sim vapor: nível do mar → 100 °C", (await readout("T de ebulição")) === "100 °C", await readout("T de ebulição"));
    await tapExact("etanol"); await sleep(250);
    check("sim vapor: etanol a 1 atm → 78,4 °C", (await readout("T de ebulição")) === "78,4 °C", await readout("T de ebulição"));
    await shot("sim-vapor");
    check("sim célula/vapor: sem rolagem horizontal e sem erro de runtime", (await ev("document.documentElement.scrollWidth")) <= VW && errCount() === e0, errors.slice(e0).join(" || ")); }

  // ---------- química U3: ácido-base, redox, pilha e eletrólise ----------
  // ácido acético (Ka = 1,8e-5): 0,10 mol/L → pH 2,875 e 1,333 % ionizado; 0,010 → pH 3,382; 0,0010 → pH 3,901, 12,55 % e a aproximação falha (13,42 % > 5 %)
  // (valores conferidos em Python resolvendo x² + Ka·x − Ka·C₀ = 0, sem passar pelo motor do site)
  { const e0 = errCount(); await openSim("quimica/equilibrio-acido-base");
    await noWrap("pH"); await noWrapLabels("pH");
    const tx = () => ev(`document.querySelector("${panel}").innerText`);
    check("sim pH: acético 0,10 mol/L → pH 2,875 e [H⁺] = 1,33 × 10⁻³ mol/L", (await readout("pH")) === "2,875" && (await readout("[H⁺]")) === "1,33 × 10⁻³", `${await readout("pH")} ${await readout("[H⁺]")}`);
    check("sim pH: 1,333 % ionizado; a aproximação √(Ka·C₀) dá 1,342 % (< 5 %) e o aviso diz que vale", /1,333 %/.test(await tx()) && (await readout("x/C₀ aprox.")) === "1,342 %" && /ela vale/.test(await tx()), (await readout("x/C₀ aprox.")) ?? "");
    await shot("sim-ph-0");
    await tapText("diluir 10×"); await sleep(300);
    check("sim pH: diluir 10× → pH 3,382 (sobe 0,51, e não 1: ácido fraco)", (await readout("pH")) === "3,382", await readout("pH"));
    await tapText("diluir 10×"); await sleep(300);
    const t1 = await tx();
    check("sim pH: 0,0010 mol/L → pH 3,901 e 12,55 % ionizado", (await readout("pH")) === "3,901" && /12,55 %/.test(t1), await readout("pH"));
    check("sim pH: a 0,0010 mol/L a aproximação dá 13,42 % (> 5 %) e o aviso diz que falha", (await readout("x/C₀ aprox.")) === "13,42 %" && /ela falha/.test(t1), t1.slice(-300));
    await shot("sim-ph-fraco");
    await tapText("HCl (forte)"); await sleep(300);
    check("sim pH: HCl forte a 0,0010 mol/L → pH 3 e 100 % ionizado", (await readout("pH")) === "3" && /100 %/.test(await tx()), await readout("pH"));
    await tapText("NaOH (forte)"); await sleep(300);
    check("sim pH: NaOH 0,0010 mol/L → pOH 3 e pH 11", (await readout("pOH")) === "3" && (await readout("pH")) === "11", `${await readout("pOH")} ${await readout("pH")}`);
    check("sim pH: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }

  // redox: as equações saem passo a passo, com palpite do agente oxidante antes
  { const e0 = errCount(); await openSim("quimica/eletroquimica-1");
    const tx = () => ev(`document.querySelector("${panel}").innerText`);
    const tapExact = (txt) => tap(`(b)=>b.innerText.trim()===${JSON.stringify(txt)} && b.offsetParent`, "button");
    const passos = async (n) => { for (let i = 0; i < n; i++) { await tapText("próximo passo"); await sleep(120); } await sleep(200); };
    let t = await tx();
    check("sim redox: antes do palpite os passos ficam fechados", /Preveja:/.test(t) && !/Semirreação 1/.test(t));
    await tapExact("NO₃⁻"); await sleep(250);
    t = await tx();
    check("sim redox: Cu + NO₃⁻ → o agente oxidante é o NO₃⁻ (acertou)", /Acertou/.test(t) && /O agente oxidante é NO₃⁻/.test(t), t.slice(0, 400));
    await passos(4); t = await tx();
    check("sim redox: Cu + NO₃⁻ (ácido) → Cu + 2 NO₃⁻ + 4 H⁺ → Cu²⁺ + 2 NO₂ + 2 H₂O", t.includes("Cu + 2 NO₃⁻ + 4 H⁺ → Cu²⁺ + 2 NO₂ + 2 H₂O"), t.slice(-400));
    check("sim redox: 2 e⁻ transferidos e a conferência fecha átomos e carga", /equação final:\s*2\./.test(t) && /Fecha: mesmos átomos/.test(t), t.slice(-300));
    await tapText("H₂O₂ + MnO₄⁻"); await sleep(300);
    await tapExact("H₂O₂"); await sleep(250);
    t = await tx();
    check("sim redox: palpite errado é dito e explicado (H₂O₂ + MnO₄⁻: o oxidante é o MnO₄⁻)", /Não: você marcou H₂O₂/.test(t) && /O agente oxidante é MnO₄⁻/.test(t), t.slice(0, 400));
    await passos(4); t = await tx();
    check("sim redox: H₂O₂ + MnO₄⁻ → 5 H₂O₂ + 2 MnO₄⁻ + 6 H⁺ → 5 O₂ + 2 Mn²⁺ + 8 H₂O (10 e⁻)", t.includes("5 H₂O₂ + 2 MnO₄⁻ + 6 H⁺ → 5 O₂ + 2 Mn²⁺ + 8 H₂O") && /equação final:\s*10\./.test(t), t.slice(-300));
    await tapText("CrO₄²⁻ + S²⁻"); await sleep(300);
    await tapExact("CrO₄²⁻"); await sleep(250);
    await passos(6); t = await tx();
    check("sim redox: meio básico CrO₄²⁻ + S²⁻ → 2 CrO₄²⁻ + 3 S²⁻ + 8 H₂O → 2 Cr(OH)₃ + 3 S + 10 OH⁻", t.includes("2 CrO₄²⁻ + 3 S²⁻ + 8 H₂O → 2 Cr(OH)₃ + 3 S + 10 OH⁻") && /Meio básico: some 10 OH⁻/.test(t), t.slice(-500));
    check("sim redox: a equação longa não gera rolagem horizontal", (await ev("document.documentElement.scrollWidth")) <= VW, String(await ev("document.documentElement.scrollWidth")));
    await shot("sim-redox-basico");
    check("sim redox: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }

  // série de atividade (2ª simulação de Eletroquímica 1)
  { const e0 = errCount(); await openSim("quimica/eletroquimica-1");
    const tx = () => ev(`document.querySelector("${panel}").innerText`);
    const tapExact = (txt) => tap(`(b)=>b.innerText.trim()===${JSON.stringify(txt)} && b.offsetParent`, "button");
    const setSelect = (aria, v) => ev(`(()=>{const s=document.querySelector('select[aria-label="${aria}"]');if(!s)return false;Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value").set.call(s,${JSON.stringify(v)});s.dispatchEvent(new Event("change",{bubbles:true}));return true})()`);
    await tapExact("reage"); await sleep(250);
    let t = await tx();
    check("sim série: Cu + Ag⁺ reage (acertou): Cu + 2 Ag⁺ → Cu²⁺ + 2 Ag", /Acertou/.test(t) && t.includes("Cu + 2 Ag⁺ → Cu²⁺ + 2 Ag"), t.slice(-400));
    await setSelect("solução", "Zn"); await sleep(250);
    check("sim série: trocar a solução apaga o palpite anterior", !/Acertou/.test(await tx()));
    await tapExact("reage"); await sleep(250);
    t = await tx();
    check("sim série: Cu + Zn²⁺ não reage (palpite errado dito): o Cu está abaixo do Zn", /Não: você previu/.test(t) && /Cu está abaixo de Zn na série/.test(t) && !t.includes("Cu + Zn²⁺ →"), t.slice(-400));
    await shot("sim-serie");
    await setSelect("metal sólido", "Fe"); await setSelect("solução", "H2"); await sleep(250);
    await tapExact("reage"); await sleep(250);
    t = await tx();
    check("sim série: Fe + ácido reage e libera H₂: Fe + 2 H⁺ → Fe²⁺ + H₂", /Acertou/.test(t) && t.includes("Fe + 2 H⁺ → Fe²⁺ + H₂"), t.slice(-300));
    await setSelect("metal sólido", "Au"); await sleep(250);
    await tapExact("não reage"); await sleep(250);
    t = await tx();
    check("sim série: Au + ácido não reage (acertou): o Au está abaixo do H₂", /Acertou/.test(t) && /Au está abaixo de H₂/.test(t), t.slice(-300));
    check("sim série: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }

  // pilha galvânica: Zn | Cu → ânodo Zn, E° = 1,1 V, n = 2, ΔG° = −212,3 kJ/mol, log K = 37,2; com [Cu²⁺] = 0,010 mol/L, Q = 100 e E = 1,041 V
  // Sn | Pb: E° = 0,01 V; [Sn²⁺] = 10 e [Pb²⁺] = 0,001 mol/L → Q = 10⁴ e E = −0,1083 V (os papéis se invertem)
  { const e0 = errCount(); await openSim("quimica/eletroquimica-2");
    const tx = () => ev(`document.querySelector("${panel}").innerText`);
    const tapExact = (txt) => tap(`(b)=>b.innerText.trim()===${JSON.stringify(txt)} && b.offsetParent`, "button");
    const setSelect = (aria, v) => ev(`(()=>{const s=document.querySelector('select[aria-label="${aria}"]');if(!s)return false;Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value").set.call(s,${JSON.stringify(v)});s.dispatchEvent(new Event("change",{bubbles:true}));return true})()`);
    check("sim pilha: antes do palpite não há diagrama nem leituras", !(await readout("E°")));
    await tapExact("ânodo: Zn"); await sleep(300);
    let t = await tx();
    check("sim pilha: Zn | Cu → o ânodo é o Zn, o de menor E°red (acertou)", /Acertou/.test(t) && /O ânodo é o Zn/.test(t), t.slice(0, 300));
    check("sim pilha: E° = 1,1 V, E = 1,1 V, n = 2, log K = 37,2", (await readout("E°")) === "1,1 V" && (await readout("E (Nernst)")) === "1,1 V" && (await readout("n (e⁻)")) === "2" && (await readout("log K")) === "37,2", `${await readout("E°")} ${await readout("E (Nernst)")} ${await readout("n (e⁻)")} ${await readout("log K")}`);
    check("sim pilha: ΔG° = −212,3 kJ/mol", /^[-−]212,3 kJ\/mol$/.test((await readout("ΔG°")) ?? ""), await readout("ΔG°"));
    check("sim pilha: Q = 1 em 1 mol/L", (await readout("Q")) === "1,0 × 10⁰", await readout("Q"));
    check("sim pilha: Zn(s) │ Zn²⁺(aq) ║ Cu²⁺(aq) │ Cu(s) e Zn + Cu²⁺ → Zn²⁺ + Cu", t.includes("Zn(s) │ Zn²⁺(aq) ║ Cu²⁺(aq) │ Cu(s)") && t.includes("Zn + Cu²⁺ → Zn²⁺ + Cu"), t.slice(0, 600));
    check("sim pilha: o desenho tem os dois eletrodos e o voltímetro", (await ev(`document.querySelectorAll("${panel} svg[role=img] rect").length`)) >= 4 && /Ânodo \(−\)/.test(t) && /Cátodo \(\+\)/.test(t));
    await shot("sim-pilha-0");
    await pressKeys(1, ["PageDown", "PageDown", "PageDown", "PageDown"]); // [Cu²⁺]: 1 → 0,01 mol/L
    check("sim pilha: [Cu²⁺] = 0,010 mol/L → Q = 100 e E = 1,041 V (< E°)", (await readout("Q")) === "1,0 × 10²" && (await readout("E (Nernst)")) === "1,041 V", `${await readout("Q")} ${await readout("E (Nernst)")}`);
    await shot("sim-pilha-nernst");
    await tapText("voltar a 1 mol/L"); await sleep(200);
    await setSelect("eletrodo 1", "Ag"); await setSelect("eletrodo 2", "Zn"); await sleep(250);
    await tapExact("ânodo: Ag"); await sleep(300);
    t = await tx();
    check("sim pilha: Ag | Zn, palpite errado (Ag) é dito: o ânodo é o Zn e E° = 1,56 V", /Não: você marcou Ag/.test(t) && /O ânodo é o Zn/.test(t) && (await readout("E°")) === "1,56 V" && t.includes("Zn + 2 Ag⁺ → Zn²⁺ + 2 Ag"), t.slice(0, 400));
    await setSelect("eletrodo 1", "Sn"); await setSelect("eletrodo 2", "Pb"); await sleep(250);
    await tapExact("ânodo: Sn"); await sleep(300);
    check("sim pilha: Sn | Pb → E° = 0,01 V", (await readout("E°")) === "0,01 V", await readout("E°"));
    await pressKeys(0, ["PageUp", "PageUp"]); // [Sn²⁺]: 1 → 10 mol/L
    await pressKeys(1, ["PageDown", "PageDown", "PageDown", "PageDown", "PageDown", "PageDown"]); // [Pb²⁺]: 1 → 0,001 mol/L
    t = await tx();
    check("sim pilha: Sn | Pb com Q = 10⁴ → E = −0,1083 V e o aviso de inversão", /^[-−]0,1083 V$/.test((await readout("E (Nernst)")) ?? "") && /E < 0: com estas concentrações/.test(t), `${await readout("E (Nernst)")} ${await readout("Q")}`);
    await noWrapLabels("pilha");
    check("sim pilha: nenhum valor do quadro quebra em duas linhas", (await ev(`[...document.querySelectorAll("${panel} dl dd")].filter(d=>{const r=document.createRange();r.selectNodeContents(d);const t=[...r.getClientRects()].map(x=>x.top);return t.length>1&&Math.max(...t)-Math.min(...t)>6}).length`)) === 0);
    check("sim pilha: sem rolagem horizontal", (await ev("document.documentElement.scrollWidth")) <= VW, String(await ev("document.documentElement.scrollWidth")));
    check("sim pilha: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }

  // eletrólise (2ª simulação de Eletroquímica 2): Cu, 20 A, 30 min → Q = 3,60e4 C, 0,3731 mol de e⁻, 0,1865 mol de Cu, 11,85 g; 25 min → 9,878 g (meta 10 g ± 2 %)
  { const e0 = errCount(); await openSim("quimica/eletroquimica-2");
    const tx = () => ev(`document.querySelector("${panel}").innerText`);
    const tapExact = (txt) => tap(`(b)=>b.innerText.trim()===${JSON.stringify(txt)} && b.offsetParent`, "button");
    const setSelect = (aria, v) => ev(`(()=>{const s=document.querySelector('select[aria-label="${aria}"]');if(!s)return false;Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value").set.call(s,${JSON.stringify(v)});s.dispatchEvent(new Event("change",{bubbles:true}));return true})()`);
    await noWrap("eletrólise"); await noWrapLabels("eletrólise");
    check("sim eletrólise: Cu, 20 A, 30 min → Q = 3,60 × 10⁴ C e n(e⁻) = 0,3731 mol", (await readout("carga Q")) === "3,60 × 10⁴ C" && (await readout("n(e⁻)")) === "0,3731 mol", `${await readout("carga Q")} ${await readout("n(e⁻)")}`);
    check("sim eletrólise: n(Cu) = 0,1865 mol e m = 11,85 g", (await readout("n(Cu)")) === "0,1865 mol" && (await readout("massa m")) === "11,85 g", `${await readout("n(Cu)")} ${await readout("massa m")}`);
    await tapExact("dobra"); await sleep(250);
    let t = await tx();
    check("sim eletrólise: dobrar a corrente dobra a massa (acertou): 40 A → 23,71 g", /Acertou/.test(t) && /com 40 A, m = 23,71 g/.test(t), t.slice(0, 500));
    await pressKeys(1, ["ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft"]); // 30 → 25 min
    check("sim eletrólise: 25 min → m = 9,878 g e a meta de 10 g é atingida (2 %)", (await readout("massa m")) === "9,878 g" && /Meta atingida/.test(await tx()), `${await readout("massa m")}`);
    await tapText("mostrar a conta"); await sleep(250);
    t = await tx();
    check("sim eletrólise: a conta dá t = 1.519 s = 25,31 min", /1\.519 s = 25,31 min/.test(t), t.slice(-300));
    await shot("sim-eletrolise");
    await setSelect("metal", "Al"); await sleep(250);
    check("sim eletrólise: Al (3 e⁻, 27 g/mol) deposita só 2,796 g com a mesma carga", (await readout("massa m")) === "2,796 g", await readout("massa m"));
    check("sim eletrólise: sem rolagem horizontal e sem erro de runtime", (await ev("document.documentElement.scrollWidth")) <= VW && errCount() === e0, errors.slice(e0).join(" || "));
  }

  // exercícios de química U3: o corretor aceita número negativo com vírgula e recusa o sinal trocado
  { const e0 = errCount(); await go("/quimica/eletroquimica-2"); await tapText("Exercícios"); await sleep(500);
    // acha cada exercício pelo enunciado, não pela posição: a ordem muda quando o banco cresce
    const exo = await ev(`(async()=>{const panel=[...document.querySelectorAll("[role=tabpanel]")].find(p=>!p.hidden && p.dataset.state==="active");const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set;
      const card=(t)=>[...panel.querySelectorAll("form")].map(f=>f.parentElement).find(c=>c.innerText.includes(t));
      const send=async(t,v)=>{const c=card(t);if(!c)return "sem card: "+t;const i=c.querySelector("input");set.call(i,v);i.dispatchEvent(new Event("input",{bubbles:true}));await new Promise(r=>setTimeout(r,150));i.form.requestSubmit();await new Promise(r=>setTimeout(r,250));return c.innerText;};
      return [await send("2 Fe³⁺ + Cu","-82,99"), await send("Ni + 2 Ag⁺","203,8")]})()`);
    const [a, b] = Array.isArray(exo) ? exo : ["", ""];
    check("exercício ΔG°: −82,99 (sinal e vírgula) é aceito e abre a resolução (−83,0 kJ/mol)", /ΔG° = −n F E° = −2 × 96 500 × 0,43/.test(a), a.slice(0, 300));
    check("exercício ΔG°: 203,8 (sinal trocado) dá 'Ainda não' e não entrega a resolução", /Ainda não/.test(b) && !/−203 808/.test(b), b.slice(0, 300));
    check("exercícios U3: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || ")); }

  // texto: fórmulas e mapa mental dos tópicos novos
  await go("/estatica/produto-inercia"); await shot("ler-produto-inercia");
  await go("/estatica/centroide"); await shot("ler-centroide");
}

// Todas as simulações, com todos os controles nos extremos, todos os botões e todas as listas: nenhum número cru (6,12e-15,
// NaN, 0.93), nenhum valor quebrado em duas linhas, nenhum texto cortado pela borda do desenho ou em cima de outro, nenhum
// erro. Simulação nova entra aqui sozinha.
if (only("varredura")) {
  const P = `document.querySelector("[role=tabpanel][data-state=active]")`;
  const OLHA = `(()=>{const p=${P};if(!p)return ["sem painel"];const a=[],vis=(e)=>e.getClientRects().length>0,t=p.innerText;
    for(const m of t.matchAll(/\\S*(?:\\d[eE][-+]?\\d+|NaN|undefined|Infinity)\\S*/g))a.push("número cru: "+m[0]);
    for(const m of t.matchAll(/(?<![\\d.])\\d+\\.(?:\\d{1,2}|\\d{4,})(?!\\d)/g))a.push("ponto no lugar da vírgula: "+m[0]);
    const linhas=(e)=>{const r=document.createRange();r.selectNodeContents(e);const y=[...r.getClientRects()].filter(x=>x.width>1).map(x=>x.top);return y.length?Math.max(...y)-Math.min(...y):0};
    for(const d of p.querySelectorAll("dl dd"))if(vis(d)&&linhas(d)>9)a.push("valor em duas linhas: "+d.previousElementSibling?.innerText+" "+d.innerText);
    for(const s of p.querySelectorAll("label span.font-mono"))if(vis(s)&&linhas(s)>9)a.push("controle em duas linhas: "+s.parentElement.innerText);
    for(const s of p.querySelectorAll("svg")){if(!vis(s)||s.closest("button,a"))continue;const b=s.getBoundingClientRect(),corta=getComputedStyle(s).overflow!=="visible";
      const ts=[...s.querySelectorAll("text")].filter(x=>vis(x)&&x.textContent.trim()).map(x=>[x.textContent.trim().slice(0,30),x.getBoundingClientRect()]);
      for(const [n,c] of ts)if(corta&&(c.left<b.left-1.5||c.right>b.right+1.5||c.top<b.top-3||c.bottom>b.bottom+3))a.push("texto cortado no desenho: "+n);
      ts.forEach(([n,c],i)=>{for(const [m,d] of ts.slice(i+1))if(n!==m&&Math.min(c.right,d.right)-Math.max(c.left,d.left)>3&&Math.min(c.bottom,d.bottom)-Math.max(c.top,d.top)>4)a.push("um texto sobre o outro: "+n+" × "+m)})}
    if(document.documentElement.scrollWidth>${VW}+1)a.push("passou da largura da tela");return a})()`;
  const TECLAS = { Home: 36, End: 35, PageDown: 34 };
  for (const s of conteudo) for (const t of s.topics) {
    const rota = `/${s.id}/${t.slug}`, e0 = errCount(), achados = new Map();
    await go(`${rota}#simular`, 1200);
    if (!(await waitFor(`[...document.querySelectorAll("main [role=tab]")].some(b=>b.innerText.trim()==="Simular")||null`, 1500))) continue;
    await waitFor(`${P}?.querySelector("svg")&&[...document.querySelectorAll("main [role=tab]")].find(b=>b.innerText.trim()==="Simular").dataset.state==="active"`, 8000);
    let n = 0;
    const olha = async (como) => { n++; for (const a of (await ev(OLHA)) ?? ["a página não respondeu"]) if (!achados.has(a)) achados.set(a, como); };
    const extremos = async (quando) => {
      const qtd = await ev(`${P}.querySelectorAll("[role=slider]").length`);
      for (let i = 0; i < qtd; i++) for (const k of ["Home", "End", "PageDown", "PageDown"]) {
        await ev(`(${P}.querySelectorAll("[role=slider]")[${i}]?.focus(),true)`);
        for (const type of ["keyDown", "keyUp"]) await cdp("Input.dispatchKeyEvent", { type, key: k, code: k, windowsVirtualKeyCode: TECLAS[k] });
        await sleep(50); await olha(`${quando}, controle ${i + 1}, ${k}`);
      }
    };
    await olha("ao abrir"); await extremos("no começo");
    const botoes = Math.min(60, await ev(`${P}.querySelectorAll("button").length`));
    for (let i = 0; i < botoes; i++) {
      const nome = await ev(`(()=>{const b=${P}.querySelectorAll("button")[${i}];if(!b||b.disabled||/Próxima etapa|Rascunho|Zerar/.test(b.innerText))return null;b.click();return b.innerText.trim().slice(0,30)||"sem nome"})()`);
      if (nome) { await sleep(120); await olha(`botão ${nome}`); }
    }
    const listas = await ev(`[...${P}.querySelectorAll("select")].map(x=>x.options.length)`);
    for (const [i, ops] of listas.entries()) for (let j = 0; j < ops; j++) {
      await ev(`(()=>{const x=${P}.querySelectorAll("select")[${i}];if(!x)return;Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value").set.call(x,x.options[${j}].value);x.dispatchEvent(new Event("change",{bubbles:true}))})()`);
      await sleep(90); await olha(`lista ${i + 1}, opção ${j + 1}`);
    }
    await extremos("depois dos botões");
    check(`varredura ${rota}: ${n} estados das simulações sem número cru, texto cortado ou erro`, !achados.size && errCount() === e0, [...[...achados].map(([a, como]) => `${a} (${como})`), ...errors.slice(e0)].slice(0, 6).join(" || "));
  }
}

// /grade: matérias, árvore, plano e índices, com toque de verdade e contas conferidas pelo motor em node
if (only("grade")) {
  const D = await import(`${ROOT}/src/content/grade/dados.ts`);
  const G = await import(`${ROOT}/src/lib/grade.ts`);
  const e0 = errCount();
  const semRolagem = async (onde) => { const sw = await ev("document.documentElement.scrollWidth"); check(`grade ${onde}: sem rolagem horizontal`, sw <= VW, `scrollWidth=${sw}`); };
  const marcas = () => ev(`JSON.parse(localStorage.getItem("caderno:grade:v1")||"{}").marcas||{}`);
  const setInput = (sel, v) => ev(`(()=>{const i=document.querySelector(${JSON.stringify(sel)});if(!i)return false;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(i,${JSON.stringify(String(v))});i.dispatchEvent(new Event("input",{bubbles:true}));return true})()`);
  const setSel = (sel, v) => ev(`(()=>{const s=document.querySelector(${JSON.stringify(sel)});if(!s)return false;Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value").set.call(s,${JSON.stringify(v)});s.dispatchEvent(new Event("change",{bubbles:true}));return true})()`);
  const painel = `[...document.querySelectorAll("[role=tabpanel]")].find(p=>p.dataset.state==="active")`;
  await go("/grade"); await ev(`localStorage.removeItem("caderno:grade:v1")`); await go("/grade#materias");
  await waitFor(`document.querySelector("[data-grade-pronta]")`);
  const geral = D.estruturas.generalista;
  const abas = await ev(`[...document.querySelectorAll("[role=tab]")].map(x=>x.innerText.trim()).join("|")`);
  check("grade: abas Matérias|Árvore|Plano|Índices", abas === "Matérias|Árvore|Plano|Índices", abas);
  // primeira visita: um toque por semestre inteiro, o caminho feito na barra, e desfazer em vez de confirmar
  {
    const comeco = () => ev(`document.querySelector("[data-comeco]")?.dataset.comeco ?? null`);
    const pct = () => ev(`document.querySelector("[data-percorrido]")?.dataset.percorrido ?? null`);
    check("grade começo: quem nunca marcou nada vê 'O que você já pagou?'", (await comeco()) === "primeira" && (await pct()) === null, String(await comeco()));
    await semRolagem("[primeira visita]");
    await shot("grade-primeira-visita");
    const doNivel = (n) => geral.obrigatorias.filter((o) => o.nivel === n).map((o) => o.code).sort().join();
    const pagasDe = async () => Object.entries(await marcas()).filter(([, m]) => m === "feita").map(([c]) => c).sort().join();
    await tap(`(b)=>b.dataset.inteiro==="1"`, "[data-inteiro]"); await sleep(250);
    check("grade começo: tocar em '1º semestre' marca as matérias dele", (await pagasDe()) === doNivel(1), await pagasDe());
    const chTot = geral.obrigatorias.reduce((a, o) => a + D.componentes[o.code].ch, 0) + geral.chOptMin;
    const ch1 = geral.obrigatorias.filter((o) => o.nivel === 1).reduce((a, o) => a + D.componentes[o.code].ch, 0);
    check(`grade começo: a barra mostra o caminho feito (${ch1} de ${chTot} h)`, (await pct()) === String(Math.floor((100 * ch1) / chTot)) && (await comeco()) === "primeira", String(await pct()));
    const aviso = await ev(`document.querySelector("[data-feito]")?.innerText ?? ""`);
    check("grade começo: o aviso diz o que mudou e traz Desfazer", /1º semestre inteiro/.test(aviso) && /Desfazer/.test(aviso), aviso);
    await tap(`(b)=>b.dataset.acao==="desfazer"`, "[data-feito] button"); await sleep(250);
    check("grade começo: Desfazer volta ao que era e o aviso some", (await pagasDe()) === "" && !(await ev(`!!document.querySelector("[data-feito]")`)), await pagasDe());
    await tap(`(b)=>b.dataset.inteiro==="1"`, "[data-inteiro]"); await tap(`(b)=>b.dataset.inteiro==="2"`, "[data-inteiro]"); await tap(`(b)=>b.dataset.inteiro==="2"`, "[data-inteiro]"); await sleep(250);
    check("grade começo: tocar de novo num semestre tira as marcas dele", (await pagasDe()) === doNivel(1), await pagasDe());
    await tap(`(b)=>b.dataset.acao==="comecar"`); await sleep(300);
    check("grade começo: depois de Pronto vêm as três perguntas", (await comeco()) === "perguntas" && (await ev(`document.querySelectorAll("[data-pergunta]").length`)) === 3, String(await comeco()));
    await semRolagem("[três perguntas]");
    await shot("grade-perguntas");
    await tap(`(b)=>b.dataset.pergunta==="proximo"`, "[data-pergunta]"); await sleep(900);
    const prox = await ev(`(()=>{const s=document.querySelector('[data-semestre="1"]');if(!s)return null;const r=s.getBoundingClientRect();return {y:Math.round(r.top),t:s.querySelector("h3").innerText,fechados:[...document.querySelectorAll("[data-semestre] details")].every(d=>!d.open)}})()`);
    check("grade começo: 'O que eu pago no próximo semestre?' leva ao plano montado, com o próximo aberto e os outros numa linha", prox && prox.y >= 100 && prox.y < 400 && /Próximo semestre/.test(prox.t) && prox.fechados, JSON.stringify(prox));
    await shot("grade-proximo-semestre");
    await tap(`(b)=>b.dataset.pergunta==="indice"`, "[data-pergunta]"); await sleep(500);
    check("grade começo: 'Como está meu índice?' leva aos índices, cada um com uma frase", (await ev(`document.querySelectorAll("[data-indice-frase]").length`)) === 5);
    // volta ao estado vazio para o resto do teste; a primeira visita não se repete para quem tocou em Pronto
    await ev(`localStorage.setItem("caderno:grade:v1", JSON.stringify({comecou:true, perfil:"adequado"}))`); await go("/"); await go("/grade#materias");
    await waitFor(`document.querySelector("[data-grade-pronta]")`);
    check("grade começo: quem já tocou em Pronto não vê a primeira visita de novo", (await comeco()) === "perguntas", String(await comeco()));
  }
  await tap(`(b)=>b.dataset.acao==="ajustes"`); await sleep(200);
  await tap(`(b)=>b.dataset.info==="Sobre esta estrutura"`, "[data-info]");
  const info = await waitFor(`document.querySelector("[data-estrutura-info]")?.innerText||null`);
  await tap(`(b)=>b.getAttribute("aria-label")==="Fechar"`, "[data-info-aberto] button"); await sleep(250);
  check("grade: o botão de info abre a explicação e fecha", !!info && !(await ev(`!!document.querySelector("[data-info-aberto]")`)));
  check("grade: mostra estrutura 03, vigor 2024.1, data da consulta e a fonte", /estrutura 03/.test(info) && /2024\.1/.test(info) && /consultado em \d{2}\/\d{2}\/\d{4}/.test(info), info);
  const nObrig = await ev(`document.querySelectorAll("[data-nivel] li[data-code]").length`);
  check(`grade generalista: ${geral.obrigatorias.length} obrigatórias listadas por semestre`, nObrig === geral.obrigatorias.length, `${nObrig}`);
  await semRolagem("[Matérias]");
  const cab = await ev(`({logo:document.querySelector("header nav a").getBoundingClientRect().height, nav:document.querySelector("header nav").scrollWidth})`);
  check("grade: cabeçalho com o link Grade cabe numa linha em 412 px", cab.logo < 30 && cab.nav <= VW, JSON.stringify(cab));
  // barra de abas: as abas ficam dentro da barra, com a mesma folga em cima e embaixo (antes passavam 3 px da borda)
  const medeAbas = `(()=>{const l=document.querySelector("[role=tablist]").getBoundingClientRect();const ts=[...document.querySelectorAll("[role=tablist] [role=tab]")].map(t=>t.getBoundingClientRect());return {h:Math.round(l.height), cima:ts.map(t=>+(t.top-l.top).toFixed(1)), baixo:ts.map(t=>+(l.bottom-t.bottom).toFixed(1))}})()`;
  const abasAlinhadas = (a) => a && a.cima.every((c, i) => c >= 2 && a.baixo[i] >= 2 && Math.abs(c - a.baixo[i]) <= 1);
  const ab = await ev(medeAbas);
  check("grade: abas Matérias/Árvore/Plano/Índices alinhadas dentro da barra (mesma folga em cima e embaixo)", abasAlinhadas(ab), JSON.stringify(ab));
  await shot("grade-materias");

  // detalhe: pré-requisito com nome e ementa carregada sob demanda
  await tap(`(b)=>b.closest("li")?.dataset.code==="ECT3302"`, "[data-nivel] li button[aria-expanded]");
  await waitFor(`/Turmas de \\d{4}/.test(document.querySelector('[data-detalhe="ECT3302"]')?.innerText??"")`); // as turmas chegam depois e empurram o resto
  await tap(`(s)=>s.closest("[data-mais]")?.dataset.mais==="ECT3302"`, "[data-mais] summary");
  const det = await waitFor(`(()=>{const d=document.querySelector('[data-detalhe="ECT3302"]');return d && /Equivalências/.test(d.innerText) && !/carregando/.test(d.innerText) ? d.innerText : null})()`);
  check("grade: Cálculo II mostra Cálculo I (ECT3207) como pré-requisito e a ementa", det && /Cálculo Diferencial e Integral I \(ECT3207\)/.test(det) && /Séries de potência/i.test(det), String(det).slice(0, 300));

  // turmas do semestre no detalhe: as mesmas do arquivo raspado, com o horário descrito pelo mesmo leitor
  {
    const TT = await import(`${ROOT}/src/content/grade/turmas.ts`);
    const HH = await import(`${ROOT}/src/lib/horario.ts`);
    const por = HH.turmasPorCodigo(TT.turmas);
    const lim = HH.limitesDoSemestre([...por.values()].flat());
    const esperado = (por.get("ECT3302") ?? []).map((t) => `${t.turma} ${HH.descreverHorario(t.periodos, lim)}`);
    const tu = await waitFor(`(()=>{const d=document.querySelector('[data-turmas="ECT3302"]');return d ? [...d.querySelectorAll("[data-turma]")].map(li=>li.innerText.replace(/\\s+/g," ").trim()) : null})()`);
    check(`grade: Cálculo II lista as ${esperado.length} turmas de ${TT.turmasConsulta.semestre} com o horário em português`, esperado.length > 0 && Array.isArray(tu) && tu.length === esperado.length && esperado.every((e, i) => tu[i].startsWith(e)), JSON.stringify({ tu, esperado }));
    await tap(`(b)=>b.dataset.info==="Sobre as turmas e as notas"`, '[data-turmas="ECT3302"] [data-info]');
    const fonte = `${await ev(`document.querySelector('[data-turmas="ECT3302"] [data-turmas-fonte]')?.innerText ?? ""`)} ${await waitFor(`document.querySelector("[data-info-aberto]")?.innerText||null`)}`;
    await sleep(250); await shot("grade-info");
    await tap(`(b)=>b.getAttribute("aria-label")==="Fechar"`, "[data-info-aberto] button"); await sleep(250);
    check("grade: as turmas dizem o semestre, a data da consulta e que turma aberta não é vaga garantida", fonte.includes(TT.turmasConsulta.semestre) && /\d\d\/\d\d\/\d{4}/.test(fonte) && /não é vaga garantida/.test(fonte), fonte);
    await ev(`document.querySelector('[data-turmas="ECT3302"]')?.scrollIntoView({block:"center"})`); await sleep(300);
    await shot("grade-turmas");

    // professores: nome e nota em cada turma, a estrela marca, a turma dele vira a sugerida, e a marca sobrevive à recarga
    const X = await import(`${ROOT}/src/content/grade/docentes.ts`);
    const N = await import(`${ROOT}/src/lib/docentes.ts`);
    const base = { docentes: X.docentes, porTurma: X.docentesDaTurma, media: X.docentesConsulta.media };
    const profs = `JSON.stringify([...document.querySelectorAll('[data-turmas="ECT3302"] [data-turma]')].map(li=>[...li.querySelectorAll("[data-professor]")].map(p=>p.dataset.professor)))`;
    const espProfs = JSON.stringify((por.get("ECT3302") ?? []).map((t) => X.docentesDaTurma[`${t.code}/${t.turma}`] ?? []));
    check("grade: cada turma mostra o professor dela", (await ev(profs)) === espProfs, espProfs);
    const sug = `JSON.stringify([...document.querySelectorAll('[data-turmas="ECT3302"] [data-sugerida-turma]')].map(x=>[x.closest("[data-turma]").dataset.turma,x.dataset.sugeridaTurma]))`;
    const espSug = (g) => JSON.stringify([...N.turmasSugeridas(base, por.get("ECT3302"), new Set(g))].map(([k, m]) => [k.split("/")[1], m]));
    check("grade: a turma sugerida é a do motor", (await ev(sug)) === espSug([]), `${await ev(sug)} ${espSug([])}`);
    const alvo = X.docentesDaTurma["ECT3302/01"][0];
    await tap(`(b)=>b.closest("[data-professor]")?.dataset.professor===${JSON.stringify(alvo)}`, '[data-turmas="ECT3302"] [data-professor] button');
    await sleep(300);
    check("grade: marcar que gosta sugere a turma dele", (await ev(sug)) === espSug([alvo]) && /preferido/.test(espSug([alvo])), await ev(sug));
    await shot("grade-professor-preferido");
    await tap(`(b)=>/Professores de que você gosta \\(1\\)/.test(b.innerText)`, "[data-professores] summary");
    const naLista = await waitFor(`document.querySelector('[data-lista="preferidos"] [data-professor]')?.dataset.professor ?? null`);
    check("grade: o professor marcado aparece na lista de preferidos", naLista === alvo, String(naLista));
    await ev(`(()=>{const el=document.querySelector('[data-professores] input[type="search"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(el,"helton");el.dispatchEvent(new Event("input",{bubbles:true}));return true})()`);
    const achou = await waitFor(`document.querySelector('[data-lista="busca-professores"] [data-professor]')?.dataset.professor ?? null`);
    check("grade: a busca acha o professor pelo nome", achou === "helton-maia-peixoto", String(achou));
    const larg = await ev("document.documentElement.scrollWidth");
    check("grade: turmas com professor sem rolagem horizontal", larg <= VW, `scrollWidth=${larg}`);
    await ev(`document.querySelector("[data-professores]")?.scrollIntoView({block:"center"})`); await sleep(300);
    await shot("grade-professores");
    check("grade: a marca fica salva no navegador", (await ev(`JSON.stringify(JSON.parse(localStorage.getItem("caderno:grade:v1")).professores)`)) === JSON.stringify([alvo]));
    await tap(`(b)=>b.closest("[data-lista]")?.dataset.lista==="preferidos"`, "[data-professores] [data-professor] button");
    await sleep(200);
    check("grade: tocar de novo tira a marca", (await ev(`JSON.stringify(JSON.parse(localStorage.getItem("caderno:grade:v1")).professores)`)) === "[]");
  }

  // marcar: Paguei nas 7 do 1º semestre; Quero em Inteligência Artificial (optativa com pré-requisito de optativa)
  for (const o of geral.obrigatorias.filter((x) => x.nivel === 1)) await tap(`(b)=>b.dataset.marca==="feita" && b.closest("li")?.dataset.code==="${o.code}"`, "[data-nivel] button");
  await setInput('input[aria-label="Buscar optativa"]', "inteligencia artificial"); await sleep(300);
  await tap(`(b)=>b.dataset.marca==="quero" && b.closest("li")?.dataset.code==="DCA3606"`, "[data-lista=optativas] button");
  await sleep(200);
  let m = await marcas();
  check("grade: marcas salvas (7 pagas do 1º semestre + DCA3606 quero)", Object.values(m).filter((x) => x === "feita").length === 7 && m.DCA3606 === "quero", JSON.stringify(m));
  const pressed = await ev(`document.querySelector('[data-nivel] li[data-code="ECT3101"] button[data-marca=feita]')?.getAttribute("aria-pressed")`);
  check("grade: botão Paguei fica pressionado", pressed === "true", pressed);

  // trocar de estrutura
  await setSel("[data-estrutura-select]", "computacao"); await sleep(400);
  const nComp = await ev(`document.querySelectorAll("[data-nivel] li[data-code]").length`);
  const md = await ev(`!!document.querySelector('[data-nivel="2"] li[data-code="DCA3206"]')`);
  check(`grade ênfase: ${D.estruturas.computacao.obrigatorias.length} obrigatórias e Matemática Discreta no 2º semestre`, nComp === D.estruturas.computacao.obrigatorias.length && md, `${nComp} ${md}`);
  await semRolagem("[Matérias, ênfase]");
  await setSel("[data-estrutura-select]", "generalista"); await sleep(400);

  // árvore
  await tapText("Árvore", "[role=tab]"); await sleep(600);
  const arv = await ev(`(()=>{const nos=(document.querySelector("[data-arvore]")?.dataset.todos||"").split(" ").filter(Boolean).map(no=>({dataset:{no}}));const x=(c)=>{const g=document.querySelector('[data-no="'+c+'"]');return g?Number(g.getAttribute("transform").match(/translate\\(([\\d.]+)/)[1]):null};return {codes:nos.map(n=>n.dataset.no), x1:x("ECT3101"), x2:x("ECT3207"), x3:x("ECT3302")}})()`);
  const g = G.montarGrade(geral, D.componentes);
  // as turmas do próximo semestre, só enquanto as aulas dele não começaram, como na página
  const PT = await import(`${ROOT}/src/lib/plano-turmas.ts`);
  const HO = await import(`${ROOT}/src/lib/horario.ts`);
  const TU = await import(`${ROOT}/src/content/grade/turmas.ts`);
  const porTurma = HO.turmasPorCodigo(TU.turmas);
  const hojeAqui = new Date().toLocaleDateString("sv-SE");
  const turmasValem = HO.situacaoDoSemestre(HO.limitesDoSemestre([...porTurma.values()].flat()), hojeAqui) === "futuro";
  const abertasDe = (gx) => (turmasValem ? PT.turmasNoPlano(gx, porTurma) : {});
  // o mesmo contexto que a tela monta: médias das linhas dos índices, nomes e as obrigatórias da outra estrutura
  const ctxDe = (stx) => {
    const notas = {}, nomes = {};
    for (const l of stx.linhas ?? []) {
      if (!l.code || l.situacao !== "aprovado") continue;
      const n = Number(String(l.nota).replace(",", "."));
      if (String(l.nota).trim() && Number.isFinite(n)) notas[l.code] = n;
      nomes[l.code] = l.nome;
    }
    const outras = G.outrasEstruturas(Object.values(D.estruturas), g.estrutura);
    return { notas, outras, nomes };
  };
  const naArvore = new Set(arv?.codes ?? []);
  const faltaReq = [...naArvore].filter((c) => [...G.codigosDe(g.itens.get(c).pre)].some((d) => g.itens.has(d) && !naArvore.has(d)));
  check("grade árvore: obrigatórias + DCA3606, e todo pré-requisito da grade de quem aparece também aparece", geral.obrigatorias.every((o) => naArvore.has(o.code)) && naArvore.has("DCA3606") && faltaReq.length === 0, `faltam: ${faltaReq.join(",")}`);
  check("grade árvore: Matemática Básica → Cálculo I → Cálculo II em colunas crescentes", arv && arv.x1 < arv.x2 && arv.x2 < arv.x3, JSON.stringify(arv && [arv.x1, arv.x2, arv.x3]));
  const contorno = await ev(`({feita:document.querySelector('[data-no="ECT3101"] rect')?.getAttribute("stroke"), livre:document.querySelector('[data-no="ECT3207"] rect')?.getAttribute("stroke-width")})`);
  check("grade árvore: paga em verde, liberada (Cálculo I) com contorno grosso", contorno.feita === "var(--green)" && contorno.livre === "2", JSON.stringify(contorno));
  await semRolagem("[Árvore]");
  const vis = await ev(`({dom:document.querySelectorAll("[data-arvore] [data-no]").length, total:Number(document.querySelector("[data-arvore]").dataset.nos), svg:Math.round(document.querySelector("[data-arvore] svg").getBoundingClientRect().height), caixa:Math.round(document.querySelector("[data-arvore]").getBoundingClientRect().height)})`);
  check("grade árvore: o SVG tem o tamanho da caixa, não o da árvore", vis.svg <= vis.caixa && vis.dom > 0, JSON.stringify(vis));
  await shot("grade-arvore");
  await tap(`(g)=>g.dataset.no==="ECT3207"`, "[data-no]"); await sleep(300);
  const hl = await ev(`({sel:document.querySelector("[data-selecionada]")?.dataset.selecionada, depois:document.querySelector('[data-no="ECT3302"]').getAttribute("opacity"), fora:document.querySelector('[data-no="ECT3105"]').getAttribute("opacity")})`);
  check("grade árvore: tocar em Cálculo I acende Cálculo II e apaga Leitura e Escrita I", hl.sel === "ECT3207" && hl.depois === "1" && hl.fora === "0.25", JSON.stringify(hl));
  await shot("grade-arvore-destaque");
  // muitas matérias (o caso que deixava pedaços sem desenhar): SVG continua do tamanho da caixa e só a vista entra no DOM
  await tap(`(i)=>i.closest("label")?.innerText.includes("todas as optativas")`, "input[type=checkbox]"); await sleep(800);
  await tapText("Ver tudo", "button"); await sleep(400);
  const muitas = await ev(`({dom:document.querySelectorAll("[data-arvore] [data-no]").length, total:Number(document.querySelector("[data-arvore]").dataset.nos), svg:Math.round(document.querySelector("[data-arvore] svg").getBoundingClientRect().height), caixa:Math.round(document.querySelector("[data-arvore]").getBoundingClientRect().height)})`);
  check("grade árvore: com todas as optativas, SVG do tamanho da caixa e árvore inteira no 'Ver tudo'", muitas.total > 150 && muitas.svg <= muitas.caixa && muitas.dom === muitas.total, JSON.stringify(muitas));
  await shot("grade-arvore-todas");
  await tap(`(b)=>b.getAttribute("aria-label")==="Aproximar"`); await tap(`(b)=>b.getAttribute("aria-label")==="Aproximar"`); await tap(`(b)=>b.getAttribute("aria-label")==="Aproximar"`); await tap(`(b)=>b.getAttribute("aria-label")==="Aproximar"`); await sleep(400);
  const perto = await ev(`document.querySelectorAll("[data-arvore] [data-no]").length`);
  check("grade árvore: aproximando, só entra no DOM o que está perto da vista", perto > 0 && perto < muitas.total, `${perto} de ${muitas.total}`);
  await shot("grade-arvore-todas-zoom");
  await tap(`(i)=>i.closest("label")?.innerText.includes("todas as optativas")`, "input[type=checkbox]"); await sleep(400);

  // plano: nada antes de montar; depois confere com o motor em node
  await tapText("Plano", "[role=tab]"); await sleep(400);
  check("grade plano: resultado só aparece depois de Montar plano", (await ev(`!!document.querySelector("[data-plano]")`)) === false);
  // grade nova começa no perfil Adequado; este trecho testa o Personalizado (meta e teto à mão)
  check("grade plano: perfil inicial é Adequado", (await ev(`document.querySelector('[data-perfil][aria-checked="true"]')?.dataset.perfil`)) === "adequado");
  await tap(`(b)=>b.dataset.perfil==="personalizado"`); await sleep(200);
  await setInput("#meta", 5); await sleep(100);
  await tap(`(b)=>b.dataset.acao==="montar"`); await sleep(500);
  await tap(`(b)=>b.dataset.acao==="abrir-semestres"`); await sleep(200);
  check("grade plano: 'Abrir todos os semestres' abre todos", await ev(`[...document.querySelectorAll("[data-semestre] details")].every(d=>d.open)`));
  const lerPlano = () => ev(`[...document.querySelectorAll("[data-semestre]")].map(s=>({resumo:s.querySelector("[data-resumo]").innerText, codes:[...s.querySelectorAll("li[data-code]")].map(l=>l.dataset.code)}))`);
  let pl = await lerPlano();
  m = await marcas();
  const ent = { feitas: Object.keys(m).filter((c) => m[c] === "feita"), quero: Object.keys(m).filter((c) => m[c] === "quero"), meta: 5, chMax: geral.chMaxPeriodo, ...abertasDe(g), sugerir: ctxDe(JSON.parse((await ev(`localStorage.getItem("caderno:grade:v1")`)) || "{}")) };
  const esperado = G.planejar(g, ent);
  check("grade plano: mesmos semestres e matérias que o motor calcula", JSON.stringify(pl.map((s) => s.codes)) === JSON.stringify(esperado.semestres.map((s) => s.map((v) => v.code))), JSON.stringify(pl.map((s) => s.codes)).slice(0, 300));
  const doDom = { semestres: pl.map((s) => s.codes.map((c) => ({ code: c, ch: c.startsWith("OPT-") ? 60 : g.itens.get(c).ch }))), semRequisito: esperado.semRequisito, avisos: esperado.avisos };
  check("grade plano: o que aparece na tela não viola pré nem correquisito", G.conferirPlano(g, ent, doDom).length === 0, G.conferirPlano(g, ent, doDom).join("; "));
  const somas = pl.every((s, i) => s.resumo === `${s.codes.length} ${s.codes.length === 1 ? "matéria" : "matérias"} · ${esperado.semestres[i].reduce((a, v) => a + v.ch, 0)} h`);
  check("grade plano: cada semestre diz quantas matérias e quantas horas", somas, pl.map((s) => s.resumo).join(" | "));
  check("grade plano: nada que já foi pago volta ao plano; DCA3606 e o pré-requisito DCA3303 entram", pl.flatMap((s) => s.codes).every((c) => !ent.feitas.includes(c)) && pl.flatMap((s) => s.codes).includes("DCA3606") && pl.flatMap((s) => s.codes).includes("DCA3303"), "");
  // o próximo semestre só tem matéria com turma, e a tela diz se dá para pegar todas sem choque
  const turmasTela = await ev(`({sem:document.querySelector("[data-turmas-no-plano]")?.dataset.turmasNoPlano,t:document.querySelector("[data-turmas-no-plano]")?.innerText,h:document.querySelector("[data-horarios]")?.dataset.horarios??null})`);
  if (turmasValem) {
    const enc = PT.encaixe(porTurma, pl[0].codes);
    check("grade plano: diz de que semestre são as turmas, e nada sem turma entra no próximo", turmasTela.sem === TU.turmasConsulta.semestre && turmasTela.t.includes(`com turma em ${TU.turmasConsulta.semestre}`) && pl[0].codes.every((c) => c.startsWith("OPT-") || !ent.semTurma.includes(c)) && ent.semTurma.length > 50, `${JSON.stringify(turmasTela)} ${pl[0].codes}`);
    check("grade plano: as matérias do próximo semestre cabem sem choque de horário, e a tela diz isso", enc.cabe && turmasTela.h === "cabe", `${turmasTela.h} ${JSON.stringify(enc)}`);
  } else check("grade plano: turmas de semestre que já começou não entram no plano", turmasTela.sem === "" && turmasTela.h === null, JSON.stringify(turmasTela));
  check("grade plano: veredito de meta possível", (await ev(`document.querySelector("[data-veredito]")?.dataset.veredito`)) === "possivel");
  await semRolagem("[Plano]");
  await shot("grade-plano");
  await tap(`(b)=>b.getAttribute("aria-label")==="menos Semestres que faltam"`); for (let k = 0; k < 4; k++) await tap(`(b)=>b.getAttribute("aria-label")==="menos Semestres que faltam"`);
  await sleep(400);
  const imp = await ev(`({v:document.querySelector("[data-veredito]")?.dataset.veredito, t:document.querySelector("[data-veredito]")?.innerText, meta:document.querySelector("#meta").value})`);
  const min = G.planejar(g, { ...ent, meta: 1 }).minimo;
  check(`grade plano: meta de 1 semestre é impossível e diz o mínimo (${min})`, imp.meta === "1" && imp.v === "impossivel" && imp.t.includes(`Dá em ${min} semestres`), JSON.stringify(imp));
  await shot("grade-plano-impossivel");

  // índices: trazer as pagas, notas, períodos; conferir com o motor
  await tapText("Índices", "[role=tab]"); await sleep(400);
  await tap(`(b)=>b.dataset.acao==="trazer"`); await sleep(300);
  const nLinhas = await ev(`document.querySelectorAll("[data-linha]").length`);
  check("grade índices: trouxe as 7 matérias marcadas como pagas", nLinhas === 7, `${nLinhas}`);
  const notas = ["7,5", "8", "6,2", "9.1", "5", "10", "7"];
  for (let i = 0; i < notas.length; i++) await setInput(`input[aria-label="média da linha ${i + 1}"]`, notas[i]);
  await setSel('select[aria-label="situação da linha 5"]', "reprovado");
  // as trazidas não têm período: P automático fica 0; corrige à mão para 1
  check("grade índices: sem período nas linhas, o P contado é 0", (await ev(`document.querySelector("[data-p]")?.dataset.p`)) === "0");
  await tap(`(b)=>b.dataset.acao==="p-manual"`); await sleep(200);
  await setInput("#periodos", 1); await sleep(300);
  const ordemTela = await ev(`[...document.querySelectorAll("[data-linha]")].map(li=>li.dataset.linha).join()`);
  check("grade índices: as matérias mais novas aparecem primeiro", ordemTela === "6,5,4,3,2,1,0", ordemTela);
  const lido = await ev(`Object.fromEntries([...document.querySelectorAll("[data-indice]")].map(d=>[d.dataset.indice, d.querySelector("dd").innerText]))`);
  const pagas1 = geral.obrigatorias.filter((o) => o.nivel === 1).map((o) => o.code);
  const ordem = Object.keys(m).filter((c) => m[c] === "feita" && g.itens.has(c));
  const linhas = ordem.map((c, i) => ({ ch: g.itens.get(c).ch, nota: Number(notas[i].replace(",", ".")), situacao: i === 4 ? "reprovado" : "aprovado" }));
  const r = G.indices(linhas, 1, geral.chTotal, geral.prazoPadrao);
  const f4 = (v) => v.toLocaleString("pt-BR", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  check("grade índices: MC, FECH, FEPL e IEA iguais ao motor (4 casas)", ordem.length === 7 && pagas1.every((c) => ordem.includes(c)) && lido.MC === f4(r.mc) && lido.FECH === f4(r.fech) && lido.FEPL === f4(r.fepl) && lido.IEA === f4(r.iea), `${JSON.stringify(lido)} vs ${f4(r.mc)} ${f4(r.fech)} ${f4(r.fepl)} ${f4(r.iea)}`);
  // IRA conferido por conta própria, sem o motor: as 7 linhas entram, inclusive a reprovada com 5
  const iraRef = linhas.reduce((a, l) => a + l.nota * l.ch, 0) / linhas.reduce((a, l) => a + l.ch, 0);
  check("grade índices: IRA = Σ(nota × CH) ÷ Σ CH com a reprovada, diferente da MC", lido.IRA === f4(iraRef) && lido.IRA === f4(r.ira) && lido.IRA !== lido.MC, `${lido.IRA} vs ${f4(iraRef)}`);
  await setInput('input[aria-label="média da linha 1"]', "11"); await sleep(200);
  const inval = await ev(`({inv:document.querySelector('input[aria-label="média da linha 1"]').getAttribute("aria-invalid"), t:document.querySelector("[data-contas]").innerText})`);
  check("grade índices: média 11 é marcada como inválida e avisada", inval.inv === "true" && /inválida/.test(inval.t), JSON.stringify(inval));
  const conta = await ev(`[...document.querySelectorAll("[data-conta-indice]")].map(d=>d.dataset.contaIndice+": "+d.innerText.replace(/\\s+/g," ")).join(" | ")`);
  check("grade índices: a conta mostra o FEPL com P = 1 e os números da pessoa", conta.includes(`FEPL`) && conta.includes(`(1 × ${geral.chTotal.toLocaleString("pt-BR")} ÷ ${geral.prazoPadrao})`), conta.slice(0, 400));
  await setInput('input[aria-label="média da linha 1"]', "7,5");
  await semRolagem("[Índices]");
  await shot("grade-indices");

  // tudo isso vai junto no arquivo de progresso
  await go("/progresso");
  const pr = await ev(`document.body.innerText`);
  check("grade: /progresso conta as matérias marcadas na grade", new RegExp(`${Object.keys(m).length}\\s+matérias marcadas na grade`).test(pr), (pr.match(/\d+\s+matérias marcadas na grade/) || [""])[0]);

  // PDF do histórico (sintético, no formato do SIGAA): escolher o arquivo marca pagas e pagando, preenche os
  // índices e o P, e tudo isso tem de bater com o motor em node lendo o mesmo PDF. Depois: Pagando na árvore e no
  // plano, Desfazer, e arquivo que não é PDF.
  {
    const S = await import(`${ROOT}/scripts/grade/historico-sintetico.ts`);
    const H = await import(`${ROOT}/src/lib/historico.ts`);
    const T = await import(`${ROOT}/src/lib/pdf-texto.ts`);
    const { mkdtempSync, writeFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const dir = mkdtempSync(tmpdir() + "/e2e-historico-");
    writeFileSync(`${dir}/historico_sintetico.pdf`, S.pdfHistoricoSintetico());
    writeFileSync(`${dir}/nao-e-pdf.pdf`, "isto não é um pdf");
    const escolher = async (nome) => {
      const doc = await cdp("DOM.getDocument", {});
      const { nodeId } = (await cdp("DOM.querySelector", { nodeId: doc.result.root.nodeId, selector: "#historico-pdf" })).result;
      await cdp("DOM.setFileInputFiles", { nodeId, files: [`${dir}/${nome}`] });
    };
    const ordena = (o) => JSON.stringify(Object.fromEntries(Object.entries(o).sort()));
    const lerGrade = async () => JSON.parse((await ev(`localStorage.getItem("caderno:grade:v1")`)) || "{}");

    // ainda em /progresso: limpar aqui e só então abrir /grade (um hash na mesma página não recarrega o cache da grade)
    await ev(`localStorage.removeItem("caderno:grade:v1")`); await go("/grade#materias");
    await waitFor(`document.querySelector("[data-grade-pronta]")`);
    // antes do PDF: Paguei em ECT3203 (no histórico ela só foi trancada) e Quero em DCA3606 (fora do histórico)
    await tap(`(b)=>b.dataset.marca==="feita" && b.closest("li")?.dataset.code==="ECT3203"`, "[data-nivel] button");
    await setInput('input[aria-label="Buscar optativa"]', "inteligencia artificial"); await sleep(300);
    await tap(`(b)=>b.dataset.marca==="quero" && b.closest("li")?.dataset.code==="DCA3606"`, "[data-lista=optativas] button");
    await sleep(200);
    const antes = await lerGrade();
    await ev(`window.scrollTo(0,0)`); await sleep(200);
    const canto = await ev(`(()=>{const c=document.querySelector("[data-historico]");if(!c)return null;const r=c.getBoundingClientRect();const tabs=document.querySelector("[role=tablist]").getBoundingClientRect();return {w:Math.round(r.width), acimaDasAbas:r.bottom<=tabs.top, txt:c.innerText}})()`);
    check("grade histórico: canto do PDF no topo, antes das abas, sem estourar 412 px", canto && canto.w <= VW && canto.acimaDasAbas && /Histórico do SIGAA/.test(canto.txt), JSON.stringify(canto));
    await escolher("historico_sintetico.pdf");
    const resumo = await waitFor(`document.querySelector("[data-historico-resumo]")?.innerText || null`);
    check("grade histórico: o Desfazer da marca de antes some, porque desfazê-la agora apagaria o PDF junto", !(await ev(`!!document.querySelector("[data-feito]")`)));
    const h = H.lerHistorico(await T.textoDoPdf(S.pdfHistoricoSintetico()));
    const esp = H.aplicarHistorico(h, g, { ECT3203: "feita", DCA3606: "quero" });
    const st = await lerGrade();
    check("grade histórico: marcas iguais às do motor (6 pagas, 3 pagando, ECT3203 sem Paguei, DCA3606 mantida)", ordena(st.marcas ?? {}) === ordena(esp.marcas) && esp.pagas.length === 6 && esp.cursando.length === 3, `${ordena(st.marcas ?? {})} vs ${ordena(esp.marcas)}`);
    check("grade histórico: 8 linhas nos índices (sem matrícula em aberto nem dispensa) e P = 2", st.periodos === 2 && JSON.stringify((st.linhas ?? []).map((l) => [l.code, l.nota, l.situacao, l.periodo])) === JSON.stringify(esp.linhas.map((l) => [l.code, l.nota, l.situacao, l.periodo])), `P=${st.periodos} ${JSON.stringify(st.linhas?.map((l) => l.code))}`);
    check("grade histórico: resumo diz o que fez, a eletiva fora da estrutura e a MC do histórico igual à calculada", resumo && /12 matérias/.test(resumo) && /6 como pagas/.test(resumo) && /3 como pagando/.test(resumo) && /XYZ9001/.test(resumo) && /ECT3203/.test(resumo) && /MC do histórico: 7,4773 · calculada aqui: 7,4773 ✓/.test(resumo), String(resumo).slice(0, 400));
    const estr = await ev(`(()=>{const p=document.querySelector("[data-historico-estrutura]");return p?{id:p.dataset.historicoEstrutura,t:p.innerText}:null})()`);
    check("grade histórico: diz que a estrutura é a Generalista (campo Ênfase \"-\"), a que já estava escolhida", estr && estr.id === "generalista" && /já estava escolhida/.test(estr.t) && /Ênfase "-"/.test(estr.t) && st.estrutura === "generalista", JSON.stringify(estr));
    const pag = await ev(`document.querySelector('[data-nivel] li[data-code="ECT3302"] button[data-marca=cursando]')?.getAttribute("aria-pressed")`);
    check("grade histórico: Cálculo II fica com Pagando pressionado em Matérias", pag === "true", pag);
    await semRolagem("[Matérias, depois do PDF]");
    await ev(`window.scrollTo(0,0)`); await sleep(200);
    await shot("grade-historico");

    // árvore: pagando tem cor própria e diz isso no rótulo
    await tapText("Árvore", "[role=tab]"); await sleep(600);
    const az = await ev(`(()=>{const g=document.querySelector('[data-no="ECT3302"]');return g?{stroke:g.querySelector("rect").getAttribute("stroke"), label:g.getAttribute("aria-label")}:null})()`);
    check("grade histórico: na árvore, Cálculo II (pagando) em azul e com 'estou pagando' no rótulo", az && az.stroke === "var(--cursando)" && /estou pagando/.test(az.label), JSON.stringify(az));
    await semRolagem("[Árvore, com pagando]");
    await shot("grade-arvore-pagando");

    // plano: contando o que está pagando, ele não volta; sem contar, volta (optativa como quero). A grade nova está
    // no perfil Adequado, então o esperado sai de entradaDoPerfil.
    await tapText("Plano", "[role=tab]"); await sleep(400);
    check("grade histórico: com as matérias já marcadas, os passos 1 e 2 vêm recolhidos com o resumo", (await ev(`[...document.querySelectorAll('[data-acao="abrir-passo"]')].map(b=>b.getAttribute("aria-expanded")).join()`)) === "false,false" && /obrigatórias pagas, 2 pagando|obrigatórias pagas, \d pagando/.test(await ev(`document.querySelector("[data-contagem-obrig]").innerText`)));
    await tap(`(b)=>b.dataset.acao==="abrir-passo"&&b.closest("[data-passo-n]").dataset.passoN==="1"`); await sleep(200);
    await tap(`(b)=>b.dataset.acao==="montar"`); await sleep(500);
    await tap(`(b)=>b.dataset.acao==="abrir-semestres"`); await sleep(200);
    const de = (mm, k) => Object.keys(mm).filter((c) => mm[c] === k);
    const planoDe = async () => (await lerPlano()).map((s) => s.codes);
    const entDe = (stx, base0) => ((base) => stx.perfil && stx.perfil !== "personalizado" ? G.entradasDosPerfis(g, { ...base, sugerir: ctxDe(stx) })[stx.perfil] : { ...base, meta: stx.meta, chMax: stx.chMax || geral.chMaxPeriodo, sugerir: ctxDe(stx) })({ ...base0, ...abertasDe(g) });
    const codigosDe = (p) => JSON.stringify(p.semestres.map((s) => s.map((v) => v.code)));
    const st2 = await lerGrade();
    let tela = await planoDe();
    let motor = G.planejar(g, entDe(st2, { feitas: [...de(st2.marcas, "feita"), ...de(st2.marcas, "cursando")], quero: de(st2.marcas, "quero") }));
    check("grade histórico: plano (perfil Adequado) contando Pagando = motor, e Cálculo II e ECT3206 não voltam", st2.perfil === "adequado" && JSON.stringify(tela) === codigosDe(motor) && !tela.flat().includes("ECT3302") && !tela.flat().includes("ECT3206"), JSON.stringify(tela).slice(0, 300));
    await tap(`(i)=>i.dataset.acao==="contar-cursando"`, "input"); await sleep(500);
    tela = await planoDe();
    motor = G.planejar(g, entDe(st2, { feitas: de(st2.marcas, "feita"), quero: [...de(st2.marcas, "quero"), ...de(st2.marcas, "cursando")] }));
    check("grade histórico: sem contar Pagando, o plano = motor e Cálculo II, ECT3206 e a optativa ECT3414 voltam", (await lerGrade()).contarCursando === false && JSON.stringify(tela) === codigosDe(motor) && ["ECT3302", "ECT3206", "ECT3414"].every((c) => tela.flat().includes(c)), JSON.stringify(tela).slice(0, 300));
    await semRolagem("[Plano, com pagando]");
    await shot("grade-plano-pagando");
    await tap(`(i)=>i.dataset.acao==="contar-cursando"`, "input"); await sleep(400);

    // perfis: cada um igual ao motor, nenhum semestre acima do teto de matérias, e um perfil mais leve nunca termina antes
    const baseAgora = (mm) => ({ feitas: [...de(mm, "feita"), ...de(mm, "cursando")], quero: de(mm, "quero"), ...abertasDe(g) });
    const porPerfil = {};
    let antesN = 0;
    for (const pid of ["impossivel", "semvida", "adequado", "trabalho", "eterno"]) {
      await tap(`(b)=>b.dataset.perfil==="${pid}"`); await sleep(500);
      const stP = await lerGrade();
      const telaP = await planoDe();
      const mP = G.planejar(g, entDe(stP, baseAgora(stP.marcas)));
      const max = G.PERFIS.find((x) => x.id === pid).max;
      const ok = stP.perfil === pid && JSON.stringify(telaP) === codigosDe(mP) && (!max || telaP.every((s) => s.length <= max)) && telaP.length >= antesN && telaP.length > 0;
      check(`grade plano: perfil ${pid} = motor${max ? `, no máximo ${max} matérias por semestre` : ""}, e não termina antes do mais pesado`, ok, `${telaP.length} semestres [${telaP.map((s) => s.length)}]`);
      porPerfil[pid] = telaP.length;
      antesN = telaP.length;
    }
    // empate entre perfis: quando dois dão o mesmo plano, a página diz com qual e por quê
    {
      const stE2 = await lerGrade();
      const base2 = baseAgora(stE2.marcas);
      const ids = ["impossivel", "semvida", "adequado", "trabalho", "eterno"];
      const ents2 = G.entradasDosPerfis(g, { ...base2, sugerir: ctxDe(stE2) });
      const planos2 = Object.fromEntries(ids.map((id) => [id, G.planejar(g, ents2[id])]));
      const emp = ids.find((id, k) => k > 0 && codigosDe(planos2[id]) === codigosDe(planos2[ids[k - 1]]));
      if (emp) {
        const anterior = ids[ids.indexOf(emp) - 1];
        await tap(`(b)=>b.dataset.perfil==="${emp}"`); await sleep(600);
        const av = await ev(`document.querySelector("[data-empate]")?.dataset.empate ?? null`);
        const tx = await ev(`document.querySelector("[data-empate]")?.innerText ?? ""`);
        check(`grade plano: ${emp} empatado com ${anterior}, e o aviso explica por quê`, av === anterior && /mesmo plano/.test(tx) && /média abaixo de \d|não sobra/.test(tx), `${av} ${tx.slice(0, 160)}`);
      } else {
        check("grade plano: sem empate entre perfis neste histórico, nenhum aviso de empate", (await ev(`!!document.querySelector("[data-empate]")`)) === false);
      }
    }
    // prazo: P = 2 (do PDF) + o atual (está pagando) + semestres do plano; o eterno passa do prazo máximo? o texto diz
    await tap(`(b)=>b.dataset.perfil==="eterno"`); await sleep(500);
    const prazo = await ev(`document.querySelector("[data-prazo]")?.innerText || ""`);
    const fimEterno = 2 + 1 + porPerfil.eterno;
    check(`grade plano: diz o período em que termina (${fimEterno}º) contando os 2 fechados e o atual, e avisa do prazo máximo`, prazo.includes(`${fimEterno}º período`) && /2 períodos já fechados e o atual/.test(prazo) && (fimEterno > geral.prazoMax ? /prazo máximo/.test(prazo) : true), prazo);
    await semRolagem("[Plano, perfil eterno]");
    await shot("grade-plano-eterno");

    // optativas sugeridas: o site preenche as vagas sozinho, cada uma com motivo, e o plano continua igual ao motor
    await tap(`(b)=>b.dataset.perfil==="adequado"`); await sleep(500);
    const stV = await lerGrade();
    const mV = G.planejar(g, entDe(stV, baseAgora(stV.marcas)));
    const telaV = await planoDe();
    const nSug = await ev(`document.querySelectorAll("[data-sugerida]").length`);
    const motivos = await ev(`[...document.querySelectorAll("[data-sugerida] [data-porque]")].map(d=>d.innerText)`);
    const sugTela = await ev(`[...document.querySelectorAll("[data-sugerida]")].map(d=>d.dataset.code)`);
    check("grade plano: as vagas viram optativas sugeridas, todas com motivo, e o plano = motor", nSug > 0 && motivos.every((m) => m.includes("sugerida:")) && JSON.stringify(telaV) === codigosDe(mV), `${nSug} sugeridas; ${motivos.slice(0, 2).join(" | ").slice(0, 200)}`);
    const mSug = mV.semestres.flat().filter((v) => v.motivo === "sugerida");
    check("grade plano: as sugeridas da tela são as mesmas do motor", JSON.stringify(sugTela) === JSON.stringify(mSug.map((v) => v.code)), sugTela.slice(0, 4).join(","));
    await shot("grade-plano-sugeridas");
    // Quero fixa a sugestão; Trocar mostra as próximas melhores com motivo, e a escolhida vira Quero e entra no plano
    await tap(`(b)=>b.dataset.acao==="trocar-sugerida"`);
    await waitFor(`!!document.querySelector("[data-trocar]")`);
    const alternativas = await ev(`[...document.querySelectorAll("[data-trocar-code]")].map(d=>({c:d.dataset.trocarCode,m:d.closest("li").innerText}))`);
    check("grade plano: Trocar lista alternativas com motivo, já possíveis naquele semestre", alternativas.length > 0 && alternativas.every((a) => a.m.includes(";") || /continua|obrigatória|libera|mesmo departamento/.test(a.m)), JSON.stringify(alternativas[0]).slice(0, 200));
    const troca = alternativas[0]?.c;
    await semRolagem("[Plano, trocando optativa]");
    await shot("grade-plano-trocar");
    await tap(`(b)=>b.dataset.trocarCode===${JSON.stringify(troca)}`, "[data-trocar-code]"); await sleep(700);
    const stE = await lerGrade();
    const telaE = await planoDe();
    const mE = G.planejar(g, entDe(stE, baseAgora(stE.marcas)));
    check("grade plano: a alternativa escolhida vira Quero, entra no plano e o plano continua igual ao motor", !!troca && stE.marcas[troca] === "quero" && telaE.flat().includes(troca) && JSON.stringify(telaE) === codigosDe(mE), `${troca}; ${telaE.flat().slice(0, 6).join(",")}`);
    await tap(`(b)=>b.dataset.acao==="fixar-sugerida"`); await sleep(700);
    const stF = await lerGrade();
    const marcada = Object.keys(stF.marcas).filter((c) => stF.marcas[c] === "quero" && stE.marcas[c] !== "quero");
    check("grade plano: Quero numa sugerida fixa ela como optativa escolhida", marcada.length === 1, marcada.join(","));

    // índices: preenchidos pelo PDF
    await tapText("Índices", "[role=tab]"); await sleep(400);
    const ind = await ev(`({n:document.querySelectorAll("[data-linha]").length, mc:document.querySelector('[data-indice="MC"] dd')?.innerText, p:document.querySelector("[data-p]")?.dataset.p, rot:document.querySelector('[data-linha="0"] input[aria-label^="período"]')?.value})`);
    const ri = G.indices(esp.linhas.map((l) => ({ ch: l.ch, nota: l.nota ? Number(l.nota.replace(",", ".")) : null, situacao: l.situacao })), 2, geral.chTotal, geral.prazoPadrao);
    const fx = (v) => v.toLocaleString("pt-BR", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
    check("grade histórico: índices com 8 linhas, P = 2, MC 7,4773 e o período em cada linha", ind.n === 8 && ind.p === "2" && ind.mc === fx(ri.mc) && ind.mc === "7,4773" && /2025\.1/.test(ind.rot), JSON.stringify(ind));
    await ev(`document.querySelector("#contar-atual").click(); true`); await sleep(300);
    const comAtual = await ev(`document.querySelector("[data-p]")?.dataset.p`);
    check("grade histórico: Contar com o semestre atual soma 1 ao P (2 → 3)", comAtual === "3", comAtual);
    await ev(`document.querySelector("#contar-atual").click(); true`); await sleep(300);
    await semRolagem("[Índices, com PDF]");

    // Desfazer devolve marcas, linhas e P de antes
    await tap(`(b)=>b.dataset.acao==="desfazer-historico"`); await sleep(300);
    const volta = await lerGrade();
    check("grade histórico: Desfazer devolve as marcas, as linhas e o P de antes", ordena(volta.marcas) === ordena(antes.marcas) && JSON.stringify(volta.linhas) === JSON.stringify(antes.linhas) && volta.periodos === antes.periodos && !(await ev(`!!document.querySelector("[data-historico-resumo]")`)), `${ordena(volta.marcas)} vs ${ordena(antes.marcas)}`);

    // histórico da ênfase (campo Ênfase e pendentes de Computação): troca a estrutura sozinho; Desfazer volta
    writeFileSync(`${dir}/historico_enfase.pdf`, S.pdfHistoricoSintetico(S.LINHAS_SINTETICAS, { enfase: "TECNOLOGIA DE COMPUTAÇÃO", pendentes: S.pendentesDe(D.estruturas.computacao.obrigatorias) }));
    await escolher("historico_enfase.pdf");
    const enf = await waitFor(`(()=>{const p=document.querySelector("[data-historico-estrutura]");return p?{id:p.dataset.historicoEstrutura,t:p.innerText}:null})()`);
    const stEnf = await lerGrade();
    const radio = await ev(`document.querySelector("[data-estrutura-select]")?.value`); // a escolha virou <select> com as 17 estruturas (seção 15)
    check("grade histórico: PDF da ênfase troca para Ênfase em Tecnologia de Computação e diz por quê", enf && enf.id === "computacao" && stEnf.estrutura === "computacao" && radio === "computacao" && /troquei para ela/.test(enf.t) && /TECNOLOGIA DE COMPUTAÇÃO/.test(enf.t) && /pendentes \(.*DCA/.test(enf.t), JSON.stringify(enf));
    await ev(`window.scrollTo(0,0)`); await sleep(200);
    await shot("grade-historico-enfase");
    await tap(`(b)=>b.dataset.acao==="desfazer-historico"`); await sleep(300);
    check("grade histórico: Desfazer depois do PDF da ênfase volta para a Generalista", (await lerGrade()).estrutura === "generalista", (await lerGrade()).estrutura);

    // histórico do currículo antigo: as matérias dele marcam as equivalentes da estrutura de hoje, e o resumo diz por quais
    writeFileSync(`${dir}/historico_antigo.pdf`, S.pdfHistoricoSintetico([
      { periodo: "2023.1", code: "ECT2104", nome: "QUÍMICA GERAL", ch: 75, media: "7,0", sigla: "APR" },
      { periodo: "2023.1", code: "ECT2103", nome: "CÁLCULO I", ch: 90, media: "6,0", sigla: "APR" },
      { periodo: "2023.2", code: "ECT2201", nome: "CÁLCULO II", ch: 90, media: "3,0", sigla: "REP" },
      { periodo: "2023.2", marca: "#", code: "XYZ9001", nome: "TEATRO", ch: 30, media: "9,0", sigla: "APR" },
    ]));
    await escolher("historico_antigo.pdf");
    const ant = await waitFor(`document.querySelector("[data-historico-equivalentes]")?.innerText || null`);
    const mAnt = (await lerGrade()).marcas;
    check("grade histórico: currículo antigo marca as equivalentes (Química vale por duas), reprovada não marca, e a eletiva fica de fora", /Química Geral \(paga, por ECT2104\)/.test(ant ?? "") && /3 como pagas/.test(await ev(`document.querySelector("[data-historico-resumo]").innerText`)) && mAnt.ECT3206 === "feita" && mAnt.ECT3301 === "feita" && mAnt.ECT3207 === "feita" && mAnt.ECT3302 !== "feita" && /Não estão nesta estrutura[^.]*XYZ9001/.test(await ev(`document.querySelector("[data-historico-resumo]").innerText`)), String(ant).slice(0, 300));
    await semRolagem("[Matérias, currículo antigo]");
    await shot("grade-historico-antigo");
    await tap(`(b)=>b.dataset.acao==="desfazer-historico"`); await sleep(300);

    // arquivo que não é PDF: erro claro, nada muda
    await escolher("nao-e-pdf.pdf");
    const erroPdf = await waitFor(`document.querySelector("[data-historico-erro]")?.innerText || null`);
    check("grade histórico: arquivo que não é PDF dá erro claro e não mexe nas marcas", /não é um PDF/.test(erroPdf ?? "") && ordena((await lerGrade()).marcas) === ordena(antes.marcas), erroPdf);
  }
  // conteúdo: o "Lua 0/1" saiu dos cartões de tópico (Lua é opcional); abas do tópico também alinhadas
  await go("/quimica");
  const txtQ = await ev(`document.body.innerText`);
  check("conteúdo: cartões de tópico sem \"Lua x/y\"", !/Lua\s+\d+\/\d+/.test(txtQ) && /Estrutura atômica/i.test(txtQ), (txtQ.match(/Lua\s+\d+\/\d+/) || ["sem Lua x/y"])[0]);
  await go("/quimica/estrutura-atomica");
  await waitFor(`!!document.querySelector("[role=tablist]")`);
  const abT = await ev(medeAbas);
  check("conteúdo: abas do tópico alinhadas dentro da barra", abasAlinhadas(abT), JSON.stringify(abT));
  // empate de verdade: na ênfase, com 14 pagas e 6 sendo pagas, Sem vida não consegue terminar depois do Impossível
  // sem cair abaixo de 7 matérias por semestre. O motor confirma o empate antes, para o teste nunca passar vazio.
  {
    const comp = G.montarGrade(D.estruturas.computacao, D.componentes);
    const feitasE = ["ECT3101", "ECT3102", "ECT3103", "ECT3104", "ECT3105", "ECT3106", "ECT3107", "ECT3108", "DCO3002", "ECT3201", "ECT3202", "ECT3205", "ECT3207", "ECT3305", "ECT3302", "ECT3308", "ECT3695", "ECT3307", "ECT3414", "ECT3206"].filter((c) => comp.itens.has(c));
    const outrasE = G.outrasEstruturas(Object.values(D.estruturas), D.estruturas.computacao);
    const entsE = G.entradasDosPerfis(comp, { feitas: feitasE, quero: [], ...abertasDe(comp), sugerir: { notas: {}, outras: outrasE, nomes: {} } });
    const pI = G.planejar(comp, entsE.impossivel), pS = G.planejar(comp, entsE.semvida);
    const igualNoMotor = JSON.stringify(pI.semestres.map((s) => s.map((v) => v.code).sort())) === JSON.stringify(pS.semestres.map((s) => s.map((v) => v.code).sort()));
    const estE = { estrutura: "computacao", marcas: Object.fromEntries(feitasE.map((c) => [c, "feita"])), meta: 4, chMax: 0, periodos: 0, contarCursando: true, perfil: "semvida", linhas: [] };
    await ev(`localStorage.setItem("caderno:grade:v1", ${JSON.stringify(JSON.stringify(estE))}); true`);
    await go("/grade#plano");
    await waitFor(`document.querySelector("[data-grade-pronta]")`);
    await tap(`(b)=>b.dataset.acao==="montar"`); await sleep(600);
    const empE = await ev(`(()=>{const d=document.querySelector("[data-empate]");return d?{com:d.dataset.empate,t:d.innerText}:null})()`);
    const esperadoTxt = `com ${pS.nFalta} matérias, terminar em ${pS.semestres.length + 1} semestres deixaria a média abaixo de 7 por semestre, o mínimo do Sem vida`;
    check("grade plano: empate real na ênfase (Sem vida = Impossível) aparece com o motivo em números", igualNoMotor && empE?.com === "impossivel" && empE.t.includes(esperadoTxt), `motor igual=${igualNoMotor}; ${JSON.stringify(empE)}; esperado "${esperadoTxt}"`);
    await shot("grade-plano-empate");
  }
  check("grade: sem erro de runtime", errCount() === e0, errors.slice(e0).join(" || "));
  await ev(`localStorage.removeItem("caderno:grade:v1")`);
}

// /grade/party: três perfis (o meu, um que chega pelo link e um colado), resultado igual ao motor em node
if (only("party")) {
  // três jogadores, cada um num contexto de navegador próprio (localStorage separado, como três celulares), com a
  // rede local do jogo. O BroadcastChannel não atravessa contextos, então cada aba ganha um BroadcastChannel de
  // mentira que manda tudo para este script, e o script entrega nas outras abas: o site roda sem mudança nenhuma.
  const D = await import(`${ROOT}/src/content/grade/dados.ts`);
  const e0 = errCount();
  const CDP = process.env.E2E_CDP ?? 9333;
  const passo = (t) => console.log(`[party] ${t}`);
  const browserWs = new WebSocket((await (await fetch(`http://127.0.0.1:${CDP}/json/version`)).json()).webSocketDebuggerUrl);
  await new Promise((r) => (browserWs.onopen = r));
  let bi = 0;
  const bpend = new Map();
  browserWs.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && bpend.has(d.id)) { bpend.get(d.id)(d); bpend.delete(d.id); } };
  const bcdp = (method, params = {}) => new Promise((r) => { const k = ++bi; bpend.set(k, r); browserWs.send(JSON.stringify({ id: k, method, params })); });
  const FALSO_BC = `(()=>{const canais=new Map();
    window.__bcEntregar=(n,d)=>{for(const c of canais.get(n)??[])setTimeout(()=>c.onmessage&&c.onmessage({data:JSON.parse(d)}))};
    class BC{constructor(n){this.name=n;if(!canais.has(n))canais.set(n,new Set());canais.get(n).add(this);this.onmessage=null}
      postMessage(d){const j=JSON.stringify(d);window.__bcPost(JSON.stringify({n:this.name,d:j}));for(const c of canais.get(this.name)??[])if(c!==this)setTimeout(()=>c.onmessage&&c.onmessage({data:JSON.parse(j)}))}
      close(){canais.get(this.name)?.delete(this)}}
    window.BroadcastChannel=BC})()`;
  const abas = [];
  const aba = async (nome) => {
    const { result: { browserContextId } } = await bcdp("Target.createBrowserContext", {});
    const { result: { targetId } } = await bcdp("Target.createTarget", { url: "about:blank", browserContextId });
    const w = new WebSocket(`ws://127.0.0.1:${CDP}/devtools/page/${targetId}`);
    await new Promise((r) => (w.onopen = r));
    let i = 0;
    const pend = new Map();
    const eu = {};
    w.onmessage = (m) => {
      const d = JSON.parse(m.data);
      if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
      else if (d.method === "Runtime.bindingCalled" && d.params.name === "__bcPost") {
        const { n, d: dados } = JSON.parse(d.params.payload);
        for (const o of abas) if (o !== eu) o.mandar(`window.__bcEntregar&&window.__bcEntregar(${JSON.stringify(n)},${JSON.stringify(dados)})`);
      } else if (d.method === "Runtime.exceptionThrown") errors.push(`[${nome}] ` + (d.params.exceptionDetails.exception?.description?.slice(0, 300) ?? d.params.exceptionDetails.text));
      else if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") errors.push(`[${nome}] console.error: ` + d.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300));
    };
    const c = (method, params = {}) => new Promise((r) => { const k = ++i; pend.set(k, r); w.send(JSON.stringify({ id: k, method, params })); });
    const e = async (expr) => { const r = await c("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); return r.result?.exceptionDetails ? { EXC: r.result.exceptionDetails.exception?.description } : r.result?.result?.value; };
    await c("Runtime.enable"); await c("Page.enable");
    await c("Runtime.addBinding", { name: "__bcPost" });
    await c("Page.addScriptToEvaluateOnNewDocument", { source: FALSO_BC });
    await c("Emulation.setDeviceMetricsOverride", { width: VW, height: 892, deviceScaleFactor: 1, mobile: true });
    await c("Emulation.setTouchEmulationEnabled", { enabled: true });
    await c("Emulation.setFocusEmulationEnabled", { enabled: true });
    Object.assign(eu, {
      // sem esperar a resposta: entregar mensagem não pode travar quem mandou
      mandar: (expr) => { const k = ++i; w.send(JSON.stringify({ id: k, method: "Runtime.evaluate", params: { expression: expr } })); },
      ev: e,
      go: async (p, wait = 1500) => { await c("Page.navigate", { url: BASE + p }); await sleep(wait); },
      waitFor: async (expr, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await e(expr); if (v && !v.EXC) return v; await sleep(150); } return null; },
      tap: async (predSrc, sel = "button") => {
        const pt = await e(`(()=>{const el=[...document.querySelectorAll(${JSON.stringify(sel)})].find(${predSrc});if(!el)return null;el.scrollIntoView({block:"center"});const b=el.getBoundingClientRect();return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}})()`);
        if (!pt || pt.EXC) return null;
        await sleep(60);
        await c("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: pt.x, y: pt.y }] });
        await c("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        return pt;
      },
      shot: async (n) => { const r = await c("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(`${OUT}/${n}.png`, Buffer.from(r.result.data, "base64")); },
      fechar: async () => { w.close(); await bcdp("Target.closeTarget", { targetId }); await bcdp("Target.disposeBrowserContext", { browserContextId }); },
    });
    abas.push(eu);
    return eu;
  };
  const A = await aba("Ana");
  const B = await aba("Bia");
  const C = await aba("Caio");
  passo("três abas abertas");
  const ate = (est, n) => Object.fromEntries(D.estruturas[est].obrigatorias.filter((o) => o.nivel <= n).map((o) => [o.code, "feita"]));
  const grade = (est, marcas) => ({ estrutura: est, marcas, meta: 4, chMax: 0, periodos: 0, contarCursando: true, perfil: "adequado", linhas: [] });
  const perfis = [
    [A, grade("generalista", ate("generalista", 2)), { apelido: "Ana", avatar: { e: "🦊", c: 0 }, bloqueios: [], chMax: 360 }],
    [B, grade("generalista", ate("generalista", 2)), { apelido: "Bia", avatar: { e: "🐸", c: 2 }, bloqueios: ["2", "3", "4", "5", "6", "7"].flatMap((d) => [1, 2, 3, 4].map((a) => `${d}N${a}`)), chMax: 300 }],
    [C, grade("computacao", { ...ate("computacao", 2), DCA3606: "quero" }), { apelido: "Caio", avatar: { e: "🐙", c: 4 }, bloqueios: [], chMax: 420 }],
  ];
  for (const [P, g, p] of perfis) {
    await P.go("/sobre", 800);
    await P.ev(`localStorage.setItem("caderno:grade:v1", ${JSON.stringify(JSON.stringify(g))}); localStorage.setItem("caderno:party:v1", ${JSON.stringify(JSON.stringify(p))}); true`);
  }
  const tela = (P) => P.ev(`document.querySelector("[data-tela]")?.dataset.tela ?? ""`);
  const naTela = (P, t, ms = 8000) => P.waitFor(`document.querySelector('[data-tela="${t}"]') && !document.querySelector('[data-letreiro]') || null`, ms);
  const digitar = (P, sel, valor) => P.ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set;set.call(el,${JSON.stringify(valor)});el.dispatchEvent(new Event("input",{bubbles:true}));return true})()`);
  const tapSel = (P, sel) => P.tap(`(b)=>b.offsetParent`, sel);
  const semRolagem = async (P, nome) => { const sw = await P.ev("document.documentElement.scrollWidth"); check(`party: ${nome} sem rolagem horizontal`, sw <= VW, `scrollWidth=${sw}`); };

  // Ana: título → lobby vazio → criar
  await A.go("/grade/party?rede=local");
  await A.waitFor(`document.querySelector("[data-party-pronta]")`);
  check("party: abre na tela de título", (await tela(A)) === "titulo");
  await sleep(1800); await A.shot("party-titulo");
  await tapSel(A, "[data-start]");
  check("party: Entrar no lobby mostra o perfil com apelido e resumo da Grade", !!(await A.waitFor(`document.querySelector('[data-tela="lobby"] [data-perfil-apelido]')?.value==="Ana" && /Generalista|generalista/i.test(document.querySelector("[data-perfil-resumo]").innerText) || null`)));
  check("party: lobby vazio diz que não há party aberta", !!(await A.waitFor(`document.querySelector("[data-lobby-vazio]") && /Nenhuma party aberta/.test(document.querySelector("[data-lobby-vazio]").innerText) || null`)));
  await A.shot("party-lobby");
  await tapSel(A, "[data-criar]");
  await naTela(A, "criar");
  await digitar(A, "[data-party-nome]", "Turma do fundão");
  await tapSel(A, "[data-com-senha]");
  await A.waitFor(`document.querySelector("[data-party-senha]")`);
  await digitar(A, "[data-party-senha]", "bora");
  await A.shot("party-criar");
  await semRolagem(A, "criar");
  await tapSel(A, "[data-abrir]");
  await A.waitFor(`document.querySelector('[data-tela="sala"]') || null`);
  check("party: quem abre a party vai direto à sala, sem letreiro por cima", !(await A.ev(`!!document.querySelector("[data-letreiro]")`)));
  check("party: Abrir a party leva à sala de espera, com a Ana de host", !!(await naTela(A, "sala")) && /Ana/.test(await A.ev(`document.querySelector('[data-jogador="Ana"]')?.innerText`)));
  const link = await A.ev(`document.querySelector("[data-convite]")?.innerText`);
  check("party: o convite tem sala, host e a marca de senha, sem a senha", /\/grade\/party\?rede=local#entrar=[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]+\.s$/.test(link) && !/bora/.test(link), link);

  passo("party criada");
  // Bia: pelo lobby, com a senha
  await B.go("/grade/party?rede=local");
  await B.waitFor(`document.querySelector("[data-party-pronta]")`);
  await B.tap(`(b)=>b.offsetParent`, "[data-start]");
  const anuncio = await B.waitFor(`document.querySelector('[data-anuncio="Turma do fundão"]')?.innerText || null`, 12000);
  check("party: a party aberta aparece no lobby da Bia com 1 pessoa e senha", /1 pessoa/.test(anuncio ?? "") && /senha/.test(anuncio ?? ""), anuncio);
  await sleep(700); // a tela do lobby ainda pode estar entrando (desfocada)
  await B.shot("party-lobby-com-party");
  await B.tap(`(b)=>b.offsetParent`, '[data-anuncio="Turma do fundão"] button');
  await B.waitFor(`document.querySelector("[data-senha-entrar]")`);
  await digitar(B, "[data-senha-entrar]", "bora");
  await B.tap(`(b)=>b.offsetParent && /Entrar/.test(b.innerText)`, '[data-anuncio="Turma do fundão"] button[type=submit]');
  check("party: Bia entra pelo lobby com a senha", !!(await naTela(B, "sala", 12000)));

  passo("Bia na sala");
  // Caio: pelo link do convite
  await C.go(link.replace(/^https?:\/\/[^/]+/, ""), 1500);
  check("party: o link do convite abre a tela de convite pedindo a senha", !!(await C.waitFor(`!!document.querySelector('[data-tela="convite"] [data-senha-entrar]') || null`)));
  check("party: o endereço fica limpo depois de ler o convite", !(await C.ev("location.hash")));
  await digitar(C, "[data-senha-entrar]", "bora");
  await C.tap(`(b)=>b.offsetParent`, "[data-entrar-convite]");
  const chegada = await C.waitFor(`document.querySelector("[data-letreiro-jogadores]")?.innerText || null`, 12000);
  check("party: quem chega vê no letreiro quem já está na party", /Ana/.test(chegada ?? "") && /Bia/.test(chegada ?? "") && !/Caio/.test(chegada ?? ""), chegada);
  await sleep(1200); await C.shot("party-chegada");
  check("party: Caio entra pelo convite", !!(await naTela(C, "sala", 12000)));
  const nomes = (P) => P.ev(`[...document.querySelectorAll("[data-jogador]")].map(x=>x.dataset.jogador).sort().join(",")`);
  await A.waitFor(`document.querySelectorAll("[data-jogador]").length===3 || null`);
  check("party: as três abas veem Ana, Bia e Caio na sala", (await nomes(A)) === "Ana,Bia,Caio" && (await nomes(B)) === "Ana,Bia,Caio" && (await nomes(C)) === "Ana,Bia,Caio", `${await nomes(A)} | ${await nomes(B)} | ${await nomes(C)}`);
  check("party: só o host tem Começar; os outros esperam", !!(await A.ev(`!!document.querySelector("[data-comecar]")`)) && (await B.ev(`!document.querySelector("[data-comecar]") && !!document.querySelector("[data-esperando-host]")`)));
  await A.ev("scrollTo(0,0)"); await sleep(300); await A.shot("party-sala");
  await semRolagem(A, "sala");
  await B.tap(`(b)=>b.offsetParent`, '[data-reagir="🔥"]');
  check("party: a reação da Bia sobe na tela da Ana", !!(await A.waitFor(`!!document.querySelector('[data-reacao="🔥"]') || null`, 4000)));

  // Caio sai e volta à mesma party na mesma página: ela se recarrega sozinha e retoma o convite, sem guardar a senha
  await C.ev("window.__antesDaVolta = true");
  await C.tap(`(b)=>b.offsetParent`, "[data-sair]");
  await naTela(C, "lobby");
  check("party: quando o Caio sai, a sala da Ana fica com dois", !!(await A.waitFor(`document.querySelectorAll("[data-jogador]").length===2 || null`, 10000)));
  await C.waitFor(`document.querySelector('[data-anuncio="Turma do fundão"] button')`, 15000);
  await sleep(700);
  await C.tap(`(b)=>b.offsetParent`, '[data-anuncio="Turma do fundão"] button');
  await C.waitFor(`document.querySelector("[data-senha-entrar]")`);
  await digitar(C, "[data-senha-entrar]", "bora");
  await C.tap(`(b)=>b.offsetParent && /Entrar/.test(b.innerText)`, '[data-anuncio="Turma do fundão"] button[type=submit]');
  const pediu = await C.waitFor(`!window.__antesDaVolta && document.querySelector('[data-tela="convite"] [data-senha-entrar]') ? "sim" : null`, 12000);
  const guardou = await C.ev(`JSON.stringify(Object.entries(sessionStorage))`);
  check("party: voltar à mesma party recarrega a página e retoma o convite, sem guardar a senha", pediu === "sim" && !/bora/.test(guardou), `${pediu} ${guardou}`);
  await sleep(500);
  await digitar(C, "[data-senha-entrar]", "bora");
  await C.tap(`(b)=>b.offsetParent`, "[data-entrar-convite]");
  check("party: Caio está de volta à sala, e a Ana vê os três", !!(await naTela(C, "sala", 12000)) && !!(await A.waitFor(`document.querySelectorAll("[data-jogador]").length===3 || null`, 10000)));

  passo("três na sala");
  // fase 1: horários
  await A.tap(`(b)=>b.offsetParent`, "[data-comecar]");
  const fase1 = [await naTela(A, "horarios"), await naTela(B, "horarios"), await naTela(C, "horarios")];
  check("party: Começar leva as três abas para os horários", fase1.every(Boolean));
  // Bia: toque alterna uma aula; arrastar pinta uma coluna inteira da manhã de segunda
  const aula = (P, b) => P.ev(`document.querySelector('[data-aula="${b}"]')?.getAttribute("aria-pressed")`);
  const antes = await aula(B, "3M1");
  await B.tap(`(b)=>true`, '[data-aula="3M1"]');
  check("party: tocar numa aula alterna livre/ocupado", (await aula(B, "3M1")) !== antes && (await aula(B, "3M1")) !== null, `${antes} → ${await aula(B, "3M1")}`);
  const pt = async (b) => B.ev(`(()=>{const r=document.querySelector('[data-aula="${b}"]').getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}})()`);
  await B.ev(`document.querySelector('[data-aula="2N1"]').scrollIntoView({block:"center"}); true`);
  const [p1, p4] = [await pt("2N1"), await pt("2N4")];
  // arrastar: pointerdown na primeira aula e pointermove pelas outras, como o dedo faz
  await B.ev(`(async()=>{const g=document.querySelector("[data-grade-pintar]");const ev=(t,el,x,y)=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:7,pointerType:"touch",clientX:x,clientY:y,isPrimary:true}));
    const a=document.querySelector('[data-aula="2N1"]');ev("pointerdown",a,${p1.x},${p1.y});
    for(const k of ["2N2","2N3","2N4"]){const r=document.querySelector('[data-aula="'+k+'"]').getBoundingClientRect();ev("pointermove",g,r.x+r.width/2,r.y+r.height/2);await new Promise(r=>setTimeout(r,30));}
    ev("pointerup",g,${p4.x},${p4.y});return true})()`);
  await sleep(200);
  const noites = await B.ev(`["2N1","2N2","2N3","2N4"].map(b=>document.querySelector('[data-aula="'+b+'"]').getAttribute("aria-pressed")).join(",")`);
  check("party: arrastar pinta as aulas por onde o dedo passa", noites === "true,true,true,true", noites);
  await B.shot("party-horarios");
  // passo 2: limites
  await B.tap(`(b)=>b.offsetParent`, "[data-proximo]");
  await B.waitFor(`!!document.querySelector('[data-limite="horas"]')`);
  const marcada = (id) => B.ev(`document.querySelector('[data-limite="${id}"] [aria-checked=true]')?.innerText ?? "nenhuma"`);
  const teto = (h) => B.waitFor(`document.querySelector("[data-teto]")?.innerText.includes(${JSON.stringify(h)}) && document.querySelector("[data-teto]").innerText || null`);
  check("party: as horas salvas de antes continuam (300 h = 20 h por semana)", (await marcada("horas")) === "20 h" && !!(await teto("20 h")), `${await marcada("horas")} ${await B.ev(`document.querySelector("[data-teto]")?.innerText`)}`);
  await B.tap(`(b)=>b.dataset.v==="0"`, '[data-limite="horas"] button');
  check("party: horas no automático são um semestre cheio da estrutura (390 h = 26 h)", !!(await teto("26 h")) && (await marcada("horas")) === "auto", await B.ev(`document.querySelector("[data-teto]")?.innerText`));
  await B.tap(`(b)=>b.dataset.v==="600"`, '[data-limite="horas"] button');
  check("party: sem limite de horas vai até o teto do SIGAA (480 h = 32 h)", !!(await teto("32 h")) && (await marcada("horas")) === "sem limite");
  // mínimo e máximo de matérias não se contradizem: o último toque puxa o outro
  await B.tap(`(b)=>b.dataset.v==="6"`, '[data-limite="semMin"] button');
  await B.tap(`(b)=>b.dataset.v==="4"`, '[data-limite="semN"] button');
  const puxou = [await marcada("semMin"), await marcada("semN")].join();
  await B.tap(`(b)=>b.dataset.v==="7"`, '[data-limite="semMin"] button');
  check("party: o mínimo de matérias acompanha o máximo, e o máximo acompanha o mínimo", puxou === "4,4" && (await marcada("semMin")) === "7" && (await marcada("semN")) === "7", `${puxou} → ${await marcada("semMin")},${await marcada("semN")}`);
  for (const id of ["semMin", "semN"]) await B.tap(`(b)=>b.dataset.v==="livre"`, `[data-limite="${id}"] button`);
  check("party: os dois voltam para auto e sem limite", (await marcada("semMin")) === "auto" && (await marcada("semN")) === "sem limite");
  await B.tap(`(b)=>b.dataset.v==="240"`, '[data-limite="horas"] button');
  check("party: 240 h no semestre aparecem como 16 h por semana, com a vibe", /16 h · normal/.test((await teto("16 h")) ?? ""));
  await B.tap(`(b)=>b.dataset.v==="2"`, '[data-limite="diaN"] button');
  await B.tap(`(b)=>b.dataset.v==="4"`, '[data-limite="diaH"] button');
  await B.tap(`(b)=>b.dataset.v==="dias"`, '[data-limite="estilo"] button');
  await sleep(200);
  await B.shot("party-limites");
  await semRolagem(B, "limites");
  // passo 3: as matérias. Primeiro onde a galera deve estar; em qualquer uma, todos os professores e turmas
  await B.tap(`(b)=>b.offsetParent`, "[data-proximo]");
  await B.waitFor(`document.querySelectorAll("[data-galera] [data-materia-party]").length > 2 || null`);
  await sleep(300);
  const gal = await B.ev(`(()=>{const ms=[...document.querySelectorAll("[data-galera] [data-materia-party]")];return {n:ms.length,abertas:ms.filter(m=>m.querySelector("[aria-expanded=true]")).length,quem:[...new Set([...document.querySelectorAll("[data-chance-de]")].map(x=>x.dataset.chanceDe))].sort().join(","),ps:[...document.querySelectorAll("[data-chance-de]")].map(x=>Number(x.dataset.p))}})()`);
  await B.shot("party-galera");
  check("party: a lista da galera mostra só os outros, com a chance de 5 em 5", gal.quem === "Ana,Caio" && gal.abertas === 0 && gal.ps.every((x) => x >= 5 && x <= 95 && x % 5 === 0), JSON.stringify(gal).slice(0, 300));
  await semRolagem(B, "matérias");
  const { turmasPorCodigo } = await import(`${ROOT}/src/lib/horario.ts`);
  const { opcoesDeTurma } = await import(`${ROOT}/src/lib/party.ts`);
  const { turmas: todasTurmas } = await import(`${ROOT}/src/content/grade/turmas.ts`);
  const { docentesDaTurma: quemDa } = await import(`${ROOT}/src/content/grade/docentes.ts`);
  const porCod = turmasPorCodigo(todasTurmas);
  /** O que falta na lista aberta de uma matéria, contra os dados: turma, professor ou horário. */
  const faltaNaLista = async (P, onde) => {
    const v = await P.ev(`(()=>{const u=document.querySelector(${JSON.stringify(`${onde} [data-turmas-de]`)});if(!u)return null;return {code:u.dataset.turmasDe,turmas:[...u.querySelectorAll("[data-turma-da]")].map(t=>[t.dataset.turmaDa,t.closest("[data-professor-da]").dataset.professorDa,t.innerText.replace(/\\s+/g," ")]),estrelas:u.querySelectorAll("[data-gosto]").length}})()`);
    if (!v) return "nenhuma lista aberta";
    const quer = opcoesDeTurma(porCod, v.code).map((o) => o.turma);
    const erros = quer.filter((t) => !v.turmas.some((x) => x[0] === t)).map((t) => `falta a turma ${t}`);
    if (v.turmas.length !== quer.length) erros.push(`${v.turmas.length} de ${quer.length} turmas`);
    for (const [t, ids, texto] of v.turmas) {
      const certo = quemDa[`${v.code}/${t}`] ?? [];
      if (!t.includes("+") && certo.join() !== ids) erros.push(`${t}: ${ids} em vez de ${certo}`);
      if (!/(manhã|tarde|noite|horário)/.test(texto)) erros.push(`${t} sem horário: ${texto}`);
    }
    return erros.length ? `${v.code}: ${erros.join("; ")}` : v;
  };
  await B.tap(`(b)=>b.offsetParent`, "[data-galera] [data-materia-party] > button");
  await sleep(250);
  const l1 = await faltaNaLista(B, "[data-galera]");
  await B.shot("party-galera-aberta");
  check("party: a matéria aberta mostra todos os professores e todas as turmas, com a estrela", typeof l1 === "object" && l1.estrelas > 0 && l1.turmas.length > 3, typeof l1 === "string" ? l1 : JSON.stringify(l1).slice(0, 200));
  check("party: ao lado da turma aparece quem deve estar nela", (await B.ev(`document.querySelectorAll("[data-na-turma]").length`)) > 0);
  // escolher uma turma ali vale como resposta; tocar de novo desfaz
  const ajB = async () => JSON.parse(await B.ev(`localStorage.getItem("caderno:party:v1")`)).ajustes;
  await B.tap(`(b)=>b.offsetParent`, "[data-galera] [data-escolher]");
  await sleep(200);
  const pegou = await B.ev(`(()=>{const b=document.querySelector("[data-escolher][aria-pressed=true]");return b?b.closest("[data-materia-party]").dataset.materiaParty+"/"+b.dataset.escolher:null})()`);
  const guardada = (await ajB()).aceitas ?? {};
  await B.shot("party-escolhida");
  check("party: Quero na lista escolhe a turma e fica guardado", !!pegou && guardada[pegou.split("/")[0]] === pegou.split("/")[1], `${pegou} ${JSON.stringify(guardada)}`);
  await B.tap(`(b)=>b.offsetParent`, "[data-escolher][aria-pressed=true]");
  await sleep(200);
  check("party: tocar de novo desfaz a escolha", Object.keys((await ajB()).aceitas ?? {}).length === 0, JSON.stringify(await ajB()));
  // as outras listas e a busca
  await B.tap(`(b)=>b.offsetParent`, '[data-aba="optativas"]');
  const opt = await B.waitFor(`(()=>{const ms=[...document.querySelectorAll('[data-lista-materias="optativas"] > li')];return ms.length?{n:ms.length,codes:ms.map(m=>m.dataset.materiaParty),texto:ms[0].innerText}:null})()`);
  const daGen = D.estruturas.generalista;
  check("party: a lista de optativas sugere só optativas da estrutura, com o motivo", opt?.n >= 5 && opt.codes.every((c) => daGen.optativas.includes(c) && !daGen.obrigatorias.some((o) => o.code === c)) && /continua|departamento|obrigatória|libera|você marcou/.test(opt.texto), JSON.stringify(opt).slice(0, 300));
  await B.shot("party-optativas");
  await B.tap(`(b)=>b.offsetParent`, '[data-aba="obrigatorias"]');
  const obr = await B.waitFor(`(()=>{const ms=[...document.querySelectorAll('[data-lista-materias="obrigatorias"] > li')];return ms.length?ms.map(m=>m.dataset.materiaParty):null})()`);
  check("party: a lista de obrigatórias traz as que ela já pode pagar", obr?.length > 3 && obr.includes("ECT3302") && obr.every((c) => daGen.obrigatorias.some((o) => o.code === c)), String(obr));
  await digitar(B, "[data-busca-party]", "calculo diferencial e integral i");
  const bus = await B.waitFor(`(()=>{const ms=[...document.querySelectorAll('[data-lista-materias="busca"] > li')];return ms.length?ms.map(m=>[m.dataset.materiaParty,m.innerText]):null})()`);
  check("party: a busca acha sem acento, e diz por que não dá para pagar o que ela já pagou", bus?.[0]?.[0] === "ECT3302" && /você já pagou/.test(bus.find((x) => x[0] === "ECT3207")?.[1] ?? ""), JSON.stringify(bus).slice(0, 300));
  await digitar(B, "[data-busca-party]", "");
  await B.tap(`(b)=>b.offsetParent`, '[data-info="Sobre estas listas"]');
  await sleep(250);
  check("party: o botão de info diz de onde saem as turmas e a chance", /SIGAA, consultado em \d\d\/\d\d\/\d{4}/.test((await B.ev(`document.querySelector("[data-info-aberto]")?.innerText`)) ?? "") && /alunos do C&T/.test((await B.ev(`document.querySelector("[data-info-aberto]")?.innerText`)) ?? ""));
  await B.shot("party-materias-info");
  await B.tap(`(b)=>b.getAttribute("aria-label")==="Fechar"`, "[data-info-aberto] button");
  await sleep(200);
  // passo 4: perguntas. Aceita a primeira, pede outro professor na seguinte, desfaz e segue até acabar
  await B.tap(`(b)=>b.offsetParent`, "[data-proximo]");
  const perg = () => B.waitFor(`document.querySelector("[data-pergunta]")?.dataset.pergunta ?? null`);
  const q1 = await perg();
  await sleep(500); await B.shot("party-pergunta");
  await semRolagem(B, "perguntas");
  // a estrela marca o professor sem trocar a pergunta que está na tela
  const estrela = () => B.ev(`document.querySelector("[data-pergunta] [data-gosto]")?.getAttribute("aria-pressed") ?? "sem professor"`);
  await B.tap(`(b)=>b.offsetParent`, "[data-pergunta] [data-gosto]");
  await sleep(300);
  const marcado = await estrela();
  await B.shot("party-pergunta-estrela");
  check("party: a estrela marca o professor e a pergunta continua a mesma", marcado === "true" && (await perg()) === q1, `${marcado} ${await perg()}`);
  await B.tap(`(b)=>b.offsetParent`, "[data-pergunta] [data-gosto]");
  await sleep(200);
  check("party: tocar de novo tira a estrela", (await estrela()) === "false", await estrela());
  // todos os professores e turmas também no cartão da pergunta
  await B.tap(`(b)=>b.offsetParent`, "[data-ver-todas]");
  await sleep(250);
  const l2 = await faltaNaLista(B, "[data-pergunta]");
  await B.shot("party-pergunta-todas");
  check("party: no cartão da pergunta, Ver todas mostra todos os professores e turmas", typeof l2 === "object" && l2.code === q1.split("/")[0], typeof l2 === "string" ? l2 : l2.code);
  await B.tap(`(b)=>b.offsetParent`, "[data-ver-todas]");
  // dedo nervoso: toques seguidos valem por uma resposta só, senão a pessoa aceitaria uma turma que nem viu
  for (let i = 0; i < 3; i++) await B.tap(`(b)=>b.offsetParent`, '[data-resposta="quero"]');
  const q2 = await B.waitFor(`(()=>{const x=document.querySelector("[data-pergunta]")?.dataset.pergunta;return x&&x!==${JSON.stringify(q1)}?x:null})()`);
  check("party: depois de aceitar uma turma, vem outra pergunta", !!q1 && !!q2 && q1.split("/")[0] !== q2.split("/")[0], `${q1} → ${q2}`);
  await sleep(700);
  const seguidos = { aceitas: Object.keys((await ajB()).aceitas ?? {}), n: await B.ev(`[...document.querySelectorAll("p")].map((p)=>p.textContent).find((t)=>/^pergunta \\d+$/.test(t))`), q: await perg() };
  check("party: três toques seguidos respondem só a pergunta que estava na tela", seguidos.aceitas.length === 1 && seguidos.n === "pergunta 2" && seguidos.q === q2, JSON.stringify(seguidos));
  check("party: a turma aceita e os limites ficam guardados", (await ajB()).aceitas?.[q1.split("/")[0]] === q1.split("/")[1] && (await ajB()).diaN === 2 && (await ajB()).diaH === 4 && (await ajB()).estilo === "dias", JSON.stringify(await ajB()));
  await sleep(300);
  await B.tap(`(b)=>b.offsetParent`, '[data-resposta="depois"]');
  await B.waitFor(`(()=>{const x=document.querySelector("[data-pergunta]")?.dataset.pergunta;return !x||x!==${JSON.stringify(q2)}||null})()`);
  await sleep(300);
  await B.tap(`(b)=>b.offsetParent`, "[data-desfazer]");
  check("party: desfazer volta à pergunta anterior", (await B.waitFor(`document.querySelector("[data-pergunta]")?.dataset.pergunta===${JSON.stringify(q2)}||null`)) === true && !(await ajB()).puladas, JSON.stringify(await ajB()));
  await sleep(350);
  const q3 = await perg();
  await B.tap(`(b)=>b.offsetParent`, "[data-ver-todas]");
  await sleep(200);
  const outraT = await B.ev(`[...document.querySelectorAll("[data-pergunta] [data-escolher]")].map(b=>b.dataset.escolher).find(t=>t!==${JSON.stringify(q3?.split("/")[1])}) ?? null`);
  if (outraT) {
    await B.tap(`(b)=>b.dataset.escolher===${JSON.stringify(outraT)}`, "[data-pergunta] [data-escolher]");
    await B.waitFor(`(()=>{const x=document.querySelector("[data-pergunta]")?.dataset.pergunta;return x!==${JSON.stringify(q3)}||null})()`);
    check("party: escolher outra turma na lista do cartão responde a pergunta", (await ajB()).aceitas?.[q3.split("/")[0]] === outraT, `${q3} → ${outraT} ${JSON.stringify((await ajB()).aceitas)}`);
  }
  for (let i = 0; i < 14 && !(await B.ev(`!!document.querySelector("[data-perguntas-fim]")`)); i++) {
    await sleep(350);
    await B.tap(`(b)=>b.offsetParent`, i === 0 ? '[data-resposta="horario"],[data-resposta="quero"]' : '[data-resposta="quero"]');
    await sleep(500);
  }
  const fimB = await B.ev(`document.querySelector("[data-resumo-agenda]")?.innerText ?? ""`);
  const dia = /até (\d+) matérias? e (\d+) h num dia/.exec(fimB);
  check("party: as perguntas acabam numa agenda dentro dos limites do dia", !!dia && Number(dia[1]) <= 2 && Number(dia[2]) <= 4, fimB);
  await B.shot("party-perguntas-fim");
  const salvo = JSON.parse(await B.ev(`localStorage.getItem("caderno:party:v1")`));
  check("party: os horários e o teto ficam guardados no navegador", salvo.chMax === 240 && !salvo.bloqueios.includes("2N1") && salvo.bloqueios.includes("3M1") === (antes === "true"), JSON.stringify(salvo));
  await B.tap(`(b)=>b.offsetParent`, "[data-pronto]");
  check("party: depois de pronta, a lista da galera continua na tela de espera", !!(await B.waitFor(`document.querySelector("[data-estou-pronto]") && document.querySelectorAll("[data-galera] [data-materia-party]").length > 2 || null`)) && !(await B.ev(`!!document.querySelector("[data-escolher]")`)));
  await sleep(300); await B.shot("party-pronta");
  for (const P of [C, A]) await P.tap(`(b)=>b.offsetParent`, "[data-pular-tudo]"); // quem não quer responder fica pronto direto
  check("party: o host vê os três prontos", !!(await A.waitFor(`document.querySelectorAll("[data-pronto-de][data-ok]").length===3 || null`)));
  await A.shot("party-horarios-prontos");

  passo("horários prontos");
  // fase 2: votação. Bia passa na 2ª proposta; o resto vota Bora em tudo
  await A.tap(`(b)=>b.offsetParent`, "[data-rodar]");
  check("party: Rodar leva à votação nas três abas", !!(await naTela(A, "votacao")) && !!(await naTela(B, "votacao")) && !!(await naTela(C, "votacao")));
  const vistas = [];
  let passou = null;
  let fechou = 0;
  let shotVoto = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 120_000) {
    if ((await tela(A)) === "semana") break;
    const n = Number(await A.ev(`document.querySelector("[data-proposta]")?.dataset.proposta ?? 0`));
    if (!n || vistas.includes(n)) { await sleep(250); continue; }
    if (await A.ev(`!!document.querySelector("[data-resultado]")`)) { await sleep(250); continue; }
    vistas.push(n);
    const materia = await A.ev(`document.querySelector("[data-proposta-materia]")?.innerText`);
    passo(`proposta ${n}: ${materia}`);
    if (!shotVoto) { await sleep(900); await A.shot("party-votacao"); shotVoto = true; }
    for (const [P, nome] of [[A, "Ana"], [B, "Bia"], [C, "Caio"]]) {
      const pode = await P.waitFor(`document.querySelector('[data-proposta="${n}"]') && (document.querySelector('[data-votar]') ? "sim" : "nao") || null`, 4000);
      if (pode !== "sim") continue;
      const sim = !(nome === "Bia" && n === 2);
      if (!sim) passou = materia;
      await P.tap(`(b)=>b.offsetParent`, `[data-votar="${sim ? "sim" : "nao"}"]`);
      await sleep(120);
    }
    const r = await A.waitFor(`document.querySelector("[data-resultado]")?.dataset.resultado || null`, 6000);
    if (r === "fechou") fechou++;
    if (fechou === 1 && r === "fechou") await A.shot("party-resultado");
  }
  check("party: a votação passou por várias propostas e fechou pactos", vistas.length >= 2 && fechou >= 1, `propostas=${vistas.length} fechadas=${fechou}`);
  check("party: Bia passou numa matéria", !!passou, String(passou));

  passo("votação acabou");
  // fase 3: semanas
  const fim3 = [await naTela(A, "semana", 20000), await naTela(B, "semana", 20000), await naTela(C, "semana", 20000)];
  check("party: depois da última proposta, as três abas vão para as semanas", fim3.every(Boolean));
  await sleep(1200);
  await A.shot("party-semana");
  {
    const X = await import(`${ROOT}/src/content/grade/docentes.ts`);
    const ruins = await A.ev(`JSON.stringify([...document.querySelectorAll("[data-escolha]")].map(li=>[li.dataset.escolha, li.querySelector("[data-professores-turma]")?.innerText ?? ""]))`);
    const erradas = JSON.parse(ruins ?? "[]").filter(([k, t]) => (X.docentesDaTurma[k] ?? []).some((id) => !t.includes(X.docentes[id].nome)));
    check("party: a semana mostra o professor de cada turma", ruins && ruins !== "[]" && erradas.length === 0, JSON.stringify(erradas));
  }
  await semRolagem(A, "semana");
  const minhaSemana = await B.ev(`[...document.querySelectorAll("[data-escolha] .font-semibold")].map(x=>x.innerText)`);
  check("party: a semana da Bia abre com ela e não tem a matéria em que passou", Array.isArray(minhaSemana) && minhaSemana.length > 0 && !minhaSemana.includes(passou) && /Sua semana/.test(await B.ev(`document.querySelector('[data-tela="semana"]').innerText`)), JSON.stringify(minhaSemana));
  const resumoBia = await B.ev(`document.querySelector("[data-semana-resumo]")?.innerText`);
  const hBia = Number(/(\d+) h de 240 h/.exec(resumoBia ?? "")?.[1] ?? NaN);
  check("party: a Bia ficou dentro do teto de 240 h", hBia <= 240, resumoBia);
  const juntas = (P) => P.ev(`document.querySelector("[data-juntas]")?.innerText ?? ""`);
  const [jA, jB, jC] = [await juntas(A), await juntas(B), await juntas(C)];
  check("party: as três abas mostram as mesmas turmas juntas", jA.length > 0 && jA === jB && jA === jC, `${jA.length} ${jB.length} ${jC.length}`);
  await A.tap(`(b)=>b.offsetParent`, '[data-pessoa="Bia"]');
  check("party: tocar na Bia mostra a semana dela no host", !!(await A.waitFor(`/Semana de Bia/.test(document.querySelector('[data-tela="semana"]').innerText) || null`)));
  await A.shot("party-semana-bia");
  await B.shot("party-semana-da-bia");

  // a semana como imagem: PNG de verdade, uma pessoa ou todo mundo (o mais alto), feita no aparelho. O teste guarda o
  // blob na criação, porque a CSP do site estático não deixa a página buscar um blob: com fetch
  const imagem = async (rotulo) => {
    await A.ev(`(()=>{window.__img=null;navigator.canShare=undefined;if(!window.__clique){window.__blobs=new Map();const criar=URL.createObjectURL;URL.createObjectURL=(b)=>{const u=criar.call(URL,b);window.__blobs.set(u,b);return u};window.__clique=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download)window.__img={nome:this.download,href:this.href};else window.__clique.call(this)}}return true})()`);
    await A.tap(`(b)=>b.offsetParent && b.innerText.trim()===${JSON.stringify(rotulo)}`, "[data-imagem] button");
    return A.waitFor(`(async()=>{if(!window.__img)return null;const b=window.__blobs.get(window.__img.href);const i=await createImageBitmap(b);const d=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});return {nome:window.__img.nome,tipo:b.type,w:i.width,h:i.height,dados:d.split(",")[1]}})()`, 10000);
  };
  const [umaS, todasS] = [await imagem("Imagem desta semana"), await imagem("Imagem de todo mundo")];
  for (const [i, n] of [[umaS, "party-imagem-uma"], [todasS, "party-imagem-todas"]]) if (i?.dados) fs.writeFileSync(`${OUT}/${n}.png`, Buffer.from(i.dados, "base64"));
  check("party: a semana vira PNG, de uma pessoa e de todo mundo", umaS?.tipo === "image/png" && umaS.w === 1080 && umaS.nome === "minha-semana.png" && todasS?.w === 1080 && todasS.nome === "nossa-semana.png" && todasS.h > umaS.h * 1.8, JSON.stringify([umaS, todasS].map((i) => i && { ...i, dados: i.dados?.length })));

  passo("semanas conferidas");
  // fim: Caio sai, Ana fecha, Bia vê o fim
  await C.tap(`(b)=>b.offsetParent`, "[data-sair]");
  check("party: Caio saiu e a Ana vê o aviso", !!(await A.waitFor(`/Caio saiu/.test(document.body.innerText) || null`, 10000)));
  await A.tap(`(b)=>b.offsetParent`, "[data-sair]");
  check("party: o host fecha e a Bia vê o fim com o motivo", /host fechou/.test((await B.waitFor(`document.querySelector("[data-fim-motivo]")?.innerText || null`, 10000)) ?? ""));
  await sleep(700);
  await B.shot("party-fim");
  await B.tap(`(b)=>b.offsetParent`, "[data-voltar-lobby]");
  check("party: do fim volta ao lobby, sem a party fechada na lista", !!(await naTela(B, "lobby")) && !!(await B.waitFor(`!document.querySelector('[data-anuncio="Turma do fundão"]') && !!document.querySelector("[data-lobby-status]") || null`, 8000)));
  passo("sozinha");
  // Dani sozinha, com quase todas as obrigatórias pagas: o site completa a semana com optativas, no automático
  const E = await aba("Dani");
  await E.go("/sobre", 800);
  const gradeDani = grade("generalista", { ...ate("generalista", 3), DCO3001: "feita" });
  gradeDani.linhas = [{ id: "1", code: "DCO3001", nome: "Sinais e Sistemas Lineares", ch: 60, nota: "9,1", situacao: "aprovado" }];
  await E.ev(`localStorage.setItem("caderno:grade:v1", ${JSON.stringify(JSON.stringify(gradeDani))}); localStorage.setItem("caderno:party:v1", ${JSON.stringify(JSON.stringify({ apelido: "Dani", avatar: { e: "🦉", c: 1 }, bloqueios: [], chMax: 360 }))}); true`);
  await E.go("/grade/party?rede=local");
  await E.waitFor(`!!document.querySelector("[data-party-pronta]")`);
  await tapSel(E, "[data-start]");
  await naTela(E, "lobby"); await sleep(500);
  await tapSel(E, "[data-criar]");
  await naTela(E, "criar"); await sleep(500);
  await tapSel(E, "[data-abrir]");
  await naTela(E, "sala"); await sleep(600); // a tela ainda sobe por meio segundo, e o toque mira onde o botão estava
  await tapSel(E, "[data-comecar]");
  check("party: dá para começar sozinha", !!(await naTela(E, "horarios")));
  await sleep(300);
  await tapSel(E, '[data-ir-passo="limites"]');
  const eT = await E.waitFor(`/26 h/.test(document.querySelector("[data-teto]")?.innerText ?? "") && document.querySelector('[data-limite="horas"] [aria-checked=true]')?.innerText || null`);
  check("party: o padrão de antes (360 h) passa a ser o automático", eT === "auto", String(eT));
  await E.tap(`(b)=>b.dataset.v==="6"`, '[data-limite="semMin"] button');
  await tapSel(E, '[data-ir-passo="matérias"]');
  const abasE = await E.waitFor(`(()=>{const a=[...document.querySelectorAll("[data-aba]")];return a.length?{abas:a.map(x=>x.dataset.aba).join(),n:document.querySelectorAll('[data-lista-materias="optativas"] > li').length||null}:null})()`);
  check("party: sozinha, o passo de matérias existe e abre nas optativas", abasE?.abas === "optativas,obrigatorias" && abasE.n >= 5, JSON.stringify(abasE));
  // escolher uma sugerida ali mesmo: ela fica no lugar, marcada, e a lista não pula
  const listaE = () => E.ev(`[...document.querySelectorAll('[data-lista-materias="optativas"] > li')].map(l=>l.dataset.materiaParty)`);
  const antesE = await listaE();
  const segunda = '[data-lista-materias="optativas"] > li:nth-child(2)';
  await tapSel(E, `${segunda} > button`);
  await sleep(250);
  await tapSel(E, `${segunda} [data-escolher]`);
  await sleep(700);
  const depoisE = await listaE();
  check("party: a optativa escolhida continua no mesmo lugar da lista, marcada", depoisE.slice(0, antesE.length).join() === antesE.join() && /você escolheu esta/.test(await E.ev(`document.querySelector(${JSON.stringify(segunda)}).innerText`)) && (await E.ev(`!!document.querySelector(${JSON.stringify(`${segunda} [data-escolher][aria-pressed=true]`)})`)), `${antesE} → ${depoisE}`);
  await tapSel(E, `${segunda} [data-escolher][aria-pressed=true]`);
  await sleep(500);
  check("party: tirar a escolha também não mexe na ordem", (await listaE()).slice(0, antesE.length).join() === antesE.join() && !/você escolheu/.test(await E.ev(`document.querySelector(${JSON.stringify(segunda)}).innerText`)), String(await listaE()));
  await tapSel(E, '[data-ir-passo="perguntas"]');
  const pergE = () => E.ev(`(()=>{const p=document.querySelector("[data-pergunta]");return p?{id:p.dataset.pergunta,sugerida:/optativa sugerida/i.test(p.innerText),porque:document.querySelector("[data-porque]")?.innerText??""}:null})()`);
  await E.waitFor(`!!document.querySelector("[data-pergunta]")`);
  const sugeridasE = [];
  for (let i = 0; i < 14 && !(await E.ev(`!!document.querySelector("[data-perguntas-fim]")`)); i++) {
    await sleep(450);
    const p = await pergE();
    if (!p) break;
    if (p.sugerida) sugeridasE.push(p);
    if (sugeridasE.length === 1 && p.sugerida) { await E.shot("party-optativa-sugerida"); await tapSel(E, '[data-resposta="depois"]'); }
    else if (sugeridasE.length >= 2 && p.sugerida) { await tapSel(E, "[data-pronto]"); break; } // a última fica sem resposta, só sugerida
    else await tapSel(E, '[data-resposta="quero"]');
    await E.waitFor(`(()=>{const x=document.querySelector("[data-pergunta]")?.dataset.pergunta;return x!==${JSON.stringify(p.id)}||null})()`);
  }
  check("party: o site sugere optativa com o motivo, e recusar traz outra", sugeridasE.length === 2 && sugeridasE.every((s) => s.porque.length > 5) && sugeridasE[0].id.split("/")[0] !== sugeridasE[1].id.split("/")[0], JSON.stringify(sugeridasE));
  await E.waitFor(`!!document.querySelector("[data-rodar]")`);
  await sleep(500);
  await tapSel(E, "[data-rodar]");
  check("party: sozinha, rodar vai direto à semana", !!(await naTela(E, "semana", 20000)));
  await sleep(900); await E.shot("party-semana-dani");
  const semE = await E.ev(`(()=>{const li=[...document.querySelectorAll("[data-escolha]")];return {n:li.length,sugeridas:li.filter(x=>/optativa sugerida/.test(x.innerText)).map(x=>x.dataset.escolha),resumo:document.querySelector("[data-semana-resumo]")?.innerText}})()`);
  const horasE = /(\d+) h de (\d+) h/.exec(semE?.resumo ?? "");
  check("party: a semana chega ao mínimo de 6 matérias, dentro das horas, e diz o que foi sugerido", semE?.n >= 6 && semE.sugeridas.length >= 1 && !semE.sugeridas.includes(sugeridasE[0]?.id) && horasE && Number(horasE[1]) <= Number(horasE[2]), JSON.stringify(semE));
  await semRolagem(E, "semana de quem está sozinha");
  const salvoE = JSON.parse(await E.ev(`localStorage.getItem("caderno:party:v1")`));
  check("party: as sugestões não ficam guardadas, só o que ela respondeu", salvoE.ajustes?.sugeridas === undefined && salvoE.ajustes?.puladas?.length === 1 && salvoE.chMax === 0, JSON.stringify(salvoE.ajustes));
  await tapSel(E, "[data-sair]");
  await naTela(E, "lobby");
  check("party: sem erro de runtime nas quatro abas", errCount() === e0, errors.slice(e0).join(" || "));
  for (const P of [A, B, C, E]) await P.fechar();
  browserWs.close();
}

// ---------- estudar sem internet: baixa a cópia, derruba o servidor e usa o site ----------
if (only("offline") && process.env.E2E_ESTATICO === "1") {
  const { spawn } = await import("node:child_process");
  const os = await import("node:os");
  const lista = JSON.parse(fs.readFileSync(`${ROOT}/out/sem-internet.json`, "utf8"));
  // o prefixo do GitHub Pages (/caderno-do-davi), quando o build tem: é nele que mora a diferença entre /pasta e /pasta/
  const prefixo = fs.readFileSync(`${ROOT}/out/index.html`, "utf8").match(/rel="manifest" href="([^"]*)\/manifest\.webmanifest"/)[1];
  const porta = Number(new URL(BASE).port) + 1;
  const O = `http://localhost:${porta}${prefixo}`;
  // servidor só desta seção, para poder cair
  const pastaCom = (origem) => { if (!prefixo) return origem; const d = fs.mkdtempSync(`${os.tmpdir()}/site-`); fs.symlinkSync(origem, d + prefixo); return d; };
  const sobe = async (pasta, ...lento) => {
    const p = spawn(process.execPath, [`${ROOT}/scripts/e2e/estatico.mjs`, pasta, String(porta), ...lento], { stdio: "ignore" });
    for (let i = 0; i < 50; i++) { try { await fetch(`${O}/`); return p; } catch { await sleep(100); } }
    throw new Error("o servidor da seção offline não subiu");
  };
  const cai = async (p) => { p.kill("SIGKILL"); await sleep(300); };
  const ir = async (p, espera = 1500) => { await cdp("Page.navigate", { url: O + p }); await sleep(espera); };
  const quebrou = (de) => errors.slice(de).filter((e) => !/^log\[network\]|Failed to fetch|ERR_|Failed to load|net::/.test(e)); // rede caída enche o console, e isso é esperado
  const cartao = () => ev(`document.querySelector("[data-sem-internet]")?.innerText.replace(/\\s+/g," ")||null`);
  const guardados = () => ev(`(async()=>{let n=0;for(const k of await caches.keys())n+=(await (await caches.open(k)).keys()).length;return {caches:(await caches.keys()).length,n,sw:(await navigator.serviceWorker.getRegistrations()).length}})()`);
  const srv = await sobe(pastaCom(`${ROOT}/out`));
  let e0 = errCount();
  await ir("/");
  const c0 = await waitFor(`document.querySelector("[data-sem-internet]")?.innerText`, 5000);
  const g0 = await guardados();
  check("offline: antes do toque, nada é guardado e nenhum service worker existe", /Estudar sem internet/.test(c0 ?? "") && g0.caches === 0 && g0.sw === 0, JSON.stringify({ c0, g0 }));
  await tapText("Baixar (", "[data-sem-internet] button"); await sleep(150);
  check("offline: o download mostra o andamento e dá para parar", (await ev(`!!document.querySelector("[data-sem-internet] [role=progressbar]")&&/Parar/.test(document.querySelector("[data-sem-internet]").innerText)`)) === true, await cartao());
  await tapText("Parar", "[data-sem-internet] button"); await sleep(600);
  const parado = await guardados();
  check("offline: parar no meio oferece continuar", /Continuar/.test((await cartao()) ?? ""), `${await cartao()} ${JSON.stringify(parado)}`);
  await ir("/"); await waitFor(`!!document.querySelector("[data-sem-internet]")`, 5000);
  await tapText("Continuar", "[data-sem-internet] button");
  const pronto = await waitFor(`/Pronto para usar/.test(document.querySelector("[data-sem-internet]")?.innerText||"")`, 60000, 300);
  const g1 = await guardados();
  check(`offline: baixa os ${lista.arquivos.length} arquivos, num cache só`, pronto === true && g1.caches === 1 && g1.n === lista.arquivos.length + 1 && g1.sw === 1, JSON.stringify(g1));
  await ev(`document.querySelector("[data-sem-internet]").scrollIntoView({block:"center"})`); await sleep(200); await shot("offline-pronto");
  check("offline: nenhum erro ao baixar", quebrou(e0).length === 0, quebrou(e0).join(" || "));

  await cai(srv);
  const caiu = await fetch(`${O}/`).then(() => false, () => true);
  check("offline: o servidor caiu mesmo", caiu);
  e0 = errCount();
  // uma página de cada tipo, abertas pelo endereço
  for (const [p, quer] of [["/", "Matérias"], ["/calculo-2", "Unidade 3"], ["/calculo-2/sequencias", "Antes de ler"], ["/quimica/gases-ideais", "Antes de ler"], ["/revisao?materia=calculo-2&unidade=3", "questões"], ["/grade", "Grade"], ["/lua", "Lua Lab"], ["/lua/playground?exemplo=estatica/momento", "Playground"], ["/livro", "Caderno"], ["/progresso", "progresso"]]) {
    await ir(p);
    const t = await waitFor(`document.querySelector("main")?.innerText.includes(${JSON.stringify(quer)})`, 8000);
    check(`offline: ${p} abre sem servidor`, t === true, (await ev("document.body.innerText"))?.slice(0, 120));
  }
  // fórmulas, fonte e simulação (pedaços que só carregam quando a aba abre)
  await ir("/quimica/gases-ideais");
  await tapText("Simular", "[role=tab]");
  check("offline: a simulação carrega", !!(await waitFor(`!!document.querySelector("[role=tabpanel][data-state=active] svg, [role=tabpanel][data-state=active] canvas")`, 8000)));
  check("offline: as fontes vêm da cópia", (await ev(`document.fonts.ready.then(()=>[...document.fonts].some(f=>/Plex/i.test(f.family)&&f.status==="loaded"))`)) === true);
  await shot("offline-simular");
  await tapText("Quiz", "[role=tab]"); await sleep(500);
  check("offline: o quiz abre", /1\/\d+/.test((await ev(`document.querySelector("[role=tabpanel][data-state=active]")?.innerText`)) ?? ""));
  // Lua: o motor roda num Worker, que é outro arquivo
  const { luaSpecs: esp } = await import(ROOT + "/src/content/problems/lua.ts");
  await ir("/lua/quimica-massa-molar"); await ev(`localStorage.removeItem("lua:quimica-massa-molar")`); await ir("/lua/quimica-massa-molar");
  for (const b of esp["quimica-massa-molar"].blocks) { await poolTap(b); await sleep(60); }
  await tapText("Conferir");
  const vl = await waitFor(`[...document.querySelectorAll("div")].find(d=>/^Testes:/.test(d.innerText||""))?.innerText||null`, 10000);
  const ml = vl?.match(/Testes: (\d+)\/(\d+)/);
  check("offline: o Lua roda e confere", !!ml && ml[1] === ml[2], vl?.slice(0, 80) ?? (await ev(`document.querySelector("[data-fatal]")?.innerText`)));
  await ir("/lua/playground?exemplo=estatica/momento");
  check("offline: o playground roda e desenha", (await waitFor(`document.querySelector("[data-saida]")?.dataset.saida==="ok"&&document.querySelectorAll("[data-figura] svg[role=img]").length===2`, 12000)) === true, await ev(`document.querySelector("[data-saida]")?.innerText`));
  // links tocados na página, incluindo o do nome do site, que com o prefixo é /caderno-do-davi, sem a barra
  await ir("/calculo-2");
  await tap(`(a)=>a.getAttribute("href").endsWith("/calculo-2/sequencias")&&!a.closest("details:not([open])")&&a.offsetParent`, "main a");
  check("offline: tocar num link abre o tópico", (await waitFor(`location.pathname.endsWith("/calculo-2/sequencias")&&/Antes de ler/.test(document.querySelector("main")?.innerText||"")`, 10000)) === true, await ev("location.href+' '+document.body.innerText.slice(0,80)"));
  await tap(`(a)=>/^Caderno/.test(a.innerText)`, "header a");
  check("offline: o nome do site leva ao começo", (await waitFor(`/Matérias/.test(document.querySelector("main")?.innerText||"")&&!/Antes de ler/.test(document.body.innerText)`, 10000)) === true, await ev("location.href+' '+document.body.innerText.slice(0,80)"));
  await ir("/pagina-que-nao-existe");
  check("offline: página fora da cópia explica, em vez do dinossauro", /Esta página não está na cópia que você baixou/.test((await ev("document.body.innerText")) ?? ""));
  check("offline: nenhum erro de código sem servidor", quebrou(e0).length === 0, quebrou(e0).join(" || "));

  // a internet volta com uma versão nova: a página já é a nova, e o cartão oferece atualizar a cópia
  const novo = fs.mkdtempSync(`${os.tmpdir()}/novo-`);
  for (const f of fs.readdirSync(`${ROOT}/out`)) if (!["index.html", "sem-internet.json"].includes(f)) fs.symlinkSync(`${ROOT}/out/${f}`, `${novo}/${f}`);
  const daVelha = (f) => fs.readFileSync(`${ROOT}/out/${f}`, "utf8");
  // a segunda página fica do mesmo tamanho, como quando de uma versão para a outra só muda o nome de um chunk
  const novas = { "index.html": daVelha("index.html").replace(/<meta charset="utf-8"\s*\/?>/i, (m) => `${m}<meta name="marca-teste" content="nova"/>`), "calculo-2.html": daVelha("calculo-2.html").replace("Cálculo", "CÁLCULO") };
  if (Buffer.byteLength(novas["calculo-2.html"]) !== fs.statSync(`${ROOT}/out/calculo-2.html`).size) throw new Error("a página de teste tinha de ficar do mesmo tamanho");
  const { createHash } = await import("node:crypto");
  const ehNova = () => ev(`document.querySelector("meta[name=marca-teste]")?.content==="nova"`);
  const calculoNova = () => ev(`(async()=>(await (await caches.match(${JSON.stringify(`${O}/calculo-2.html`)}))?.text())?.includes("CÁLCULO"))()`);
  fs.writeFileSync(`${novo}/index.html`, novas["index.html"]);
  const naLista = ([f, b, r]) => (novas[f] ? [f, Buffer.byteLength(novas[f]), createHash("sha256").update(novas[f]).digest("hex").slice(0, 12)] : [f, b, r]);
  fs.writeFileSync(`${novo}/sem-internet.json`, JSON.stringify({ versao: "outra", bytes: lista.bytes, arquivos: lista.arquivos.map(naLista) }));
  const srv2 = await sobe(pastaCom(novo));
  await ir("/");
  check("offline: com internet, a página é a da rede, e não a cópia", (await ehNova()) === true);
  check("offline: o cartão avisa da versão nova", !!(await waitFor(`/versão mais nova/.test(document.querySelector("[data-sem-internet]")?.innerText||"")||null`, 5000)), await cartao());
  // logo depois de publicar, o servidor ainda pode entregar uma página da versão anterior
  await tapText("Atualizar", "[data-sem-internet] button");
  const cedo = await waitFor(`/foi atualizado agora há pouco/.test(document.querySelector("[data-sem-internet]")?.innerText||"")||null`, 60000, 50);
  await sleep(700);
  check("offline: depois da falha, os arquivos que ainda chegam não reabrem o andamento", !/Baixando/.test((await cartao()) ?? "Baixando"), await cartao());
  const g15 = await guardados();
  check("offline: página de outra versão no meio não entra, e a cópia antiga fica", cedo === true && g15.caches === 1 && g15.n === lista.arquivos.length + 1 && (await calculoNova()) === false, `${await cartao()} ${JSON.stringify(g15)}`);
  await cai(srv2);
  fs.rmSync(`${novo}/calculo-2.html`); fs.writeFileSync(`${novo}/calculo-2.html`, novas["calculo-2.html"]);
  // rede lenta: a página nova demora mais do que o service worker espera antes de abrir a cópia
  const srv3 = await sobe(pastaCom(novo), "calculo-2.html:6000");
  await tapText("Atualizar", "[data-sem-internet] button");
  const atual = await waitFor(`!/versão mais nova|Baixando/.test(document.querySelector("[data-sem-internet]")?.innerText||"versão mais nova")`, 60000, 300);
  const g2 = await guardados();
  check("offline: atualizar troca a cópia inteira e apaga a antiga, mesmo com a rede lenta", atual === true && g2.caches === 1 && g2.n === lista.arquivos.length + 1 && (await calculoNova()) === true, `${await cartao()} ${JSON.stringify(g2)}`);
  await cai(srv3);
  await ir("/");
  check("offline: sem servidor, agora abre a versão nova", (await ehNova()) === true);
  await waitFor(`!!document.querySelector("[data-sem-internet]")`, 5000);
  await tapText("Apagar", "[data-sem-internet] button"); await sleep(800);
  const g3 = await guardados();
  check("offline: Apagar tira tudo do aparelho", g3.caches === 0 && g3.sw === 0 && /Baixar \(/.test((await cartao()) ?? ""), `${await cartao()} ${JSON.stringify(g3)}`);
  fs.rmSync(novo, { recursive: true, force: true });
}

const failed = results.filter((r) => !r.ok);
// todas as checagens, as que passaram também: dá para ver qual ramo cada teste condicional tomou
fs.writeFileSync(`${OUT}/resultados.json`, JSON.stringify(results, null, 1));
console.log(JSON.stringify({ lua: luaOut }, null, 1));
console.log(`\nRESULTADO: ${results.length - failed.length}/${results.length} checagens ok`);
for (const f of failed) console.log("  ✗", f.name, "→", String(f.detail).slice(0, 220));
console.log("erros de runtime capturados:", errors.length, errors.slice(0, 5));
ws.close();
process.exit(failed.length ? 1 : 0);
