// O código das bibliotecas do playground, como texto. Só a página do playground importa isto: o resto do site não carrega.
import base from "@/lua/ect/base.lua";
import calculo from "@/lua/ect/calculo.lua";
import cts from "@/lua/ect/cts.lua";
import dl from "@/lua/ect/dl.lua";
import eg from "@/lua/ect/eg.lua";
import estatica from "@/lua/ect/estatica.lua";
import plot from "@/lua/ect/plot.lua";
import quimica from "@/lua/ect/quimica.lua";
import redes from "@/lua/ect/redes.lua";
import { lerBibliotecas } from "./ect-doc";

export const fontes: Record<string, string> = { base, plot, quimica, estatica, calculo, redes, dl, eg, cts };
export const bibliotecas = lerBibliotecas(fontes);
