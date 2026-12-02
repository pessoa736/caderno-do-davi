// E2E no celular (viewport 412x892, toque real via Input.dispatchTouchEvent): rotas, abas do tópico,
// exercícios e Lua Lab completo (todos os problemas montados por blocos + armadilha + editor).
// Não rode direto: `npm run e2e` (scripts/e2e/run.sh) sobe app + 1 Chromium e derruba tudo no fim.
// Seções: ONLY=rotas,exercicios,lua,sims (padrão: todas).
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

// Em emulação mobile o innerWidth CRESCE junto com o conteúdo (o layout viewport estica e a página "dá zoom out"),
// então `scrollWidth > innerWidth` nunca dispara. A comparação tem que ser com a largura emulada.
const VW = 412;
await cdp("Runtime.enable"); await cdp("Page.enable"); await cdp("Log.enable");
await cdp("Emulation.setDeviceMetricsOverride", { width: VW, height: 892, deviceScaleFactor: 1, mobile: true });
await cdp("Emulation.setTouchEmulationEnabled", { enabled: true });

const topics = ["quimica/estrutura-atomica", "quimica/ligacoes-quimicas", "quimica/estequiometria", "quimica/gases-ideais", "estatica/vetores-forca", "estatica/equilibrio-particula", "estatica/momento", "estatica/equilibrio-corpo-rigido", "estatica/centroide", "estatica/centroide-integracao", "estatica/momento-inercia", "estatica/produto-inercia"];
if (only("rotas")) for (const t of ["/", "/quimica", "/estatica", "/playground", "/revisao", "/metodologia", ...topics.map((x) => "/" + x)]) {
  const e0 = errCount();
  await go(t);
  const sw = await ev("document.documentElement.scrollWidth");
  const isTopic = topics.some((x) => "/" + x === t);
  const tabs = await ev(`[...document.querySelectorAll("[role=tab]")].map(x=>x.innerText.trim()).join("|")`);
  check(`rota ${t}: sem erro de runtime`, errCount() === e0, errors.slice(e0).join(" || "));
  check(`rota ${t}: sem rolagem horizontal`, sw <= VW, `scrollWidth=${sw} > ${VW}`);
  if (isTopic) {
    check(`rota ${t}: abas Ler|Simular|Quiz|Exercícios|Curiosidades|Lua`, tabs === "Ler|Simular|Quiz|Exercícios|Curiosidades|Lua", tabs);
    // cada aba tem conteúdo próprio: o transbordo pode estar em qualquer uma
    for (const tb of ["Ler", "Simular", "Quiz", "Exercícios", "Curiosidades", "Lua"]) {
      await tapText(tb, "[role=tab]"); await sleep(tb === "Simular" ? 1200 : 300);
      const swt = await ev("document.documentElement.scrollWidth");
      check(`rota ${t} [${tb}]: sem rolagem horizontal`, swt <= VW, `scrollWidth=${swt} > ${VW}`);
      if (tb === "Simular") {
        const sim = await ev(`!!document.querySelector("[role=tabpanel]:not([hidden]) svg, [role=tabpanel]:not([hidden]) canvas")`);
        check(`rota ${t}: simulação renderiza`, sim === true);
      }
    }
  }
}
if (only("rotas")) {
await go("/"); await shot("home");
await go("/quimica"); await shot("subject");
await go("/playground"); await shot("playground-index");
await go("/estatica/equilibrio-corpo-rigido"); await shot("t-ler");
await tapText("Simular"); await sleep(1500); await shot("t-simular");
await tapText("Quiz"); await sleep(500); await shot("t-quiz");
await tapText("Curiosidades"); await sleep(500); await shot("t-curiosidades");
await tapText("Lua"); await sleep(500); await shot("t-lua");
}

