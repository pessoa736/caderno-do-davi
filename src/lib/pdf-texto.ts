// Leitor mínimo de texto de PDF, sem biblioteca. Serve para o histórico do SIGAA, que sai do
// JasperReports/OpenPDF com Helvetica padrão (WinAnsi), sem fonte embutida, fluxos FlateDecode e o
// texto posicionado por `Tm`. Não é um leitor de PDF geral: fonte CID/Identity-H, fluxo de objetos
// e criptografia ficam de fora, e o histórico não usa nenhum deles.
// O arquivo vem de fora, então tudo tem teto (LIMITES): um PDF malfeito ou gigante vira uma mensagem de erro, não uma aba travada.
import { GrandeDemais, inflarAte } from "./inflar.ts";

export interface ItemTexto {
  fluxo: number; // ordem do fluxo de conteúdo no arquivo (página, no histórico)
  x: number;
  y: number;
  fonte: string;
  texto: string;
}

/** Folga larga sobre um histórico de verdade, que tem menos de 1 MB, umas dezenas de fluxos e alguns milhares de textos. */
export const LIMITES = { arquivo: 8 * 1024 * 1024, aberto: 24 * 1024 * 1024, fluxos: 2000, itens: 40_000, niveis: 16 };
const GRANDE = "Este PDF é grande demais para ser um histórico do SIGAA.";

// WinAnsiEncoding: igual ao Latin-1, menos a faixa 0x80–0x9F
const WIN_ANSI_80: Record<number, string> = {
  0x80: "€", 0x82: "‚", 0x83: "ƒ", 0x84: "„", 0x85: "…", 0x86: "†", 0x87: "‡", 0x88: "ˆ", 0x89: "‰", 0x8a: "Š", 0x8b: "‹", 0x8c: "Œ", 0x8e: "Ž",
  0x91: "‘", 0x92: "’", 0x93: "“", 0x94: "”", 0x95: "•", 0x96: "–", 0x97: "—", 0x98: "˜", 0x99: "™", 0x9a: "š", 0x9b: "›", 0x9c: "œ", 0x9e: "ž", 0x9f: "Ÿ",
};
export const winAnsi = (bytes: number[]) => bytes.map((b) => WIN_ANSI_80[b] ?? String.fromCharCode(b)).join("");

const latin1 = (u: Uint8Array, a = 0, b = u.length) => {
  let s = "";
  for (let i = a; i < b; i += 8192) s += String.fromCharCode(...u.subarray(i, Math.min(b, i + 8192)));
  return s;
};

/** Fluxos FlateDecode do arquivo, já descomprimidos, na ordem em que aparecem. */
export async function fluxos(pdf: Uint8Array): Promise<Uint8Array[]> {
  if (pdf.length > LIMITES.arquivo) throw new Error(GRANDE);
  const s = latin1(pdf);
  if (!s.startsWith("%PDF")) throw new Error("O arquivo não é um PDF.");
  if (/\/Encrypt\b/.test(s)) throw new Error("O PDF está protegido por senha; baixe o histórico de novo no SIGAA.");
  const out: Uint8Array[] = [];
  let aberto = 0;
  // objetos que são só um número (o /Length indireto aponta para eles), achados uma vez só
  let numeros: Map<string, number> | null = null;
  const numeroDe = (id: string) => {
    if (!numeros) {
      numeros = new Map();
      for (const n of s.matchAll(/(?:^|\s)(\d{1,10}\s{1,8}\d{1,5})\s{1,8}obj\s{0,8}(\d{1,10})/g)) if (!numeros.has(n[1].replace(/\s+/, " "))) numeros.set(n[1].replace(/\s+/, " "), Number(n[2]));
    }
    return numeros.get(id);
  };
  // o dicionário de um fluxo cabe em poucas linhas: o teto do {0,4000} impede que um arquivo malfeito faça a busca varrer tudo a cada "<<"
  const re = /<<((?:[^<>]|<<[^<>]{0,4000}>>|<[^<>]{0,4000}>){0,4000})>>\s{0,8}stream\r?\n/g;
  for (let m; (m = re.exec(s)); ) {
    const dic = m[1];
    const ini = m.index + m[0].length;
    let fim: number;
    const lenDir = dic.match(/\/Length\s+(\d+)(?!\s+\d+\s+R)/);
    const lenInd = dic.match(/\/Length\s+(\d+)\s+(\d+)\s+R/);
    if (lenDir) fim = ini + Number(lenDir[1]);
    else if (lenInd) {
      const n = numeroDe(`${lenInd[1]} ${lenInd[2]}`);
      fim = n !== undefined ? ini + n : s.indexOf("endstream", ini);
    } else fim = s.indexOf("endstream", ini);
    if (fim < ini) continue;
    re.lastIndex = fim;
    if (!/\/FlateDecode/.test(dic) || /\/Subtype\s*\/Image/.test(dic)) continue;
    if (out.length >= LIMITES.fluxos) throw new Error(GRANDE);
    try {
      const u = await inflarAte(pdf.subarray(ini, fim), "deflate", LIMITES.aberto - aberto);
      aberto += u.length;
      out.push(u);
    } catch (e) {
      if (e instanceof GrandeDemais) throw new Error(GRANDE);
      // fluxo que não abre (fonte, imagem com outro filtro): não tem texto do histórico
    }
  }
  return out;
}

