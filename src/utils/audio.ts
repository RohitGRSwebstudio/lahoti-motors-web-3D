// Procedural Web Audio API synthesizer for engine ignition, gentle idle purr, luxury chime, and gear click.

let sharedCtx: AudioContext | null = null;
let idleGain: GainNode | null = null;
let idleOscA: OscillatorNode | null = null;
let idleOscB: OscillatorNode | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function stopEngineSound() {
  if (idleGain && sharedCtx) {
    const now = sharedCtx.currentTime;
    idleGain.gain.cancelScheduledValues(now);
    idleGain.gain.setTargetAtTime(0.0001, now, 0.14);
  }
  setTimeout(() => {
    try {
      idleOscA?.stop();
      idleOscB?.stop();
    } catch {
      // already stopped
    }
    idleOscA = null;
    idleOscB = null;
    idleGain = null;
  }, 450);
}

export function playEngineStartSound(cylinders = 4) {
  const ctx = getAudioContext();
  if (!ctx) return;

  stopEngineSound();

  const now = ctx.currentTime;

  // 1. Luxury welcome chime (soft dual harmonic)
  const chimeOsc = ctx.createOscillator();
  const chimeGain = ctx.createGain();
  chimeOsc.type = 'sine';
  chimeOsc.frequency.setValueAtTime(523.25, now); // C5
  chimeOsc.frequency.exponentialRampToValueAtTime(659.25, now + 0.18); // E5
  chimeGain.gain.setValueAtTime(0.001, now);
  chimeGain.gain.linearRampToValueAtTime(0.045, now + 0.04);
  chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
  chimeOsc.connect(chimeGain);
  chimeGain.connect(ctx.destination);
  chimeOsc.start(now);
  chimeOsc.stop(now + 0.7);

  // 2. Filtered engine crank -> rev -> idle purr
  const baseHz = cylinders === 3 ? 44 : 52;
  const oscA = ctx.createOscillator();
  const oscB = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  oscA.type = 'sawtooth';
  oscB.type = 'triangle';

  oscA.frequency.setValueAtTime(baseHz * 0.55, now + 0.08);
  oscA.frequency.linearRampToValueAtTime(baseHz * 2.1, now + 0.58);
  oscA.frequency.exponentialRampToValueAtTime(baseHz * 1.05, now + 1.45);

  oscB.frequency.setValueAtTime(baseHz * 1.1, now + 0.08);
  oscB.frequency.linearRampToValueAtTime(baseHz * 4.2, now + 0.58);
  oscB.frequency.exponentialRampToValueAtTime(baseHz * 2.1, now + 1.45);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(220, now + 0.08);
  filter.frequency.linearRampToValueAtTime(620, now + 0.55);
  filter.frequency.exponentialRampToValueAtTime(210, now + 1.45);
  filter.Q.value = 3.2;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.085, now + 0.25);
  gain.gain.exponentialRampToValueAtTime(0.032, now + 1.45);

  oscA.connect(filter);
  oscB.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  oscA.start(now + 0.06);
  oscB.start(now + 0.06);

  idleOscA = oscA;
  idleOscB = oscB;
  idleGain = gain;
}

export function playGearShiftClick() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(280, now);
  osc.frequency.exponentialRampToValueAtTime(110, now + 0.045);
  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}
