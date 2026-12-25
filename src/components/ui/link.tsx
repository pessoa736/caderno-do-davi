"use client";
import { useState, type ComponentProps } from "react";
import NextLink from "next/link";

/**
 * Link que só busca a página de destino quando a pessoa encosta nele: dedo, mouse ou foco. O padrão do Next é buscar todos
 * os links que aparecem na tela, e no celular isso era quase metade dos dados de cada página: só a Revisão, que está no menu,
 * são 95 KB com todas as questões. `adiantado` volta ao padrão, para o link que é quase certo que ela vai tocar.
 */
export function Link({ adiantado, onPointerEnter, onTouchStart, onFocus, ...p }: Omit<ComponentProps<typeof NextLink>, "prefetch"> & { adiantado?: boolean }) {
  const [quer, setQuer] = useState(false);
  return (
    <NextLink
      {...p}
      prefetch={adiantado || quer ? null : false}
      onPointerEnter={(e) => {
        setQuer(true);
        onPointerEnter?.(e);
      }}
      onTouchStart={(e) => {
        setQuer(true);
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        setQuer(true);
        onFocus?.(e);
      }}
    />
  );
}
