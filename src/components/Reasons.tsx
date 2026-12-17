import { useState } from "react";
import { reasons } from "../data";
import { bus } from "../lib/bus";
import { Reveal, SectionTitle } from "./ui";

export default function Reasons() {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const all = open.size === reasons.length;

  const flip = (i: number, e: React.MouseEvent) => {
    const wasAll = open.size === reasons.length;
    const next = new Set(open);
    next.add(i);
    setOpen(next);
    bus.burst(e.clientX, e.clientY, 14, "hearts");
    if (!wasAll && next.size === reasons.length) {
      window.setTimeout(() => bus.burstCenter(90), 500);
    }
  };

  return (
    <section id="reasons" className="relative px-5 py-28">
      <SectionTitle
        kicker="لو تسأليني ليه"
        title={
          <>
            ليه <span className="gradient-text">بحبك</span> يا ملاكي؟
          </>
        }
        sub="عشرة أسباب من ملايين… دوسي على كل قلب واكتشفي السبب."
      />

      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">
        {reasons.map((r, i) => {
          const isOpen = open.has(i);
          return (
            <Reveal key={i} delay={(i % 5) * 80}>
              <button
                type="button"
                onClick={(e) => flip(i, e)}
                aria-label={isOpen ? r.text : `السبب رقم ${i + 1}`}
                className={`flip block aspect-[3/4] w-full cursor-pointer transition-transform duration-300 hover:-translate-y-2 hover:scale-[1.04] ${
                  isOpen ? "is-flipped" : ""
                }`}
              >
                <div className="flip-inner">
                  <div className="flip-face flex flex-col items-center justify-center bg-gradient-to-br from-[#ff4d8d] to-[#9f1239] shadow-[0_15px_35px_-10px_rgba(255,45,111,0.8)] ring-1 ring-white/30">
                    <span className="heartbeat text-6xl drop-shadow-lg" style={{ animationDelay: `${i * 0.15}s` }}>
                      ❤
                    </span>
                    <span className="mt-3 text-2xl font-extrabold text-white/90">{i + 1}</span>
                  </div>
                  <div className="flip-face flip-back glass flex flex-col items-center justify-center bg-white/10 p-4 text-center">
                    <span className="text-5xl">{r.icon}</span>
                    <p className="mt-3 text-base font-bold leading-7 text-white">{r.text}</p>
                  </div>
                </div>
              </button>
            </Reveal>
          );
        })}
      </div>

      <p className="mt-10 text-center text-lg font-semibold text-pink-100" aria-live="polite">
        {all
          ? "🥹 وبرضه مخلصتش… عشان أسبابي ليكي ملهاش آخر ❤"
          : `اكتشفتي ${open.size} من ${reasons.length}`}
      </p>
    </section>
  );
}
