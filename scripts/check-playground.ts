// Playground de Lua: as bibliotecas de src/lua/ect dão os mesmos números que os motores das simulações (src/lib/*.ts),
// que por sua vez já são conferidos em check-content.ts contra contas feitas à mão. Quem chama é o `npm test`.
import { readdirSync, readFileSync } from "node:fs";
import type { Json } from "../src/content/types.ts";
import type { LivreRun } from "../src/lib/lua-harness.ts";
import { rodarLivre } from "../src/lib/lua-harness.ts";

const PASTA = new URL("../src/lua/ect/", import.meta.url);
export const fontes: Record<string, string> = Object.fromEntries(
  readdirSync(PASTA).sort().map((f) => [f.replace(/\.lua$/, ""), readFileSync(new URL(f, PASTA), "utf8")]),
);

type Erro = (m: string) => void;

/** JSON do lado de cá para literal de Lua. */
const lua = (v: Json): string => {
  if (Array.isArray(v)) return `{${v.map(lua).join(", ")}}`;
  if (v && typeof v === "object") return `{${Object.entries(v).map(([k, x]) => `[${JSON.stringify(k)}] = ${lua(x)}`).join(", ")}}`;
  return v === null ? "nil" : typeof v === "number" ? (v < 0 ? `(${v})` : String(v)) : JSON.stringify(v);
};

export async function conferirPlayground(err: Erro, topicos: string[]) {
  const fengari = (await import("fengari")).default;
  const roda = (codigo: string, segundos?: number): LivreRun => rodarLivre(fengari as never, codigo, fontes, segundos);
  await conferirContas(err, roda);
  await conferirMotor(err, roda);
  await conferirDocumentacao(err, roda);
  await conferirExemplos(err, roda, topicos);
}

type Roda = (codigo: string, segundos?: number) => LivreRun;
const textos = (r: LivreRun) => r.saida.flatMap((s) => ("texto" in s ? [s.texto.join("")] : [])).join("");

// ==================================================================== as contas das bibliotecas, contra os motores do site

