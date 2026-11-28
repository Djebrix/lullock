// Lullock — turning the ring. Drag anywhere in a circle around the mandala's
// centre to turn it, or hold an arrow key: left and right turn slowly, never
// fast. The turn speed is capped low on purpose — this puzzle is unhurried.
import { turnRing } from './puzzle.js';

export const DRAG_TURN_RATE = 1.0; // ring radians per radian of pointer sweep
export const KEY_TURN_RATE = 0.55; // radians per second while a key is held

export function attachInput(canvas, puzzle, onGesture) {
  let dragging = false;
  let lastAngle = 0;
  let keyDirection = 0; // -1 left, +1 right, 0 none

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.52;
    return Math.atan2(event.clientY - cy, event.clientX - cx);
  }

  function angleDelta(from, to) {
    let d = to - from;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
    onGesture();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const a = pointerAngle(event);
    const delta = angleDelta(lastAngle, a) * DRAG_TURN_RATE;
    // Cap each move so a wild flick can never spin the ring.
    const capped = Math.max(-0.12, Math.min(0.12, delta));
    turnRing(puzzle, capped);
    lastAngle = a;
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { keyDirection = -1; onGesture(); event.preventDefault(); }
    if (event.key === 'ArrowRight') { keyDirection = 1; onGesture(); event.preventDefault(); }
  });
  window.addEventListener('keyup', (event) => {
    if ((event.key === 'ArrowLeft' && keyDirection === -1) ||
        (event.key === 'ArrowRight' && keyDirection === 1)) keyDirection = 0;
  });

  // Called every frame: applies the held key's gentle turn.
  return function stepInput(dtSeconds) {
    if (keyDirection !== 0) turnRing(puzzle, keyDirection * KEY_TURN_RATE * dtSeconds);
  };
}
