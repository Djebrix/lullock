// Lullock — drawing the night. Everything on screen is drawn in code: a
// gradient dusk sky, a field of faint stars, a soft moon, and the mandala ring
// with its eight star pieces. The dim overlay deepens as pieces settle, and
// the breathing cue draws a slow circle over the resting puzzle.
import { skyColors } from './dimming.js';
import { breathProgress, breathLabel } from './breathing.js';
import { makeRng } from './rng.js';

const TAU = Math.PI * 2;

function drawFourStar(ctx, x, y, radius, hue, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = `hsla(${hue}, 55%, 82%, ${alpha})`;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(radius * 0.18, -radius * 0.18, radius, 0);
  ctx.quadraticCurveTo(radius * 0.18, radius * 0.18, 0, radius);
  ctx.quadraticCurveTo(-radius * 0.18, radius * 0.18, -radius, 0);
  ctx.quadraticCurveTo(-radius * 0.18, -radius * 0.18, 0, -radius);
  ctx.fill();
  ctx.restore();
}

function drawSky(ctx, w, h, dimLevel, stars) {
  const colors = skyColors(dimLevel);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, colors.top);
  grad.addColorStop(1, colors.bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  const dimFactor = 1 - dimLevel * 0.7;
  for (const s of stars) {
    ctx.fillStyle = `rgba(230, 235, 255, ${(0.25 + s.twinkle * 0.55) * dimFactor})`;
    ctx.beginPath();
    ctx.arc(s.x * w, s.y * h, s.r, 0, TAU);
    ctx.fill();
  }
}

function drawMoon(ctx, cx, cy, radius, dimLevel) {
  const glow = ctx.createRadialGradient(cx, cy, radius * 0.4, cx, cy, radius * 2.6);
  glow.addColorStop(0, `rgba(240, 232, 200, ${0.28 - dimLevel * 0.18})`);
  glow.addColorStop(1, 'rgba(240, 232, 200, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 2.6, 0, TAU);
  ctx.fill();
  ctx.fillStyle = `rgba(243, 236, 205, ${0.95 - dimLevel * 0.35})`;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.fill();
  // Two faint craters, drawn, not textured.
  ctx.fillStyle = `rgba(200, 190, 160, ${0.35 - dimLevel * 0.15})`;
  ctx.beginPath();
  ctx.arc(cx - radius * 0.3, cy - radius * 0.15, radius * 0.18, 0, TAU);
  ctx.arc(cx + radius * 0.25, cy + radius * 0.3, radius * 0.13, 0, TAU);
  ctx.fill();
}

function drawRing(ctx, cx, cy, ringRadius, ringAngle, puzzle, dimLevel) {
  // The mandala's thin circles and petals, turning with the player's ring.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ringAngle);
  const faint = 0.5 - dimLevel * 0.2;
  ctx.strokeStyle = `rgba(200, 205, 235, ${faint})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, ringRadius, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, ringRadius * 0.82, 0, TAU);
  ctx.stroke();
  // Eight soft petals between the circles, one per home slot.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * ringRadius * 0.82, Math.sin(a) * ringRadius * 0.82);
    ctx.quadraticCurveTo(
      Math.cos(a + 0.22) * ringRadius * 1.02, Math.sin(a + 0.22) * ringRadius * 1.02,
      Math.cos(a + 0.44) * ringRadius * 0.82, Math.sin(a + 0.44) * ringRadius * 0.82,
    );
    ctx.stroke();
  }
  ctx.restore();

  // The star pieces sit on the ring; settled ones glow softly at home.
  for (const p of puzzle.pieces) {
    const x = cx + Math.cos(p.angle) * ringRadius;
    const y = cy + Math.sin(p.angle) * ringRadius;
    const twinkle = 0.75 + Math.sin(p.twinkle) * 0.2;
    if (p.settled) {
      const halo = ctx.createRadialGradient(x, y, 2, x, y, 34);
      halo.addColorStop(0, `hsla(${p.hue}, 70%, 80%, 0.5)`);
      halo.addColorStop(1, 'hsla(0, 0%, 0%, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, 34, 0, TAU);
      ctx.fill();
    }
    drawFourStar(ctx, x, y, p.settled ? 15 : 12, p.hue, twinkle * (1 - dimLevel * 0.25));
    // A small home marker: a hollow dot at the slot, so the player can see
    // where each star belongs without any text or number.
    const hx = cx + Math.cos(p.home) * ringRadius;
    const hy = cy + Math.sin(p.home) * ringRadius;
    if (!p.settled) {
      ctx.strokeStyle = `rgba(220, 225, 245, ${0.35 - dimLevel * 0.1})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(hx, hy, 5, 0, TAU);
      ctx.stroke();
    }
  }
}