async function conferirContas(err: Erro, roda: Roda) {

  const pedidos: { oque: string; expr: string; quer: (number | string)[]; tol: number }[] = [];
  /** `expr` pode devolver vários valores. Número compara com diferença relativa (absoluta perto de 0). */
  const igual = (oque: string, expr: string, quer: number | string | (number | string)[], tol = 1e-9) => pedidos.push({ oque, expr, quer: [quer].flat(), tol });

  { // Química
    const E = await import("../src/lib/equilibrio.ts");
    const A = await import("../src/lib/acidobase.ts");
    const Q = await import("../src/lib/eletroquimica.ts");
    const C = await import("../src/lib/cristal.ts");
    const O = await import("../src/lib/om.ts");
    const { parseFormula } = await import("../src/lib/formula.ts");

    // distribuição: soma Z, obedece ao diagrama e tem as exceções medidas dos livros
    igual("configuração soma Z", `(function() for Z = 1, 56 do local s = 0 for _, c in ipairs(quimica.configuracao(Z)) do s = s + c[2] end if s ~= Z then return Z end end return 0 end)()`, 0);
    const conf = (Z: number) => `(function() local t = {} for _, c in ipairs(quimica.configuracao(${Z})) do t[#t + 1] = c[1] .. c[2] end return table.concat(t, " ") end)()`;
    for (const [Z, c] of [[1, "1s1"], [8, "1s2 2s2 2p4"], [26, "1s2 2s2 2p6 3s2 3p6 4s2 3d6"], [24, "1s2 2s2 2p6 3s2 3p6 4s1 3d5"], [29, "1s2 2s2 2p6 3s2 3p6 4s1 3d10"], [46, "1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 4d10"], [47, "1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d10"], [56, "1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2"]] as const) igual(`configuração Z=${Z}`, conf(Z), c);
    igual("Balmer Hα", "quimica.linhaHidrogenio(3, 2)", 1239.84 / (13.6 * (1 / 4 - 1 / 9)));

    for (const f of ["H2O", "Ca3(PO4)2", "Al2(SO4)3", "(NH4)2SO4", "C6H12O6", "Fe4(Fe(CN)6)3"]) {
      const a = parseFormula(f);
      igual(`átomos de ${f}`, `(function() local a, n = quimica.atomos("${f}"), 0 for el in pairs(a) do n = n + 1 end return n, ${Object.keys(a).map((k) => `a.${k}`).join(", ")} end)()`, [Object.keys(a).length, ...Object.values(a)]);
    }
    igual("massa molar", `quimica.massaMolar("H2SO4")`, 2 * 1.008 + 32.06 + 4 * 15.999);
    igual("ligação NaCl", `quimica.ligacao("Na", "Cl")`, [3.16 - 0.93, 1 - Math.exp(-((3.16 - 0.93) ** 2) / 4), "iônica"]);
    for (const d of O.diatomicas.filter((x) => x.periodo === 2)) {
      const r = O.analisar(O.niveisDe(d), d.n);
      igual(`ordem de ligação de ${d.nome}`, `quimica.ordemDeLigacao(${d.n})`, [r.ordem, r.desemparelhados]);
    }
    igual("PV = nRT", `quimica.pressao{ n = 2, T = 350, V = 10 }, quimica.volume{ n = 2, T = 350, P = 3 }, quimica.mols{ P = 3, V = 10, T = 350 }`, [(2 * E.R_ATM * 350) / 10, (2 * E.R_ATM * 350) / 3, 30 / (E.R_ATM * 350)]);
    for (const l of C.liquidos) {
      igual(`pressão de vapor: ${l.id}`, `quimica.pressaoVapor(320, quimica.liquidos.${l.id})`, C.pVapor(320, 101.325, l.Teb, l.dH));
      igual(`ebulição: ${l.id}`, `quimica.ebulicao(60, quimica.liquidos.${l.id})`, C.tEbulicao(60, 101.325, l.Teb, l.dH));
    }
    for (const m of C.metaisCristal) igual(`densidade do ${m.id}`, `quimica.densidade{ Z = ${C.REDES[m.rede].Z}, M = ${m.M}, a = ${m.a} }`, C.densidadeDeAresta(m.rede, m.a, m.M));
    igual("limitante", `quimica.limitante({ N2 = 1, H2 = 3 }, { N2 = 2, H2 = 3 })`, ["H2", 1]);
    // equilíbrio: três reações, dos dois lados
    for (const [nome, coef, c0, K] of [
      ["amônia", { N2: -1, H2: -3, NH3: 2 }, { N2: 1, H2: 3, NH3: 0 }, 0.5],
      ["amônia ao contrário", { N2: -1, H2: -3, NH3: 2 }, { N2: 0, H2: 0, NH3: 2 }, 0.5],
      ["HI", { H2: -1, I2: -1, HI: 2 }, { H2: 0.1, I2: 0.2, HI: 0.05 }, 54.3],
      ["N2O4", { N2O4: -1, NO2: 2 }, { N2O4: 0.04, NO2: 0 }, 4.6e-3],
    ] as [string, Record<string, number>, Record<string, number>, number][]) {
      const esp = Object.entries(coef).map(([f, nu]) => ({ f, nu, fase: "g" as const }));
      const xi = E.extensaoEquilibrio(esp, esp.map((e) => c0[e.f]), 1, K);
      igual(`equilíbrio: ${nome}`, `(function() local c = quimica.equilibrio(${lua(coef)}, ${lua(c0)}, ${K}) return ${esp.map((e) => `c.${e.f}`).join(", ")}, quimica.Q(${lua(coef)}, c) end)()`, [...esp.map((e) => c0[e.f] + e.nu * xi), K], 1e-8);
    }
    for (const [c, K] of [[0.1, 1.8e-5], [1e-7, 1.8e-5], [0.05, 6.3e-4], [0.1, Infinity], [1e-8, Infinity]]) {
      igual(`pH de ácido ${c} ${K}`, `quimica.pHAcido(${c}${K === Infinity ? "" : `, ${K}`})`, A.solucao("acido", c, K).pH, 1e-7);
      igual(`pH de base ${c} ${K}`, `quimica.pHBase(${c}${K === Infinity ? "" : `, ${K}`})`, A.solucao("base", c, K).pH, 1e-7);
    }
    // titulação: na metade da neutralização pH = pKa (a menos da água); no ponto final, é a solução da base conjugada
    igual("titulação, meio", `quimica.titulacao{ C = 0.1, V = 25, Ka = 1.8e-5, Cb = 0.1 }(12.5)`, -Math.log10(1.8e-5), 1e-3);
    igual("titulação, ponto final", `quimica.titulacao{ C = 0.1, V = 25, Ka = 1.8e-5, Cb = 0.1 }(25)`, A.solucao("base", 0.05, 1e-14 / 1.8e-5).pH, 1e-6);
    igual("titulação forte, ponto final", `quimica.titulacao{ C = 0.1, V = 25, Cb = 0.1 }(25)`, 7, 1e-6);
    igual("nernst", `quimica.nernst{ E0 = 1.10, n = 2, Q = 100 }, quimica.nernst{ E0 = 1.10, n = 2, Q = 100, T = 350 }`, [Q.nernst(1.1, 2, 100), Q.nernst(1.1, 2, 100, 350)]);
    for (const a of Q.metais) for (const b of Q.metais) {
      if (a.E >= b.E) continue;
      const p = Q.pilha(a, b);
      igual(`pilha ${a.id}|${b.id}`, `quimica.pilha("${b.id}", "${a.id}")`, [p.E0, a.id, b.id, p.n]);
    }
    igual("faraday", `quimica.faraday{ I = 20, t = 1800, M = 63.546, n = 2 }`, Q.massaFaraday(63.546, 20, 1800, 2));
  }

  { // Estática: reações e esforços por soma direta, seções por malha fina, eixos principais por busca
    igual("vetores", `(function() local a = estatica.vetor(1, 2, 3) + 2 * estatica.vetor(-1, 0, 1) - {0, 1, 0} return a.x, a.y, a.z, estatica.modulo(a), estatica.escalar({1, 2, 3}, {4, 5, 6}) end)()`, [-1, 1, 5, Math.sqrt(27), 32]);
    igual("vetorial", `(function() local c = estatica.vetorial({1, 2, 3}, {4, 5, 6}) return c.x, c.y, c.z end)()`, [-3, 6, -3]);
    igual("ângulo", `estatica.angulo({-1, 1}), estatica.angulo({0, -2}), estatica.angulo(estatica.polar(5, 200))`, [135, 270, 200]);
    igual("momento", `estatica.momento({0, -100}, {2, 0}), estatica.momento({30, 40}, {3, 1}, {1, 2})`, [-200, 2 * 40 + 1 * 30]);
    const [t1, t2] = [500 * Math.cos(Math.PI / 4) / Math.sin((75 * Math.PI) / 180), 500 * Math.cos(Math.PI / 6) / Math.sin((75 * Math.PI) / 180)];
    igual("cabos", `estatica.cabos(500, 30, 45)`, [t1, t2]);
    igual("cabos equilibram", `(function() local a, b = estatica.cabos(500, 30, 45) local r = estatica.polar(a, 150) + estatica.polar(b, 45) + {0, -500} return estatica.modulo(r) end)()`, 0);
    // viga com os três tipos de carga: cada esforço refeito somando fatias da carga distribuída
    const cargas = { P: 20, xP: 2, w: 5, de: 3, ate: 6, M: 12, xM: 4, L: 8 };
    const forcas = (x: number) => { // força e momento, em x, do que está à esquerda
      const n = 60000, dx = (cargas.ate - cargas.de) / n;
      let F = 0, M = 0;
      for (let i = 0; i < n; i++) { const s = cargas.de + (i + 0.5) * dx; if (s < x) (F += cargas.w * dx), (M += cargas.w * dx * (x - s)); }
      if (cargas.xP < x) (F += cargas.P), (M += cargas.P * (x - cargas.xP));
      return [F, M + (cargas.xM < x ? cargas.M : 0)];
    };
    const [Ft, Mt] = forcas(cargas.L), RA = Mt / cargas.L, RB = Ft - RA;
    const viga = `estatica.viga{ L = 8, cargas = { { P = 20, x = 2 }, { w = 5, de = 3, ate = 6 }, { M = 12, x = 4 } } }`;
    for (const x of [1, 3.7, 5, 7.5]) { const [F, M] = forcas(x); igual(`viga em x = ${x}`, `(function() local v = ${viga} return v.RA, v.RB, v.V(${x}), v.M(${x}) end)()`, [RA, RB, RA - F, RA * x - M], 1e-4); }
    igual("viga: momento zero nas pontas", `(function() local v = ${viga} return v.M(0), v.M(8) end)()`, [0, 0]);
    // seções: a mesma figura por partes, por polígono e por malha
    const malha = (dentro: (x: number, y: number) => boolean, W: number, H: number) => {
      const n = 1200, a = (W / n) * (H / n); let A = 0, Sx = 0, Sy = 0; const p: number[] = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = ((i + 0.5) * W) / n, y = ((j + 0.5) * H) / n; if (dentro(x, y)) (A += a), (Sx += y * a), (Sy += x * a), p.push(x, y); }
      const x = Sy / A, y = Sx / A; let Ix = 0, Iy = 0, Ixy = 0;
      for (let k = 0; k < p.length; k += 2) (Ix += (p[k + 1] - y) ** 2 * a), (Iy += (p[k] - x) ** 2 * a), (Ixy += (p[k] - x) * (p[k + 1] - y) * a);
      return [A, x, y, Ix, Iy, Ixy];
    };
    const seis = (s: string) => `(function() local s = ${s} return s.A, s.x, s.y, s.Ix, s.Iy, s.Ixy end)()`;
    const L = `estatica.secao{ { b = 10, h = 2, x = 5, y = 1 }, { b = 2, h = 8, x = 1, y = 6 } }`;
    igual("seção em L", seis(L), malha((x, y) => y < 2 || x < 2, 10, 10), 2e-3);
    igual("L pelo polígono", seis(`estatica.poligono{ {0, 0}, {10, 0}, {10, 2}, {2, 2}, {2, 10}, {0, 10} }`), malha((x, y) => y < 2 || x < 2, 10, 10), 2e-3);
    igual("polígono ao contrário", `(function() local a, b = ${L}, estatica.poligono{ {0, 10}, {2, 10}, {2, 2}, {10, 2}, {10, 0}, {0, 0} } return b.A - a.A, b.x - a.x, b.y - a.y, b.Ix - a.Ix, b.Iy - a.Iy, b.Ixy - a.Ixy end)()`, [0, 0, 0, 0, 0, 0]);
    igual("placa com furo", seis(`estatica.secao{ { b = 40, h = 30, x = 20, y = 15 }, { r = 5, x = 30, y = 15, furo = true } }`), malha((x, y) => (x - 30) ** 2 + (y - 15) ** 2 > 25, 40, 30), 3e-3);
    // eixos principais: girar de 0,01° em 0,01° e ficar com o maior Iu
    const s = { Ix: malha((x, y) => y < 2 || x < 2, 10, 10)[3], Iy: malha((x, y) => y < 2 || x < 2, 10, 10)[4], Ixy: malha((x, y) => y < 2 || x < 2, 10, 10)[5] };
    let melhor = [-Infinity, 0], pior = Infinity;
    for (let g = -9000; g < 9000; g++) { const a = (g * Math.PI) / 18000, c = Math.cos(a), n = Math.sin(a), Iu = s.Ix * c * c + s.Iy * n * n - 2 * s.Ixy * n * c; if (Iu > melhor[0]) melhor = [Iu, g / 100]; pior = Math.min(pior, Iu); }
    igual("eixos principais do L", `estatica.principais(${L})`, [melhor[0], pior, melhor[1]], 2e-3);
    igual("girar até o eixo principal zera Iuv", `(function() local s = ${L} local mx, mn, g = estatica.principais(s) local u, v, uv = estatica.girar(s, g) return u - mx, v - mn, uv end)()`, [0, 0, 0], 1e-9);
  }

  { // Cálculo II
    const K = await import("../src/lib/calculo.ts");
    igual("derivada", `calculo.derivada(math.sin, 1), calculo.derivada(function(x) return x^3 end, -2), calculo.derivada(math.exp, 0)`, [Math.cos(1), 12, 1], 1e-9);
    igual("integral", `calculo.integral(function(x) return x^2 end, 0, 3), calculo.integral(math.sin, 0, math.pi)`, [9, 2], 1e-9);
    igual("zero", `calculo.zero(function(x) return x^2 - 2 end, 0, 2)`, Math.SQRT2);
    const corpo: Record<string, string> = { sela: "x^2 - y^2", parab: "x^2 + y^2", ondas: "math.sin(x) * math.cos(y)", prod: "x * y" };
    for (const c of K.campos) {
      const f = `function(x, y) return ${corpo[c.id]} end`;
      igual(`gradiente de ${c.nome}`, `calculo.gradiente(${f}, 0.7, -1.2)`, [c.fx(0.7, -1.2), c.fy(0.7, -1.2)], 1e-8);
      igual(`direcional de ${c.nome}`, `calculo.direcional(${f}, 0.7, -1.2, 60)`, c.fx(0.7, -1.2) * 0.5 + c.fy(0.7, -1.2) * Math.sin(Math.PI / 3), 1e-8);
      igual(`plano tangente de ${c.nome}`, `calculo.planoTangente(${f}, 0.7, -1.2)(1, -1)`, K.linear(c, 0.7, -1.2, 1, -1), 1e-8);
    }
    for (const [a, b, c] of [[1, 0, 1], [1, 3, 1], [-1, 1, -2], [1, 2, 1], [0, 1, 0]]) {
      const { D, tipo } = K.classifica(a, b, c);
      igual(`crítico ${a} ${b} ${c}`, `calculo.critico(function(x, y) return ${a} * x^2 + ${b} * x * y + ${c} * y^2 end, 0, 0)`, [tipo, D], 1e-5);
    }
    const ultimo = (t: string) => `(function() local t = ${t} return #t, t[1][1], t[1][2], t[#t][1], t[#t][2] end)()`;
    igual("termos", ultimo(`calculo.termos(function(n) return n / (n + 1) end, 20)`), [20, 1, 0.5, 20, 20 / 21]);
    for (const r of K.recorrencias) {
      const g: Record<string, string> = { raiz: "math.sqrt(2 + a)", frac: "2 + 1 / a", cos: "math.cos(a)", log: "2.8 * a * (1 - a)" };
      const v = K.iterar(r, 2.8, 12);
      igual(`recorrência ${r.nome}`, ultimo(`calculo.recorrencia(function(a) return ${g[r.id]} end, ${r.a1}, 12)`), [12, 1, v[0], 12, v[11]]);
    }
    for (const x of K.series) {
      const t: Record<string, string> = { harm: "1 / n", raiz: "1 / math.sqrt(n)", quad: "1 / n^2", alt: "(-1)^(n + 1) / n", geo: "0.5^n" };
      const v = K.somasParciais(x.termo, 60);
      igual(`somas de ${x.nome}`, ultimo(`calculo.somas(function(n) return ${t[x.id]} end, 60)`), [60, 1, v[1], 60, v[60]]);
    }
    for (const F of K.funcoesTaylor) for (const grau of [0, 1, 4, 9, 20]) igual(`Taylor de ${F.nome}, grau ${grau}`, `(function() local P, R = calculo.taylor("${F.id}", ${grau}) return P(0.6), P(-1.3), R end)()`, [K.taylor(F, grau, 0.6), K.taylor(F, grau, -1.3), F.raio]);
    igual("Taylor de cos e geométrica", `calculo.taylor("cos", 30)(2), calculo.taylor("geo", 3)(0.5)`, [Math.cos(2), 1.875], 1e-9);
  }

  { // Redes II: grafos sorteados
    const N = await import("../src/lib/redes.ts");
    const { rng } = await import("../src/lib/dl.ts");
    for (let semente = 1; semente <= 12; semente++) {
      const r = rng(semente), nos = "ABCDEFG".slice(0, 4 + (semente % 4)).split("");
      const es: { a: string; b: string; custo: number }[] = [];
      nos.forEach((a, i) => nos.slice(i + 1).forEach((b) => { if (r() < 0.5) es.push({ a, b, custo: 1 + Math.floor(9 * r()) }); }));
      if (!es.some((e) => e.a === "A")) continue;
      const passos = N.dijkstra(es, "A"), fim = passos[passos.length - 1], g = `redes.grafo${lua(es.map((e) => [e.a, e.b, e.custo]))}`;
      const vivos = nos.filter((n) => es.some((e) => e.a === n || e.b === n));
      igual(`dijkstra ${semente}: ordem`, `(function() local _, _, o = redes.dijkstra(${g}, "A") return table.concat(o) end)()`, passos.map((p) => p.fixado).join(""));
      for (const n of vivos) {
        const perto = n in fim.dist, c = N.caminho(fim.via, "A", n), ms = N.menosSaltos(es, "A", n);
        igual(`dijkstra ${semente}: até ${n}`, `(function() local g = ${g} local d, via = redes.dijkstra(g, "A") local c = redes.caminho(via, "${n}") return d["${n}"] or "nil", c and redes.custo(g, c) or "nil" end)()`, perto ? [fim.dist[n], N.custoDe(es, c!)] : ["nil", "nil"]);
        igual(`bellman-ford ${semente}: até ${n}`, `(function() local r = redes.bellmanFord(${g}, "A") return r[#r]["${n}"] or "nil" end)()`, perto ? fim.dist[n] : "nil");
        igual(`menos saltos ${semente}: até ${n}`, `(function() local c = redes.menosSaltos(${g}, "A", "${n}") return c and #c or "nil" end)()`, ms ? ms.length : "nil");
      }
      const e0 = es.find((e) => e.a === "A")!, sem = N.dijkstra(es.filter((e) => e !== e0), "A");
      const resto = es.filter((e) => e !== e0);
      if (resto.some((e) => e.a === "A" || e.b === "A")) igual(`derrubar ${semente}`, `(function() local d = redes.dijkstra(redes.derrubar(${g}, "${e0.b}", "A"), "A") local s = 0 for _, v in pairs(d) do s = s + v end return s end)()`, Object.values(sem[sem.length - 1].dist).reduce((a, b) => a + b, 0));
    }
    // BGP: a mesma escolha da simulação em 200 pares de rotas ao acaso, com muitos empates
    const r = rng(9), dado = (n: number) => Math.floor(r() * n);
    for (let k = 0; k < 60; k++) {
      const rotas = ["a", "b", "c"].map((id) => ({ id, localPref: 100 + 50 * dado(2), asPath: 1 + dado(2), origem: dado(3) as 0 | 1 | 2, med: 10 * dado(2), ebgp: dado(2) === 1, igp: dado(3) }));
      const { vencedora, etapas } = N.decidirBgp(rotas);
      const t = rotas.map((x) => `{ nome = "${x.id}", localPref = ${x.localPref}, asPath = {${Array(x.asPath).fill(65001)}}, origem = "${"ie?"[x.origem]}", med = ${x.med}, ibgp = ${!x.ebgp}, igp = ${x.igp} }`);
      igual(`bgp ${k}`, `(function() local v, _, e = redes.bgp{ ${t.join(", ")} } local s = {} for i, x in ipairs(e) do s[i] = x[2] end return v.nome, table.concat(s) end)()`, [vencedora, etapas.map((e) => e.sobram.length).join("")]);
    }
    igual("sub-rede /26", `(function() local s = redes.subrede("192.168.10.37/26") return s.rede, s.broadcast, s.mascara, s.hosts end)()`, ["192.168.10.0", "192.168.10.63", "255.255.255.192", 62]);
    igual("sub-rede /20", `(function() local s = redes.subrede("172.16.93.4/20") return s.rede, s.broadcast, s.mascara, s.hosts end)()`, ["172.16.80.0", "172.16.95.255", "255.255.240.0", 4094]);
    igual("sub-rede /31 e /32", `redes.subrede("10.0.0.3/31").hosts, redes.subrede("10.0.0.3/32").rede, redes.subrede("10.0.0.3/0").mascara`, [2, "10.0.0.3", "0.0.0.0"]);
  }

  { // CTS II
    const T = await import("../src/lib/cts.ts");
    for (const p of [{ renda: 1, vida: 1, escola: 1, voz: 1 }, { renda: 3, vida: 0, escola: 1, voz: 0 }, { renda: 0, vida: 0, escola: 0, voz: 0 }]) for (const x of T.regioes) igual(`índice de ${x.id}`, `cts.indice(cts.regioes.${x.id}, ${lua(p)})`, T.indice(x, p));
    for (const [a, p] of [[0, 5], [0.5, 5], [1, 8]]) igual(`planetas ${a} ${p}`, `cts.planetas(${a}, ${p}), cts.planetas(${a}, ${p}, 0.1)`, [T.planetas(a, p), T.planetas(a, p, 0.1)]);
    igual("agenda", `cts.agenda(0.02, 0.3), cts.agenda(0.2, 0)`, [T.agenda(0.02, 0.3).social, 0.2]);
    for (const g of T.geracoes) igual(`custo da geração ${g.g}`, `cts.custo(${g.g}, 7)`, T.custoUnitario(g, 7));
    igual("erro por grupo", `cts.erroGrupo(0.1), cts.erroGrupo(0.8), cts.acuracia(0.1, 0.1), cts.acuracia(0.1, 0.5)`, [T.erroGrupo(0.1), T.erroGrupo(0.8), T.acuracia(0.1, 0.1).anunciada, T.acuracia(0.1, 0.5).populacao]);
    const sub = T.substituta(0.6), sub2 = T.substituta(0.6, 0.5, 0.2);
    igual("substituta", `(function() local a, b = cts.substituta(0.6) return a, b, cts.substituta(0.6, 0.5, 0.2) end)()`, [sub.a, sub.b, sub2.a, sub2.b]);
    const c = T.ciclo(0.55, 1.5, 30);
    igual("ciclo", `(function() local t = cts.ciclo(0.55, 1.5, 30) return #t, t[1][1], t[1][2], t[31][2] end)()`, [31, 0, c[0], c[30]]);
  }

  { // Deep Learning
    const D = await import("../src/lib/dl.ts");
    igual("ativações", `dl.sigmoide(0.3), dl.relu(-2), dl.relu(3), dl.tanh(0.8), dl.tanh(-0.8), dl.degrau(0), dl.degrau(-0.1), dl.tanh(400)`, [1 / (1 + Math.exp(-0.3)), 0, 3, Math.tanh(0.8), Math.tanh(-0.8), 1, 0, 1]);
    igual("cosseno", `dl.cosseno({1, 2, 3}, {-1, 0, 4}), dl.escalar({1, 2}, {3, 4})`, [D.cosseno([1, 2, 3], [-1, 0, 4]), 11]);
    for (const t of [1, 0.1, 5]) igual(`softmax T=${t}`, `table.unpack(dl.softmax({2, 1, 0.1, -3}, ${t}))`, D.softmax([2, 1, 0.1, -3], t));
    for (const sem of [1, 7, 42, 123456789, 4294967295]) { const r = D.rng(sem); igual(`sorteio ${sem}`, `(function() local r = dl.sorteio(${sem > 2147483647 ? "-1" : sem}) local t = {} for i = 1, 40 do t[i] = r() end return table.unpack(t) end)()`, Array.from({ length: 40 }, r), 1e-15); }
    const Q = D.vetoresAleatorios(5, 4, 3), Kc = D.vetoresAleatorios(5, 4, 8);
    for (const op of [{}, { escalar: false }, { causal: true }] as { escalar?: boolean; causal?: boolean }[]) igual(`atenção ${JSON.stringify(op)}`, `(function() local p, t = dl.atencao(${lua(Q)}, ${lua(Kc)}, nil, ${lua(op as Json)}), {} for i = 1, 5 do for j = 1, 5 do t[#t + 1] = p[i][j] end end return table.unpack(t) end)()`, D.matrizAtencao(Q, Kc, op).flat(), 1e-9);
    igual("atenção, saída", `(function() local _, s = dl.atencao(${lua([Q[0]])}, ${lua(Kc)}) return table.unpack(s[1]) end)()`, D.atencao(Q[0], Kc, Kc).saida, 1e-9);
    igual("retorno", `dl.retorno({1, 0, -2, 5}, 0.9)`, D.retorno([1, 0, -2, 5], 0.9));
    igual("vizinho", `dl.vizinho({1, 0.2}, { { {1, 0}, "gato" }, { {0, 1}, "cão" } })`, ["gato", D.cosseno([1, 0.2], [1, 0])]);
    igual("iou", `dl.iou({0, 0, 2, 2}, {1, 0, 3, 2}), dl.iou({0, 0, 1, 1}, {2, 2, 3, 3}), dl.iou({0, 0, 1, 1}, {0, 0, 1, 1})`, [1 / 3, 0, 1]);
    igual("convolução", `(function() local c = dl.convolucao({ {1, 2, 3}, {4, 5, 6}, {7, 8, 9} }, { {1, 0}, {0, -1} }) local d = dl.convolucao({ {1, 2}, {3, 4} }, { {1, 1}, {1, 1} }, { borda = 1, passo = 2 }) return #c, #c[1], c[1][1], c[2][2], #d, d[1][1], d[2][2] end)()`, [2, 2, -4, -4, 2, 1, 4]);
    // perceptron: a mesma regra de correção da simulação, partindo do zero
    for (const nome of ["AND", "OR", "NAND"] as const) {
      igual(`perceptron ${nome}`, `(function() local w, b, e = dl.perceptron(${lua(D.ENTRADAS.map((x, i) => [x, D.LOGICAS[nome][i]]))}) local certos = 0 for i, d in ipairs(${lua(D.ENTRADAS.map((x, i) => [x, D.LOGICAS[nome][i]]))}) do if dl.degrau(dl.escalar(w, d[1]) + b) == d[2] then certos = certos + 1 end end return certos, e[#e] end)()`, [4, 0]);
    }
    igual("perceptron XOR não fecha", `(function() local _, _, e = dl.perceptron({ { {0, 0}, 0 }, { {0, 1}, 1 }, { {1, 0}, 1 }, { {1, 1}, 0 } }) return #e, e[#e] > 0 and 1 or 0 end)()`, [20, 1]);
    // rede: o gradiente é o verdadeiro (um passo pequeno baixa a perda o que a derivada numérica diz) e o XOR sai
    igual("rede aprende XOR", `(function() local x = { { {0, 0}, 0 }, { {0, 1}, 1 }, { {1, 0}, 1 }, { {1, 1}, 0 } } local r = dl.rede(2, 4, 3) local p = r.treinar(x, { taxa = 2, epocas = 600 }) local ok = 0 for _, d in ipairs(x) do if (r.prever(d[1]) > 0.5) == (d[2] == 1) then ok = ok + 1 end end return ok, p[#p][2] < 0.1 and 1 or 0, #p end)()`, [4, 1, 600]);
    // Q-learning: com a mesma semente, os mesmos episódios da simulação; com bastante treino, o valor ótimo da iteração de valor
    for (const sem of [1, 5]) {
      const r = D.rng(sem), Qs = D.novoQ(D.mundo);
      const G = Array.from({ length: 40 }, () => D.episodioQ(D.mundo, Qs, { alfa: 0.5, gama: 0.9, eps: 0.2 }, r).retorno);
      igual(`Q-learning, episódios da semente ${sem}`, `(function() local v, s, g = dl.qlearning({ "...+", ".#.-", "....", "i..." }, { episodios = 40, semente = ${sem} }) local t = { v[4][1], v[3][2] } for i, p in ipairs(g) do t[i + 2] = p[2] end return table.unpack(t) end)()`, [Math.max(...Qs[12]), Math.max(...Qs[9]), ...G], 1e-12);
    }
    const q = D.qOtimo(D.mundo, 0.9);
    igual("Q-learning acha o valor do início", `(function() local v = dl.qlearning({ "...+", ".#.-", "....", "i..." }, { episodios = 1500, explora = 0.4 }) return v[4][1], v[1][3] end)()`, [Math.max(...q[12]), Math.max(...q[2])], 1e-3);
  }

  { // Expressão Gráfica
    const G = await import("../src/lib/eg.ts");
    igual("escala", `eg.papel(3000, "1:50"), eg.papel(8, "2:1"), eg.papel(100, "1 : 2.5")`, [60, 16, 40]);
    for (const [m, f] of [["desenho", "isometrica"], ["projecao", "projecao"], ["cavaleira", "cavaleira"]] as const) igual(`perspectiva ${m}`, `(function() local p = eg.${f}(60, 40, 30) return p[1], p[2] end)()`, G.noPapel(m, 60, 40, 30));
    igual("cavaleira 30°", `(function() local p = eg.cavaleira(60, 40, 30, 30, 1) return p[1], p[2] end)()`, G.noPapel("cavaleira", 60, 40, 30, 30, 1));
    const chave = (l: { x1: number; y1: number; x2: number; y2: number; oculta: boolean }) => [l.x1, l.y1, l.x2, l.y2, l.oculta ? "o" : "v"].join(" ");
    for (const p of G.pecas) {
      const andares = Array.from({ length: p.n[2] }, (_, z) => Array.from({ length: p.n[1] }, (_, y) => Array.from({ length: p.n[0] }, (_, x) => (p.cheio(x, y, z) ? "#" : ".")).join("")));
      for (const v of ["frontal", "superior", "esquerda", "direita"] as const) {
        const w = G.vista(p, v);
        igual(`vista ${v} da peça ${p.id}`, `(function() local ls, w, h = eg.vista(eg.peca${lua(andares)}, "${v}") local t = {} for i, l in ipairs(ls) do t[i] = ("%d %d %d %d %s"):format(l[1], l[2], l[3], l[4], l[5] and "o" or "v") end table.sort(t) return w, h, table.concat(t, "|") end)()`, [w.w, w.h, w.linhas.map(chave).sort().join("|")]);
      }
    }
    const bucha = G.revolucoes.find((r) => r.id === "bucha")!, t = lua(bucha.trechos.map((k) => [k.x1 - k.x0, 2 * k.aneis[0][1], 2 * k.aneis[0][0]]));
    igual("área do corte", `eg.corte(${t}), eg.corte(${t}, { meio = true })`, [G.areaLongitudinal(bucha, "total"), G.areaLongitudinal(bucha, "meio")]);
  }

  // um programa por grupo de pedidos: cada expressão é protegida, para um erro não esconder os outros
  for (let i = 0; i < pedidos.length; i += 60) {
    const parte = pedidos.slice(i, i + 60);
    const r = roda(`local function pede(f)
  local v = table.pack(pcall(f))
  for k = 1, v.n do
    if type(v[k]) == "number" then v[k] = ("%.17g"):format(v[k]) else v[k] = tostring(v[k]) end
  end
  print(table.concat(v, "\\1", 1, v.n))
end
${parte.map((p) => `pede(function() return ${p.expr} end)`).join("\n")}`);
    if (r.erro) err(`playground, grupo ${i}: ${r.erro}`);
    const linhas = r.saida.flatMap((s) => ("texto" in s ? s.texto.join("").trimEnd().split("\n") : []));
    parte.forEach((p, k) => {
      const [certo, ...veio] = (linhas[k] ?? "").split("\x01");
      if (certo !== "true") return err(`playground: ${p.oque}: ${veio[0] ?? "sem resposta"}`);
      const num = (s: string) => (s === "inf" ? Infinity : s === "-inf" ? -Infinity : /nan/.test(s) ? NaN : Number(s));
      if (veio.length !== p.quer.length) return err(`playground: ${p.oque}: vieram ${veio.length} valores, e eram ${p.quer.length} (${veio})`);
      p.quer.forEach((q, j) => {
        const bom = typeof q === "string" ? q === veio[j] : q === num(veio[j]) || Math.abs(num(veio[j]) - q) <= p.tol * Math.max(1, Math.abs(q));
        if (!bom) err(`playground: ${p.oque}: a biblioteca deu ${veio[j]} e o motor do site, ${q}`);
      });
    });
  }
}

