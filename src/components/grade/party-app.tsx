"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { lerGradeSalva, useGrade } from "@/lib/grade-store";
import { lerParty, setParty, useParty } from "@/lib/party-store";
import { componentes, estruturas } from "@/content/grade/dados";
import { turmas, turmasConsulta } from "@/content/grade/turmas";
import { limitesDoSemestre, situacaoDoSemestre, turmasPorCodigo } from "@/lib/horario";
import { montarContexto, montarParty, type PerfilParty, type ResultadoParty } from "@/lib/party";
import { codificarPerfil, codigosNoTexto, decodificarPerfil, limparApelido, APELIDO_MAX } from "@/lib/party-link";
import { SemanaEditavel } from "./semana";
import { Cartoes, OpcoesDeCadaUm } from "./party-cartoes";

const TETOS = [120, 180, 240, 300, 360, 420, 480];
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

interface Amigo {
  codigo: string;
  perfil?: PerfilParty;
  erro?: string;
}

const hojeIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const br = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

export function PartyApp() {
  const st = useGrade();
  const party = useParty();
  const [amigos, setAmigos] = useState<Amigo[]>([]);
  const [meuCodigo, setMeuCodigo] = useState("");
  const [colado, setColado] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [res, setRes] = useState<{ chave: string; r: ResultadoParty } | null>(null);
  const [montando, setMontando] = useState(false);
  const [pronto, setPronto] = useState(false);
  const linkRef = useRef<HTMLInputElement>(null);

  const porCodigo = useMemo(() => turmasPorCodigo(turmas), []);
  const ctx = useMemo(() => montarContexto(estruturas, componentes, porCodigo), [porCodigo]);
  const lim = useMemo(() => limitesDoSemestre([...porCodigo.values()].flat()), [porCodigo]);
  const [situacao, setSituacao] = useState<"futuro" | "andamento" | "passado">("futuro");

  const eu: PerfilParty = useMemo(
    () => ({ apelido: limparApelido(party.apelido) || "Eu", estrutura: st.estrutura, marcas: st.marcas, bloqueios: party.bloqueios, chMax: party.chMax, contarCursando: st.contarCursando }),
    [party.apelido, party.bloqueios, party.chMax, st.estrutura, st.marcas, st.contarCursando],
  );

  // o meu código acompanha o que mudar
  useEffect(() => {
    let vivo = true;
    codificarPerfil(eu).then((c) => vivo && setMeuCodigo(c));
    return () => {
      vivo = false;
    };
  }, [eu]);

  // os códigos dos amigos viram perfis (de novo, se a lista mudar)
  useEffect(() => {
    let vivo = true;
    Promise.all(party.amigos.map(async (codigo) => {
      const r = await decodificarPerfil(codigo);
      return r.ok ? { codigo, perfil: r.perfil } : { codigo, erro: r.erro };
    })).then((xs) => vivo && setAmigos(xs));
    return () => {
      vivo = false;
    };
  }, [party.amigos]);

  // link aberto com #p=…: o perfil entra na party e o endereço fica limpo. Também quando a página já está aberta
  // e a pessoa toca no link de outro amigo: aí só o # muda, sem recarregar
  useEffect(() => {
    setSituacao(situacaoDoSemestre(lim, hojeIso()));
    const doHash = () => {
      const doLink = codigosNoTexto(location.hash);
      if (!doLink.length) return;
      history.replaceState(null, "", location.pathname);
      adicionar(doLink).then((msg) => setAviso(msg));
    };
    doHash();
    setPronto(true);
    window.addEventListener("hashchange", doHash);
    return () => window.removeEventListener("hashchange", doHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // lê o estado na hora, não o do render: no primeiro efeito o render ainda tem a party vazia
  async function adicionar(codigos: string[]): Promise<string> {
    const p = lerParty();
    const g = lerGradeSalva();
    const meu = await codificarPerfil({ apelido: limparApelido(p.apelido) || "Eu", estrutura: g.estrutura, marcas: g.marcas, bloqueios: p.bloqueios, chMax: p.chMax, contarCursando: g.contarCursando });
    const atuais = new Set(p.amigos);
    const novos: string[] = [];
    const nomes: string[] = [];
    const erros: string[] = [];
    for (const c of codigos) {
      const r = await decodificarPerfil(c);
      if (!r.ok) {
        erros.push(r.erro);
        continue;
      }
      if (c === meu) {
        erros.push("esse é o seu próprio link");
        continue;
      }
      if (!atuais.has(c)) {
        novos.push(c);
        atuais.add(c);
      }
      nomes.push(r.perfil.apelido);
    }
    // o mesmo apelido com outro código é a mesma pessoa que mudou o perfil: fica só o mais novo
    if (novos.length) {
      const lidos = await Promise.all([...p.amigos].map(async (c) => ({ c, r: await decodificarPerfil(c) })));
      const novosNomes = new Set(nomes);
      const fica = lidos.filter(({ r }) => !(r.ok && novosNomes.has(r.perfil.apelido))).map(({ c }) => c);
      setParty({ amigos: [...fica, ...novos] });
    }
    const partes = [];
    if (nomes.length) partes.push(`${nomes.join(", ")} ${nomes.length === 1 ? "está" : "estão"} na party.`);
    if (erros.length) partes.push(`Não deu para ler ${erros.length === 1 ? "um código" : `${erros.length} códigos`}: ${[...new Set(erros)].join("; ")}.`);
    return partes.join(" ") || "Nenhum código de perfil no texto.";
  }

  const validos = amigos.filter((a) => a.perfil).map((a) => a.perfil!);
  const chave = JSON.stringify([eu, validos]);
  const link = meuCodigo && typeof window !== "undefined" ? `${location.origin}${BASE}/grade/party#p=${meuCodigo}` : "";
  const marcadas = Object.values(st.marcas);
  const nPagas = marcadas.filter((m) => m === "feita").length;
  const nPagando = marcadas.filter((m) => m === "cursando").length;
  const nQuero = marcadas.filter((m) => m === "quero").length;
  const bloq = new Set(party.bloqueios);

  const montar = () => {
    setMontando(true);
    // deixa a página mostrar "montando…" antes da conta
    setTimeout(() => {
      setRes({ chave, r: montarParty(ctx, [eu, ...validos]) });
      setMontando(false);
      requestAnimationFrame(() => document.getElementById("resultado")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }, 30);
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      linkRef.current?.select();
    }
  };
  const compartilhar = async () => {
    try {
      await navigator.share({ title: "Minha grade na party", text: `Entra na party da grade (${turmasConsulta.semestre}):`, url: link });
    } catch {}
  };

  return (
    <div className="space-y-8" data-party-pronta={pronto || undefined}>
      <div className="space-y-2">
        <p className="text-sm">
          <Link href="/grade" className="underline underline-offset-2">
            Grade
          </Link>{" "}
          / Party
        </p>
        <h1 className="text-2xl font-bold lg:text-3xl">Party da grade</h1>
        <p className="text-sm text-muted-foreground lg:text-base">
          Monte o semestre {turmasConsulta.semestre} com os amigos. Cada pessoa manda o próprio link no grupo; o site junta os perfis neste
          aparelho e acha as turmas que vocês podem pagar juntos, sem choque de horário. Nada vai para servidor nenhum.
        </p>
        <p className="text-xs text-muted-foreground" data-party-fonte>
          Turmas de {turmasConsulta.semestre}, do SIGAA público em {br(turmasConsulta.data)}. Turma aberta não é vaga garantida: a matrícula é
          no SIGAA.
          {situacao === "passado" && <strong className="text-foreground"> {turmasConsulta.semestre} já terminou: estas turmas são antigas.</strong>}
        </p>
      </div>

      <section aria-labelledby="voce" className="space-y-4 rounded-xl border bg-card/60 p-4">
        <h2 id="voce" className="text-lg font-semibold">
          1. Você
        </h2>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Apelido (é o que os amigos veem)</span>
          <input
            value={party.apelido}
            onChange={(e) => setParty({ apelido: e.target.value.slice(0, APELIDO_MAX) })}
            placeholder="Como te chamam no grupo"
            maxLength={APELIDO_MAX}
            data-party-apelido
            className="block h-11 w-full rounded-md border bg-background px-3 text-sm sm:w-72"
          />
        </label>
        <p className="text-sm" data-party-resumo>
          {estruturas[st.estrutura].nome} · {nPagas} pagas · {nPagando} pagando · {nQuero} optativas que quero.{" "}
          <Link href="/grade" className="underline underline-offset-2">
            Marcar na Grade
          </Link>
          {nPagas + nPagando === 0 && <span className="block text-muted-foreground">Sem nada marcado, o site supõe que você vai começar do 1º semestre.</span>}
        </p>
        <label className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium">Até</span>
          <select value={party.chMax} onChange={(e) => setParty({ chMax: Number(e.target.value) })} data-party-teto className="min-h-10 rounded-md border bg-background px-2">
            {TETOS.map((t) => (
              <option key={t} value={t}>
                {t} h
              </option>
            ))}
          </select>
          <span className="text-muted-foreground">no semestre (60 h ≈ uma matéria de 4 aulas por semana)</span>
        </label>
        <div className="space-y-2">
          <p className="text-sm font-medium">Horários em que você não pode (trabalho, ônibus, estágio)</p>
          <p className="text-xs text-muted-foreground">Toque nas aulas para bloquear; o nome do dia bloqueia ou libera o dia inteiro.</p>
          <SemanaEditavel
            rotulo="Horários em que você não pode"
            marcados={bloq}
            alternar={(bs) => {
              const todos = bs.every((b) => bloq.has(b));
              const n = new Set(bloq);
              for (const b of bs) if (todos) n.delete(b);
              else n.add(b);
              setParty({ bloqueios: [...n] });
            }}
          />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">Seu link para mandar no grupo</p>
          <input ref={linkRef} readOnly value={link} aria-label="Seu link" data-party-link onFocus={(e) => e.target.select()} className="block h-10 w-full rounded-md border bg-background px-2 font-mono text-xs" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={copiar} disabled={!link} className="min-h-10 rounded-md border bg-primary px-3 text-sm font-medium text-primary-foreground disabled:opacity-50">
              {copiado ? "Copiado ✓" : "Copiar meu link"}
            </button>
            {typeof navigator !== "undefined" && "share" in navigator && (
              <button type="button" onClick={compartilhar} disabled={!link} className="min-h-10 rounded-md border px-3 text-sm hover:bg-accent">
                Compartilhar
              </button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            O link leva só o apelido, a estrutura, as marcas da Grade, os horários bloqueados e o teto de horas. Nada de nome, matrícula nem notas.
            {!party.apelido.trim() && <strong className="text-foreground"> Escolha um apelido antes de mandar.</strong>}
          </p>
        </div>
      </section>

      <section aria-labelledby="amigos" className="space-y-3 rounded-xl border bg-card/60 p-4">
        <h2 id="amigos" className="text-lg font-semibold">
          2. Os amigos
        </h2>
        <p className="text-sm text-muted-foreground">Abra o link que cada um mandou, ou cole aqui os links (vários de uma vez servem).</p>
        <textarea
          value={colado}
          onChange={(e) => setColado(e.target.value)}
          rows={3}
          placeholder="Cole os links dos amigos"
          aria-label="Links dos amigos"
          data-party-colar
          className="block w-full rounded-md border bg-background p-2 font-mono text-xs"
        />
        <button
          type="button"
          onClick={async () => {
            setAviso(await adicionar(codigosNoTexto(colado)));
            setColado("");
          }}
          disabled={!colado.trim()}
          data-party-adicionar
          className="min-h-10 rounded-md border px-3 text-sm font-medium hover:bg-accent disabled:opacity-50"
        >
          Adicionar
        </button>
        {aviso && (
          <p role="status" className="rounded-md border bg-background p-2 text-sm" data-party-aviso>
            {aviso}
          </p>
        )}
        <ul className="divide-y" data-party-amigos>
          {amigos.map((a) => (
            <li key={a.codigo} className="flex items-center gap-2 py-2 text-sm" data-amigo={a.perfil?.apelido ?? ""}>
              <span className="min-w-0 flex-1">
                {a.perfil ? (
                  <>
                    <strong>{a.perfil.apelido}</strong>{" "}
                    <span className="text-muted-foreground">
                      · {estruturas[a.perfil.estrutura].nome} · {Object.values(a.perfil.marcas).filter((m) => m === "feita").length} pagas · até{" "}
                      {a.perfil.chMax} h
                    </span>
                  </>
                ) : (
                  <span className="text-[var(--red)]">Código que não deu para ler: {a.erro}</span>
                )}
              </span>
              <button
                type="button"
                onClick={() => setParty({ amigos: party.amigos.filter((c) => c !== a.codigo) })}
                className="min-h-9 rounded-md border px-2 text-xs hover:bg-accent"
                aria-label={`Tirar ${a.perfil?.apelido ?? "este código"} da party`}
              >
                Tirar
              </button>
            </li>
          ))}
          {amigos.length === 0 && <li className="py-2 text-sm text-muted-foreground">Ninguém ainda. Dá para montar só com você, para ver suas opções.</li>}
        </ul>
      </section>

      <section aria-labelledby="montar" className="space-y-4">
        <h2 id="montar" className="text-lg font-semibold">
          3. Montar
        </h2>
        <button
          type="button"
          onClick={montar}
          disabled={montando}
          data-party-montar
          className="min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          {montando ? "Montando…" : res ? "Montar de novo" : `Montar a party${validos.length ? ` (${validos.length + 1} pessoas)` : ""}`}
        </button>
        {res && res.chave !== chave && <p className="text-sm text-muted-foreground">Algo mudou desde a última montagem: monte de novo.</p>}
        {res && (
          <div id="resultado" className="scroll-mt-16 space-y-8" data-party-resultado>
            <Cartoes r={res.r} semestre={turmasConsulta.semestre} lim={lim} />
            <OpcoesDeCadaUm r={res.r} lim={lim} />
          </div>
        )}
      </section>
    </div>
  );
}
