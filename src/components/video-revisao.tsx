"use client";
import { useRef, useState } from "react";
import { PlayCircle } from "lucide-react";
import type { VideoRevisao } from "@/content/videos";
import { relogio } from "@/lib/leitura";

// No GitHub Pages o site vive em /caderno-do-davi: arquivos da pasta public precisam do prefixo à mão,
// porque <video src> não passa pelo roteador do Next como o <Link>.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Vídeo de revisão de uma unidade, com legenda e capítulos que pulam para o trecho. */
export function VideoRevisaoPlayer({ video }: { video: VideoRevisao }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [agora, setAgora] = useState(0);
  const atual = video.capitulos.findLastIndex((c) => c.t <= agora + 0.05);
  const pular = (t: number) => {
    const v = ref.current;
    if (!v) return;
    v.currentTime = t;
    setAgora(t);
    void v.play().catch(() => {});
  };
  return (
    <div data-video={video.arquivo} className="space-y-3">
      <video
        ref={ref}
        controls
        preload="metadata"
        playsInline
        poster={`${BASE}/videos/${video.arquivo}.jpg`}
        onTimeUpdate={(e) => setAgora(e.currentTarget.currentTime)}
        className="aspect-video w-full rounded-lg border bg-card"
      >
        <source src={`${BASE}/videos/${video.arquivo}.mp4`} type="video/mp4" />
        <track kind="captions" src={`${BASE}/videos/${video.arquivo}.vtt`} srcLang="pt-BR" label="Português" default />
        Seu navegador não toca vídeo MP4.
      </video>
      <details className="rounded-lg border px-3 py-2 text-sm" open>
        <summary className="cursor-pointer font-medium">Capítulos</summary>
        <ol className="mt-2 grid gap-1 sm:grid-cols-2">
          {video.capitulos.map((c, i) => (
            <li key={c.t}>
              <button
                type="button"
                data-capitulo={i}
                onClick={() => pular(c.t)}
                aria-current={i === atual ? "true" : undefined}
                className="flex min-h-9 w-full items-center gap-2 rounded-md px-2 text-left hover:bg-accent aria-[current=true]:bg-accent aria-[current=true]:font-medium"
              >
                <span className="w-11 shrink-0 font-mono text-xs tabular-nums text-muted-foreground">{relogio(c.t)}</span>
                <span className="min-w-0">{c.titulo}</span>
              </button>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}

/** Seção da página da matéria com os vídeos de revisão dela. */
export function VideosDaMateria({ videos }: { videos: VideoRevisao[] }) {
  if (!videos.length) return null;
  return (
    <section aria-labelledby="videos" className="max-w-3xl space-y-3" data-videos>
      <h2 id="videos" className="flex items-center gap-2 font-semibold">
        <PlayCircle className="size-5" aria-hidden /> {videos.length > 1 ? "Vídeos de revisão" : "Vídeo de revisão"}
      </h2>
      {videos.map((v) => (
        <div key={v.arquivo} className="space-y-2">
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">{v.titulo}</strong>, {relogio(v.duracao)}. {v.descricao}
          </p>
          <VideoRevisaoPlayer video={v} />
        </div>
      ))}
      <p className="text-xs text-muted-foreground">
        Slides feitos a partir dos exemplos resolvidos dos tópicos, com os mesmos números. A narração é uma voz sintética, gerada pelo Piper com a
        voz faber, de licença CC0; pode errar a pronúncia de uma sigla ou fórmula, e a legenda traz o texto exato.
      </p>
    </section>
  );
}
