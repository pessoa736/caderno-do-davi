// Interpreta o texto do histórico escolar do SIGAA (UFRN) lido por pdf-texto.ts.
// Linha de componente: período (x≈41) e código (x≈91) na mesma altura, e depois, da esquerda para a
// direita a partir de x≈370: hora-aula, CH, turma, frequência, nota mínima, média e situação.
// Nada de nome, matrícula ou CPF sai daqui: só o que os índices e a grade precisam.
import type { ItemTexto } from "./pdf-texto.ts";
import { codigosDe, lerExpr, satisfaz, type Grade, type Situacao } from "./grade.ts";
import type { LinhaSalva, Marca } from "./grade-store.ts";

export type Destino = Situacao | "cursando" | "fora";

export interface LinhaHistorico {
  periodo: string; // 2025.2
  code: string;
  nome: string;
  ch: number; // horas (coluna CH, não hora-aula)
  media: number | null;
  sigla: string; // APR, REP, MATR…
  destino: Destino;
  marca: string; // "*" optativa, "#" eletiva, "e" equivalente… ("" = obrigatória)
}

export interface Historico {
  linhas: LinhaHistorico[];
  periodos: number; // P: períodos já fechados (sem matrícula em aberto)
  periodosLista: string[];
  mcOficial: number | null;
  curriculo: string | null; // "03 - 2024.1"
  curso: string | null;
  enfase: string | null; // valor do campo "Ênfase:" ("-" quando não tem ênfase)
  pendentes: string[]; // "Componentes Curriculares Obrigatórios Pendentes": as obrigatórias da estrutura do aluno que faltam
  desconhecidas: string[]; // siglas de situação que este leitor não conhece
}

/** Situação do SIGAA → como entra nos índices (Resolução 016/2023, Anexo II). */
export function destinoDe(sigla: string): Destino | null {
  const s = sigla.toUpperCase();
  if (s === "APR" || s === "APRN") return "aprovado";
  if (/^REP(N|F|MF|NF)?$/.test(s)) return "reprovado";
  if (s === "TRANC") return "trancado";
  if (s === "CANC") return "cancelado";
  if (s === "MATR" || s === "REC") return "cursando";
  // dispensa, aproveitamento e transferência não entram em nenhum índice
  if (["DISP", "TRANS", "APROV", "AE", "CUMP", "INCORP"].includes(s)) return "fora";
  return null;
}

const numBR = (s: string) => {
  const t = s.trim().replace(",", ".");
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : null;
};

const PERIODO = /^\d{4}\.\d$/;
const CODIGO = /^[A-Z]{3}\d{4}(\.\d)?$/;

/** Agrupa itens pela altura (tolerância de 1,5 pt), de cima para baixo e da esquerda para a direita. */
export function linhasDeTexto(itens: ItemTexto[]): ItemTexto[][] {
  const porFluxo = new Map<number, ItemTexto[]>();
  for (const it of itens) {
    const f = porFluxo.get(it.fluxo);
    if (f) f.push(it);
    else porFluxo.set(it.fluxo, [it]);
  }
  const out: ItemTexto[][] = [];
  for (const f of [...porFluxo.keys()].sort((a, b) => a - b)) {
    const its = porFluxo.get(f)!.slice().sort((a, b) => b.y - a.y || a.x - b.x);
    let atual: ItemTexto[] = [];
    for (const it of its) {
      if (atual.length && Math.abs(atual[0].y - it.y) > 1.5) {
        out.push(atual.sort((a, b) => a.x - b.x));
        atual = [];
      }
      atual.push(it);
    }
    if (atual.length) out.push(atual.sort((a, b) => a.x - b.x));
  }
  return out;
}

