// Lullock — the soft tone. One low sine pad and one slow shimmer, both made
// with WebAudio oscillators: no audio files, no network. The volume follows the
// dimming, fading gently as the night deepens, never cutting out suddenly.
// Audio only starts on the player's first gesture (browser autoplay rule),
// and the breathing cue quiets it to a whisper.
export function createSound() {
  return {
    ctx: null,
    padGain: null,
    shimmerGain: null,
    started: false,
    volume: 0, // current master level, eased toward its target
    targetVolume: 0,
  };
}

const PAD_FREQUENCY = 110; // low A, soft as a hum
const SHIMMER_FREQUENCY = 220.5; // a fifth above, barely there
const START_VOLUME = 0.16;
const BREATH_VOLUME = 0.05;

function buildNodes(sound) {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  const pad = ctx.createOscillator();
  pad.type = 'sine';
  pad.frequency.value = PAD_FREQUENCY;
  const padGain = ctx.createGain();
  padGain.gain.value = 0.8;
  pad.connect(padGain);
  padGain.connect(master);
  pad.start();

  const shimmer = ctx.createOscillator();
  shimmer.type = 'triangle';
  shimmer.frequency.value = SHIMMER_FREQUENCY;
  const shimmerGain = ctx.createGain();
  shimmerGain.gain.value = 0.12;
  shimmer.connect(shimmerGain);
  shimmerGain.connect(master);
  shimmer.start();

  // A slow swell and fall, one cycle a minute, so the tone breathes with the game.
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = 1 / 60;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.15;
  lfo.connect(lfoGain);
  lfoGain.connect(padGain.gain);
  lfo.start();

  sound.ctx = ctx;
  sound.master = master;
  sound.started = true;
  sound.targetVolume = START_VOLUME;
}

// Call from the first pointer or key gesture. Safe to call repeatedly.
export function startSound(sound) {
  if (sound.started) {
    if (sound.ctx.state === 'suspended') sound.ctx.resume();
    return;
  }
  try {
    buildNodes(sound);
  } catch {
    // No audio device, or the browser refused: the game plays on silently.
    sound.started = false;
  }
}

// The tone quiets as the puzzle settles: `settledFraction` 0 keeps the opening
// volume, 1 fades it to a whisper. During the breathing cue it stays a whisper.
export function stepSound(sound, settledFraction, breathing, dtSeconds) {
  if (!sound.started || !sound.ctx) return;
  const settledTarget = START_VOLUME * (1 - settledFraction * 0.7);
  sound.targetVolume = breathing ? BREATH_VOLUME : settledTarget;
  const gap = sound.targetVolume - sound.volume;
  sound.volume += gap * (1 - Math.exp(-0.6 * dtSeconds));
  sound.master.gain.setTargetAtTime(sound.volume, sound.ctx.currentTime, 0.4);
}

// A soft chime when a star settles: one gentle sine note, quiet, fading fast.
export function settleChime(sound, index) {
  if (!sound.started || !sound.ctx) return;
  const notes = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
  const osc = sound.ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = notes[index % notes.length];
  const gain = sound.ctx.createGain();
  const now = sound.ctx.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.12, now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
  osc.connect(gain);
  gain.connect(sound.master);
  osc.start(now);
  osc.stop(now + 1.7);
}
