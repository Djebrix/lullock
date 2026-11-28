// Lullock — the slow dim. As star pieces settle, the night deepens in small,
// smooth steps: never a sudden jump in light. The dim level eases toward its
// target so the scene darkens like a room's lamp being turned down by hand.
export const DIM_MAX = 0.62; // how dark the overlay gets when all stars settle
export const DIM_EASE = 0.25; // per second, fraction of the remaining gap closed

export function createDimmer() {
  return { level: 0, target: 0 };
}

// Target darkness from how much of the puzzle is settled: 0 at the bright
// opening, DIM_MAX when the last star is home.
export function dimTargetFor(settledFraction) {
  return settledFraction * DIM_MAX;
}

export function stepDimmer(dimmer, target, dtSeconds) {
  dimmer.target = target;
  const gap = target - dimmer.level;
  // Ease exponentially toward the target; a frame never moves more than a whisper.
  dimmer.level += gap * (1 - Math.exp(-DIM_EASE * dtSeconds * 4));
  if (Math.abs(dimmer.level - target) < 0.0005) dimmer.level = target;
  return dimmer.level;
}

// Palette that deepens with the dim: the sky's top and bottom colours lerp
// from dusk blue toward near-night as the level rises.
export function skyColors(dimLevel) {
  const t = dimLevel / DIM_MAX;
  const lerp = (a, b) => Math.round(a + (b - a) * t);
  return {
    top: `rgb(${lerp(38, 10)}, ${lerp(48, 14)}, ${lerp(84, 30)})`,
    bottom: `rgb(${lerp(88, 26)}, ${lerp(84, 30)}, ${lerp(120, 52)})`,
  };
}
