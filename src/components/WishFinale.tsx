import { useState } from "react";
import { promises } from "../data";
import { bus } from "../lib/bus";
import { Reveal, SectionTitle, Tilt } from "./ui";

export function Wish() {
  const [idx, setIdx] = useState<number | null>(null);
  const [count, setCount] = useState(0);

  const make = (e: React.MouseEvent) => {
    let next = Math.floor(Math.random() * promises.length);
    if (next === idx) next = (next + 1) % promises.length;
    setIdx(next);
    setCount((c) => c + 1);
    bus.burst(e.clientX, e.clientY, 46, "hearts");
    bus.burst(e.clientX, e.clientY, 20, "sparkle");
  };

  return (
    <section id="wish" className="relative px-5 py-28">
      <SectionTitle
        kicker="لحظة سحرية"
        title={
          <>
            اعملي <span className="gradient-text">أمنية</span> يا ملاكي
          </>
        }
        sub="غمّضي عينيكي، اتمني أحلى حاجة، وبعدين دوسي ع القلب… وشوفي وعد مني ليكي."
      />

      <div className="mx-auto flex max-w-xl flex-col items-center">
        <Reveal>
          <Tilt max={20}>
            <button
              onClick={make}
              aria-label="اعملي أمنية"
              className="wish-heart heartbeat relative grid h-56 w-56 cursor-pointer place-items-center sm:h-72 sm:w-72"
            >
              <svg viewBox="-20 -20 40 40" className="absolute inset-0 h-full w-full overflow-visible">
                <defs>
                  <radialGradient id="hg" cx="35%" cy="30%" r="80%">
                    <stop offset="0%" stopColor="#ff9ec3" />
                    <stop offset="45%" stopColor="#ff2d6f" />
                    <stop offset="100%" stopColor="#8f1f4c" />
                  </radialGradient>
                </defs>
                <path
                  d="M0 15 C-26 -3 -14 -19 0 -8 C14 -19 26 -3 0 15Z"
                  fill="url(#hg)"
                  stroke="#ffd0e2"
                  strokeWidth="0.4"
                />
                <ellipse cx="-7" cy="-8" rx="3.6" ry="2" fill="#fff" opacity="0.55" transform="rotate(-35 -7 -8)" />
              </svg>
              <span className="relative z-10 -mt-3 font-display text-3xl text-white drop-shadow-lg sm:text-4xl">
                {count === 0 ? "دوسي" : "كمان!"}
              </span>
            </button>
          </Tilt>
        </Reveal>

        <div className="mt-10 min-h-[9rem] w-full" aria-live="polite">
          {idx !== null && (
            <div key={count} className="fade-up glass rounded-3xl p-7 text-center">
              <div className="mb-2 text-3xl">🌠</div>
              <p className="text-xl font-bold leading-10 text-white">{promises[idx]}</p>
              <p className="mt-3 text-sm text-pink-100/70">أمنية رقم {count} ✨</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function Finale() {
  const [n, setN] = useState(0);

  const love = (e: React.MouseEvent) => {
    setN((v) => v + 1);
    bus.burst(e.clientX, e.clientY, 36, "hearts");
    if ((n + 1) % 5 === 0) bus.callSanta();
  };

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center px-5 pb-16 pt-28 text-center">
      <Reveal>
        <div className="heartbeat mb-4 text-7xl drop-shadow-[0_0_30px_rgba(255,45,111,0.9)]">💝</div>
        <h2 className="title-3d font-display text-6xl leading-tight sm:text-9xl">بحبك</h2>
        <p className="mx-auto mt-6 max-w-2xl text-xl leading-10 text-pink-50 drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] sm:text-2xl sm:leading-[3rem]">
          يا <b className="text-gold">ملاكي</b> و<b className="text-gold">كوكتي</b> و<b className="text-gold">بطتي</b>…
          <br />
          إنتي أحلى هدية جاتلي في الكريسماس وفي كل أيام السنة.
          <br />
          كل سنة وإنتي قلبي، وكل سنة وأنا بحبك أكتر. 🎄❤
        </p>

        <button
          onClick={love}
          className="mt-10 cursor-pointer rounded-full bg-gradient-to-r from-rose via-pink-500 to-amber-300 px-10 py-4 text-xl font-bold shadow-[0_12px_50px_-6px_rgba(255,77,141,0.9)] transition hover:scale-110 active:scale-95"
        >
          بحبك كمان ❤
        </button>
        <p className="mt-5 text-lg font-semibold text-pink-100" aria-live="polite">
          {n === 0 ? "دوسي عشان أقولك بحبك" : `قلتلك بحبك ${n} ${n > 10 ? "مرة" : n === 1 ? "مرة" : "مرات"} 🥰`}
        </p>
      </Reveal>

      <footer className="absolute bottom-5 text-sm text-white/60">
        صُنع بكل الحب ❤ مخصوص لملاكي · Merry Christmas
      </footer>
    </section>
  );
}
