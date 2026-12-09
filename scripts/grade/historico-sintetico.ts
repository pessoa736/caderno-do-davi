// PDF sintético no mesmo formato do histórico do SIGAA (JasperReports/OpenPDF: Helvetica WinAnsi, texto
// posicionado por Tm, fluxos FlateDecode). Usado pelo `npm test` e pelo E2E: nenhum histórico real entra no
// repositório. Duas páginas, e a segunda usa /Length indireto, como o OpenPDF faz.
import { deflateSync } from "node:zlib";

export interface LinhaSintetica {
  periodo: string;
  marca?: string; // "*" optativa, "#" eletiva
  code: string;
  nome: string; // em Latin-1 (acentos viram escape octal no PDF)
  ch: number;
  media: string; // "8,5" ou "--"
  sigla: string;
}

// Histórico de mentira: 3 períodos (o último em aberto), uma reprovação seguida de aprovação, trancamento,
// dispensa, optativa, eletiva fora da grade e matrícula em aberto. Notas inventadas.
export const LINHAS_SINTETICAS: LinhaSintetica[] = [
  { periodo: "2025.1", code: "ECT3101", nome: "MATEMÁTICA BÁSICA", ch: 60, media: "8,5", sigla: "APR" },
  { periodo: "2025.1", code: "ECT3102", nome: "VETORES E GEOMETRIA ANALÍTICA", ch: 60, media: "4,0", sigla: "REP" },
  { periodo: "2025.1", code: "ECT3103", nome: "LEITURA E ESCRITA DE TEXTOS ACADÊMICOS I", ch: 30, media: "9,0", sigla: "APR" },
  { periodo: "2025.1", code: "ECT3105", nome: "PRÁTICAS DE LEITURA EM INGLÊS", ch: 30, media: "--", sigla: "DISP" },
  { periodo: "2025.1", marca: "*", code: "ECT3108", nome: "INTRODUÇÃO À FÍSICA CLÁSSICA", ch: 30, media: "7,25", sigla: "APRN" },
  { periodo: "2025.2", code: "ECT3102", nome: "VETORES E GEOMETRIA ANALÍTICA", ch: 60, media: "6,0", sigla: "APR" },
  { periodo: "2025.2", code: "ECT3207", nome: "CÁLCULO DIFERENCIAL E INTEGRAL I", ch: 90, media: "7,0", sigla: "APR" },
  { periodo: "2025.2", code: "ECT3203", nome: "CIÊNCIA, TECNOLOGIA E SOCIEDADE", ch: 60, media: "--", sigla: "TRANC" },
  { periodo: "2025.2", marca: "#", code: "XYZ9001", nome: "DISCIPLINA DE OUTRO CURSO", ch: 60, media: "8,0", sigla: "APR" },
  { periodo: "2026.1", code: "ECT3302", nome: "CÁLCULO DIFERENCIAL E INTEGRAL II", ch: 90, media: "--", sigla: "MATR" },
  { periodo: "2026.1", code: "ECT3206", nome: "INTRODUÇÃO À FÍSICA CLÁSSICA II", ch: 60, media: "--", sigla: "MATR" },
  { periodo: "2026.1", marca: "*", code: "ECT3414", nome: "TÓPICOS DE OPTATIVA", ch: 54, media: "--", sigla: "MATR" },
];
// MC do cabeçalho: (8,5·60 + 9·30 + 7,25·30 + 6·60 + 7·90 + 8·60) ÷ 330 = 2467,5 ÷ 330 = 7,4773 (conferido em Python)
export const MC_SINTETICA = "7.4773";

/** String de PDF em WinAnsi: parênteses e barra escapados, acima de 0x7f como \ooo. */
const str = (s: string) =>
  "(" +
  [...s]
    .map((ch) => {
      const c = ch.charCodeAt(0);
      if (ch === "(" || ch === ")" || ch === "\\") return "\\" + ch;
      if (c > 0x7f) return "\\" + c.toString(8).padStart(3, "0");
      return ch;
    })
    .join("") +
  ")";

const txt = (fonte: string, x: number, y: number, s: string) => `BT /${fonte} 7 Tf 1 0 0 1 ${x} ${y} Tm ${str(s)} Tj ET\n`;

export interface OpcoesSinteticas {
  enfase?: string | null; // valor do campo "Ênfase:"; null = histórico sem o campo
  pendentes?: [string, string, number][]; // código, nome, CH da lista de obrigatórias pendentes
}