// ---------- 2) exercícios (sem código) ----------
if (only("exercicios")) {
await go("/estatica/equilibrio-corpo-rigido");
await tapText("Exercícios"); await sleep(400);
const ex = await ev(`(async()=>{const panel=[...document.querySelectorAll("[role=tabpanel]")].find(p=>!p.hidden && p.dataset.state==="active");const inputs=panel.querySelectorAll("input");const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set;
  set.call(inputs[1],"3");inputs[1].dispatchEvent(new Event("input",{bubbles:true}));await new Promise(r=>setTimeout(r,150));inputs[1].form.requestSubmit();await new Promise(r=>setTimeout(r,250));
  set.call(inputs[0],"10");inputs[0].dispatchEvent(new Event("input",{bubbles:true}));await new Promise(r=>setTimeout(r,150));inputs[0].form.requestSubmit();await new Promise(r=>setTimeout(r,250));return panel.innerText})()`);
check("exercício certo (3 kN) abre a resolução", typeof ex === "string" && /R_B = 15\/5 = 3 kN/.test(ex), typeof ex === "string" ? ex.slice(0, 200) : JSON.stringify(ex));
check("exercício errado (10) dá feedback sem entregar resposta", typeof ex === "string" && /Ainda não/.test(ex) && !/12 kN·m/.test(ex.split("Exercício 2")[0]));
await shot("t-exercicios");
}

// ---------- 3) Lua Lab, todos os problemas, por toque ----------
const { luaSpecs } = await import(ROOT + "/src/content/problems/lua.ts");
const poolTap = (text) => tap(`(b)=>!b.hasAttribute("aria-label") && b.textContent===${JSON.stringify(text)}`);
const examplesState = () => ev(`(()=>{const t=[...document.querySelectorAll("div")].filter(d=>d.innerText?.startsWith("Exemplos")).pop()?.innerText||"";return {obtido:(t.match(/obtido:/g)||[]).length}})()`);
const verdictText = () => ev(`[...document.querySelectorAll("div")].find(d=>/^Testes ocultos:/.test(d.innerText||""))?.innerText||null`);
const luaOut = {};
if (only("lua")) for (const [pid, spec] of Object.entries(luaSpecs)) {
  const e0 = errCount();
  await go(`/playground/${pid}`, 1500);
  await ev(`localStorage.clear()`); await go(`/playground/${pid}`, 1500);
  let missing = 0;
  for (const b of spec.blocks) { if (!(await poolTap(b))) missing++; await sleep(60); }
  await tapText("Testar");
  const exs = await waitFor(`(()=>{const t=[...document.querySelectorAll("div")].filter(d=>d.innerText?.startsWith("Exemplos")).pop()?.innerText||"";return /obtido:/.test(t)?t:null})()`, 8000);
  const nObt = exs ? (exs.match(/obtido:/g) || []).length : 0;
  await tapText("Enviar");
  const v = await waitFor(`[...document.querySelectorAll("div")].find(d=>/^Testes ocultos:/.test(d.innerText||""))?.innerText||null`, 10000);
  const m = v?.match(/Testes ocultos: (\d+)\/(\d+)/);
  const solved = m && m[1] === m[2];
  const hasRef = await ev(`!![...document.querySelectorAll("summary")].find(s=>s.innerText.includes("Solução de referência"))`);
  luaOut[pid] = { missing, exemplosComObtido: nObt, verdict: m ? `${m[1]}/${m[2]}` : null };
  check(`lua ${pid}: todos os blocos encontrados por toque`, missing === 0, `faltaram ${missing}`);
  check(`lua ${pid}: Testar mostra 'obtido' nos exemplos`, nObt > 0);
  check(`lua ${pid}: Enviar → todos os testes ocultos passam`, solved, v?.slice(0, 160) ?? "sem veredito");
  check(`lua ${pid}: solução de referência só aparece ao acertar`, solved ? hasRef === true : hasRef === false);
  check(`lua ${pid}: sem erro de runtime`, errCount() === e0, errors.slice(e0).join(" || "));
  if (pid === "estatica-reacoes-viga") await shot("lua-ok");
}