function drawHint(ctx, w, h, dimLevel, settledCount, total) {
  const alpha = Math.max(0, 0.85 - dimLevel);
  ctx.fillStyle = `rgba(225, 230, 245, ${alpha})`;
  ctx.font = '300 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Lullock', w / 2, h * 0.1);
  ctx.font = 'italic 300 16px Georgia, serif';
  ctx.fillStyle = `rgba(210, 216, 240, ${alpha * 0.85})`;
  if (settledCount === 0) {
    ctx.fillText('turn the ring gently — guide each star home', w / 2, h * 0.1 + 30);
    ctx.fillText('drag, or ← → keys · no hurry', w / 2, h * 0.1 + 54);
  } else if (settledCount < total) {
    ctx.fillText(`${settledCount} of ${total} stars home — the night deepens`, w / 2, h * 0.1 + 30);
  }
}

function drawBreathing(ctx, w, h, breathing, dimLevel) {
  const cx = w / 2;
  const cy = h * 0.52;
  const maxR = Math.min(w, h) * 0.2;
  const progress = breathProgress(breathing);
  const radius = maxR * (0.35 + 0.65 * progress);
  const glow = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.6);
  glow.addColorStop(0, `rgba(190, 205, 240, ${0.22 + progress * 0.1})`);
  glow.addColorStop(1, 'rgba(190, 205, 240, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220, 228, 250, 0.85)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = 'rgba(228, 233, 248, 0.95)';
  ctx.font = '300 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(breathLabel(breathing), cx, cy + maxR + 52);
  if (breathing.breath > 0 && !breathing.done) {
    ctx.font = 'italic 300 15px Georgia, serif';
    ctx.fillStyle = 'rgba(205, 212, 238, 0.7)';
    ctx.fillText(`breath ${breathing.breath + 1} of 3`, cx, cy + maxR + 78);
  }
}

function drawGoodNight(ctx, w, h) {
  ctx.fillStyle = 'rgba(232, 236, 250, 0.95)';
  ctx.font = '300 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('good night', w / 2, h * 0.5);
  ctx.font = 'italic 300 17px Georgia, serif';
  ctx.fillStyle = 'rgba(205, 212, 238, 0.8)';
  ctx.fillText('the stars are home · sleep well', w / 2, h * 0.5 + 34);
}

export function createRenderer(canvas, seed) {
  const rng = makeRng(seed * 7919 + 13);
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({ x: rng(), y: rng() * 0.85, r: 0.6 + rng() * 1.4, twinkle: rng() });
  }
  return { canvas, ctx: canvas.getContext('2d'), stars };
}

export function renderFrame(renderer, state) {
  const { canvas, ctx, stars } = renderer;
  const w = canvas.width;
  const h = canvas.height;
  const { puzzle, dimmer, breathing } = state;
  const dimLevel = dimmer.level;

  drawSky(ctx, w, h, dimLevel, stars);
  drawMoon(ctx, w * 0.5, h * 0.42, Math.min(w, h) * 0.055, dimLevel);
  drawRing(ctx, w * 0.5, h * 0.52, Math.min(w, h) * 0.3, puzzle.ringAngle, puzzle, dimLevel);

  if (breathing.active) {
    if (breathing.done) drawGoodNight(ctx, w, h);
    else drawBreathing(ctx, w, h, breathing, dimLevel);
  } else {
    drawHint(ctx, w, h, dimLevel, puzzle.settledCount, puzzle.pieces.length);
  }

  // The dim itself: a night veil over everything, deepening as stars settle.
  if (dimLevel > 0.001) {
    ctx.fillStyle = `rgba(6, 8, 20, ${dimLevel})`;
    ctx.fillRect(0, 0, w, h);
  }
}