type Tok = { t: "num"; v: number } | { t: "str"; v: number[] } | { t: "nome"; v: string } | { t: "op"; v: string } | { t: "arr"; v: Tok[] };

/** Tokens de um fluxo de conteúdo: números, strings (com escapes), nomes, arrays e operadores. */
function tokens(u: Uint8Array): Tok[] {
  const pilha: Tok[][] = [[]];
  const push = (k: Tok) => pilha[pilha.length - 1].push(k);
  let i = 0;
  const n = u.length;
  const branco = (c: number) => c === 32 || c === 10 || c === 13 || c === 9 || c === 12 || c === 0;
  const delim = (c: number) => c === 40 || c === 41 || c === 60 || c === 62 || c === 91 || c === 93 || c === 47 || c === 37 || c === 123 || c === 125;
  while (i < n) {
    const c = u[i];
    if (branco(c)) { i++; continue; }
    if (c === 37) { while (i < n && u[i] !== 10 && u[i] !== 13) i++; continue; } // comentário
    if (c === 40) {
      // string literal: parênteses balanceados, escapes \n \r \t \b \f \( \) \\ \ddd e quebra de linha
      const b: number[] = [];
      let prof = 1;
      i++;
      while (i < n && prof > 0) {
        const d = u[i];
        if (d === 92) {
          const e = u[i + 1];
          const mapa: Record<number, number> = { 110: 10, 114: 13, 116: 9, 98: 8, 102: 12, 40: 40, 41: 41, 92: 92 };
          if (e in mapa) { b.push(mapa[e]); i += 2; }
          else if (e >= 48 && e <= 55) {
            let v = 0, k = 0;
            while (k < 3 && u[i + 1 + k] >= 48 && u[i + 1 + k] <= 55) { v = v * 8 + (u[i + 1 + k] - 48); k++; }
            b.push(v & 255); i += 1 + k;
          } else if (e === 13) { i += u[i + 2] === 10 ? 3 : 2; }
          else if (e === 10) { i += 2; }
          else { i += 1; }
          continue;
        }
        if (d === 40) prof++;
        if (d === 41 && --prof === 0) { i++; break; }
        b.push(d);
        i++;
      }
      push({ t: "str", v: b });
      continue;
    }
    if (c === 60 && u[i + 1] !== 60) {
      // string hexadecimal
      let h = "";
      i++;
      while (i < n && u[i] !== 62) { if (!branco(u[i])) h += String.fromCharCode(u[i]); i++; }
      i++;
      if (h.length % 2) h += "0";
      const b: number[] = [];
      for (let k = 0; k < h.length; k += 2) b.push(parseInt(h.slice(k, k + 2), 16));
      push({ t: "str", v: b });
      continue;
    }
    if (c === 60 || c === 62) { i += 2; continue; } // << >> de dicionário inline: ignorado
    if (c === 91) {
      if (pilha.length > LIMITES.niveis) throw new Error("Este PDF está malformado: listas dentro de listas demais.");
      pilha.push([]);
      i++;
      continue;
    }
    if (c === 93) { const a = pilha.length > 1 ? pilha.pop()! : []; push({ t: "arr", v: a }); i++; continue; }
    if (c === 47) {
      let j = i + 1;
      while (j < n && !branco(u[j]) && !delim(u[j])) j++;
      push({ t: "nome", v: latin1(u, i + 1, j) });
      i = j;
      continue;
    }
    let j = i;
    while (j < n && !branco(u[j]) && !delim(u[j])) j++;
    if (j === i) { i++; continue; }
    const w = latin1(u, i, j);
    i = j;
    if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(w)) push({ t: "num", v: Number(w) });
    else push({ t: "op", v: w });
  }
  return pilha[0];
}

