import { useCallback, useEffect, useRef, useState } from "react";
import { letters } from "../data";
import { bus } from "../lib/bus";
import { Reveal, SectionTitle } from "./ui";

function LetterModal({
  index,
  onClose,
  onNav,
}: {
  index: number;
  onClose: () => void;
  onNav: (i: number) => void;
}) {
  const l = letters[index];
  const [n, setN] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const done = n >= l.body.length;

  useEffect(() => {
    setN(0);
    if (bus.reduced) {
      setN(l.body.length);
      return;
    }
    const id = window.setInterval(() => {
      setN((v) => {
        if (v >= l.body.length) {
          window.clearInterval(id);
          return v;
        }
        return v + 1;
      });
    }, 32);
    return () => window.clearInterval(id);
  }, [l]);

  useEffect(() => {
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onNav((index + 1) % letters.length);
      if (e.key === "ArrowRight") onNav((index - 1 + letters.length) % letters.length);
    };
    window.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, [index, onClose, onNav]);

  useEffect(() => {
    if (done) bus.burstCenter(14);
  }, [done]);

  return (
    <div
      className="fixed inset-0 z-[88] flex items-center justify-center bg-[#0b0720]/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={l.title}
      onClick={onClose}
    >
      <div
        key={l.id}
        className="unfold paper relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-3xl p-7 shadow-[0_30px_80px_-10px_rgba(255,45,111,0.6)] sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          onClick={onClose}
          aria-label="إغلاق الرسالة"
          className="absolute left-4 top-4 grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-rose/15 text-xl text-[#b0305f] transition hover:bg-rose/30"
        >
          ✕
        </button>
        <div className="text-center">
          <div className="heartbeat mb-1 text-5xl">{l.emoji}</div>
          <h3 className="font-display text-3xl text-[#b0305f] sm:text-4xl">{l.title}</h3>
          <p className="mt-1 text-sm font-semibold text-[#c9184a]/80">{l.to}</p>
        </div>
        <p
          className={`mt-6 min-h-[11rem] text-lg font-medium leading-[34px] sm:text-xl sm:leading-[34px] ${done ? "" : "caret"}`}
          onClick={() => setN(l.body.length)}
        >
          {l.body.slice(0, n)}
        </p>
        <div className={`mt-4 text-left text-lg font-bold text-[#b0305f] transition-opacity duration-700 ${done ? "opacity-100" : "opacity-0"}`} style={{ direction: "rtl", textAlign: "left" }}>
          {l.sign}
        </div>
        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            onClick={() => onNav((index - 1 + letters.length) % letters.length)}
            className="cursor-pointer rounded-full bg-[#b0305f]/10 px-4 py-2 text-sm font-bold text-[#b0305f] transition hover:bg-[#b0305f]/20"
          >
            → السابقة
          </button>
          <span className="text-sm text-[#b0305f]/70">
            {index + 1} / {letters.length}
          </span>
          <button
            onClick={() => onNav((index + 1) % letters.length)}
            className="cursor-pointer rounded-full bg-[#b0305f] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#8f1f4c]"
          >
            التالية ←
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Letters() {
  const [open, setOpen] = useState<number | null>(null);
  const [read, setRead] = useState<Set<number>>(new Set());

  const openLetter = (i: number, e?: React.MouseEvent) => {
    if (e) bus.burst(e.clientX, e.clientY, 20, "hearts");
    setRead((s) => new Set(s).add(i));
    setOpen(i);
  };
  const close = useCallback(() => setOpen(null), []);
  const nav = useCallback((i: number) => {
    setRead((s) => new Set(s).add(i));
    setOpen(i);
  }, []);

  return (
    <section id="letters" className="relative px-5 py-28">
      <SectionTitle
        kicker="رسايل من القلب"
        title={
          <>
            جوابات حب <span className="gradient-text">ليكي لوحدك</span>
          </>
        }
        sub="كل ظرف فيه رسالة كاتبها بإيدي وقلبي. قرّبي منه وافتحيه يا ملاكي 💌"
      />

      <div className="mx-auto grid max-w-5xl gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {letters.map((l, i) => (
          <Reveal key={l.id} delay={(i % 3) * 120}>
            <button
              onClick={(e) => openLetter(i, e)}
              aria-label={`افتحي رسالة: ${l.title}`}
              className="env-card envelope group block w-full cursor-pointer text-center"
            >
              <div className="relative mx-auto h-48 w-full max-w-[22rem] transition-transform duration-500 group-hover:-translate-y-2 group-hover:rotate-[-1.5deg]">
                {/* paper peeking out */}
                <div className="env-paper paper absolute inset-x-4 top-3 bottom-8 rounded-lg p-3 text-sm font-bold text-[#b0305f]">
                  <div className="mt-2 text-center font-display text-xl">{l.title}</div>
                </div>
                {/* envelope body */}
                <div className="absolute inset-0 top-6 overflow-hidden rounded-xl bg-gradient-to-br from-[#ff7aae] to-[#c9184a] shadow-[0_18px_40px_-10px_rgba(255,45,111,0.7)]">
                  <div
                    className="absolute inset-0 bg-[#ff9ec3]/60"
                    style={{ clipPath: "polygon(0 0, 50% 55%, 0 100%)" }}
                  />
                  <div
                    className="absolute inset-0 bg-[#ff5c95]/70"
                    style={{ clipPath: "polygon(100% 0, 50% 55%, 100% 100%)" }}
                  />
                  <div
                    className="absolute inset-0 bg-[#e0356f]"
                    style={{ clipPath: "polygon(0 100%, 50% 45%, 100% 100%)" }}
                  />
                </div>
                {/* flap */}
                <div className="env-flap absolute inset-x-0 top-6 h-[62%] bg-gradient-to-b from-[#ff9ec3] to-[#ff5c95] drop-shadow-lg" />
                {/* wax seal */}
                <div className="absolute left-1/2 top-[44%] z-10 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full bg-gradient-to-br from-[#ffd36e] to-[#e09a1a] text-xl shadow-lg transition-transform duration-500 group-hover:scale-0">
                  {l.emoji}
                </div>
                {!read.has(i) && (
                  <span className="heartbeat absolute -right-2 top-2 z-20 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-rose shadow">
                    جديد
                  </span>
                )}
              </div>
              <div className="mt-4 text-lg font-bold text-white drop-shadow">{l.title}</div>
              <div className="text-sm text-pink-100/80">{read.has(i) ? "اتقرأت ❤" : "اضغطي لتفتحيها"}</div>
            </button>
          </Reveal>
        ))}
      </div>

      {open !== null && <LetterModal index={open} onClose={close} onNav={nav} />}
    </section>
  );
}
