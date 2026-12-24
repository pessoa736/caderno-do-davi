// A semana final da party como imagem, para mandar no grupo. Aqui só se monta o SVG, em texto puro (roda no node, no `npm test`);
// quem transforma em PNG é o navegador (src/lib/svg-png.ts). A letra é a do aparelho: imagem não enxerga a fonte do site.
import type { PessoaSemana } from "./party-jogo.ts";
import { larguraTexto } from "./largura-texto.ts";

export const LARGURA = 1080;
const M = 48;
const DIAS = [["2", "Seg"], ["3", "Ter"], ["4", "Qua"], ["5", "Qui"], ["6", "Sex"], ["7", "Sáb"]] as const;
const AULAS = ["M1", "M2", "M3", "M4", "M5", "M6", "T1", "T2", "T3", "T4", "T5", "T6", "N1", "N2", "N3", "N4"];
const COR = { fundo: "#16130f", cartao: "#221e18", linha: "#3a342a", texto: "#f1e6d0", fraco: "#a99c84", destaque: "#e6a93f" };
const HORA = 64;
const VAO = 6;
const CEL = 46;
const LETRA = "font-family=\"system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif\"";

/** Apelido vem da rede: escapa o que quebraria o XML e tira caractere de controle. */
export const esc = (s: string) =>
  s.replace(/[\u0000-\u001f\u007f\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Corta com reticências para caber em `max` px, com folga porque a letra do aparelho pode ser mais larga. */
export function caber(s: string, max: number, px: number): string {
  const cabe = (t: string) => larguraTexto(t, px) * 1.12 <= max;
  if (cabe(s)) return s;
  const l = [...s];
  while (l.length > 1 && !cabe(l.join("") + "…")) l.pop();
  return l.join("").trimEnd() + "…";
}

export interface DadosImagem {
  titulo: string;
  semestre: string;
  pessoas: PessoaSemana[];
  cores: string[]; // das matérias, na ordem das escolhas, como na tela
  corDaPessoa: (apelido: string) => string;
  sigla: (nome: string) => string;
}

export function svgDaSemana({ titulo, semestre, pessoas, cores, corDaPessoa, sigla }: DadosImagem): { svg: string; w: number; h: number } {
  const o: string[] = [];
  const texto = (x: number, y: number, t: string, px: number, cor: string, extra = "") => o.push(`<text x="${x}" y="${y}" font-size="${px}" fill="${cor}" ${extra}>${esc(t)}</text>`);
  const util = LARGURA - 2 * M;
  const col = (util - HORA - 6 * VAO) / 6;
  let y = M + 44;
  texto(M, y, caber(titulo, util - 220, 44), 44, COR.texto, 'font-weight="700"');
  texto(LARGURA - M, y, semestre, 30, COR.destaque, 'text-anchor="end" font-weight="600"');
  y += 28;
  for (const p of pessoas) {
    const usadas = AULAS.filter((a) => DIAS.some(([d]) => p.escolhas.some((e) => (e.blocos as string[]).includes(d + a))));
    const altura = 96 + (usadas.length ? 34 + usadas.length * (CEL + VAO) + 14 : 0) + Math.max(1, p.escolhas.length) * 66 + 18;
    o.push(`<rect x="${M - 20}" y="${y}" width="${util + 40}" height="${altura}" rx="28" fill="${COR.cartao}" stroke="${COR.linha}" stroke-width="2"/>`);
    let yy = y + 52;
    o.push(`<circle cx="${M + 14}" cy="${yy - 13}" r="14" fill="${corDaPessoa(p.apelido)}"/>`);
    texto(M + 42, yy, caber(p.apelido, util - 420, 36), 36, COR.texto, 'font-weight="700"');
    texto(LARGURA - M, yy, `${p.escolhas.length} ${p.escolhas.length === 1 ? "matéria" : "matérias"} · ${p.ch} h`, 24, COR.fraco, 'text-anchor="end"');
    yy += 26;
    if (usadas.length) {
      DIAS.forEach(([, nome], i) => texto(M + HORA + VAO + i * (col + VAO) + col / 2, yy + 20, nome, 22, COR.fraco, 'text-anchor="middle"'));
      yy += 34;
      for (const a of usadas) {
        texto(M + 6, yy + CEL / 2 + 8, a, 22, COR.fraco);
        DIAS.forEach(([d], i) => {
          const k = p.escolhas.findIndex((e) => (e.blocos as string[]).includes(d + a));
          const x = M + HORA + VAO + i * (col + VAO);
          o.push(`<rect x="${x}" y="${yy}" width="${col}" height="${CEL}" rx="9" fill="${k < 0 ? COR.fundo : cores[k % cores.length]}"/>`);
          if (k < 0) return;
          const e = p.escolhas[k];
          texto(x + col / 2, yy + CEL / 2 + 8, caber(sigla(e.name), col - 14, 23), 23, COR.fundo, 'text-anchor="middle" font-weight="700"');
          e.juntos.slice(0, 4).forEach((j, n) => o.push(`<circle cx="${x + col - 10 - n * 13}" cy="${yy + CEL - 9}" r="5" fill="${corDaPessoa(j)}" stroke="${COR.fundo}" stroke-width="1.5"/>`));
        });
        yy += CEL + VAO;
      }
      yy += 14;
    }
    if (!p.escolhas.length) texto(M, yy + 34, "Nenhuma matéria coube na semana.", 25, COR.fraco);
    p.escolhas.forEach((e, k) => {
      o.push(`<rect x="${M}" y="${yy + 4}" width="8" height="50" rx="4" fill="${cores[k % cores.length]}"/>`);
      texto(M + 24, yy + 26, caber(e.name, util - 24, 27), 27, COR.texto, 'font-weight="600"');
      texto(M + 24, yy + 54, caber(`Turma ${e.turma} · ${e.horario}${e.juntos.length ? ` · com ${e.juntos.join(", ")}` : ""}`, util - 24, 22), 22, COR.fraco);
      yy += 66;
    });
    y += altura + 24;
  }
  texto(M, y + 18, "Caderno do Davi · party da grade", 22, COR.fraco);
  texto(LARGURA - M, y + 18, "Turma aberta não é vaga garantida.", 22, COR.fraco, 'text-anchor="end"');
  const h = Math.ceil(y + 18 + M);
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${LARGURA}" height="${h}" viewBox="0 0 ${LARGURA} ${h}" ${LETRA}><rect width="${LARGURA}" height="${h}" fill="${COR.fundo}"/>${o.join("")}</svg>`, w: LARGURA, h };
}