export function lerHistorico(itens: ItemTexto[]): Historico {
  const linhas: LinhaHistorico[] = [];
  const desconhecidas = new Set<string>();
  const ls = linhasDeTexto(itens);
  let mcOficial: number | null = null;
  let curriculo: string | null = null;
  let curso: string | null = null;
  let enfase: string | null = null;
  let emPendentes = false;
  const pendentes = new Set<string>();
  ls.forEach((l, i) => {
    const txt = l.map((x) => x.texto.trim());
    const mc = txt.join(" ").match(/\bMC:\s*(\d+[.,]\d+)/);
    if (mc && mcOficial === null) mcOficial = Number(mc[1].replace(",", "."));
    const k = txt.indexOf("Currículo:");
    if (k >= 0 && txt[k + 1] && !curriculo) curriculo = txt[k + 1];
    const c = txt.indexOf("Curso:");
    if (c >= 0 && txt[c + 1] && !curso) curso = txt[c + 1];
    const e = txt.indexOf("Ênfase:");
    if (e >= 0 && txt[e + 1] && enfase === null) enfase = txt[e + 1];

    // lista de obrigatórias pendentes (fim do histórico, pode passar de página): código em x≈52, sem período
    if (/Obrigat[óo]rios\s+Pendentes/i.test(txt.join(" "))) emPendentes = true;
    else if (emPendentes && !CODIGO.test(txt[0] ?? "") && /Componentes Curriculares|Optativ/i.test(txt.join(" "))) emPendentes = false;
    if (emPendentes && l[0].x < 70 && CODIGO.test(txt[0])) pendentes.add(txt[0]);

    const p = l.findIndex((x) => x.x < 70 && PERIODO.test(x.texto.trim()));
    if (p < 0) return;
    const cod = l.findIndex((x, j) => j > p && x.x < 130 && CODIGO.test(x.texto.trim()));
    if (cod < 0) return; // ENADE e atividades sem código
    const marca = l.slice(p + 1, cod).map((x) => x.texto.trim()).join("");
    const cols = l.filter((x) => x.x > 370).map((x) => x.texto.trim());
    if (cols.length < 3) return;
    const sigla = cols[cols.length - 1];
    const ch = numBR(cols[1]);
    const destino = destinoDe(sigla);
    if (destino === null) desconhecidas.add(sigla);
    if (ch === null) return;
    // nome: texto na fonte da linha em x≈129, na própria linha ou na mais próxima até 12 pt acima
    const y = l[0].y;
    const candidatos = [l, ...ls.slice(Math.max(0, i - 3), i + 2).filter((m) => m !== l && m[0].fluxo === l[0].fluxo && m[0].y - y <= 12 && m[0].y - y >= -1 && !m.some((x) => PERIODO.test(x.texto.trim())))]
      .flat()
      .filter((x) => x.x > 120 && x.x < 140 && x.fonte === l[cod].fonte && !/^[\d(]/.test(x.texto.trim()))
      .sort((a, b) => Math.abs(a.y - y) - Math.abs(b.y - y));
    const nomeIt = candidatos[0];
    linhas.push({
      periodo: l[p].texto.trim(),
      code: l[cod].texto.trim(),
      nome: nomeIt?.texto.trim() ?? "",
      ch,
      media: numBR(cols[cols.length - 2]),
      sigla,
      destino: destino ?? "fora",
      marca,
    });
  });
  const periodosLista = [...new Set(linhas.map((l) => l.periodo))].sort();
  const abertos = new Set(linhas.filter((l) => l.destino === "cursando").map((l) => l.periodo));
  return {
    linhas,
    periodos: periodosLista.filter((p) => !abertos.has(p)).length,
    periodosLista,
    mcOficial,
    curriculo,
    curso,
    enfase,
    pendentes: [...pendentes],
    desconhecidas: [...desconhecidas],
  };
}

const normal = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/\s+/g, " ").trim();

/**
 * Qual estrutura do site é a do histórico. Duas pistas, que o SIGAA tira da estrutura do próprio aluno:
 * - o campo "Ênfase:" ("-" = sem ênfase = generalista; senão, o nome da ênfase, que aparece na matriz);
 * - a lista de obrigatórias pendentes: código que só é obrigatório numa das estruturas a denuncia.
 * Se as duas pistas existem e discordam, não decide (devolve `null` com o motivo).
 */
