/**
 * Uma referência no formato da ABNT NBR 6023:2018 (versão corrigida 2:2020). O destaque do título vem
 * marcado com **asteriscos duplos** no conteúdo e sai em negrito; o endereço depois de "Disponível em:"
 * vira link.
 */
export function ReferenciaAbnt({ texto }: { texto: string }) {
  const partes = texto.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s]+?(?=\.\s|\.?$|\s))/g).filter(Boolean);
  return (
    <>
      {partes.map((p, i) =>
        p.startsWith("**") ? (
          <strong key={i}>{p.slice(2, -2)}</strong>
        ) : /^https?:\/\//.test(p) ? (
          <a key={i} href={p} className="break-all underline underline-offset-2" rel="noopener noreferrer">
            {p}
          </a>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

/** Lista de referências: alinhada à esquerda, sem marcador, uma obra por bloco, como pede a NBR 6023. */
export function ListaReferencias({ referencias, className = "" }: { referencias: string[]; className?: string }) {
  return (
    <ul data-referencias className={`space-y-2 text-left ${className}`}>
      {referencias.map((r) => (
        <li key={r}>
          <ReferenciaAbnt texto={r} />
        </li>
      ))}
    </ul>
  );
}
