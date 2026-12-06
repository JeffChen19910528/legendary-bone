'use strict';
/* ═══ SCENE: draws one frame, skipping everything outside the view ══════ */
import { ctx } from './canvas.js';
import { G, P, W, H } from '../state.js';
import { indexFor } from '../spatial.js';
import { isInView, VIEW_PAD } from './utils.js';
import { drawBG } from './background.js';
import { drawPlat } from './platforms.js';
import { drawSpike, drawSign, drawCoin, drawGoal, drawProjs, drawParticles, drawFloats } from './world.js';
import { drawPlayer, drawCharSelect } from './characters.js';
import { drawHedgehog, drawFrog, drawBee, drawSnail, drawTurtle, drawFox, drawBat, drawSnake, drawSpider, drawDemon, drawRobot } from './enemies.js';
import { drawHUDLocalized, drawDeadScreen, drawLevelClear, drawStoryScreen, drawWinScreen, drawTitle } from './screens.js';

const ENEMY_DRAWERS = {
  walker: drawHedgehog, frog: drawFrog, bee: drawBee, snail: drawSnail, turtle: drawTurtle,
  fox: drawFox, bat: drawBat, snake: drawSnake, spider: drawSpider, demon: drawDemon, robot: drawRobot,
};

function drawVisible(items, draw) {
  for (const id of indexFor(items).query(G.cam.x - VIEW_PAD, G.cam.x + W + VIEW_PAD)) draw(items[id]);
}

function drawWorld() {
  drawBG();
  drawVisible(G.plats, drawPlat);
  drawVisible(G.spikes, drawSpike);
  drawVisible(G.signs, drawSign);
  drawVisible(G.coins, drawCoin);
  for (const e of G.enemies) {
    if (!e.alive || !isInView(e.x, e.w)) continue;
    const draw = ENEMY_DRAWERS[e.type]; if (draw) draw(e);
  }
  drawProjs(); drawGoal(); drawParticles();
  if (G.state === 'dead') drawPlayer(P.x, P.y, P.facing, 0, true, .75); else drawPlayer(P.x, P.y, P.facing, P.frame, false);
  drawFloats(); drawHUDLocalized();
  if (G.state === 'dead') drawDeadScreen();
  if (G.state === 'levelClear') drawLevelClear();
  if (G.state === 'win') drawWinScreen();
}

export function renderFrame() {
  ctx.clearRect(0, 0, W, H);
  if (G.state === 'title') drawTitle();
  else if (G.state === 'charSelect') drawCharSelect();
  else if (G.state === 'story') { drawBG(); drawStoryScreen(); }
  else drawWorld();
}
