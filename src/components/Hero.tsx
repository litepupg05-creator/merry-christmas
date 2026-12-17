import { useEffect, useState } from "react";
import { bus } from "../lib/bus";
import { Tilt } from "./ui";

const names = ["ملاكي", "كوكتي", "بطتي", "حبيبتي"];

export default function Hero() {
  const [i, setI] = useState(0);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setI((v) => (v + 1) % names.length), 2400);
    return () => window.clearInterval(id);
  }, []);

  const call = (e: React.MouseEvent) => {
    bus.callSanta();
    bus.burst(e.clientX, e.clientY, 30, "snow");
    setToast(true);
    window.setTimeout(() => setToast(false), 5200);
  };

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center px-5 pb-24 pt-28 text-center">
      <p className="fade-up mb-5 rounded-full border border-white/25 bg-white/10 px-5 py-1.5 text-sm font-semibold text-gold backdrop-blur">
        🎄 Merry Christmas · كريسماس سعيد 🎄
      </p>

      <Tilt max={10} className="select-none">
        <h1 className="title-3d font-display text-[4.2rem] leading-[1.15] sm:text-[8rem]">
          يا ملاكي
        </h1>
      </Tilt>

      <div className="mt-4 h-16 sm:h-20" aria-live="polite">
        <span
          key={i}
          className="name-in gradient-text inline-block font-display text-4xl sm:text-6xl"
        >
          {names[i]} ❤
        </span>
      </div>

      <p className="mx-auto mt-4 max-w-xl text-lg leading-9 text-pink-50 drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)] sm:text-xl">
        كل سنة وإنتي حبيبتي وعمري وكل حاجة حلوة في حياتي. الكريسماس ده
        <br className="hidden sm:block" /> مش هيكمل غير بيكي… وبرسايل من قلبي ليكي ✉️
      </p>

      <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
        <button
          onClick={call}
          className="group cursor-pointer rounded-full bg-gradient-to-r from-red-500 to-rose px-8 py-4 text-lg font-bold shadow-[0_12px_40px_-8px_rgba(255,60,100,0.9)] transition hover:-translate-y-1 hover:scale-105"
        >
          🎅 نادي بابا نويل وغزلانه 🦌
        </button>
        <a
          href="#letters"
          className="glass cursor-pointer rounded-full px-8 py-4 text-lg font-bold transition hover:-translate-y-1 hover:scale-105"
        >
          ✉️ اقري رسايلي ليكي
        </a>
      </div>

      <div
        role="status"
        className={`glass mt-8 max-w-md rounded-2xl px-6 py-4 text-base leading-8 transition-all duration-700 ${
          toast ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        🎅 <b>هو هو هو!</b> بابا نويل جاي من بعيد وشايل ليكي رسالة حب… بص ع السما فوق ✨
      </div>

      <a
        href="#nicknames"
        aria-label="انزلي تحت"
        className="absolute bottom-6 flex h-12 w-8 items-start justify-center rounded-full border-2 border-white/60 pt-2"
      >
        <span className="block h-2 w-1.5 rounded-full bg-white" style={{ animation: "scrollCue 1.8s ease-in-out infinite" }} />
      </a>
    </section>
  );
}
