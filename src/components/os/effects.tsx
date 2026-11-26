"use client";

import { useEffect, useRef } from "react";

/** Size a full-screen canvas for the device pixel ratio and keep it sized on resize. */
function useFullCanvas(draw: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => boolean | void) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  useEffect(() => {
    drawRef.current = draw;
  });
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    let w = 0;
    let h = 0;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener("resize", size);
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      if (drawRef.current(ctx, w, h, performance.now() - t0) === false) return;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);
  return ref;
}

/* ───────── green rain ───────── */

const GLYPHS = "アイマンｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉ0123456789AIMANOS<>/{}=+*";
const SECRET = "HIRE AIMAN";

export function MatrixRain({ onExit }: { onExit: () => void }) {
  const cols = useRef<{ y: number; speed: number; secret: number; row: number }[]>([]);
  const ref = useFullCanvas((ctx, w, h, t) => {
    const fs = w < 768 ? 14 : 18;
    const n = Math.ceil(w / fs);
    if (cols.current.length !== n)
      cols.current = Array.from({ length: n }, () => ({
        y: Math.random() * -60,
        speed: 0.35 + Math.random() * 0.75,
        secret: -1,
        row: -1,
      }));

    ctx.fillStyle = "rgba(0, 6, 2, 0.085)";
    ctx.fillRect(0, 0, w, h);
    ctx.font = `600 ${fs}px ui-monospace, SFMono-Regular, monospace`;
    ctx.textAlign = "center";

    cols.current.forEach((col, i) => {
      col.y += col.speed;
      const row = Math.floor(col.y);
      if (row < 0) return;
      const stepped = row !== col.row;
      col.row = row;
      // Now and then a column spells out the secret, top to bottom, one letter per row.
      if (stepped && col.secret >= 0) col.secret = col.secret + 1 >= SECRET.length ? -1 : col.secret + 1;
      if (stepped && col.secret < 0 && row > 2 && row < 8 && t > 1500 && Math.random() < 0.01) col.secret = 0;
      const ch = col.secret >= 0 ? SECRET[col.secret] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      const x = i * fs + fs / 2;
      const y = row * fs;
      ctx.shadowColor = "#38ff8b";
      ctx.shadowBlur = 10;
      ctx.fillStyle = col.secret >= 0 ? "#fff4b0" : "#d9ffe6";
      ctx.fillText(ch, x, y);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#1fd96b";
      ctx.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], x, y - fs);
      if (y > h && Math.random() > 0.975) {
        col.y = Math.random() * -20;
        col.speed = 0.35 + Math.random() * 0.75;
      }
    });
  });

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onExit();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onExit]);

  return (
    <div className="fx-overlay fx-matrix" onPointerDown={onExit} role="presentation">
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      <p className="fx-hint">click anywhere or press Esc to return</p>
    </div>
  );
}

/* ───────── lightspeed ───────── */

const WARP_MS = 2600;

export function Warp({ onDone }: { onDone: () => void }) {
  const stars = useRef<{ x: number; y: number; z: number; pz: number }[]>([]);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  const ref = useFullCanvas((ctx, w, h, t) => {
    if (!stars.current.length)
      stars.current = Array.from({ length: 900 }, () => {
        const z = Math.random() * w;
        return { x: (Math.random() - 0.5) * w * 2, y: (Math.random() - 0.5) * h * 2, z, pz: z };
      });
    const p = Math.min(t / WARP_MS, 1);
    // Ease in hard, like the engines spooling up.
    const speed = 2 + Math.pow(p, 3) * 110;
    ctx.fillStyle = `rgba(2, 3, 14, ${0.35 - p * 0.25})`;
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    ctx.lineCap = "round";
    for (const s of stars.current) {
      s.pz = s.z;
      s.z -= speed;
      if (s.z < 1) {
        s.x = (Math.random() - 0.5) * w * 2;
        s.y = (Math.random() - 0.5) * h * 2;
        s.z = w;
        s.pz = w;
        continue;
      }
      const sx = cx + (s.x / s.z) * cx;
      const sy = cy + (s.y / s.z) * cy;
      const px = cx + (s.x / s.pz) * cx;
      const py = cy + (s.y / s.pz) * cy;
      const a = Math.min(1, (1 - s.z / w) * 1.6);
      const hue = 200 + (s.x > 0 ? 40 : -20) * p;
      ctx.strokeStyle = `hsla(${hue}, 100%, ${75 + p * 20}%, ${a})`;
      ctx.lineWidth = Math.max(0.6, (1 - s.z / w) * 3.2);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(sx, sy);
      ctx.stroke();
    }
    if (p >= 1) {
      done.current();
      return false;
    }
  });
  return (
    <div className="fx-overlay fx-warp" role="presentation">
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      <div className="fx-warp-flash" />
    </div>
  );
}

/* ───────── konami code ───────── */

const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];

export function useKonami(cb: () => void) {
  const cbRef = useRef(cb);
  useEffect(() => {
    cbRef.current = cb;
  });
  useEffect(() => {
    let i = 0;
    const k = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      i = key === KONAMI[i] ? i + 1 : key === KONAMI[0] ? 1 : 0;
      if (i === KONAMI.length) {
        i = 0;
        cbRef.current();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
}
