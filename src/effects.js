'use strict';
/* ═══ PARTICLE / FLOATING-TEXT EFFECTS ════════════════════════════════════ */
import { G } from './state.js';
import { compactAlive } from './compact.js';

export const MAX_PARTICLES = 400, MAX_FLOATS = 40;

export function boom(x, y, c, n = 8) {
  n = Math.min(n, MAX_PARTICLES - G.particles.length);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 4;
    G.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, life: 40 + Math.random() * 20 | 0, maxLife: 60, r: 3 + Math.random() * 4, c });
  }
}

export function addF(x, y, t, c = '#fff') {
  if (G.floats.length >= MAX_FLOATS) G.floats.shift();
  G.floats.push({ x, y, t, c, life: 80, vy: -.8 });
}

export function updateEffects(d) {
  const drag = Math.pow(.96, d);
  for (const p of G.particles) { p.x += p.vx * d; p.y += p.vy * d; p.vy += .2 * d; p.vx *= drag; p.life -= d; }
  compactAlive(G.particles);
  for (const t of G.floats) { t.y += t.vy * d; t.life -= d; }
  compactAlive(G.floats);
}