// ==================================================================== o motor: linhas de erro, limites e isolamento

async function conferirMotor(err: Erro, roda: Roda) {
  const { lerErro } = await import("../src/lib/lua-editor.ts");
  const { alinhar } = await import("../src/lib/ect-doc.ts");
  const { comValor, controles } = await import("../src/lib/ect-controles.ts");
  const ok = (c: boolean, m: string) => c || err(`playground: ${m}`);
  const erro = (codigo: string) => { const e = roda(codigo).erro; return e === undefined ? "sem erro" : `${lerErro(e).linha ?? "?"}: ${lerErro(e).msg}`; };

  // o erro aponta a linha que a pessoa vê, mesmo com as bibliotecas coladas antes do código
  for (const [codigo, quer] of [
    ["local x = 1\nlocal y = x + nada", "2: tentou fazer conta com 'nada', que é nil"],
    ["x = = 1", "1: símbolo inesperado"],
    ["for i = 1, 3 do\n  print(i)\n", "falta 'end'"],
    ["\n\nquimica.pressao{ n = 1, T = 300 }", "3: quimica.pressao: falta V"],
    ["local f = function(x) return x.y.z end\nplot.funcao(f, 0, 1)", "1: tentou acessar um campo"],
    ["print(1)\nlocal c = dl.convolucao({ {1} }, 3)", "2: "],
    ["error('meu erro')", "1: meu erro"],
    ["local function f() return f() + 1 end\nf()", "pilha cheia"],
    ["plot.linha(5)", "1: plot.linha recebe uma lista de pontos"],
    ["plot.anima(500, print)", "1: plot.anima: no máximo 200 quadros"],
    ["require 'fs'", "não existe a biblioteca fs"],
    ["(nil)()", "1: "],
  ]) ok(erro(codigo).includes(quer), `erro de ${JSON.stringify(codigo)}: "${erro(codigo)}", e devia ter "${quer}"`);
  // laço sem fim: para no prazo, diz a linha, e o que ele já tinha escrito aparece
  const l = roda("local i = 1\nwhile i < 5 do\n  print(i)\nend", 0.2);
  ok(l.erro === "codigo:3: passou de 0.2 segundos. Tem um laço que nunca termina?" && textos(l).startsWith("1\n1\n"), `laço sem fim: ${l.erro} ${textos(l).slice(0, 20)}`);
  ok(/^codigo:2: passou/.test(roda("calculo.integral(function(x)\n  while true do end\nend, 0, 1)", 0.2).erro ?? ""), "laço sem fim chamado por uma biblioteca");
  // o que já saiu antes do erro não se perde; e um programa não vê o que o outro deixou
  const r = roda("print('antes')\nplot.pontos({ {1, 2} })\nerror('x')");
  ok(textos(r) === "antes\n" && r.saida.length === 2 && !!r.erro, "saída antes do erro se perdeu");
  roda("quimica.R = 5 x = 7 string.rep = nil");
  ok(textos(roda("print(quimica.R, x, string.rep('a', 2))")) === "0.082057\tnil\taa\n", "um programa mexeu no seguinte");
  // nem o próprio programa: chamar uma variável de table ou math não quebra as bibliotecas nem a saída
  for (const x of ["table", "string", "math", "type", "tostring", "ipairs", "pairs", "select", "error"]) {
    const s = roda(`${x} = { 1 }\nprint(1.5)\nplot.funcao(function(x) return x end, 0, 1)\nplot.tabela({ "x" }, { { quimica.pressao{ n = 1, T = 300, V = 24.6 } } })`);
    ok(!s.erro && s.saida.length === 3 && textos(s) === "1.5\n", `com ${x} = { 1 }: ${s.erro}`);
  }
  // nada de rede, arquivo nem JavaScript
  ok(textos(roda("print(package, debug, dofile, loadfile, io.open, os.execute, os.remove, os.exit)")) === `${Array(8).fill("nil").join("\t")}\n`, "o playground alcança coisa de fora da VM");
  // o código entra inteiro, com qualquer coisa dentro
  for (const c of ["print('a') -- fim sem quebra de linha", "print([[ ]=] ]==] ]])", "print(1)\r\nprint(2)", "return 3", "", "-- só comentário", "local t = {} t[ [[a]] ] = 1 print(t.a)"]) ok(roda(c).erro === undefined, `não rodou ${JSON.stringify(c)}: ${roda(c).erro}`);
  ok(textos(roda("print([[ ]=] ]==] ]])")) === " ]=] ]==] \n", "colchetes do código se perderam");
  // texto sem fim é cortado, e figura grande demais vira erro com explicação
  const muito = textos(roda("for i = 1, 5000 do print(i) end")).split("\n");
  ok(muito.length < 1010 && /parei de mostrar/.test(muito.at(-2)!), `print sem fim: ${muito.length} linhas, "${muito.at(-2)}"`);
  const letras = textos(roda("io.write(('x'):rep(3e5)) print('fim')"));
  ok(letras.length < 100_100 && /parei de mostrar: passou de 100 mil letras/.test(letras) && !letras.includes("fim"), `texto comprido demais: ${letras.length} letras`);
  for (const [c, quer] of [["local t = {} for i = 1, 8000 do t[i] = {i, i} end for i = 1, 5 do plot.linha(t) end", "coisa demais"], ["for i = 1, 5000 do plot.pontos({ {i, 1} }) end", "coisa demais"], ["for i = 1, 60 do plot.nova() end", "o máximo é 50"], ["for i = 1, 60 do plot.tabela({ 'x' }, { {i} }) end", "o máximo é 50"]])
    ok(erro(c).startsWith("1: ") && erro(c).includes(quer), `${c} deu "${erro(c)}"`);
  ok(textos(roda("print(('é'):sub(1, 1) .. '\"') print('segue')")) === '�"\nsegue\n', "metade de uma letra com acento estragou a saída");
  ok(erro("coroutine.wrap(function()\n  error('dentro')\nend)()") === "2: dentro", `erro dentro de corrotina: "${erro("coroutine.wrap(function()\n  error('dentro')\nend)()")}"`);
  // print: sem o resto de arredondamento, mas sem apagar número pequeno
  const nums = textos(roda("print(0.1 + 0.2, 1e-14, 2^0.5, 3.0, -0.5, 7, 1/0, -1/0, 1e20, 6.022e23, 2^40, 123456789012.5)")).trimEnd().split("\t").join(" ");
  ok(nums === "0.3 1e-14 1.414213562 3 -0.5 7 ∞ -∞ 1e+20 6.022e+23 1099511627776 123456789012.5", `print de números: ${nums}`);

  ok(alinhar("a\tb\nccc\td\nsem\nx\ty\tz") === "a    b\nccc  d\nsem\nx  y  z", `alinhar: ${JSON.stringify(alinhar("a\tb\nccc\td\nsem\nx\ty\tz"))}`);

  // controles escritos no código
  const c = "local T = 300 -- temperatura (K): 100 a 900, passo 50\n  local x=0.5--lugar: 0 a 1\nlocal n = 3 -- faixas: 1 a 9\nlocal z = 2 -- só um comentário\nT = 5 -- não: 1 a 2\nlocal neg = -2 -- eixo: -4 a 4, passo 0.5";
  const ks = controles(c);
  ok(ks.map((k) => [k.nome, k.rotulo, k.valor, k.min, k.max, k.passo].join()).join(" ") === "T,temperatura (K),300,100,900,50 x,lugar,0.5,0,1,0.01 n,faixas,3,1,9,1 neg,eixo,-2,-4,4,0.5", `controles: ${JSON.stringify(ks)}`);
  ok(comValor(c, ks[0], 600).startsWith("local T = 600 -- temperatura (K)") && comValor(c, ks[1], 0.1 + 0.2).includes("local x=0.3--lugar") && comValor(c, ks[3], 3.5).endsWith("local neg = 3.5 -- eixo: -4 a 4, passo 0.5"), "o controle trocou outra coisa no código");
}