export function estruturaDoHistorico(
  h: Pick<Historico, "enfase" | "pendentes">,
  estruturas: Record<string, { id: string; nome: string; matriz: string; obrigatorias: { code: string }[] }>,
): { id: string | null; motivo: string } {
  const lista = Object.values(estruturas);
  const semEnfase = (e: (typeof lista)[number]) => e.id.startsWith("generalista");
  const obrig = new Map(lista.map((e) => [e.id, new Set(e.obrigatorias.map((o) => o.code))]));
  // estruturas em que todas as pendentes são obrigatórias (as que não são obrigatórias em nenhuma ficam de fora)
  const pend = h.pendentes.filter((c) => lista.some((e) => obrig.get(e.id)!.has(c)));
  const cabem = pend.length ? lista.filter((e) => pend.every((c) => obrig.get(e.id)!.has(c))) : [];
  // estruturas com as mesmas obrigatórias (diurno e noturno) contam como uma só pista
  const chave = (id: string) => [...obrig.get(id)!].sort().join();
  const grupos = new Set(cabem.map((e) => chave(e.id)));
  // campo "Ênfase:": "-" é sem ênfase; senão, o texto aparece no nome da matriz (pode casar com os dois turnos)
  let doCampo: typeof lista | null = null;
  if (h.enfase !== null) {
    const v = normal(h.enfase);
    doCampo = v === "-" || v === "" ? lista.filter(semEnfase) : lista.filter((e) => !semEnfase(e) && normal(e.matriz).includes(v));
    if (!doCampo.length) doCampo = null;
  }
  const peloCampo = doCampo ? (doCampo.find((e) => cabem.includes(e)) ?? doCampo[0]).id : null;
  const pelasPendentes = grupos.size === 1 ? (cabem.find((e) => e.id === peloCampo) ?? cabem[0]).id : null;
  const nome = (id: string) => estruturas[id].nome;
  // pendentes que distinguem: obrigatórias desta estrutura que não são obrigatórias em todas
  const pistas = (id: string) => pend.filter((c) => obrig.get(id)!.has(c) && !lista.every((o) => obrig.get(o.id)!.has(c)));
  const lista3 = (xs: string[]) => `${xs.slice(0, 3).join(", ")}${xs.length > 3 ? ` e mais ${xs.length - 3}` : ""}`;
  if (peloCampo && cabem.length && !cabem.some((e) => e.id === peloCampo))
    return {
      id: null,
      motivo: pelasPendentes
        ? `o campo Ênfase aponta ${nome(peloCampo)}, mas as obrigatórias pendentes apontam ${nome(pelasPendentes)}`
        : `o campo Ênfase aponta ${nome(peloCampo)}, mas as obrigatórias pendentes não são todas dela`,
    };
  if (peloCampo && cabem.length) return { id: peloCampo, motivo: `campo Ênfase "${h.enfase}" e obrigatórias pendentes (${lista3(pistas(peloCampo))})` };
  if (pelasPendentes) return { id: pelasPendentes, motivo: `obrigatórias pendentes (${lista3(pistas(pelasPendentes))})` };
  if (peloCampo) return { id: peloCampo, motivo: `campo Ênfase "${h.enfase}"` };
  if (h.enfase && normal(h.enfase) !== "-") return { id: null, motivo: `a ênfase "${h.enfase}" não está neste site` };
  return { id: null, motivo: "o histórico não diz a ênfase" };
}

export interface Aplicado {
  marcas: Record<string, Marca>;
  linhas: LinhaSalva[];
  periodos: number;
  pagas: string[]; // marcadas como pagas (aprovada, dispensada ou aproveitada)
  cursando: string[]; // marcadas como "estou pagando" (matrícula em aberto)
  desmarcadas: string[]; // tinham Paguei/Pagando, mas no histórico só há reprovação, trancamento ou cancelamento
  foraDaGrade: { code: string; nome: string; sigla: string }[]; // no histórico, mas não nesta estrutura nem equivalente a algo dela (eletiva)
  equivalentes: { code: string; por: string[]; marca: "feita" | "cursando" }[]; // marcadas porque o SIGAA aceita as do currículo antigo no lugar
  mantidas: number; // marcas que já existiam para códigos que o histórico não tem (ficam como estavam)
}

/**
 * Leva o histórico para a grade: marcas (paguei > pagando), linhas da calculadora de índices e P.
 * - aprovada, dispensa ou aproveitamento → Paguei; matrícula em aberto → Pagando (a não ser que já tenha passado);
 * - código que no histórico só tem reprovação/trancamento/cancelamento perde Paguei/Pagando, mas não perde Quero;
 * - código do histórico que não está na estrutura marca a matéria equivalente, pela coluna de equivalências do SIGAA
 *   (`equivalentes`); uma antiga pode valer por duas obrigatórias novas (Química Geral e a Experimental), mas por uma
 *   optativa só. O que não equivale a nada aparece em `foraDaGrade`;
 * - as linhas dos índices são trocadas pelas do histórico (aprovada, reprovada, trancada, cancelada);
 *   matrícula em aberto, dispensa e aproveitamento não entram em índice nenhum.
 */
