// Lullock — the closing breathing cue. Once the last star settles, the puzzle
// rests and a slow pacer takes over: breathe in for 4 seconds as the circle
// grows, breathe out for 6 as it shrinks, three breaths, then a quiet
// "good night". Nothing to win, nothing to lose: the session simply ends.
export const INHALE_SECONDS = 4;
export const EXHALE_SECONDS = 6;
export const BREATH_COUNT = 3;

export function createBreathing() {
  return {
    active: false,
    breath: 0, // which breath we are on, 0-based
    phase: 'inhale', // 'inhale' | 'exhale'
    phaseTime: 0, // seconds into the current phase
    done: false,
  };
}

export function startBreathing(breathing) {
  breathing.active = true;
  breathing.breath = 0;
  breathing.phase = 'inhale';
  breathing.phaseTime = 0;
  breathing.done = false;
}

// Advance one frame. Returns true the moment the third exhale finishes.
export function stepBreathing(breathing, dtSeconds) {
  if (!breathing.active || breathing.done) return breathing.done;
  breathing.phaseTime += dtSeconds;
  const phaseLength = breathing.phase === 'inhale' ? INHALE_SECONDS : EXHALE_SECONDS;
  if (breathing.phaseTime >= phaseLength) {
    breathing.phaseTime = 0;
    if (breathing.phase === 'inhale') {
      breathing.phase = 'exhale';
    } else {
      breathing.breath++;
      if (breathing.breath >= BREATH_COUNT) {
        breathing.done = true;
        return true;
      }
      breathing.phase = 'inhale';
    }
  }
  return false;
}

// 0 at the start of an inhale, 1 at its fullest; reversed on the exhale.
// Eased so the circle never jumps: it swells and shrinks like a slow breath.
export function breathProgress(breathing) {
  const length = breathing.phase === 'inhale' ? INHALE_SECONDS : EXHALE_SECONDS;
  const raw = Math.min(breathing.phaseTime / length, 1);
  const eased = raw * raw * (3 - 2 * raw); // smoothstep
  return breathing.phase === 'inhale' ? eased : 1 - eased;
}

export function breathLabel(breathing) {
  if (breathing.done) return 'good night';
  return breathing.phase === 'inhale' ? 'breathe in…' : 'breathe out…';
}
