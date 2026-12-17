import { useState } from "react";
import { nicknames } from "../data";
import { bus } from "../lib/bus";
import { Reveal, SectionTitle, Tilt } from "./ui";

export default function Nicknames() {
  const [flipped, setFlipped] = useState<boolean[]>(nicknames.map(() => false));

  const toggle = (i: number, e: React.MouseEvent) => {
    setFlipped((f) => f.map((v, k) => (k === i ? !v : v)));
    bus.burst(e.clientX, e.clientY, 18, "hearts");
  };

  return (
    <section id="nicknames" className="relative px-5 py-28">
      <SectionTitle
        kicker="أسامي قلبي ليكي"
        title={
          <>
            كل اسم ليه <span className="gradient-text">حكاية</span>
          </>
        }
        sub="كل اسم من دول طالع من قلبي مخصوص ليكي… اقلبي الكروت واكتشفي ليه."
      />

      <div className="mx-auto grid max-w-5xl gap-10 sm:grid-cols-3">
        {nicknames.map((n, i) => (
          <Reveal key={n.name} delay={i * 150}>
            <Tilt max={12}>
              <button
                type="button"
                aria-pressed={flipped[i]}
                aria-label={`${n.name} — ${n.hint}`}
                onClick={(e) => toggle(i, e)}
                className={`flip block h-80 w-full cursor-pointer text-center ${flipped[i] ? "is-flipped" : ""}`}
              >
                <div className="flip-inner">
                  <div
                    className={`flip-face glass flex flex-col items-center justify-center bg-gradient-to-br ${n.color}`}
                  >
                    <div
                      className="floaty text-8xl drop-shadow-[0_15px_20px_rgba(0,0,0,0.4)]"
                      style={{ transform: "translateZ(50px)", animationDelay: `${i * 0.7}s` }}
                    >
                      {n.emoji}
                    </div>
                    <div
                      className="title-3d mt-4 font-display text-5xl"
                      style={{ transform: "translateZ(40px)" }}
                    >
                      {n.name}
                    </div>
                    <span className="mt-4 rounded-full bg-white/15 px-4 py-1 text-sm text-pink-100">
                      {n.hint} ✨
                    </span>
                  </div>
                  <div className="flip-face flip-back glass flex flex-col items-center justify-center bg-gradient-to-br from-rose/40 to-purple-500/30 p-7">
                    <div className="heartbeat mb-3 text-5xl">💖</div>
                    <p className="text-lg font-semibold leading-9 text-white">{n.msg}</p>
                  </div>
                </div>
              </button>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
