// Romantic music-box "Silent Night" synthesized with WebAudio (no assets needed).
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let timer: number | undefined;
let playing = false;
let index = 0;
let nextTime = 0;

// [midi note, beats]
const MELODY: [number, number][] = [
  [67, 1.5], [69, 0.5], [67, 1], [64, 3],
  [67, 1.5], [69, 0.5], [67, 1], [64, 3],
  [74, 2], [74, 1], [71, 3],
  [72, 2], [72, 1], [67, 3],
  [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1],
  [67, 1.5], [69, 0.5], [67, 1], [64, 3],
  [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1],
  [67, 1.5], [69, 0.5], [67, 1], [64, 3],
  [74, 2], [74, 1], [77, 1.5], [74, 0.5], [71, 1],
  [72, 3], [76, 3],
  [72, 1.5], [67, 1], [64, 1.5], [67, 0.5], [65, 1],
  [62, 3], [60, 4],
  [0, 2],
];
const BEAT = 0.62;

const freq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function bell(time: number, midi: number, dur: number, vol = 0.22) {
  if (!ctx || !master || midi === 0) return;
  const f = freq(midi);
  const partials: [number, number][] = [
    [1, 1],
    [2.01, 0.35],
    [3.99, 0.15],
    [5.4, 0.05],
  ];
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, time);
  g.gain.exponentialRampToValueAtTime(vol, time + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(1.4, dur * 1.6));
  g.connect(master);
  partials.forEach(([mult, amp]) => {
    const o = ctx!.createOscillator();
    const pg = ctx!.createGain();
    o.type = "sine";
    o.frequency.value = f * mult;
    pg.gain.value = amp;
    o.connect(pg);
    pg.connect(g);
    o.start(time);
    o.stop(time + Math.max(1.6, dur * 1.8));
  });
  // soft low pad note
  if (midi < 70) {
    const o = ctx.createOscillator();
    const pg = ctx.createGain();
    o.type = "triangle";
    o.frequency.value = f / 2;
    pg.gain.setValueAtTime(0.0001, time);
    pg.gain.exponentialRampToValueAtTime(0.05, time + 0.08);
    pg.gain.exponentialRampToValueAtTime(0.0001, time + dur * 1.2);
    o.connect(pg);
    pg.connect(master);
    o.start(time);
    o.stop(time + dur * 1.3);
  }
}

function schedule() {
  if (!ctx || !playing) return;
  while (nextTime < ctx.currentTime + 1.2) {
    const [m, b] = MELODY[index];
    bell(nextTime, m, b * BEAT);
    nextTime += b * BEAT;
    index = (index + 1) % MELODY.length;
  }
}

export function startMusic() {
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.0001;
      // gentle echo for a dreamy feel
      const delay = ctx.createDelay(1);
      delay.delayTime.value = 0.38;
      const fb = ctx.createGain();
      fb.gain.value = 0.32;
      const wet = ctx.createGain();
      wet.gain.value = 0.35;
      master.connect(ctx.destination);
      master.connect(delay);
      delay.connect(fb);
      fb.connect(delay);
      delay.connect(wet);
      wet.connect(ctx.destination);
    }
    ctx.resume();
    master!.gain.cancelScheduledValues(ctx.currentTime);
    master!.gain.setTargetAtTime(0.9, ctx.currentTime, 0.4);
    if (playing) return;
    playing = true;
    nextTime = ctx.currentTime + 0.1;
    schedule();
    timer = window.setInterval(schedule, 250);
  } catch {
    /* audio not available */
  }
}

export function stopMusic() {
  if (!ctx || !master) return;
  playing = false;
  window.clearInterval(timer);
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
}

export function isPlaying() {
  return playing;
}
