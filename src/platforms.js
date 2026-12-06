'use strict';
/* ═══ PLATFORM UPDATE (moving / elevator) ═════════════════════════════════ */
import { G } from './state.js';
import { dt } from './settings.js';
import { subsetOf } from './spatial.js';

const isMover = (pl) => pl.type === 'moving' || pl.type === 'elev';

export function updatePlats() {
  const d = dt();
  for (const pl of subsetOf(G.plats, isMover)) {
    if (pl.type === 'moving') { pl.x += pl.mvx * d; if (pl.x <= pl.sx || pl.x + pl.w >= pl.ex) pl.mvx *= -1; }
    else { pl.y += pl.evy * d; if (pl.y <= pl.sy || pl.y + pl.h >= pl.ey) pl.evy *= -1; }
  }
}
