// Ids das páginas do modo livro e a ponte entre livro e site, nos dois sentidos.
// O id vai no #hash da URL (/livro#quimica/estequiometria/s2): dá para mandar o link de uma página
// e o botão Livro/Site acha a página equivalente, sem guardar nada no navegador.
//
//   capa, sumario                    começo do livro
//   <materia>                        abertura da parte
//   <materia>/<topico>               abertura do tópico
//   <materia>/<topico>/<pagina>      historia, mapa, s1, s2, ex1, erros, sim1, quiz, exercicios, curiosidades, aplicacoes
//   referencias/<materia>            referências, no fim do livro

/** Aba do tópico no site que corresponde a uma página do livro. */
function abaDoSite(pagina: string | undefined): string {
  if (!pagina) return "ler";
  if (pagina.startsWith("sim")) return "simular";
  if (pagina === "quiz") return "quiz";
  if (pagina === "exercicios") return "exercicios";
  if (pagina === "curiosidades" || pagina === "aplicacoes") return "curiosidades";
  return "ler";
}

/** Página do site equivalente a uma página do livro. */
export function siteDaPagina(id: string): string {
  const [a, b, c] = id.split("/");
  if (!a || a === "capa" || a === "sumario") return "/";
  if (a === "referencias") return b ? `/${b}` : "/";
  if (!b) return `/${a}`;
  return `/${a}/${b}#${abaDoSite(c)}`;
}

const paginaDaAba: Record<string, string> = { simular: "sim1", quiz: "quiz", exercicios: "exercicios", curiosidades: "curiosidades" };

/** Página do livro equivalente a uma página do site (pathname sem o basePath, hash sem o #). */
export function paginaDoSite(pathname: string, hash: string): string {
  const [a, b] = pathname.split("/").filter(Boolean);
  if (!a || !/^[a-z0-9-]+$/.test(a) || ["livro", "revisao", "playground", "sobre", "termos", "progresso", "metodologia"].includes(a)) return "capa";
  if (!b) return a;
  const p = paginaDaAba[hash];
  return p ? `${a}/${b}/${p}` : `${a}/${b}`;
}
