// Lullock — the rotating mandala puzzle. Eight star pieces drift slowly around
// a moonlit ring. The player turns the ring gently (drag, or arrow keys); a piece
// settles when it drifts close to its home slot, locks there with a soft glow,
// and stays put while the ring keeps turning under the pieces still adrift.
// No score, no timer, no fail state: settling is the whole game.
import { makeRng, pickInRange } from './rng.js';

export const PIECE_COUNT = 8;
export const SETTLE_TOLERANCE = 0.11; // radians either side of home
export const DRIFT_MAX = 0.022; // radians per second, barely moving
// A star only settles while the ring is turning gently (or resting): a fast
// sweep carries pieces past home without settling them, so the session stays
// unhurried and a calm turn is what brings the stars home.
export const SETTLE_MAX_RING_SPEED = 0.7; // radians per second

// Soft, low-contrast hues for the eight stars, one per piece.
export const PIECE_HUES = [42, 190, 150, 280, 20, 210, 320, 95];

function wrapAngle(a) {
  const twoPi = Math.PI * 2;
  let v = a % twoPi;
  if (v < 0) v += twoPi;
  return v;
}

function angleDistance(a, b) {
  const d = Math.abs(wrapAngle(a) - wrapAngle(b));
  return Math.min(d, Math.PI * 2 - d);
}

export function createPuzzle(seed) {
  const rng = makeRng(seed);
  const pieces = [];
  for (let i = 0; i < PIECE_COUNT; i++) {
    const home = (i / PIECE_COUNT) * Math.PI * 2;
    // Start each piece well away from home, in a seeded direction.
    const away = pickInRange(rng, 0.9, 2.4) * (rng() < 0.5 ? -1 : 1);
    pieces.push({
      home,
      angle: wrapAngle(home + away),
      drift: pickInRange(rng, -DRIFT_MAX, DRIFT_MAX),
      settled: false,
      hue: PIECE_HUES[i],
      twinkle: rng() * Math.PI * 2,
    });
  }
  return {
    pieces,
    ringAngle: 0, // the player's turn, applied to unsettled pieces only
    prevRingAngle: 0, // ring angle at the last step, for measuring turn speed
    ringVelocity: 0, // smoothed radians per second, signed
    settledCount: 0,
    justSettled: -1, // index of the piece that settled on the last step, or -1
  };
}

// Turn the ring by `delta` radians. Settled pieces stay locked at home;
// unsettled pieces ride the ring and keep their own slow drift.
export function turnRing(puzzle, delta) {
  puzzle.ringAngle = wrapAngle(puzzle.ringAngle + delta);
  for (const p of puzzle.pieces) {
    if (!p.settled) p.angle = wrapAngle(p.angle + delta);
  }
}

// Advance one frame. Returns true when the last piece has just settled.
export function stepPuzzle(puzzle, dtSeconds) {
  puzzle.justSettled = -1;
  // Measure how fast the ring is turning this frame; a star only settles
  // while the turn is gentle, never mid-sweep.
  let delta = puzzle.ringAngle - puzzle.prevRingAngle;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  puzzle.prevRingAngle = puzzle.ringAngle;
  const instant = dtSeconds > 0 ? delta / dtSeconds : 0;
  puzzle.ringVelocity += (instant - puzzle.ringVelocity) * 0.5;
  const gentle = Math.abs(puzzle.ringVelocity) <= SETTLE_MAX_RING_SPEED;
  for (let i = 0; i < puzzle.pieces.length; i++) {
    const p = puzzle.pieces[i];
    if (p.settled) continue;
    p.angle = wrapAngle(p.angle + p.drift * dtSeconds);
    p.twinkle += dtSeconds * 0.8;
    if (gentle && angleDistance(p.angle, p.home) <= SETTLE_TOLERANCE) {
      p.settled = true;
      p.angle = p.home;
      puzzle.settledCount++;
      puzzle.justSettled = i;
    }
  }
  return puzzle.settledCount === PIECE_COUNT;
}

export function settledFraction(puzzle) {
  return puzzle.settledCount / PIECE_COUNT;
}

// Deterministic presets for screenshots: put `count` pieces home, the rest adrift.
export function presetSettled(puzzle, count) {
  for (let i = 0; i < puzzle.pieces.length; i++) {
    const p = puzzle.pieces[i];
    if (i < count) {
      p.settled = true;
      p.angle = p.home;
    } else {
      p.settled = false;
      p.angle = wrapAngle(p.home + 0.9 + i * 0.35);
    }
  }
  puzzle.settledCount = count;
}
