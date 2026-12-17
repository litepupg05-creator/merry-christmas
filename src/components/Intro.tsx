import { useState } from "react";
import { bus } from "../lib/bus";

const faces = [
  "rotateY(0deg)",
  "rotateY(90deg)",
  "rotateY(180deg)",
  "rotateY(-90deg)",
  "rotateX(90deg)",
  "rotateX(-90deg)",
].map((t) => `${t} translateZ(65px)`);

export default function Intro({ onOpen }: { onOpen: () => void }) {
  const [leaving, setLeaving] = useState(false);

  const open = (e: React.MouseEvent) => {
    bus.burst(e.clientX, e.clientY, 60, "hearts");
    setLeaving(true);
    onOpen();
    window.setTimeout(() => bus.burstCenter(50), 350);
    bus.callSanta();
  };

  return (
    <div
      className={`fixed inset-0 z-[80] flex flex-col items-center justify-center px-6 text-center transition-all duration-[1400ms] ${
        leaving ? "pointer-events-none scale-125 opacity-0 blur-md" : "opacity-100"
      }`}
      style={{
        background:
          "radial-gradient(ellipse at 50% 30%, rgba(120,30,90,0.82), rgba(11,7,32,0.97) 70%)",
      }}
      role="dialog"
      aria-label="هدية لملاكي"
    >
      {/* falling css snow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {Array.from({ length: 26 }).map((_, i) => (
          <span
            key={i}
            className="absolute -top-8 select-none text-white/80"
            style={{
              left: `${(i * 37) % 100}%`,
              fontSize: `${10 + ((i * 7) % 16)}px`,
              animation: `fall ${6 + (i % 7)}s linear ${-(i % 9)}s infinite`,
            }}
          >
            ❄
          </span>
        ))}
      </div>
      <style>{`@keyframes fall{to{transform:translateY(110vh) rotate(360deg)}}`}</style>

      <div className="scene-3d mb-16 mt-6">
        <div className="floaty">
          <div className="cube">
            {faces.map((t, i) => (
              <div key={i} className="cube-face" style={{ transform: t }}>
                {i === 4 ? "🎀" : i === 5 ? "" : "❤"}
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="mb-2 text-sm font-semibold text-gold">🎄 كريسماس سعيد 🎄</p>
      <h1 className="font-display text-5xl text-white drop-shadow-[0_0_30px_rgba(255,77,141,0.8)] sm:text-7xl">
        في هدية صغيرة <span className="gradient-text">ليكي يا ملاكي</span>
      </h1>
      <p className="mt-4 max-w-md text-lg leading-8 text-pink-100/90">
        اتعملت بكل الحب مخصوص عشانك… افتحيها وسمّعي قلبك 🎶
      </p>

      <button
        onClick={open}
        className="heartbeat group relative mt-9 cursor-pointer rounded-full bg-gradient-to-r from-rose via-pink-500 to-amber-300 px-10 py-4 text-lg font-bold text-white shadow-[0_10px_40px_-5px_rgba(255,77,141,0.8)] transition hover:scale-105 focus-visible:scale-105"
      >
        <span className="relative z-10">افتحي الهدية ❤</span>
      </button>
      <p className="mt-4 text-xs text-white/60">🔊 فيه موسيقى هادية — ممكن توقفيها من الزرار فوق</p>
    </div>
  );
}