/**
 * Texto posicionado de um fluxo. Considera Tm, Td, TD, T*, Tf, Tj, TJ, ' e ". Tj seguidos da mesma
 * fonte, sem reposicionar, viram um item só ("MC: " + "8.0000" separados por troca de fonte viram dois).
 */
export function textoDoFluxo(u: Uint8Array, fluxo = 0): ItemTexto[] {
  const itens: ItemTexto[] = [];
  const args: Tok[] = [];
  let fonte = "";
  let lx = 0, ly = 0; // início da linha atual (matriz de linha)
  let lead = 0;
  let aberto: ItemTexto | null = null; // item que ainda pode crescer com o próximo Tj
  const num = (k: number) => (args[args.length - k] as { v: number } | undefined)?.v ?? 0;
  const mostra = (bytes: number[]) => {
    const texto = winAnsi(bytes);
    if (aberto && aberto.fonte === fonte) aberto.texto += texto;
    else {
      aberto = { fluxo, x: lx, y: ly, fonte, texto };
      if (itens.length >= LIMITES.itens) throw new Error(GRANDE);
      itens.push(aberto);
    }
  };
  for (const k of tokens(u)) {
    if (k.t !== "op") { args.push(k); continue; }
    switch (k.v) {
      case "BT": lx = 0; ly = 0; aberto = null; break;
      case "ET": aberto = null; break;
      case "Tm": lx = num(2); ly = num(1); aberto = null; break;
      case "Td": lx += num(2); ly += num(1); aberto = null; break;
      case "TD": lead = -num(1); lx += num(2); ly += num(1); aberto = null; break;
      case "TL": lead = num(1); break;
      case "T*": ly -= lead; aberto = null; break;
      case "Tf": fonte = (args[args.length - 2] as { v: string } | undefined)?.v ?? ""; break;
      case "Tj": { const s = args[args.length - 1]; if (s?.t === "str") mostra(s.v); break; }
      case "'": { ly -= lead; aberto = null; const s = args[args.length - 1]; if (s?.t === "str") mostra(s.v); break; }
      case '"': { ly -= lead; aberto = null; const s = args[args.length - 1]; if (s?.t === "str") mostra(s.v); break; }
      case "TJ": {
        const a = args[args.length - 1];
        if (a?.t === "arr") {
          const b: number[] = [];
          for (const x of a.v) {
            if (x.t === "str") for (const y of x.v) b.push(y); // sem espalhar: um texto de 200 mil letras estouraria a pilha
            else if (x.t === "num" && x.v < -200) b.push(32); // recuo grande = espaço
          }
          mostra(b);
        }
        break;
      }
    }
    args.length = 0;
  }
  return itens.filter((x) => x.texto.trim() !== "");
}

export async function textoDoPdf(pdf: Uint8Array): Promise<ItemTexto[]> {
  const out: ItemTexto[] = [];
  let i = 0;
  for (const f of await fluxos(pdf)) {
    for (const it of textoDoFluxo(f, i)) out.push(it);
    if (out.length > LIMITES.itens) throw new Error(GRANDE);
    i++;
  }
  return out;
}
