import type { Tipo } from "@/lib/lua-editor";

/** As cores do código de Lua, no editor e onde ele é só para ler. */
export const COR_LUA: Record<Tipo, string> = {
  kw: "text-[var(--lua-kw)] font-semibold",
  str: "text-[var(--lua-str)]",
  num: "text-[var(--lua-num)]",
  com: "text-[var(--lua-com)] italic",
  lib: "text-[var(--lua-lib)]",
  txt: "",
  tag: "text-[var(--lua-kw)] italic",
  typ: "text-[var(--lua-typ)]",
};