export function aplicarHistorico(h: Historico, g: Grade, marcasAntes: Record<string, Marca>): Aplicado {
  const melhor = new Map<string, "feita" | "cursando" | null>();
  for (const l of h.linhas) {
    const atual = melhor.get(l.code) ?? null;
    const esta = l.destino === "aprovado" || l.destino === "fora" ? "feita" : l.destino === "cursando" ? "cursando" : null;
    if (esta === "feita" || (esta === "cursando" && atual !== "feita") || !melhor.has(l.code)) melhor.set(l.code, esta ?? atual);
  }
  const marcas: Record<string, Marca> = { ...marcasAntes };
  const pagas: string[] = [];
  const cursando: string[] = [];
  const desmarcadas: string[] = [];
  const foraDaGrade: Aplicado["foraDaGrade"] = [];
  const ultima = new Map(h.linhas.map((l) => [l.code, l]));
  for (const [code, m] of melhor) {
    if (!g.itens.has(code)) {
      const l = ultima.get(code)!;
      foraDaGrade.push({ code, nome: l.nome, sigla: l.sigla });
      continue;
    }
    if (m) {
      marcas[code] = m;
      (m === "feita" ? pagas : cursando).push(code);
    } else if (marcas[code] === "feita" || marcas[code] === "cursando") {
      delete marcas[code];
      desmarcadas.push(code);
    }
  }
  // currículo antigo: as que não estão nesta estrutura, mas que o SIGAA aceita no lugar de alguma dela
  const deFora = (...ms: string[]) => new Set(foraDaGrade.map((x) => x.code).filter((c) => ms.includes(melhor.get(c) ?? "")));
  const prontas = deFora("feita");
  const prontasOuEmCurso = deFora("feita", "cursando");
  const equivalentes: Aplicado["equivalentes"] = [];
  const usadas = new Set<string>();
  const comEquiv = [...g.itens.values()].filter((it) => it.equiv && !(melhor.get(it.code) === "feita"));
  for (const it of [...comEquiv.filter((x) => x.obrigatoria), ...comEquiv.filter((x) => !x.obrigatoria)]) {
    const e = lerExpr(it.equiv);
    const livre = (s: Set<string>) => (c: string) => s.has(c) && (it.obrigatoria || !usadas.has(c));
    const marca = satisfaz(e, livre(prontas)) ? "feita" : satisfaz(e, livre(prontasOuEmCurso)) ? "cursando" : null;
    if (!marca || (marca === "cursando" && melhor.get(it.code) === "cursando")) continue;
    const por = [...codigosDe(e)].filter(livre(marca === "feita" ? prontas : prontasOuEmCurso));
    por.forEach((c) => usadas.add(c));
    marcas[it.code] = marca;
    const i = desmarcadas.indexOf(it.code); // reprovou na nova, mas a antiga vale
    if (i >= 0) desmarcadas.splice(i, 1);
    equivalentes.push({ code: it.code, por, marca });
  }
  const mantidas = Object.keys(marcasAntes).filter((c) => !melhor.has(c) && !equivalentes.some((x) => x.code === c)).length;
  const linhas: LinhaSalva[] = h.linhas
    .filter((l): l is LinhaHistorico & { destino: Situacao } => l.destino !== "cursando" && l.destino !== "fora")
    .map((l, i) => ({
      id: `h${i}-${l.periodo}-${l.code}`,
      code: l.code,
      nome: g.itens.get(l.code)?.name ?? l.nome,
      ch: l.ch,
      nota: l.media === null ? "" : String(l.media).replace(".", ","),
      situacao: l.destino,
      periodo: l.periodo,
    }));
  return { marcas, linhas, periodos: h.periodos, pagas, cursando, desmarcadas, foraDaGrade: foraDaGrade.filter((x) => !usadas.has(x.code)), equivalentes, mantidas };
}
