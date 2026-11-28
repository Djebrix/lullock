// Lullock — deterministic screenshot states. ?shot=start|play|end&seed=N jumps
// the game to a fixed tableau so the screenshots are repeatable:
//   start — bright opening, no star settled yet
//   play  — mid-session, five stars home, the scene dimmed halfway
//   end   — the closing breathing cue, mid-inhale of the first breath
import { presetSettled } from './puzzle.js';
import { dimTargetFor } from './dimming.js';
import { startBreathing } from './breathing.js';

export function applyShot(state, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const { puzzle, dimmer, breathing } = state;
  if (shot === 'start') {
    presetSettled(puzzle, 0);
    dimmer.level = 0;
    dimmer.target = 0;
    return true;
  }
  if (shot === 'play') {
    presetSettled(puzzle, 5);
    puzzle.ringAngle = 0.5;
    dimmer.level = dimTargetFor(5 / 8);
    dimmer.target = dimmer.level;
    return true;
  }
  if (shot === 'end') {
    presetSettled(puzzle, 8);
    dimmer.level = dimTargetFor(1);
    dimmer.target = dimmer.level;
    startBreathing(breathing);
    breathing.phase = 'inhale';
    breathing.phaseTime = 2; // halfway through the first inhale
    return true;
  }
  return false;
}
