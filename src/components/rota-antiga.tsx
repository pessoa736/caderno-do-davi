"use client";
import { useEffect } from "react";

/** O Lua Lab morava em /playground. O GitHub Pages não faz redirecionamento: quem chega pelo endereço antigo cai no 404, e daqui segue para /lua. */
export function RotaAntiga() {
  useEffect(() => {
    const p = location.pathname;
    if (/\/playground(\/|$)/.test(p)) location.replace(p.replace("/playground", "/lua") + location.search + location.hash);
  }, []);
  return null;
}
