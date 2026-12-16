import { Fragment, type ReactNode } from "react";
import katex from "katex";
import "katex/contrib/mhchem";

// Renderizador "md-lite" (ver src/content/types.ts). Funciona em server e client
// components. Fórmulas em TeX são renderizadas pelo KaTeX (com mhchem para \ce{...}).

// TeX -> HTML. throwOnError false: no site, um erro aparece em vermelho no lugar da
// fórmula em vez de derrubar a página. O `npm test` renderiza todas com
// throwOnError true, então um erro não chega a ser publicado.
// Segurança do dangerouslySetInnerHTML abaixo: o Md só recebe texto do próprio
// repositório (src/content), nunca algo digitado pelo aluno; o KaTeX escapa o texto
// e, com trust: false, recusa \href, \url, \htmlClass e afins.
export const texOptions = { throwOnError: false, strict: "ignore" as const, trust: false };
function tex(src: string, displayMode: boolean) {
  return katex.renderToString(src, { ...texOptions, displayMode });
}

function inline(text: string, key = ""): ReactNode[] {
  const out: ReactNode[] = [];
  // a fórmula inline ($...$) vem primeiro, para ** ou ` dentro dela não virarem negrito/código
  const re = /\$([^$\n]+?)\$|\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${i++}`;
    if (m[1] !== undefined) out.push(<span key={k} dangerouslySetInnerHTML={{ __html: tex(m[1], false) }} />);
    else if (m[2] !== undefined) out.push(<strong key={k}>{m[2]}</strong>);
    else if (m[3] !== undefined) out.push(<em key={k}>{m[3]}</em>);
    else out.push(<code key={k}>{m[4]}</code>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Md({ text, className }: { text: string; className?: string }) {
  const blocks = text.trim().split(/\n\s*\n/);
  return (
    <div className={"prose-study " + (className ?? "")}>
      {blocks.map((b, bi) => {
        const lines = b.split("\n").map((l) => l.trimEnd());
        const first = lines[0].trimStart();
        if (first.startsWith("$$")) {
          // cada linha "$$ ..." é uma equação em destaque; linhas seguidas ficam no mesmo quadro
          const eqs = lines.map((l) => l.replace(/^\s*\$\$\s?/, "").replace(/\s?\$\$\s*$/, "")).filter((l) => l.trim());
          return (
            <div key={bi} className="formula">
              {eqs.map((f, fi) => (
                <div key={fi} dangerouslySetInnerHTML={{ __html: tex(f, true) }} />
              ))}
            </div>
          );
        }
        if (first.startsWith("> ")) {
          return (
            <div key={bi} data-nota className="my-3 rounded-md border-l-4 border-primary/40 bg-muted/40 px-3 py-2 text-sm">
              {lines.map((l, li) => (
                <Fragment key={li}>
                  {inline(l.replace(/^\s*>\s?/, ""), `${bi}-${li}`)}
                  {li < lines.length - 1 && <br />}
                </Fragment>
              ))}
            </div>
          );
        }
        if (lines.every((l) => /^\s*- /.test(l))) {
          return (
            <ul key={bi}>
              {lines.map((l, li) => (
                <li key={li}>{inline(l.replace(/^\s*- /, ""), `${bi}-${li}`)}</li>
              ))}
            </ul>
          );
        }
        if (lines.every((l) => /^\s*\d+[.)] /.test(l))) {
          return (
            <ol key={bi}>
              {lines.map((l, li) => (
                <li key={li}>{inline(l.replace(/^\s*\d+[.)] /, ""), `${bi}-${li}`)}</li>
              ))}
            </ol>
          );
        }
        return (
          <p key={bi}>
            {lines.map((l, li) => (
              <Fragment key={li}>
                {inline(l, `${bi}-${li}`)}
                {li < lines.length - 1 && <br />}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