/** Pendentes de uma estrutura: as obrigatórias dela que o histórico sintético não aprova nem dispensa. */
export function pendentesDe(obrigatorias: { code: string }[], linhas = LINHAS_SINTETICAS): [string, string, number][] {
  const pagas = new Set(linhas.filter((l) => /^(APR|APRN|DISP)$/.test(l.sigla)).map((l) => l.code));
  return obrigatorias.filter((o) => !pagas.has(o.code)).map((o) => [o.code, `COMPONENTE ${o.code}`, 60]);
}

function pagina(linhas: LinhaSintetica[], cabecalho: boolean, op: OpcoesSinteticas, rodape: boolean) {
  let s = "";
  let y = 760;
  if (cabecalho) {
    s += txt("F2", 41, y, "Curso:") + txt("F1", 80, y, "CIÊNCIAS E TECNOLOGIA/ECT - NATAL - BACHARELADO - PRESENCIAL - MT");
    y -= 12;
    if (op.enfase !== null) {
      s += txt("F2", 41, y, "Ênfase:") + txt("F1", 149, y, op.enfase ?? "-");
      y -= 12;
    }
    s += txt("F2", 41, y, "Currículo:") + txt("F1", 90, y, "03 - 2024.1");
    y -= 12;
    // rótulo e valor em fontes diferentes, como no histórico real
    s += `BT /F2 7 Tf 1 0 0 1 41 ${y} Tm (MC: ) Tj /F1 7 Tf (${MC_SINTETICA}) Tj ET\n`;
    s += txt("F2", 120, y, "MCN:") + txt("F1", 140, y, "0.0000");
    y -= 20;
    // ENADE: período sem código, não pode virar linha
    s += txt("F1", 41, y, "2025.1") + txt("F1", 129, y, "ENADE INGRESSANTE");
    y -= 12;
  }
  for (const l of linhas) {
    s += txt("F1", 41, y, l.periodo);
    if (l.marca) s += txt("F1", 82, y, l.marca);
    s += txt("F1", 91, y, l.code) + txt("F1", 129, y, l.nome);
    const cols = [String(Math.round(l.ch * 1.2)), String(l.ch), "01", l.media === "--" ? "--" : "100,0", l.media, l.sigla];
    cols.forEach((c, i) => (s += txt("F1", 380 + i * 32, y, c)));
    y -= 12;
  }
  if (rodape && op.pendentes) {
    // como no SIGAA: título com a contagem, cabeçalho da tabela, código em x≈52, nome em x≈103, CH em x≈546
    y -= 20;
    s += txt("F2", 168, y, `Componentes Curriculares Obrigatórios Pendentes:${op.pendentes.length + 1}`);
    y -= 12;
    s += txt("F2", 55, y, "Código") + txt("F2", 266, y, "Componente Curricular") + txt("F2", 530, y, "CH");
    y -= 12;
    for (const [c, n, ch] of op.pendentes) {
      s += txt("F1", 52, y, c) + txt("F1", 103, y, n) + txt("F1", 546, y, `${ch} h`);
      y -= 12;
    }
    s += txt("F1", 52, y, "ENADE") + txt("F1", 103, y, "ENADE CONCLUINTE PENDENTE") + txt("F1", 546, y, "0 h");
  }
  return Buffer.from(s, "latin1");
}

/** Monta o PDF inteiro (sem xref: o leitor do site não precisa dela). */
export function pdfHistoricoSintetico(linhas = LINHAS_SINTETICAS, op: OpcoesSinteticas = {}): Uint8Array {
  const meio = Math.ceil(linhas.length / 2);
  const p1 = deflateSync(pagina(linhas.slice(0, meio), true, op, false));
  const p2 = deflateSync(pagina(linhas.slice(meio), false, op, true));
  const partes: Buffer[] = [
    Buffer.from("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n", "latin1"),
    Buffer.from("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>\nendobj\n", "latin1"),
    Buffer.from("3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 7 0 R /F2 8 0 R >> >> >>\nendobj\n", "latin1"),
    Buffer.from(`4 0 obj\n<< /Length ${p1.length} /Filter /FlateDecode >>\nstream\n`, "latin1"),
    p1,
    Buffer.from("\nendstream\nendobj\n", "latin1"),
    Buffer.from("5 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 6 0 R /Resources << /Font << /F1 7 0 R /F2 8 0 R >> >> >>\nendobj\n", "latin1"),
    Buffer.from("6 0 obj\n<< /Length 9 0 R /Filter /FlateDecode >>\nstream\n", "latin1"),
    p2,
    Buffer.from("\nendstream\nendobj\n", "latin1"),
    Buffer.from("7 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n", "latin1"),
    Buffer.from("8 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n", "latin1"),
    Buffer.from(`9 0 obj\n${p2.length}\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n`, "latin1"),
  ];
  return new Uint8Array(Buffer.concat(partes));
}
