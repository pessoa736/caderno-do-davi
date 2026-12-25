"use client";
import { useState } from "react";
import { Link } from "@/components/ui/link";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { Info } from "@/components/ui/info";
import { AVATARES, EMOJIS_PARTY, N_CORES, NOME_MAX, type Anuncio, type Avatar as AvatarT } from "@/lib/party-jogo";
import { APELIDO_MAX } from "@/lib/party-link";
import type { VisaoVitrine } from "@/lib/party-sessao";
import { Avatar, Botao, Campo, corDe, Hud, mola, Tela, Titulo } from "./ui";

export interface ResumoGrade {
  estrutura: string;
  pagas: number;
  pagando: number;
  quero: number;
  professores: number;
}

/** O risco fica escrito antes do toque que conecta; o porquê vai no botão de info. */
function AvisoP2P() {
  return (
    <span data-aviso-p2p>
      Quem estiver no lobby ou na party, até desconhecidos, pode ver seu endereço IP.
      <Info jogo titulo="Por que veem meu IP?">
        <p>A party é P2P: seu navegador se conecta direto ao dos outros jogadores. Relays públicos só apresentam os navegadores, e nenhum servidor guarda a party.</p>
        <p>
          <Link href="/termos" className="underline underline-offset-2">
            Termos e privacidade
          </Link>
        </p>
      </Info>
    </span>
  );
}

// ---------------------------------------------------------------- título

export function TelaTitulo({ semestre, aoEntrar }: { semestre: string; aoEntrar: () => void }) {
  const linha1 = "PARTY".split("");
  const linha2 = "DA GRADE".split("");
  return (
    <Tela id="titulo" className="min-h-[calc(100dvh-8rem)] items-center justify-center text-center">
      <Hud>semestre {semestre} · C&amp;T UFRN</Hud>
      <h1 className="select-none" aria-label="Party da grade">
        <span className="flex justify-center" aria-hidden>
          {linha1.map((l, i) => (
            <motion.span
              key={i}
              className="inline-block text-7xl font-black leading-none text-[#e6a93f] sm:text-8xl"
              initial={{ y: -120, opacity: 0, rotate: -20 }}
              animate={{ y: 0, opacity: 1, rotate: i % 2 ? 3 : -3 }}
              transition={{ type: "spring", stiffness: 300, damping: 12, delay: 0.1 + i * 0.07 }}
            >
              {l}
            </motion.span>
          ))}
        </span>
        <span className="mt-1 flex justify-center gap-[0.04em]" aria-hidden>
          {linha2.map((l, i) => (
            <motion.span
              key={i}
              className="inline-block min-w-[0.3em] text-4xl font-bold tracking-tight sm:text-5xl"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.04 }}
            >
              {l}
            </motion.span>
          ))}
        </span>
      </h1>
      <motion.p className="max-w-sm text-[#cbbfa8]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
        Junte a galera, cada um diz quando está livre, e vocês decidem no voto quais turmas pagar juntos.
      </motion.p>
      <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.3, ...mola }}>
        <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 1.6, delay: 2 }}>
          <Botao onClick={aoEntrar} className="px-8 text-lg" data-start>
            Entrar no lobby ▸
          </Botao>
        </motion.div>
      </motion.div>
      <motion.p className="max-w-sm text-xs text-[#a99c84]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
        <AvisoP2P />
      </motion.p>
    </Tela>
  );
}

// ---------------------------------------------------------------- perfil