// armadilha: blocos certos + 1 distrator no fim não pode passar
if (only("lua")) {
  const pid = "quimica-massa-molar"; const spec = luaSpecs[pid];
  await go(`/playground/${pid}`, 1500); await ev(`localStorage.clear()`); await go(`/playground/${pid}`, 1500);
  for (const b of [...spec.blocks, spec.distractors[0]]) { await poolTap(b); await sleep(60); }
  await tapText("Enviar");
  await waitFor(`[...document.querySelectorAll("div")].find(d=>/^Testes ocultos:/.test(d.innerText||""))?.innerText || document.querySelector("pre")?.innerText`, 8000);
  const v = await verdictText(); const pre = await ev(`document.querySelector("pre")?.innerText||null`);
  const m = v?.match(/Testes ocultos: (\d+)\/(\d+)/);
  check("armadilha (distrator no fim) não passa", (m && m[1] !== m[2]) || !!pre, `${v?.slice(0, 80) ?? ""} | ${pre?.slice(0, 120) ?? ""}`);
}

// editor: laço infinito morre sozinho; erro de sintaxe é legível; código certo passa
if (only("lua")) {
  const pid = "quimica-massa-molar";
  await go(`/playground/${pid}`, 1500); await ev(`localStorage.clear()`); await go(`/playground/${pid}`, 1500);
  const setCode = (src) => ev(`(()=>{const t=document.querySelector("textarea");const set=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value").set;set.call(t,${JSON.stringify(src)});t.dispatchEvent(new Event("input",{bubbles:true}));return true})()`);
  await tapText("Editor"); await sleep(300);
  await setCode("function massaMolar(f)\n  while true do end\nend"); await sleep(150);
  const t0 = Date.now(); await tapText("Testar");
  const loop = await waitFor(`document.querySelector("pre")?.innerText?.includes("Tempo esgotado")?document.querySelector("pre").innerText:null`, 12000);
  check("editor: laço infinito vira 'Tempo esgotado' (≤ ~5 s)", !!loop && Date.now() - t0 < 7000, `${Date.now() - t0} ms ${loop ?? ""}`);
  await setCode("function massaMolar(f)\n  return f.H +\nend"); await sleep(150); await tapText("Testar");
  const syn = await waitFor(`(()=>{const p=document.querySelector("pre")?.innerText||"";return p&&!p.includes("Tempo esgotado")?p:null})()`, 8000);
  check("editor: erro de sintaxe mostra mensagem do Lua (não 'tempo esgotado')", !!syn, syn ?? "");
  await setCode("function massaMolar(f)\n  local m = { H = 1.008, O = 15.999, C = 12.011 }\n  local s = 0\n  for k, n in pairs(f) do s = s + (m[k] or 0) * n end\n  return s\nend"); await sleep(150); await tapText("Testar");
  const ok = await waitFor(`(()=>{const t=[...document.querySelectorAll("div")].filter(d=>d.innerText?.startsWith("Exemplos")).pop()?.innerText||"";return /obtido:/.test(t)?t:null})()`, 8000);
  check("editor: código válido roda e mostra 'obtido'", !!ok);
  await tapText("Ideia"); await sleep(300); await shot("lua-ideia");
  await tapText("Editor"); await sleep(300); await shot("lua-editor");
}

// ---------- 4) simulações de seção plana: números conferidos contra cálculo independente (Python/Green) ----------
if (only("sims")) {
  const panel = "[role=tabpanel][data-state=active]";
  const readout = (label) => ev(`(()=>{const d=[...document.querySelectorAll("${panel} dl > div")].find(x=>x.querySelector("dt")?.innerText.trim()===${JSON.stringify(label)});return d?d.querySelector("dd").innerText.replace(/\\u00a0/g," ").trim():null})()`);
  const keyCode = { PageUp: 33, ArrowRight: 39 };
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

  // texto: fórmulas e mapa mental dos tópicos novos
  await go("/estatica/produto-inercia"); await shot("ler-produto-inercia");
  await go("/estatica/centroide"); await shot("ler-centroide");
}

const failed = results.filter((r) => !r.ok);
console.log(JSON.stringify({ lua: luaOut }, null, 1));
console.log(`\nRESULTADO: ${results.length - failed.length}/${results.length} checagens ok`);
for (const f of failed) console.log("  ✗", f.name, "→", String(f.detail).slice(0, 220));
console.log("erros de runtime capturados:", errors.length, errors.slice(0, 5));
ws.close();
process.exit(failed.length ? 1 : 0);