// ==================================================================== a documentação, que é lida dos comentários

async function conferirDocumentacao(err: Erro, roda: Roda) {
  const { lerBibliotecas, linhasDeUso } = await import("../src/lib/ect-doc.ts");
  const E = await import("../src/lib/lua-editor.ts");
  const { BIBLIOTECAS } = await import("../src/lib/lua-harness.ts");
  const ok = (c: boolean, m: string) => c || err(`playground, documentação: ${m}`);
  const libs = lerBibliotecas(fontes), defs = libs.map((l) => l.classes).join("\n");
  ok(libs.map((l) => l.nome).sort().join() === [...BIBLIOTECAS].sort().join(), `bibliotecas ${libs.map((l) => l.nome)}`);
  for (const l of libs) {
    if (!l.resumo || /[,;:]$/.test(l.resumo)) err(`playground, ${l.nome}: a primeira linha do arquivo não é uma frase inteira ("${l.resumo}")`);
    // tudo que a biblioteca oferece está documentado, e nada a mais
    const tem = textos(roda(`local t = {} for k, v in pairs(${l.nome}) do t[#t + 1] = (type(v) == "function" and "f " or "c ") .. k end table.sort(t) print(table.concat(t, "\\n"))`)).trimEnd().split("\n");
    const doc = [...l.funcoes.map((f) => `f ${f.nome}`), ...l.constantes.map((c) => `c ${c.nome}`)].sort();
    if (tem.join() !== doc.join()) err(`playground, ${l.nome}: sem documentação ${tem.filter((x) => !doc.includes(x))}; sobrando ${doc.filter((x) => !tem.includes(x))}`);
    for (const c of l.constantes) if (!c.descricao) err(`playground, ${l.nome}.${c.nome}: sem descrição`);
    for (const f of l.funcoes) {
      const onde = `playground, ${l.nome}.${f.nome}`;
      if (!/[.!?:]$/.test(f.descricao)) err(`${onde}: descrição sem ponto final ("${f.descricao}")`);
      if (!f.exemplo.startsWith(`${l.nome}.${f.nome}`)) err(`${onde}: o exemplo chama outra coisa (${f.exemplo})`);
      const assinatura = fontes[l.nome].match(new RegExp(`^function ${l.nome}\\.${f.nome}\\(([^)]*)\\)`, "m"))![1].split(",").map((x) => x.trim()).filter(Boolean);
      if (assinatura.join() !== f.params.map((p) => p.nome).join()) err(`${onde}: parâmetros (${assinatura}) e documentação (${f.params.map((p) => p.nome)})`);
      // o botão "Usar" num programa vazio: roda, mostra alguma coisa quando promete, e o editor não reclama
      const uso = linhasDeUso(f), r = roda(uso);
      if (r.erro) err(`${onde}: "Usar" dá erro: ${r.erro}`);
      if ((uso.includes("print(") || !f.retorno) && !r.saida.length) err(`${onde}: "Usar" não mostra nada`);
      const av = E.avisos(uso, defs, libs).filter((a) => !/nunca usada/.test(a.msg));
      if (av.length) err(`${onde}: o editor avisa em "Usar": ${av[0].msg}`);
      if (f.antes.length && linhasDeUso(f, E.nomesDoCodigo(uso)).split("\n").length !== 1) err(`${onde}: "Usar" repete o que o programa já tem`);
    }
  }

  // o editor conhece as bibliotecas
  const sug = (c: string) => E.sugestoes(c, c.length, [], false, defs, libs)?.itens ?? [];
  const pre = sug("local x = quimica.pre");
  ok(pre.map((i) => i.nome).join() === "pressao,pressaoVapor" && pre[0].insere === "pressao{ n = 1, T = 300, V = 24.6 }", `sugestões de quimica.pre: ${JSON.stringify(pre)}`);
  ok(E.sugestoes("quimica.pre{ n = 1 }", 11, [], false, defs, libs)?.itens[0].insere === undefined, "trocar o nome de uma chamada pronta não pode repetir os valores");
  ok(sug("plot.").length === libs.find((l) => l.nome === "plot")!.funcoes.length, "plot. tem de listar tudo");
  ok(sug("est").some((i) => i.nome === "estatica" && i.tipo === "biblioteca"), "o nome da biblioteca não é sugerido");
  ok(sug("local v = estatica.viga{ L = 6 }\nprint(v.").map((i) => i.nome).join() === "L,RA,RB,V,M", `campos da viga: ${sug("local v = estatica.viga{ L = 6 }\nprint(v.").map((i) => i.nome)}`);
  const av = (c: string) => E.avisos(c, defs, libs).map((a) => a.msg).join(" | ");
  ok(av("print(quimica.presao{ n = 1 })") === "quimica não tem presao. Você quis dizer pressao?", `aviso de nome errado: ${av("print(quimica.presao{ n = 1 })")}`);
  ok(av("print(quimca.R)").includes("Você quis dizer quimica?"), `aviso de biblioteca errada: ${av("print(quimca.R)")}`);
  ok(av("local v = estatica.viga{ L = 6 }\nprint(v.X)").includes("Viga não tem o campo X"), "campo que a viga não tem");
  ok(av("local dl = { x = 1 }\nprint(dl.x)") === "dl já é uma biblioteca: use outro nome, senão ela some.", `variável da pessoa com o nome de uma biblioteca: ${av("local dl = { x = 1 }\nprint(dl.x)")}`);
  ok(E.sobre("x = quimica.pressao{}", 14, "", libs)?.titulo === "quimica.pressao{ n = 1, T = 300, V = 24.6 }", "a caixa do mouse não mostra a função");
  ok(E.colorir("quimica.R", libs)[0][0].t === "lib" && E.colorir("quimica.R")[0][0].t === "txt", "cor do nome da biblioteca");
}

