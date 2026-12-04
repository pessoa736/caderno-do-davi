import { categorias, ordemCategorias } from "@/content/categorias";
import { cn } from "@/lib/utils";

/** O que cada contorno quer dizer. Fica junto da lista de matérias da home. */
export function CategoriaLegenda() {
  return (
    <ul aria-label="Tipos de matéria" className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
      {ordemCategorias.map((c) => (
        <li key={c} className="flex items-center gap-2">
          <span aria-hidden className={cn("inline-block h-3.5 w-6 rounded-sm", categorias[c].borda)} />
          <span>
            <span className="font-medium text-foreground">{categorias[c].nome}</span>: {categorias[c].explica}
          </span>
        </li>
      ))}
    </ul>
  );
}
