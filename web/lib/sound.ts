/* Site sound: every effect and the background music are synthesised with the Web
   Audio API, so there are no files to load. The sound matches the look: a dark,
   quiet room with a warm light moving slowly in it. Everything shares one key
   (F major) and one reverb, so an effect lands inside the music instead of on
   top of it. Browsers only allow audio after a gesture, so sound turns on with
   the visitor's first click or key unless they muted it before (remembered in
   localStorage). */

export type Sfx = "hover" | "click" | "on" | "off" | "open" | "close" | "whoosh" | "intro" | "hi" | "poke";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let room: ConvolverNode | null = null;
let music: GainNode | null = null;
let noise: AudioBuffer | null = null;
let enabled = false;
let unlocked = false;
const last: Partial<Record<Sfx, number>> = {};
const listeners = new Set<() => void>();

const VOLUME = 0.85;

// Minimum gap between two plays of the same effect, so fast mouse moves don't buzz.
const GAP: Partial<Record<Sfx, number>> = { hover: 90, open: 200, whoosh: 700, intro: 3000, hi: 1500 };

const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

const pref = () => {
  try {
    return localStorage.getItem("sound");
  } catch {
    return null;
  }
};

/* The room everything rings in: noise dying out over two and a half seconds,
   darker as it fades. */
function impulse(a: AudioContext) {
  const len = Math.round(a.sampleRate * 2.5);
  const buf = a.createBuffer(2, len, a.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let soft = 0;
    for (let i = 0; i < len; i++) {
      const p = i / len;
      soft += (Math.random() * 2 - 1 - soft) * (0.5 - 0.42 * p);
      d[i] = soft * (1 - p) ** 3;
    }
  }
  return buf;
}

function audio() {
  if (ctx) return ctx;
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = 0;
  // Catches the rare pile-up of effects so it never distorts.
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -14;
  limit.ratio.value = 6;
  master.connect(limit).connect(ctx.destination);
  room = ctx.createConvolver();
  room.buffer = impulse(ctx);
  room.connect(master);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (enabled) ctx.resume();
  });
  return ctx;
}

/* Background music: long warm chords (Bbmaj9, Fmaj9, Dm9, C6/9) that swell into
   one another under a filter breathing as slowly as the light on the page, with
   a deep bass and now and then a single soft note in the distance. */
const BAR = 9;
const PROG = [
  { bass: 34, chord: [53, 57, 60, 62] },
  { bass: 29, chord: [52, 57, 60, 67] },
  { bass: 38, chord: [53, 57, 60, 64] },
  { bass: 36, chord: [52, 55, 62, 69] },
];
const MELODY = [72, 74, 77, 79, 81, 84];

function startMusic(a: AudioContext) {
  if (music || !master || !room) return;
  music = a.createGain();
  music.gain.value = 0;
  music.gain.linearRampToValueAtTime(1, a.currentTime + 5);
  music.connect(master);

  const air = a.createBiquadFilter();
  air.type = "lowpass";
  air.frequency.value = 720;
  air.Q.value = 0.4;
  const breath = a.createOscillator();
  const depth = a.createGain();
  breath.frequency.value = 0.045;
  depth.gain.value = 330;
  breath.connect(depth).connect(air.frequency);
  breath.start();
  const send = a.createGain();
  send.gain.value = 0.5;
  air.connect(music);
  // The send goes through the music's own volume, so it fades in with it.
  air.connect(send);
  const sendVol = a.createGain();
  sendVol.gain.value = 0;
  sendVol.gain.linearRampToValueAtTime(1, a.currentTime + 5);
  send.connect(sendVol).connect(room);

  /* A note that swells in, holds, and melts away. */
  const pad = (m: number, t: number, vol: number, type: OscillatorType, pan = 0) => {
    const g = a.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 3);
    g.gain.setValueAtTime(vol, t + BAR - 1);
    g.gain.linearRampToValueAtTime(0, t + BAR + 3);
    const p = a.createStereoPanner();
    p.pan.value = pan;
    g.connect(p).connect(air);
    for (const cents of type === "sine" ? [0] : [-6, 6]) {
      const o = a.createOscillator();
      o.type = type;
      o.frequency.value = hz(m);
      o.detune.value = cents;
      o.connect(g);
      o.start(t);
      o.stop(t + BAR + 3.1);
    }
  };

  const far = (m: number, t: number) => {
    const g = a.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.02, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    const o = a.createOscillator();
    o.frequency.value = hz(m);
    o.connect(g);
    g.connect(air);
    o.start(t);
    o.stop(t + 2.7);
  };

  let bar = 0;
  let next = a.currentTime + 0.1;
  setInterval(() => {
    // After a stalled timer, start from now instead of playing every missed bar at once.
    if (next < a.currentTime) next = a.currentTime + 0.05;
    while (next < a.currentTime + 1) {
      // Muted: keep the clock moving without building any nodes.
      if (enabled) {
        const { bass, chord } = PROG[bar % PROG.length];
        pad(bass, next, 0.07, "sine");
        chord.forEach((m, i) => pad(m, next, 0.014, "sawtooth", (i - 1.5) * 0.35));
        for (let s = 2; s < 9; s++) {
          if (Math.random() < 0.3) far(MELODY[(Math.random() * MELODY.length) | 0], next + s + Math.random() * 0.2);
        }
      }
      next += BAR;
      bar++;
    }
  }, 250);
}

