'use strict';
/* ═══ GAME: level control + one fixed simulation step (no DOM) ═════════ */
import { G, P } from './state.js';
import { dt, gameSpeedMul } from './settings.js';
import { sfx } from './audio.js';
import { buildLevel as buildLevelData } from './levels/index.js';
import { resetP, physicsStep } from './physics.js';
import { updateEnemies } from './enemies.js';
import { updateProjs } from './projectiles.js';
import { updatePlats } from './platforms.js';
import { updateEffects } from './effects.js';
import { updateSnow } from './snow.js';
import { updateCam } from './camera.js';

export function buildLevel() {
  G.projs = []; G.particles = []; G.floats = []; G.rockT = 0; G.onMoving = null;
  const data = buildLevelData(G.lvl);
  G.plats = data.plats;
  G.spikes = data.spikes;
  G.enemies = data.enemies;
  G.coins = data.coins;
  G.signs = data.signs;
  G.goal = data.goal;
}

function enterLevel() { buildLevel(); resetP(); G.cam.x = 0; G.cam.y = 0; }

export function restartLevel() {
  enterLevel(); G.state = 'play'; G.deadT = 0;
}

export function startFresh() {
  sfx('start');
  G.lvl = 0; G.deaths = 0; G.score = 0; G.selectedChar = 0;
  enterLevel(); G.state = 'charSelect';
}

function stepWorld(K) {
  const d = dt();
  if (G.state === 'play') { physicsStep(K); updateEnemies(); updateProjs(); updatePlats(); updateCam(); }
  else if (G.state === 'dead') {
    P.deadVy += .4 * d; P.y += P.deadVy * d; G.deadT -= d; updateCam();
    if (G.deadT <= 0) restartLevel();
  } else if (G.state === 'levelClear') {
    G.clrT += d; updateCam();
    if (G.clrT > 220) { G.lvl++; enterLevel(); G.state = 'story'; G.storyT = 0; G.clrT = 0; }
  } else if (G.state === 'win') { G.clrT += d; }
  updateEffects(d);
}

/** Advances the game by one 1/60s tick. `startPressed` is only read on the title screen. */
export function update(K, startPressed = false) {
  if (G.state === 'title') { G.titleT += gameSpeedMul; if (startPressed) startFresh(); return; }
  if (G.state === 'charSelect') return;
  if (G.state === 'story') G.storyT += gameSpeedMul;
  else stepWorld(K);
  updateSnow();
}
