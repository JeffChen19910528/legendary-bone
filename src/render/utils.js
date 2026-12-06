'use strict';
/* ═══ RENDER UTILITIES: rounded-rect, world→screen coords ════════════════ */
import { ctx } from './canvas.js';
import { G, W } from '../state.js';

export const VIEW_PAD = 160; // covers sprites, speech bubbles and labels that overhang their hitbox
export const isInView = (x, w = 0) => x + w >= G.cam.x - VIEW_PAD && x <= G.cam.x + W + VIEW_PAD;

export function rr(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}

export const wx = (x) => x - G.cam.x;
export const wy = (y) => y - G.cam.y;