/* wet: how much of the tone rings in the room. */
function tone(freq: number, dur: number, vol: number, { type = "sine" as OscillatorType, to = 0, delay = 0, attack = 0.006, wet = 0 } = {}) {
  const a = ctx;
  if (!a || !master || !room) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  if (wet) {
    const s = a.createGain();
    s.gain.value = wet;
    g.connect(s).connect(room);
  }
  o.start(t);
  o.stop(t + dur + 0.02);
}

/* Filtered air: rises to vol and the "to" frequency, then falls back. */
function sweep(from: number, to: number, dur: number, vol: number, type: BiquadFilterType = "bandpass", delay = 0) {
  const a = ctx;
  if (!a || !master || !noise) return;
  const t = a.currentTime + delay;
  const src = a.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const f = a.createBiquadFilter();
  f.type = type;
  f.Q.value = type === "bandpass" ? 1.4 : 0.5;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur * 0.6);
  f.frequency.exponentialRampToValueAtTime(from, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + dur * 0.45);
  g.gain.linearRampToValueAtTime(0, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
  src.stop(t + dur);
}

/* A wall switch: a snap of plastic over a small knock. */
function snap(vol: number, pitch: number) {
  sweep(2400 * pitch, 3600 * pitch, 0.022, vol);
  tone(190 * pitch, 0.07, vol * 0.9, { to: 90 * pitch, attack: 0.002 });
}

export function play(name: Sfx) {
  if (!enabled || !ctx) return;
  const now = performance.now();
  if (now - (last[name] ?? -Infinity) < (GAP[name] ?? 30)) return;
  last[name] = now;
  switch (name) {
    case "hover":
      return tone(hz([84, 86, 89][(Math.random() * 3) | 0]), 0.09, 0.009, { attack: 0.012, wet: 0.5 });
    case "click":
      return snap(0.07, 1);
    case "on":
      // The light comes on: the snap, then two warm notes opening upwards.
      snap(0.11, 1.1);
      tone(hz(65), 0.9, 0.035, { attack: 0.05, wet: 0.6, delay: 0.03 });
      return tone(hz(72), 1.1, 0.03, { attack: 0.08, wet: 0.6, delay: 0.1 });
    case "off":
      snap(0.11, 0.85);
      return tone(hz(65), 0.6, 0.035, { to: hz(53), attack: 0.03, wet: 0.5, delay: 0.03 });
    case "open":
      // Something grows: air opening and a soft fifth.
      sweep(220, 1100, 0.65, 0.035, "lowpass");
      tone(hz(65), 0.8, 0.022, { attack: 0.18, wet: 0.7 });
      return tone(hz(72), 0.9, 0.018, { attack: 0.28, wet: 0.7 });
    case "close":
      sweep(220, 800, 0.45, 0.028, "lowpass");
      return tone(hz(72), 0.5, 0.02, { to: hz(65), attack: 0.06, wet: 0.6 });
    case "whoosh":
      return sweep(180, 900, 0.9, 0.04, "lowpass");
    case "intro":
      // The room lights up: air and bass rise with the light, then the chord
      // the music starts from blooms and hangs in the room.
      sweep(120, 1600, 1.9, 0.07, "lowpass");
      tone(hz(34), 3, 0.13, { attack: 0.7 });
      [58, 65, 69, 72, 74, 81].forEach((m, i) =>
        tone(hz(m), 4, 0.03 - i * 0.003, { attack: 0.6, delay: 0.25 + i * 0.09, wet: 0.8 }),
      );
      return;
    case "poke":
      // Being pushed: a soft thump on his fur, a squish and a rubbery boing back.
      tone(130, 0.14, 0.1, { to: 60 });
      sweep(250, 900, 0.14, 0.04);
      tone(240, 0.32, 0.045, { to: 480, delay: 0.08 });
      return tone(470, 0.22, 0.022, { to: 360, delay: 0.22 });
    case "hi":
      // A cheerful two-syllable chirp, Beto's "o-i".
      tone(520, 0.14, 0.045, { type: "triangle", to: 760, wet: 0.3 });
      return tone(700, 0.22, 0.045, { type: "triangle", to: 1050, delay: 0.16, wet: 0.3 });
  }
}

export function setSound(on: boolean, remember = true) {
  if (remember) {
    try {
      localStorage.setItem("sound", on ? "on" : "off");
    } catch {}
  }
  enabled = on;
  unlocked = true;
  if (on) {
    const a = audio();
    a.resume();
    startMusic(a);
    master?.gain.setTargetAtTime(VOLUME, a.currentTime, 0.2);
  } else if (ctx && master) {
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
  }
  listeners.forEach((l) => l());
}

/* Called on the first gesture anywhere on the page. */
export function unlockSound() {
  if (unlocked) return;
  unlocked = true;
  if (pref() !== "off") {
    setSound(true, false);
    play("intro");
  }
}

export const soundOn = () => enabled;
export function subscribeSound(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
