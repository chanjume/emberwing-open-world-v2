// audio.js — procedural harp, wind and sword sounds. No audio files:
// every note is synthesised. One job: the sound of the vale.

let ctx = null, master = null, musicTimer = 0, step = 0;
const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
const MELODY = [0, 2, 4, 7, 4, 5, 4, 2, 0, 2, 4, 5, 7, 5, 4, 2, 1, 2, 4, 2, 0, -1, 0, 2];

export function startAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.32; master.connect(ctx.destination);
    // Soft wind: filtered noise, breathing slowly.
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 420;
    const windGain = ctx.createGain(); windGain.gain.value = 0.045;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain); lfoGain.connect(windGain.gain);
    src.connect(filter); filter.connect(windGain); windGain.connect(master);
    src.start(); lfo.start();
  } catch (e) { ctx = null; }
}

function pluck(freq, gain = 0.16, dur = 1.6) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator(); osc.type = "triangle"; osc.frequency.value = freq;
  const osc2 = ctx.createOscillator(); osc2.type = "sine"; osc2.frequency.value = freq * 2;
  const g = ctx.createGain(), g2 = ctx.createGain();
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g2.gain.setValueAtTime(gain * 0.35, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.5);
  osc.connect(g); g.connect(master); osc2.connect(g2); g2.connect(master);
  osc.start(t); osc.stop(t + dur); osc2.start(t); osc2.stop(t + dur * 0.5);
}

export function updateMusic(dt, regionId) {
  if (!ctx) return;
  musicTimer -= dt;
  if (musicTimer > 0) return;
  musicTimer = regionId === "cinder" ? 0.62 : 0.46;
  const idx = MELODY[step % MELODY.length]; step++;
  if (idx >= 0) pluck(SCALE[idx] * (regionId === "frost" ? 1.5 : 1), 0.11, 1.9);
  if (step % 8 === 0) pluck(SCALE[0] / 2, 0.14, 3.2);
}

export function playSword() { pluck(880 + Math.random() * 220, 0.07, 0.32); }
export function playShard() { pluck(1046.5, 0.15, 1.1); setTimeout(() => pluck(1568, 0.12, 1.3), 90); }
export function playDiscovery() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => pluck(f, 0.15, 1.8), i * 130)); }
export function playRoar() {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator(); osc.type = "sawtooth";
  osc.frequency.setValueAtTime(140, t); osc.frequency.exponentialRampToValueAtTime(62, t + 0.9);
  const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 700;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
  osc.connect(filter); filter.connect(g); g.connect(master);
  osc.start(t); osc.stop(t + 1.0);
}
