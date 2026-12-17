import { startMusic, stopMusic } from "../lib/music";

export default function MusicButton({
  on,
  setOn,
}: {
  on: boolean;
  setOn: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "إيقاف الموسيقى" : "تشغيل الموسيقى"}
      onClick={() => {
        if (on) stopMusic();
        else startMusic();
        setOn(!on);
      }}
      className="glass fixed left-4 top-4 z-[85] flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white transition hover:scale-105"
    >
      <span className={on ? "heartbeat" : ""} aria-hidden="true">
        {on ? "🎶" : "🔇"}
      </span>
      {on ? "الموسيقى شغالة" : "شغّلي الموسيقى"}
    </button>
  );
}
