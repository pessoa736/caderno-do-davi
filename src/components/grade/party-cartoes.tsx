"use client";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { descreverHorario, DIAS } from "@/lib/horario";
import type { Opcao, ResultadoParty } from "@/lib/party";
import { CORES_PESSOAS, SemanaDoGrupo } from "./semana";

type Lim = { inicio: string; fim: string } | null;

const lista = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} e ${xs[xs.length - 1]}`);
const corDe = (r: ResultadoParty, apelido: string) => CORES_PESSOAS[r.pessoas.findIndex((p) => p.apelido === apelido) % CORES_PESSOAS.length];
const blocosDe = (o: Opcao | undefined) => new Set((o?.escolhas ?? []).flatMap((e) => e.periodos.flatMap((p) => p.blocos)));

interface Cartao {
  id: string;
  fundo: string;
  conteudo: React.ReactNode;
}

/** O resultado em cartões, um por vez, no estilo das retrospectivas: o que dá para pagar junto, a semana, os dias livres. */
export function Cartoes({ r, semestre, lim }: { r: ResultadoParty; semestre: string; lim: Lim }) {
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [r]);
  const nomes = r.pessoas.map((p) => p.apelido);
  const varios = r.pessoas.length > 1;
  const cartoes: Cartao[] = [];

  const nJuntas = new Set(r.juntas.map((j) => j.code)).size;
  cartoes.push({
    id: "abertura",
    fundo: "from-indigo-600 to-fuchsia-600",
    conteudo: (
      <>
        <p className="text-sm uppercase tracking-widest opacity-80">Party de {semestre}</p>
        <p className="text-3xl font-black leading-tight">{varios ? lista(nomes) : `${nomes[0]}, só você por enquanto`}</p>
        {varios ? (
          <p className="text-xl font-semibold">
            {nJuntas === 0 ? "Nenhuma matéria em comum desta vez." : `${nJuntas} ${nJuntas === 1 ? "matéria" : "matérias"} que dá para pagar junto.`}
          </p>
        ) : (
          <p className="text-xl font-semibold">Mande seu link no grupo e monte de novo quando os amigos entrarem.</p>
        )}
      </>
    ),
  });

  for (const j of r.juntas.slice(0, 6)) {
    const todos = j.quem.length === r.pessoas.length;
    cartoes.push({
      id: `junta-${j.code}-${j.turma}`,
      fundo: "from-emerald-600 to-teal-700",
      conteudo: (
        <>
          <p className="text-sm uppercase tracking-widest opacity-80">{todos ? "Todo mundo junto" : `${j.quem.length} de ${r.pessoas.length}`}</p>
          <p className="text-2xl font-black leading-tight">
            {lista(j.quem)} podem pagar {j.name} juntos
          </p>
          <p className="text-lg font-semibold">
            Turma {j.turma}, {descreverHorario(j.periodos, lim ?? undefined)}
          </p>
          {j.fora.length > 0 && (
            <ul className="space-y-0.5 text-sm opacity-90">
              {j.fora.map((f) => (
                <li key={f.apelido}>
                  {f.apelido}: {f.porque}
                </li>
              ))}
            </ul>
          )}
        </>
      ),
    });
  }

  cartoes.push({
    id: "semana",
    fundo: "from-slate-800 to-slate-950",
    conteudo: (
      <>
        <p className="text-sm uppercase tracking-widest opacity-80">A semana de cada um</p>
        <SemanaDoGrupo pessoas={r.pessoas.map((p) => ({ apelido: p.apelido, cor: corDe(r, p.apelido), blocos: blocosDe(p.opcoes[0]) }))} />
      </>
    ),
  });

  // dias livres: quem tem cada dia útil sem aula
  const livres = ["2", "3", "4", "5", "6"]
    .map((d) => ({ dia: DIAS[d], quem: r.pessoas.filter((p) => p.opcoes[0]?.diasLivres.includes(DIAS[d])).map((p) => p.apelido) }))
    .filter((x) => x.quem.length);
  if (livres.length)
    cartoes.push({
      id: "livres",
      fundo: "from-amber-500 to-orange-600",
      conteudo: (
        <>
          <p className="text-sm uppercase tracking-widest opacity-80">Dias livres</p>
          {livres.map((x) => (
            <p key={x.dia} className="text-xl font-bold leading-snug">
              {x.quem.length === r.pessoas.length && varios ? "Todo mundo" : lista(x.quem)} {x.quem.length === 1 ? "tem" : "têm"} a {x.dia} livre
            </p>
          ))}
        </>
      ),
    });

  cartoes.push({
    id: "aviso",
    fundo: "from-rose-600 to-red-700",
    conteudo: (
      <>
        <p className="text-sm uppercase tracking-widest opacity-80">Antes de comemorar</p>
        <p className="text-2xl font-black leading-tight">Turma aberta não é vaga garantida.</p>
        <p className="text-lg font-semibold">A matrícula é no SIGAA, e as vagas acabam. Combinem a turma e corram juntos.</p>
      </>
    ),
  });

  const atual = cartoes[Math.min(i, cartoes.length - 1)];
  const ir = (d: number) => setI((x) => Math.max(0, Math.min(cartoes.length - 1, x + d)));
  return (
    <div className="mx-auto max-w-sm space-y-3" data-party-cartoes={cartoes.length}>
      <div
        key={atual.id}
        data-cartao={atual.id}
        className={cn("flex aspect-[4/5] flex-col justify-center gap-4 overflow-hidden rounded-2xl bg-gradient-to-br p-6 text-white shadow-lg motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95", atual.fundo)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") ir(1);
          if (e.key === "ArrowLeft") ir(-1);
        }}
        tabIndex={0}
        aria-roledescription="cartão"
        aria-label={`Cartão ${i + 1} de ${cartoes.length}`}
      >
        {atual.conteudo}
      </div>
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={() => ir(-1)} disabled={i === 0} className="min-h-10 rounded-md border px-3 text-sm hover:bg-accent disabled:opacity-40" data-cartao-anterior>
          ← Anterior
        </button>
        <div className="flex gap-1.5" aria-hidden>
          {cartoes.map((c, k) => (
            <span key={c.id} className={cn("size-2 rounded-full", k === i ? "bg-foreground" : "bg-muted-foreground/40")} />
          ))}
        </div>
        <button
          type="button"
          onClick={() => ir(1)}
          disabled={i >= cartoes.length - 1}
          className="min-h-10 rounded-md border px-3 text-sm hover:bg-accent disabled:opacity-40"
          data-cartao-proximo
        >
          Próximo →
        </button>
      </div>
    </div>
  );
}

/** As até 3 opções de grade de cada pessoa, com quem está junto em cada turma. */
export function OpcoesDeCadaUm({ r, lim }: { r: ResultadoParty; lim: Lim }) {
  return (
    <div className="space-y-4" data-party-opcoes>
      <h3 className="text-lg font-semibold">As opções de cada um</h3>
      <div className="grid gap-4 lg:grid-cols-2">
        {r.pessoas.map((p) => (
          <PessoaOpcoes key={p.apelido} p={p} cor={corDe(r, p.apelido)} lim={lim} />
        ))}
      </div>
    </div>
  );
}

function PessoaOpcoes({ p, cor, lim }: { p: ResultadoParty["pessoas"][number]; cor: string; lim: Lim }) {
  const [k, setK] = useState(0);
  const o = p.opcoes[Math.min(k, p.opcoes.length - 1)];
  return (
    <div className="space-y-2 rounded-xl border bg-card/60 p-3" data-pessoa={p.apelido}>
      <h4 className="flex items-center gap-2 font-semibold">
        <span className="inline-block size-3 rounded-sm" style={{ background: cor }} aria-hidden />
        {p.apelido}
      </h4>
      {!o ? (
        <p className="text-sm text-muted-foreground">
          {p.candidatas === 0 ? "Nenhuma matéria com turma que dê para pagar: confira as marcas na Grade e os horários bloqueados." : "Nada coube no teto de horas."}
        </p>
      ) : (
        <>
          {p.opcoes.length > 1 && (
            <div className="flex gap-1" role="group" aria-label={`Opções de ${p.apelido}`}>
              {p.opcoes.map((_, j) => (
                <button
                  key={j}
                  type="button"
                  aria-pressed={j === k}
                  onClick={() => setK(j)}
                  className={cn("min-h-9 rounded-md border px-2.5 text-xs", j === k ? "bg-foreground text-background" : "hover:bg-accent")}
                >
                  Opção {j + 1}
                </button>
              ))}
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            {o.escolhas.length} matérias · {o.ch} h{o.diasLivres.length ? ` · livre: ${lista(o.diasLivres)}` : ""}
          </p>
          <ul className="space-y-1.5 text-sm">
            {o.escolhas.map((e) => (
              <li key={e.code} data-escolha={`${e.code}/${e.turma}`} className="leading-snug">
                <span className="font-medium">{e.name}</span> <span className="font-mono text-xs text-muted-foreground">{e.code}</span>
                <span className="block text-xs">
                  Turma {e.turma}, {descreverHorario(e.periodos, lim ?? undefined)}
                  {e.motivo === "quero" && <span className="text-muted-foreground"> · optativa</span>}
                  {e.juntos.length > 0 && <strong> · junto com {lista(e.juntos)}</strong>}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {p.avisos.length > 0 && (
        <ul className="text-xs text-muted-foreground">
          {p.avisos.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
