"use client";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, LayoutGrid } from "lucide-react";
import { paginaDoSite, siteDaPagina } from "@/lib/livro";

/**
 * Alterna entre o site e o modo livro, levando para a página equivalente: de um tópico vai para o
 * mesmo tópico no livro, e da página do livro volta para o tópico e a aba correspondentes.
 */
export function LivroToggle() {
  const pathname = usePathname();
  const router = useRouter();
  const noLivro = pathname === "/livro";
  return (
    <button
      type="button"
      data-livro-toggle
      onClick={() => {
        const hash = location.hash.slice(1);
        router.push(noLivro ? siteDaPagina(decodeURIComponent(hash)) : `/livro#${paginaDoSite(pathname, hash)}`);
      }}
      aria-label={noLivro ? "Voltar ao modo site" : "Ler em modo livro"}
      className="flex items-center gap-1.5 rounded-md px-1.5 py-1.5 hover:bg-accent sm:px-2"
    >
      {noLivro ? <LayoutGrid className="size-4" /> : <BookOpen className="size-4" />}
      <span className="hidden sm:inline">{noLivro ? "Site" : "Livro"}</span>
    </button>
  );
}
