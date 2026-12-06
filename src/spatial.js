'use strict';
/* ═══ SPATIAL INDEX: 1-D uniform grid over the x axis ═══════════════════
 * Levels are long horizontal strips, so bucketing by x is enough. Items must
 * stay inside the span they were indexed with (moving platforms are indexed
 * over their whole travel range). A query costs O(1) after the first time a
 * given cell range is asked for, instead of scanning the whole level.
 */
export const CELL = 128;
const MOVE_PAD = 32;

export function spanX(o) {
  if (o.type === 'moving') return [Math.min(o.x, o.sx) - MOVE_PAD, Math.max(o.x + o.w, o.ex) + MOVE_PAD];
  return [o.x, o.x + (o.w || 0)];
}

export function createIndex(items) {
  const cells = new Map(), memo = new Map();
  items.forEach((o, id) => {
    const [a, b] = spanX(o);
    for (let c = Math.floor(a / CELL); c <= Math.floor(b / CELL); c++) {
      let list = cells.get(c);
      if (!list) cells.set(c, list = []);
      list.push(id);
    }
  });
  /** Ids of items that may overlap [x0, x1], ascending (= original level order). */
  function query(x0, x1) {
    const c0 = Math.floor(x0 / CELL), c1 = Math.floor(x1 / CELL), key = c0 * 4096 + (c1 - c0);
    let ids = memo.get(key);
    if (!ids) {
      const set = new Set();
      for (let c = c0; c <= c1; c++) for (const id of cells.get(c) || []) set.add(id);
      memo.set(key, ids = [...set].sort((p, q) => p - q));
    }
    return ids;
  }
  return { items, query };
}

const indexes = new WeakMap();
/** Lazily built, cached per level array — a new level means new arrays. */
export function indexFor(items) {
  let index = indexes.get(items);
  if (!index) indexes.set(items, index = createIndex(items));
  return index;
}

/**
 * Calls fn(item) for every item near `body`, in level order. Re-queries if fn
 * moves the body far (collision snapping). Returns true if fn returned true.
 */
export function forEachNear(items, body, fn, margin = CELL) {
  const index = indexFor(items);
  let at = body.x, ids = index.query(at - margin, at + body.w + margin);
  for (let k = 0; k < ids.length; k++) {
    const id = ids[k];
    if (fn(items[id]) === true) return true;
    if (Math.abs(body.x - at) >= margin) {
      at = body.x; ids = index.query(at - margin, at + body.w + margin);
      k = -1;
      while (k + 1 < ids.length && ids[k + 1] <= id) k++;
    }
  }
  return false;
}

const subsets = new WeakMap();
/** Cached filtered view of a level array (e.g. only the platforms that move). */
export function subsetOf(items, pred) {
  let byPred = subsets.get(items);
  if (!byPred) subsets.set(items, byPred = new Map());
  let list = byPred.get(pred);
  if (!list) byPred.set(pred, list = items.filter(pred));
  return list;
}