// ==================================================================== os exemplos e o desenho deles

async function conferirExemplos(err: Erro, roda: Roda, topicos: string[]) {
  const { exemplos } = await import("../src/content/playground.ts");
  const { lerBibliotecas } = await import("../src/lib/ect-doc.ts");
  const { comValor, controles } = await import("../src/lib/ect-controles.ts");
  const E = await import("../src/lib/lua-editor.ts");
  const F = await import("../src/lib/ect-figura.ts");
  const { larguraTexto } = await import("../src/lib/largura-texto.ts");
  const libs = lerBibliotecas(fontes), defs = libs.map((l) => l.classes).join("\n");
  const ids = Object.keys(exemplos);
  for (const t of topicos) if (!ids.includes(t)) err(`playground: o tópico ${t} está sem exemplo`);
  for (const t of ids) if (!topicos.includes(t)) err(`playground: exemplo de um tópico que não existe (${t})`);

  /** Nada fora do quadro, nada sem número e nenhum rótulo em cima do outro, na largura w. */
  const confereFigura = (onde: string, f: Parameters<typeof F.escala>[0], w: number) => {
    const e = F.escala(f, w), diz = (m: string) => err(`playground, ${onde}, ${w} px: ${m}`);
    if (!(e.q.w > 50 && e.q.h > 15 && e.h < 1100)) diz(`quadro de ${e.q.w.toFixed(0)} × ${e.q.h.toFixed(0)}, altura ${e.h.toFixed(0)}`);
    const sobre = (m: { px: number; tx?: number; s: string }[], px: number, eixo: "x" | "y") => {
      for (let i = 1; i < m.length; i++) {
        const vao = Math.abs((m[i].tx ?? m[i].px) - (m[i - 1].tx ?? m[i - 1].px)), precisa = eixo === "y" ? 12 : (larguraTexto(m[i].s, px) + larguraTexto(m[i - 1].s, px)) / 2 + 2;
        if (vao < precisa) return diz(`números do eixo ${eixo} encavalados: ${m[i - 1].s} e ${m[i].s}`);
      }
    };
    if (!e.inclinadas) sobre(e.marcosX, F.LETRA, "x");
    sobre(e.marcosY, F.LETRA, "y");
    for (const m of e.marcosX) if (!e.inclinadas && ((m.tx ?? m.px) - larguraTexto(m.s, F.LETRA) / 2 < -1 || (m.tx ?? m.px) + larguraTexto(m.s, F.LETRA) / 2 > w + 1)) diz(`"${m.s}" sai do quadro no eixo x`);
    for (const m of e.marcosY) if (e.q.x - 6 - larguraTexto(m.s, F.LETRA) < -1) diz(`"${m.s}" sai do quadro no eixo y`);
    for (const l of e.legenda) if (l.x + 21 + larguraTexto(l.s, F.LETRA + 1) > w + 1) diz(`legenda "${l.s}" sai do quadro`);
    for (const l of e.titulo) if (4 + larguraTexto(l.s, F.TITULO) > w + 1) diz(`título "${l.s}" sai do quadro`);
    if (e.rotuloX && e.rotuloY && larguraTexto(e.rotuloY.s, F.LETRA) > w - 8) diz(`nome do eixo y comprido demais: ${e.rotuloY.s}`);
    const quadros = f.quadros ? [0, Math.floor(f.quadros.length / 2), f.quadros.length - 1].map((k) => f.quadros![k]) : [[]];
    for (const q of quadros) for (const m of [...F.marcas(f.itens, e), ...F.marcas(q, e)]) {
      const nums = m.t === "pontos" ? m.pts.flat() : m.t === "linha" || m.t === "area" || m.t === "casas" ? [] : m.t === "seta" ? [m.x1, m.y1, m.x2, m.y2] : m.t === "barra" ? [m.x, m.y, m.w, m.h] : [m.x, m.y];
      if (!nums.every(Number.isFinite) || ("d" in m && /NaN|Infinity/.test(m.d))) { diz(`${m.t} sem número`); break; }
      if (m.t === "texto") {
        const l = larguraTexto(m.s, 12), a = m.ancora === "middle" ? m.x - l / 2 : m.x;
        if (a < -1 || a + l > w + 1 || m.y < 9 || m.y > e.h + 1) diz(`texto "${m.s}" sai do quadro (${a.toFixed(0)}, ${m.y.toFixed(0)})`);
        if (e.nBarras && !e.deitadas && e.rotuloY && m.y - 9 < e.rotuloY.y + 3 && a < 4 + larguraTexto(e.rotuloY.s, F.LETRA)) diz(`o valor "${m.s}" cai em cima do nome do eixo`);
      }
      if (m.t === "barra" && (m.x < e.q.x - 1 || m.x + m.w > e.q.x + e.q.w + 1)) diz("barra fora do quadro");
    }
    if (F.descreve(f).length < 7) diz("sem descrição para leitor de tela");
  };

  // o que a pessoa pode inventar: valor repetido, buraco, número enorme, eixo ao contrário, nome comprido, figura vazia…
  for (const c of [
    'plot.pontos({ {0, 0} })', 'plot.linha({ {1, 5}, {2, 5} })', 'plot.eixos{ x = "t (s)", y = "x (m)" }', 'plot.linha({ {1, 0/0}, {2, 1/0}, {3, 2} })', 'plot.linha({})',
    'plot.linha({ {123456, 1}, {123999, 2} }, { x = "n", y = "P" })', 'plot.linha({ {0, 1e30}, {1, 3e30} }, { y = "N" })', 'plot.linha({ {0, 1e-12}, {1e-9, 3e-12} }, { x = "s" })', 'plot.linha({ {-1000.25, -3}, {-1000.21, 4} })', 'plot.linha({ {-10000.25, 0}, {-10000.249, 1} })',
    'plot.linha({ {1, 1e-8}, {1000, 1e6} }) plot.eixos{ logx = true, logy = true, x = "f (Hz)" }', 'plot.linha({ {1, -5}, {2, 10}, {3, 20} }) plot.eixos{ logy = true }', 'plot.pontos({ {1, 3} }) plot.eixos{ logx = true, logy = true }',
    'plot.linha({ {0, 0}, {5, 5} }) plot.eixos{ x0 = 4, x1 = 1, y0 = 9, y1 = 9 }', 'plot.linha({ {0, 0}, {1000, 1} }) plot.eixos{ iguais = true }', 'plot.linha({ {0, 0}, {1, 1000} }) plot.eixos{ iguais = true }',
    'plot.barras({ 5 })', 'plot.barras({ -5, 3, -2 }, { y = "saldo" })', 'plot.barras({ 0, 0 })', 'local t = {} for i = 1, 30 do t[i] = i end plot.barras(t)', 'plot.barras({ {"um nome comprido que não cabe embaixo da barra", 1}, {"outro nome muito comprido também, sem fim", 200000} })', 'plot.barras({ {"a", 1}, {"b", 2} }, { nome = "x" }) plot.barras({ {"a", 3}, {"b", 1} }, { nome = "y" }) plot.linha({ {1, 1}, {2, 2} })',
    'plot.texto(0, 0, "um texto comprido encostado na borda") plot.texto(10, 1, "outro texto comprido do outro lado") plot.linha({ {0, 0}, {10, 1} })', 'plot.linha({ {0, 0}, {1, 1} }, { nome = "um nome de linha tão comprido que passa da largura do celular inteiro", titulo = "Um título também comprido demais para caber numa linha só da tela" })',
    'plot.vetor({1, 0}, { nome = "F₁" }) plot.vetor({1, 0}, { nome = "F₂" }) plot.vetor({-1, 0}, { nome = "resultante" }) plot.vetor({0, 0}, { nome = "zero" })',
    'plot.mapa({ {1} })', 'plot.mapa({ {0, 0}, {0, 0} }, { numeros = true })', 'local m = {} for i = 1, 64 do m[i] = {} for j = 1, 64 do m[i][j] = i - j end end plot.mapa(m)', 'plot.mapa({ {1, -2, 3, 4, 5, 6, 7, 8} }, { linhas = {"linha com nome comprido demais"}, colunas = {"segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo", "fim"}, y = "y", x = "x", titulo = "t" })', 'plot.mapa(function(x, y) return x * y end, { x0 = -1, x1 = 1, y0 = -1, y1 = 1 })', 'plot.niveis(function() return 1 end, { x0 = 0, x1 = 1, y0 = 0, y1 = 1 })',
    'plot.circulo(0, 0, 1, { cheio = true, nome = "disco" }) plot.eixos{ iguais = true, esconder = true }', 'plot.anima(3, function(i) plot.barras({ i, 2 * i }) end)', 'plot.anima(1, function() end)', 'plot.nova("um") plot.nova("dois") plot.pontos({ {1, 1} })',
  ]) {
    const r = roda(c);
    if (r.erro) err(`playground, ${c}: ${r.erro}`);
    for (const s of r.saida) if ("figura" in s) for (const w of [260, 362, 700]) confereFigura(c.slice(0, 60), s.figura, w);
  }

  let controlados = 0;
  for (const [id, { desafio, codigo }] of Object.entries(exemplos)) {
    if (!/\?/.test(desafio)) err(`playground, ${id}: o desafio não pergunta nada`);
    if (desafio.length > 175) err(`playground, ${id}: desafio de ${desafio.length} letras`);
    codigo.split("\n").forEach((l, i) => { if ([...l].length > 60) err(`playground, ${id}: a linha ${i + 1} tem ${[...l].length} letras`); });
    const av = E.avisos(codigo, defs, libs);
    if (av.length) err(`playground, ${id}: o editor avisa: ${av.map((a) => a.msg).join(" | ")}`);
    const ks = controles(codigo);
    const parecidos = codigo.split("\n").filter((l) => /--.*:\s*-?[\d.,]+\s+a\s+/.test(l)).length;
    if (ks.length !== parecidos) err(`playground, ${id}: ${parecidos} linhas parecem controle, e só ${ks.length} viram um`);
    controlados += ks.length > 0 ? 1 : 0;
    for (const k of ks) {
      const n = (k.valor - k.min) / k.passo;
      if (k.valor < k.min || k.valor > k.max || Math.abs(n - Math.round(n)) > 1e-6) err(`playground, ${id}: ${k.nome} = ${k.valor} não está no próprio controle`);
      if (comValor(codigo, k, k.valor) !== codigo) err(`playground, ${id}: o controle ${k.nome} muda o código sem mudar o valor`);
    }
    // como veio, e com cada controle no menor e no maior valor
    const versoes = [codigo, ...ks.flatMap((k) => [comValor(codigo, k, k.min), comValor(codigo, k, k.max)])];
    versoes.forEach((c, v) => {
      const onde = v ? `${id} (${ks[(v - 1) >> 1].nome} ${v % 2 ? "no mínimo" : "no máximo"})` : id;
      const t0 = performance.now(), r = roda(c), ms = performance.now() - t0;
      if (r.erro) return err(`playground, ${onde}: ${r.erro}`);
      if (!r.saida.length) err(`playground, ${onde}: não mostra nada`);
      if (/\bnan\b/i.test(textos(r))) err(`playground, ${onde}: conta sem resultado (nan)`);
      if (ms > 2500) err(`playground, ${onde}: ${ms.toFixed(0)} ms`);
      for (const s of r.saida) {
        if ("figura" in s) for (const w of [300, 362, 540]) confereFigura(onde, s.figura, w);
        if ("tabela" in s && s.tabela.linhas.some((l) => l.length !== s.tabela.cabecalho.length || l.includes("—"))) err(`playground, ${onde}: tabela com buraco`);
      }
    });
  }
  if (controlados < 25) err(`playground: só ${controlados} exemplos têm controle deslizante`);
}
