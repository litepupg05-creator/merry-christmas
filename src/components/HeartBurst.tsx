import { useEffect, useRef } from "react";
import { bus } from "../lib/bus";

type P = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  rot: number;
  vr: number;
  g: number;
  sprite: HTMLCanvasElement;
};

const HEARTS = ["❤️", "💖", "💗", "💕", "💘", "🩷"];
const SPARKS = ["✨", "⭐", "💫"];
const SNOW = ["❄️", "❅", "❆"];

function glyph(ch: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 72;
  const g = c.getContext("2d")!;
  g.font = "52px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(ch, 36, 40);
  return c;
}

/** Full-screen canvas for click bursts + cursor sparkle trail. */
export default function HeartBurst() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const sprites = {
      hearts: HEARTS.map(glyph),
      sparkle: SPARKS.map(glyph),
      snow: SNOW.map(glyph),
    };
    const parts: P[] = [];

    const burst = (x: number, y: number, n = 16, kind: "hearts" | "sparkle" | "snow" = "hearts") => {
      if (bus.reduced) n = Math.ceil(n / 3);
      const set = sprites[kind];
      for (let i = 0; i < n; i++) {
        if (parts.length > 420) parts.shift();
        const a = Math.random() * Math.PI * 2;
        const sp = 1.5 + Math.random() * (n > 30 ? 9 : 6);
        parts.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 2.5,
          life: 0,
          max: 70 + Math.random() * 60,
          size: 16 + Math.random() * 26,
          rot: (Math.random() - 0.5) * 0.6,
          vr: (Math.random() - 0.5) * 0.12,
          g: kind === "snow" ? 0.04 : -0.01 + Math.random() * 0.03,
          sprite: set[Math.floor(Math.random() * set.length)],
        });
      }
    };
    bus.burstFn = burst;

    const onDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement;
      // buttons do their own bursts; still add a gentle one everywhere
      burst(e.clientX, e.clientY, el.closest("button") ? 8 : 14, "hearts");
    };
    let last = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - last < 55 || bus.reduced) return;
      last = now;
      const set = sprites.sparkle;
      parts.push({
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * 1.2,
        vy: Math.random() * 0.8 + 0.2,
        life: 0,
        max: 38,
        size: 9 + Math.random() * 9,
        rot: 0,
        vr: (Math.random() - 0.5) * 0.15,
        g: 0.02,
        sprite: set[Math.floor(Math.random() * set.length)],
      });
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", resize);

    let raf = 0;
    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life++;
        if (p.life > p.max) {
          parts.splice(i, 1);
          continue;
        }
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        const k = p.life / p.max;
        const alpha = k < 0.15 ? k / 0.15 : 1 - Math.pow((k - 0.15) / 0.85, 1.6);
        const s = p.size * (k < 0.15 ? 0.4 + (k / 0.15) * 0.6 : 1);
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.drawImage(p.sprite, -s / 2, -s / 2, s, s);
        ctx.restore();
      }
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
      bus.burstFn = null;
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[90]" aria-hidden="true" />;
}
