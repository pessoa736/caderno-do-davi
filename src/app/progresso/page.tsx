import type { Metadata } from "next";
import { ProgressTransfer } from "@/components/progress-transfer";

export const metadata: Metadata = { title: "Salvar e carregar o progresso" };

// O progresso mora no localStorage de cada navegador (src/lib/progress.ts). Esta página só o leva
// para um arquivo e traz de volta: nada vai para servidor nenhum.
export default function ProgressoPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold lg:text-3xl">Salvar e carregar o progresso</h1>
        <p className="text-sm text-muted-foreground lg:text-base">
          O seu progresso fica guardado só no navegador em que você estuda: celular e computador têm progressos separados, e limpar os dados
          do navegador apaga tudo. Para não perder nada, ou para continuar em outro aparelho, salve num arquivo e carregue onde quiser.
        </p>
      </div>

      <ProgressTransfer />

      <section aria-labelledby="trocar" className="space-y-2">
        <h2 id="trocar" className="text-lg font-semibold">
          Passo a passo para trocar de aparelho
        </h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          <li>No aparelho em que você já estudou, abra esta página e toque em Baixar arquivo de progresso, ou em Copiar como texto.</li>
          <li>Mande o arquivo ou o texto para você mesmo: WhatsApp, e-mail, Drive.</li>
          <li>No outro aparelho, abra esta mesma página, escolha o arquivo ou cole o texto.</li>
          <li>Toque em Juntar com o deste navegador. Se o outro aparelho ainda não tinha nada, tanto faz juntar ou substituir.</li>
        </ol>
        <p className="text-sm text-muted-foreground">
          Para manter os dois em dia, repita quando trocar de aparelho. Juntar nos dois sentidos não duplica nada.
        </p>
      </section>

      <section aria-labelledby="cuidados" className="space-y-2">
        <h2 id="cuidados" className="text-lg font-semibold">
          Cuidados
        </h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Em aba anônima, o progresso some ao fechar a aba. Salve antes.</li>
          <li>Limpar o histórico com os dados de sites apaga o progresso deste site. Um arquivo salvo antes traz tudo de volta.</li>
          <li>
            O arquivo não tem nome, e-mail nem nada pessoal: só os códigos das questões, as notas, datas e o código Lua que você escreveu.
          </li>
        </ul>
      </section>
    </div>
  );
}
