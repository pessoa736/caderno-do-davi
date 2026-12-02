"use client";
import { useEffect, useRef, useState } from "react";
import { Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";

const R = 0.082057; // L·atm/(mol·K)

export default function GasIdeal() {
  const [n, setN] = useState(1);
  const [T, setT] = useState(300);
  const [V, setV] = useState(24.6);
  const P = (n * R * T) / V;
  const cv = useRef<HTMLCanvasElement>(null);
  const st = useRef({ n, T, V });
  st.current = { n, T, V };

  useEffect(() => {
    const c = cv.current!;
    const ctx = c.getContext("2d")!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = c.clientWidth;
    const H = 160;
    c.width = W * dpr;
    c.height = H * dpr;
    ctx.scale(dpr, dpr);
    type P = { x: number; y: number; vx: number; vy: number };
    let ps: P[] = [];
    let raf = 0;
    let hits = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(c);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const { n, T, V } = st.current;
      const boxW = 40 + (W - 50) * (V / 50);
      const want = Math.round(n * 24);
      while (ps.length < want) {
        const a = Math.random() * Math.PI * 2;
        ps.push({ x: 10 + Math.random() * (boxW - 20), y: 10 + Math.random() * (H - 20), vx: Math.cos(a), vy: Math.sin(a) });
      }
      ps = ps.slice(0, want);
      const speed = reduce ? 0 : 0.9 * Math.sqrt(T / 100); // v_rms ∝ √T
      ctx.clearRect(0, 0, W, H);
      const fg = getComputedStyle(c).color;
      ctx.strokeStyle = fg;
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, boxW, H - 8);
      ctx.fillStyle = fg;
      ctx.fillRect(4 + boxW - 2, 4, 6, H - 8); // pistão
      for (const p of ps) {
        p.x += p.vx * speed;
        p.y += p.vy * speed;
        if (p.x < 8) (p.x = 8), (p.vx = Math.abs(p.vx)), hits++;
        if (p.x > boxW - 2) (p.x = boxW - 2), (p.vx = -Math.abs(p.vx)), hits++;
        if (p.y < 8) (p.y = 8), (p.vy = Math.abs(p.vy)), hits++;
        if (p.y > H - 8) (p.y = H - 8), (p.vy = -Math.abs(p.vy)), hits++;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      void hits;
    };
  }, []);

  return (
    <div className="space-y-3">
      <canvas ref={cv} className="h-40 w-full text-chem" aria-label="Partículas do gás num cilindro com pistão" />
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">P</span>
        <div className="h-3 flex-1 overflow-hidden rounded bg-muted">
          <div className="h-full bg-bad transition-all" style={{ width: `${Math.min(100, (P / 10) * 100)}%` }} />
        </div>
        <span className="w-24 text-right font-mono text-sm font-bold">{fmt(P)} atm</span>
      </div>
      <Knob label="n (quantidade)" value={n} set={setN} min={0.25} max={4} step={0.25} unit="mol" />
      <Knob label="T (temperatura)" value={T} set={setT} min={50} max={1000} step={10} unit="K" />
      <Knob label="V (volume)" value={V} set={setV} min={2} max={50} step={0.2} unit="L" />
      <Readout
        items={[
          ["P = nRT/V", `${fmt(P)} atm`],
          ["P", `${fmt(P * 101.325)} kPa`],
          ["T", `${fmt(T - 273.15)} °C`],
          ["PV/nT", fmt((P * V) / (n * T), 4)],
          ["v_rms (N₂)", `${fmt(Math.sqrt((3 * 8.314 * T) / 0.028014))} m/s`],
          ["Vm = V/n", `${fmt(V / n)} L/mol`],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        PV/nT fica sempre igual a R = 0,082057 L·atm/(mol·K): é isso que "gás ideal" significa. Partículas mais rápidas (T maior) batem com mais força e mais vezes nas paredes →
        mais pressão.
      </p>
    </div>
  );
}
