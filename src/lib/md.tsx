import { Fragment, type ReactNode } from "react";

// Renderizador "md-lite" (ver src/content/types.ts). Zero dependências, funciona em
// server e client components.
function inline(text: string, key = ""): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${i++}`;
    if (m[1] !== undefined) out.push(<strong key={k}>{m[1]}</strong>);
    else if (m[2] !== undefined) out.push(<em key={k}>{m[2]}</em>);
    else out.push(<code key={k}>{m[3]}</code>);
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
          const f = lines.map((l) => l.replace(/^\s*\$\$\s?/, "").replace(/\s?\$\$\s*$/, "")).join("\n");
          return (
            <div key={bi} className="formula">
              {f}
            </div>
          );
        }
        if (first.startsWith("> ")) {
          return (
            <div key={bi} className="my-3 rounded-md border-l-4 border-primary/40 bg-muted/40 px-3 py-2 text-sm">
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
