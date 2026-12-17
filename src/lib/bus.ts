// Tiny shared state between the DOM layer and the 3D scene (no re-renders needed).
type BurstKind = "hearts" | "sparkle" | "snow";

export const bus = {
  sleighCalls: 0,
  scroll: 0,
  mouse: { x: 0, y: 0 },
  reduced:
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  burstFn: null as null | ((x: number, y: number, n?: number, kind?: BurstKind) => void),
  burst(x: number, y: number, n = 16, kind: BurstKind = "hearts") {
    bus.burstFn?.(x, y, n, kind);
  },
  burstCenter(n = 40) {
    if (typeof window === "undefined") return;
    bus.burstFn?.(window.innerWidth / 2, window.innerHeight / 2, n, "hearts");
  },
  callSanta() {
    bus.sleighCalls += 1;
  },
};
