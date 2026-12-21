// Synthesised WebAudio for GRAVITY ARCHIVE: no audio files, no network.
// Clicks have weight, dials ratchet, locks land like furniture, and the room
// turning is a slow wooden groan under a low bell.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain = 0.12, freq = 900, delay = 0) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export function playCue(name, muted) {
  if (muted) return;
  ensureAudio();
  if (!ctx) return;
  switch (name) {
    case 'click': noise(0.05, 0.1, 1600); tone(320, 0.06, 'triangle', 0.08); break;
    case 'beep': tone(880, 0.09, 'square', 0.06); break;
    case 'deny': tone(160, 0.22, 'sawtooth', 0.1, 110); break;
    case 'pickup': tone(660, 0.12, 'triangle', 0.14); tone(990, 0.16, 'triangle', 0.12, null, 0.07); break;
    case 'dial': noise(0.07, 0.16, 700); tone(210, 0.08, 'square', 0.06, 170); break;
    case 'near': tone(1174, 0.18, 'sine', 0.1); break;
    case 'hint': tone(523, 0.2, 'sine', 0.09); tone(784, 0.26, 'sine', 0.08, null, 0.1); break;
    case 'turn':
      // The room turns: wood groan, dust, then the lock lands.
      tone(82, 0.9, 'sawtooth', 0.07, 55);
      noise(0.8, 0.05, 300);
      tone(196, 0.7, 'sine', 0.14, null, 0.25);
      tone(392, 0.5, 'sine', 0.08, null, 0.32);
      noise(0.12, 0.2, 500, 0.55);
      tone(98, 0.4, 'triangle', 0.2, 70, 0.55);
      break;
    case 'win':
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 'triangle', 0.14, null, i * 0.13));
      noise(0.6, 0.04, 2400, 0.2);
      break;
    default: break;
  }
}
