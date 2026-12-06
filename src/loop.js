'use strict';
/* ═══ FIXED-TIMESTEP CLOCK ══════════════════════════════════════════════
 * The simulation is tuned for 60 steps per second. Driving it straight from
 * requestAnimationFrame ran the game 2.4x too fast on 144Hz screens and in
 * slow motion on slow devices, so elapsed time is converted into steps here.
 */
export const STEP_MS = 1000 / 60;
export const MAX_STEPS = 5; // after a stall (hidden tab) drop time instead of spiralling

export function createStepper(update) {
  let last = null, acc = 0;
  return function advance(now) {
    acc += last === null ? STEP_MS : now - last;
    last = now;
    // 1ms tolerance keeps ~60Hz displays at exactly one step per frame despite jitter
    let steps = Math.max(0, Math.floor((acc + 1) / STEP_MS));
    if (steps > MAX_STEPS) { steps = MAX_STEPS; acc = 0; } else acc -= steps * STEP_MS;
    for (let i = 0; i < steps; i++) update();
    return steps;
  };
}
