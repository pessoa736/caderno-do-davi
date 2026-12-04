"use client";

/**
 * Mapa de f(x, y) em faixas de tom (crispEdges: células semitransparentes sobrepostas ou com fresta deixariam uma grade visível): cada faixa é um intervalo de valores, então a borda entre duas
 * faixas é uma curva de nível. Só tons do texto, sem cor nova (tema papel e carvão).
 */
export function MapaCampo({ f, x0, x1, y0, y1, sx, sy, n = 36, faixas = 9 }: { f: (x: number, y: number) => number; x0: number; x1: number; y0: number; y1: number; sx: (x: number) => number; sy: (y: number) => number; n?: number; faixas?: number }) {
  const dx = (x1 - x0) / n;
  const dy = (y1 - y0) / n;
  const v: number[] = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) v.push(f(x0 + (i + 0.5) * dx, y0 + (j + 0.5) * dy));
  const lo = Math.min(...v);
  const hi = Math.max(...v);
  const w = Math.abs(sx(x0 + dx) - sx(x0));
  const h = Math.abs(sy(y0 + dy) - sy(y0));
  return (
    <g aria-hidden shapeRendering="crispEdges">
      {v.map((z, k) => {
        const i = k % n;
        const j = Math.floor(k / n);
        const b = hi > lo ? Math.min(faixas - 1, Math.floor(((z - lo) / (hi - lo)) * faixas)) : 0;
        return <rect key={k} x={sx(x0 + i * dx)} y={sy(y0 + (j + 1) * dy)} width={w} height={h} className="fill-foreground" fillOpacity={0.03 + (0.32 * b) / (faixas - 1)} />;
      })}
    </g>
  );
}
