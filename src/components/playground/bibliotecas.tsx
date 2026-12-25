"use client";
import { useState } from "react";
import { Code2, CornerUpLeft } from "lucide-react";
import { colorir } from "@/lib/lua-editor";
import type { BibliotecaDoc, FuncaoDoc } from "@/lib/ect-doc";
import { Button } from "@/components/ui/button";
import { COR_LUA } from "./cores-lua";

/** Código de Lua só para ler, com as cores do editor. */
export function LuaLido({ codigo, className = "" }: { codigo: string; className?: string }) {
  return (
    <pre className={`overflow-auto rounded-lg bg-muted/40 p-3 font-mono text-xs leading-5 ${className}`} tabIndex={0}>
      {colorir(codigo).map((l, i) => (
        <div key={i}>{l.length ? l.map((t, j) => (t.t === "txt" ? t.s : <span key={j} className={COR_LUA[t.t]}>{t.s}</span>)) : " "}</div>
      ))}
    </pre>
  );
}

/** O que cada biblioteca tem, com uma chamada pronta por função, e o código dela, que também é para estudar. */
export function Bibliotecas({ libs, fontes, aberta, onAbrir, onUsar }: { libs: BibliotecaDoc[]; fontes: Record<string, string>; aberta: string | null; onAbrir: (nome: string | null) => void; onUsar: (f: FuncaoDoc) => void }) {
  const [codigo, setCodigo] = useState(false);
  const lib = libs.find((l) => l.nome === aberta);
  return (
    <section id="bibliotecas" className="scroll-mt-24 space-y-3" data-bibliotecas>
      <h2 className="text-lg font-semibold">Bibliotecas</h2>
      <div className="flex flex-wrap gap-1.5">
        {libs.map((l) => (
          <button
            key={l.nome}
            onClick={() => (onAbrir(aberta === l.nome ? null : l.nome), setCodigo(false))}
            aria-expanded={aberta === l.nome}
            className={`min-h-10 rounded-full border px-3 font-mono text-sm ${aberta === l.nome ? "border-foreground/60 bg-accent font-semibold" : "hover:bg-accent"}`}
          >
            {l.nome}
          </button>
        ))}
      </div>
      {lib && (
        <div className="space-y-3 rounded-xl border p-3" data-biblioteca={lib.nome}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm first-letter:uppercase">{lib.resumo}.</p>
            <Button size="sm" variant="ghost" className="h-9" aria-pressed={codigo} onClick={() => setCodigo(!codigo)}>
              <Code2 /> {codigo ? "Ver as funções" : "Ver o código"}
            </Button>
          </div>
          {codigo ? (
            <LuaLido codigo={fontes[lib.nome]} className="max-h-[70dvh]" />
          ) : (
            <ul className="divide-y">
              {lib.funcoes.map((f) => (
                <li key={f.nome} className="flex items-start gap-2 py-2.5">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="font-mono text-[13px] font-medium [overflow-wrap:anywhere]">{f.exemplo}</p>
                    <p className="text-sm text-muted-foreground">{f.descricao}</p>
                    {f.params.some((p) => p.descricao) && (
                      <p className="text-xs text-muted-foreground">
                        {f.params.filter((p) => p.descricao).map((p) => `${p.nome}${p.opcional ? " (opcional)" : ""}: ${p.descricao}`).join(" · ")}
                      </p>
                    )}
                  </div>
                  <Button size="sm" variant="outline" className="h-9 shrink-0" onClick={() => onUsar(f)} aria-label={`Usar ${lib.nome}.${f.nome}`}>
                    <CornerUpLeft /> Usar
                  </Button>
                </li>
              ))}
              {lib.constantes.map((c) => (
                <li key={c.nome} className="py-2.5">
                  <p className="font-mono text-[13px] font-medium">{lib.nome}.{c.nome}</p>
                  <p className="text-sm text-muted-foreground">{c.descricao}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