export function CartaoPerfil({
  apelido,
  avatar,
  resumo,
  aoMudar,
}: {
  apelido: string;
  avatar: AvatarT;
  resumo: ResumoGrade;
  aoMudar: (p: { apelido?: string; avatar?: AvatarT }) => void;
}) {
  const [escolhendo, setEscolhendo] = useState(false);
  return (
    <div className="rounded-2xl border border-[#3a342a] bg-[#221e18]/90 p-4" data-perfil>
      <div className="flex items-center gap-4">
        <motion.button
          type="button"
          onClick={() => setEscolhendo((x) => !x)}
          whileTap={{ scale: 0.9, rotate: -8 }}
          transition={mola}
          aria-expanded={escolhendo}
          aria-label="Trocar avatar"
          data-trocar-avatar
          className="rounded-full"
        >
          <motion.span key={`${avatar.e}${avatar.c}`} initial={{ scale: 0.5, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={mola} className="block">
            <Avatar avatar={avatar} tam={64} />
          </motion.span>
        </motion.button>
        <div className="min-w-0 flex-1">
          <Campo
            rotulo="Seu apelido"
            value={apelido}
            maxLength={APELIDO_MAX}
            placeholder="Como te chamam"
            onChange={(e) => aoMudar({ apelido: e.target.value.slice(0, APELIDO_MAX) })}
            data-perfil-apelido
          />
        </div>
      </div>
      <AnimatePresence initial={false}>
        {escolhendo && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="grid grid-cols-8 gap-1.5 pt-4" role="group" aria-label="Bicho">
              {AVATARES.map((e) => (
                <button
                  key={e}
                  type="button"
                  aria-pressed={avatar.e === e}
                  onClick={() => aoMudar({ avatar: { ...avatar, e } })}
                  className={cn("grid aspect-square place-items-center rounded-lg text-2xl", avatar.e === e ? "bg-white/15 ring-2 ring-[#e6a93f]" : "hover:bg-white/10")}
                >
                  {e}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-3" role="group" aria-label="Cor">
              {Array.from({ length: N_CORES }, (_, c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Cor ${c + 1}`}
                  aria-pressed={avatar.c === c}
                  onClick={() => aoMudar({ avatar: { ...avatar, c } })}
                  className={cn("size-9 rounded-full ring-offset-2 ring-offset-[#221e18]", avatar.c === c && "ring-2 ring-[#f1e6d0]")}
                  style={{ background: corDe(c) }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <p className="mt-3 text-sm text-[#cbbfa8]" data-perfil-resumo>
        {resumo.estrutura} · {resumo.pagas} pagas{resumo.pagando ? ` · ${resumo.pagando} pagando` : ""}
        {resumo.quero ? ` · ${resumo.quero} optativas que quero` : ""}
        {resumo.professores ? ` · ${resumo.professores} ${resumo.professores === 1 ? "professor preferido" : "professores preferidos"}` : ""} ·{" "}
        <Link href="/grade" className="text-[#e6a93f] underline underline-offset-2">
          marcar na Grade
        </Link>
      </p>
      {resumo.pagas + resumo.pagando === 0 && <p className="mt-1 text-xs text-[#a99c84]">Sem nada marcado, o jogo supõe que você vai começar do 1º semestre.</p>}
    </div>
  );
}

// ---------------------------------------------------------------- lobby

const FASE_TEXTO: Record<Anuncio["fase"], string> = { sala: "esperando gente", horarios: "marcando horários", votacao: "em votação", semana: "terminou" };

export function TelaLobby({
  perfil,
  resumo,
  vitrine,
  aoMudarPerfil,
  aoCriar,
  aoEntrar,
  aoConvite,
}: {
  perfil: { apelido: string; avatar: AvatarT };
  resumo: ResumoGrade;
  vitrine: VisaoVitrine | null;
  aoMudarPerfil: (p: { apelido?: string; avatar?: AvatarT }) => void;
  aoCriar: () => void;
  aoEntrar: (a: Anuncio, senha: string) => void;
  aoConvite: (texto: string) => boolean;
}) {
  const [aberto, setAberto] = useState<string | null>(null);
  const [senha, setSenha] = useState("");
  const [colar, setColar] = useState<string | null>(null);
  const [erroConvite, setErroConvite] = useState(false);
  const semApelido = !perfil.apelido.trim();
  const ads = vitrine?.anuncios ?? [];
  // erro sem ninguém conectado: a rede falhou. Com gente no lobby, falhou só com alguém.
  const semRede = !!vitrine?.erro && vitrine.pessoas === 0;
  return (
    <Tela id="lobby">
      <div className="flex items-end justify-between gap-3">
        <div>
          <Hud>lobby</Hud>
          <Titulo>E aí, {perfil.apelido.trim() || "você"}?</Titulo>
        </div>
        <span className="flex items-center gap-1.5 whitespace-nowrap font-mono text-[11px] text-[#a99c84]" data-lobby-status={semRede ? "erro" : vitrine?.erro ? "parcial" : vitrine?.conectada ? "ok" : "conectando"}>
          <motion.span
            className={cn("inline-block size-2 rounded-full", semRede ? "bg-[#ff7a6b]" : vitrine?.conectada && !vitrine.erro ? "bg-[#4fd18b]" : "bg-[#ffb547]")}
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ repeat: Infinity, duration: 1.4 }}
          />
          {semRede ? "falha na rede" : vitrine?.conectada ? `${vitrine.pessoas} ${vitrine.pessoas === 1 ? "outra pessoa" : "outras pessoas"} no lobby` : "conectando…"}
        </span>
      </div>

      <CartaoPerfil apelido={perfil.apelido} avatar={perfil.avatar} resumo={resumo} aoMudar={aoMudarPerfil} />

      <div className="space-y-2">
        <Hud>parties abertas</Hud>
        {vitrine?.erro && <p className="text-sm text-[#ff7a6b]">Rede: {vitrine.erro}</p>}
        <ul className="space-y-2" data-anuncios>
          <AnimatePresence initial={false}>
            {ads.map((a) => {
              const k = `${a.sala}.${a.host}`;
              const fechada = a.fase !== "sala" && a.fase !== "horarios";
              return (
                <motion.li
                  key={k}
                  layout
                  initial={{ opacity: 0, x: -30, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 30, scale: 0.95 }}
                  transition={mola}
                  className="rounded-2xl border border-[#3a342a] bg-[#221e18]/90"
                  data-anuncio={a.nome}
                >
                  <button
                    type="button"
                    disabled={fechada || semApelido}
                    onClick={() => {
                      if (a.comSenha) {
                        setAberto(aberto === k ? null : k);
                        setSenha("");
                      } else aoEntrar(a, "");
                    }}
                    className="flex w-full items-center gap-3 p-3 text-left disabled:opacity-50"
                  >
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#16130f] text-2xl">{a.emoji}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{a.nome}</span>
                      <span className="block font-mono text-[11px] text-[#a99c84]">
                        {a.jogadores} {a.jogadores === 1 ? "pessoa" : "pessoas"} · {FASE_TEXTO[a.fase]}
                        {a.comSenha ? " · 🔒 senha" : ""}
                      </span>
                    </span>
                    {!fechada && <span className="font-mono text-sm text-[#e6a93f]">entrar ▸</span>}
                  </button>
                  <AnimatePresence>
                    {aberto === k && (
                      <motion.form
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="flex items-end gap-2 overflow-hidden px-3 pb-3"
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (senha) aoEntrar(a, senha);
                        }}
                      >
                        <div className="flex-1">
                          <Campo rotulo="Senha da party" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoFocus data-senha-entrar />
                        </div>
                        <Botao type="submit" disabled={!senha}>
                          Entrar
                        </Botao>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        {ads.length === 0 && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl border border-dashed border-[#3a342a] p-4 text-center text-sm text-[#a99c84]" data-lobby-vazio>
            {semRede ? "Não deu para ver as parties abertas. Tente outra rede." : vitrine?.conectada ? "Nenhuma party aberta agora. Crie a primeira e chame a galera." : "Procurando parties…"}
          </motion.p>
        )}
      </div>

      {semApelido && <p className="text-sm text-[#ffb547]">Escolha um apelido para criar ou entrar numa party.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Botao onClick={aoCriar} disabled={semApelido} data-criar>
          Criar party
        </Botao>
        <Botao variante="secundario" onClick={() => setColar(colar === null ? "" : null)} disabled={semApelido} aria-expanded={colar !== null}>
          Tenho um convite
        </Botao>
      </div>
      <AnimatePresence>
        {colar !== null && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="flex items-end gap-2 overflow-hidden"
            onSubmit={(e) => {
              e.preventDefault();
              setErroConvite(!aoConvite(colar));
            }}
          >
            <div className="flex-1">
              <Campo
                rotulo="Link do convite"
                value={colar}
                onChange={(e) => {
                  setColar(e.target.value);
                  setErroConvite(false);
                }}
                placeholder="Cole aqui o link que mandaram"
                dica={erroConvite ? <span className="text-[#ff7a6b]">Isso não parece um convite de party.</span> : undefined}
                data-convite-colar
              />
            </div>
            <Botao type="submit" disabled={!colar.trim()} className={erroConvite ? "mb-6" : ""}>
              Ir
            </Botao>
          </motion.form>
        )}
      </AnimatePresence>
    </Tela>
  );
}

// ---------------------------------------------------------------- criar

export interface ConfigCriar {
  nome: string;
  emoji: string;
  publica: boolean;
  senha: string;
}

export function TelaCriar({ apelido, aoAbrir, aoVoltar, abrindo }: { apelido: string; aoAbrir: (c: ConfigCriar) => void; aoVoltar: () => void; abrindo: boolean }) {
  const [nome, setNome] = useState(`Party de ${apelido.trim()}`.slice(0, NOME_MAX));
  const [emoji, setEmoji] = useState(EMOJIS_PARTY[0]);
  const [publica, setPublica] = useState(true);
  const [comSenha, setComSenha] = useState(false);
  const [senha, setSenha] = useState("");
  const ok = nome.trim() && (!comSenha || senha.length >= 3);
  return (
    <Tela id="criar">
      <div>
        <Hud>nova party</Hud>
        <Titulo>Monte a sua</Titulo>
      </div>
      <motion.div className="grid size-24 place-items-center self-center rounded-3xl border border-[#3a342a] bg-[#221e18] text-5xl" key={emoji} initial={{ rotate: -20, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={mola}>
        {emoji}
      </motion.div>
      <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Ícone da party">
        {EMOJIS_PARTY.map((e) => (
          <button key={e} type="button" aria-pressed={emoji === e} onClick={() => setEmoji(e)} className={cn("grid size-11 place-items-center rounded-xl text-2xl", emoji === e ? "bg-white/15 ring-2 ring-[#e6a93f]" : "hover:bg-white/10")}>
            {e}
          </button>
        ))}
      </div>
      <Campo rotulo="Nome da party" value={nome} maxLength={NOME_MAX} onChange={(e) => setNome(e.target.value)} data-party-nome />
      <div className="space-y-2">
        <Hud>quem acha a party</Hud>
        <div className="grid grid-cols-2 gap-2">
          {[
            { v: true, t: "Aberta", d: "Aparece no lobby para todo mundo", id: "publica" },
            { v: false, t: "Só convite", d: "Só entra quem tiver o link", id: "convite" },
          ].map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={publica === o.v}
              onClick={() => setPublica(o.v)}
              data-visibilidade={o.id}
              className={cn("rounded-2xl border p-3 text-left", publica === o.v ? "border-[#e6a93f] bg-[#e6a93f]/10" : "border-[#3a342a] bg-[#221e18]")}
            >
              <span className="block font-semibold">{o.t}</span>
              <span className="block text-xs text-[#a99c84]">{o.d}</span>
            </button>
          ))}
        </div>
      </div>
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" checked={comSenha} onChange={(e) => setComSenha(e.target.checked)} className="size-5 accent-[#e6a93f]" data-com-senha />
        Pedir senha para entrar
      </label>
      <AnimatePresence>
        {comSenha && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <Campo
              rotulo="Senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              data-party-senha
              dica="Passe a senha por fora (no grupo, falando). Ela não vai no link: quem tiver só o link não entra."
            />
          </motion.div>
        )}
      </AnimatePresence>
      <Botao onClick={() => aoAbrir({ nome: nome.trim(), emoji, publica, senha: comSenha ? senha : "" })} disabled={!ok || abrindo} data-abrir>
        {abrindo ? "Abrindo…" : "Abrir a party"}
      </Botao>
      <Botao variante="fantasma" onClick={aoVoltar}>
        ◂ Voltar ao lobby
      </Botao>
    </Tela>
  );
}

// ---------------------------------------------------------------- convite recebido por link

export function TelaConvite({
  comSenha,
  perfil,
  resumo,
  aoMudarPerfil,
  aoEntrar,
  aoVoltar,
}: {
  comSenha: boolean;
  perfil: { apelido: string; avatar: AvatarT };
  resumo: ResumoGrade;
  aoMudarPerfil: (p: { apelido?: string; avatar?: AvatarT }) => void;
  aoEntrar: (senha: string) => void;
  aoVoltar: () => void;
}) {
  const [senha, setSenha] = useState("");
  const ok = perfil.apelido.trim() && (!comSenha || senha);
  return (
    <Tela id="convite">
      <div>
        <Hud>convite</Hud>
        <Titulo>Te chamaram para uma party 🎉</Titulo>
      </div>
      <CartaoPerfil apelido={perfil.apelido} avatar={perfil.avatar} resumo={resumo} aoMudar={aoMudarPerfil} />
      {comSenha && <Campo rotulo="Senha da party" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} data-senha-entrar dica="Quem te chamou passa a senha por fora." />}
      <Botao onClick={() => aoEntrar(senha)} disabled={!ok} data-entrar-convite>
        Entrar na party
      </Botao>
      <p className="text-xs text-[#a99c84]">
        <AvisoP2P />
      </p>
      <Botao variante="fantasma" onClick={aoVoltar}>
        Agora não, ir ao lobby
      </Botao>
    </Tela>
  );
}

// ---------------------------------------------------------------- procurando

export function TelaEntrando({ texto, aoCancelar }: { texto: string; aoCancelar: () => void }) {
  return (
    <Tela id="entrando" className="min-h-[calc(100dvh-8rem)] items-center justify-center text-center">
      <div className="relative grid size-48 place-items-center" aria-hidden>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute inset-0 rounded-full border-2 border-[#e6a93f]"
            initial={{ scale: 0.2, opacity: 0.9 }}
            animate={{ scale: 1.1, opacity: 0 }}
            transition={{ repeat: Infinity, duration: 2.2, delay: i * 0.73, ease: "easeOut" }}
          />
        ))}
        <motion.span className="text-5xl" animate={{ rotate: [0, 14, -14, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}>
          📡
        </motion.span>
      </div>
      <Titulo>{texto}</Titulo>
      <p className="max-w-xs text-sm text-[#a99c84]">Achar os outros navegadores pelos relays leva alguns segundos.</p>
      <Botao variante="secundario" onClick={aoCancelar}>
        Cancelar
      </Botao>
    </Tela>
  );
}

// ---------------------------------------------------------------- fim

export function TelaFim({ motivo, aoVoltar }: { motivo: string; aoVoltar: () => void }) {
  return (
    <Tela id="fim" className="min-h-[calc(100dvh-8rem)] items-center justify-center text-center">
      <motion.span className="text-7xl" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 12 }} aria-hidden>
        🚪
      </motion.span>
      <Titulo>Fim de jogo</Titulo>
      <p className="max-w-sm text-[#cbbfa8]" data-fim-motivo>
        {motivo}
      </p>
      <Botao onClick={aoVoltar} data-voltar-lobby>
        Voltar ao lobby
      </Botao>
    </Tela>
  );
}
