'use strict';
/* ═══ MAIN ENTRY POINT ═════════════════════════════════════════════════
 * Wires modules together: boot sequence, fixed-step loop, debug/test hook.
 */
import { G, P } from './state.js';
import { buildLevel, restartLevel, startFresh, update } from './game.js';
import { createStepper } from './loop.js';
import { K, initInput, anyMoveOrJumpPressed } from './input.js';
import { initUI } from './ui.js';
import { cv } from './render/canvas.js';
import { renderFrame } from './render/scene.js';

const advance = createStepper(() => update(K, anyMoveOrJumpPressed()));

function loop(now) {
  if (advance(now) > 0) renderFrame(); // nothing changed between ticks on high-refresh screens
  requestAnimationFrame(loop);
}

/* ═══ DEBUG / TEST HOOK ════════════════════════════════════════════════
 * Surface for the jsdom smoke test only. Installed solely when the harness
 * sets window.__ENABLE_GAME_DEBUG__ before the script runs, so a normal
 * player's page exposes no game internals.
 */
function installDebugHook() {
  if (typeof window === 'undefined' || window.__ENABLE_GAME_DEBUG__ !== true) return;
  window.__GAME__ = {
    get state() { return G.state; }, set state(v) { G.state = v; },
    get lvl() { return G.lvl; }, set lvl(v) { G.lvl = v; },
    get score() { return G.score; }, set score(v) { G.score = v; },
    get deaths() { return G.deaths; }, set deaths(v) { G.deaths = v; },
    get coyoteT() { return G.coyoteT; }, set coyoteT(v) { G.coyoteT = v; },
    get storyT() { return G.storyT; },
    get deadT() { return G.deadT; }, set deadT(v) { G.deadT = v; },
    get P() { return P; },
    get K() { return K; },
    restartLevel, startFresh,
  };
}

/* ═══ BOOT ══════════════════════════════════════════════════════════════ */
export function boot() {
  installDebugHook();
  initUI();
  initInput({ restartLevel, startFresh });
  buildLevel();
  requestAnimationFrame(loop);
}

if (typeof window !== 'undefined' && cv) {
  boot();
}
