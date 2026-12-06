'use strict';
/* ═══ SNOWFLAKE SIMULATION (level 3 background) ═════════════════════════ */
import { G, W, H, snowflakes } from './state.js';

export function updateSnow() {
  if (G.lvl !== 2) return;
  const t = Date.now() / 800;
  for (const sf of snowflakes) {
    sf.y += sf.s + G.cam.y * .001; sf.x += Math.sin(t + sf.r) * .3;
    if (sf.y > H + 10) sf.y = -10;
    if (sf.x > W + 10) sf.x = -10;
    if (sf.x < -10) sf.x = W + 10;
  }
}
