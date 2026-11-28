// Lullock — the bedtime puzzle that dims you to sleep. One slow rotating
// puzzle: turn the moonlit ring gently, settle the eight drifting stars, and
// the night deepens and quiets as you go. When the last star is home, a short
// breathing cue closes the session. No score, no timer, no fail state.
import { createPuzzle, stepPuzzle, settledFraction } from './puzzle.js';
import { createDimmer, dimTargetFor, stepDimmer } from './dimming.js';
import { createSound, startSound, stepSound, settleChime } from './sound.js';
import { createBreathing, startBreathing, stepBreathing } from './breathing.js';
import { createRenderer, renderFrame } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');

function resizeCanvas() {
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * scale);
  canvas.height = Math.floor(window.innerHeight * scale);
}

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;

const state = {
  puzzle: createPuzzle(seed),
  dimmer: createDimmer(),
  sound: createSound(),
  breathing: createBreathing(),
};

const renderer = createRenderer(canvas, seed);
const stepInput = attachInput(canvas, state.puzzle, () => startSound(state.sound));
const isShot = applyShot(state, params);

// Headless-test hook: lets a smoke test read settled count, dim level and
// breathing state without touching the game. Not used by the game itself.
window.__lullock = state;

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let lastTime = performance.now();
let announced = '';

function announce(text) {
  if (text === announced) return;
  announced = text;
  status.textContent = text;
}

function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  stepInput(dt);
  const allSettled = stepPuzzle(state.puzzle, dt);
  if (state.puzzle.justSettled >= 0) {
    settleChime(state.sound, state.puzzle.justSettled);
  }
  if (allSettled && !state.breathing.active) {
    startBreathing(state.breathing);
    announce('All eight stars are home. Breathe in slowly…');
  }
  if (state.breathing.active) {
    stepBreathing(state.breathing, dt);
    if (state.breathing.done) announce('Good night. The stars are home.');
  }

  const target = dimTargetFor(settledFraction(state.puzzle));
  stepDimmer(state.dimmer, target, dt);
  stepSound(state.sound, settledFraction(state.puzzle), state.breathing.active, dt);

  renderFrame(renderer, state);
  requestAnimationFrame(frame);
}

// A frozen shot still renders one frame, so the screenshot is deterministic.
if (isShot) {
  renderFrame(renderer, state);
} else {
  requestAnimationFrame(frame);
}
