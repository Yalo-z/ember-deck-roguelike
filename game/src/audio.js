// Tiny synthesized sound effects with WebAudio: no audio files needed.
// Everything is guarded so the game still runs where audio is blocked.

let ctx = null;

function ensure() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type = "sine", gain = 0.06, slide = 0) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  click: () => tone(620, 0.07, "triangle", 0.04),
  card: () => { tone(340, 0.1, "triangle", 0.05, 220); },
  hit: () => tone(150, 0.16, "sawtooth", 0.07, -80),
  block: () => tone(240, 0.12, "square", 0.035),
  hurt: () => tone(110, 0.22, "sawtooth", 0.08, -50),
  win: () => { tone(523, 0.16, "triangle", 0.06); setTimeout(() => tone(659, 0.16, "triangle", 0.06), 120); setTimeout(() => tone(784, 0.3, "triangle", 0.07), 240); },
  lose: () => tone(220, 0.7, "sine", 0.08, -140),
  coin: () => tone(990, 0.12, "square", 0.03, 330),
};
