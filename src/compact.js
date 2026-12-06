'use strict';
/** Removes dead entries (life <= 0) in place: O(n), no per-step allocation. */
export function compactAlive(list) {
  let n = 0;
  for (let i = 0; i < list.length; i++) if (list[i].life > 0) list[n++] = list[i];
  list.length = n;
}
