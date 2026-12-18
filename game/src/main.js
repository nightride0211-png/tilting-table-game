// main.js — boot, canvas scaling, the frame loop, deterministic ?shot=
// states for screenshots, and the window.__game handle the playtest drives.

import { newDuel, setupShot } from './duel.js';
import { drawDuel, H, W } from './render-table.js';
import { drawCodex, drawGallery, drawResults, drawTitle } from './render-screens.js';
import { attachInput } from './input.js';
import * as duel from './duel.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);
const seed = Number(params.get('seed') || 20261218);

let S = newDuel(seed);
if (shot >= 1 && shot <= 4) {
  setupShot(S, shot);
  S.time = 1.2; // settled animations for a deterministic still
}

const hooks = {
  restart() {
    const fresh = newDuel(seed + Math.floor(Math.random() * 100000));
    fresh.screen = 'duel';
    fresh.message = 'A new duel. The table tilts again.';
    S = fresh;
    window.__game.S = S;
  },
};

attachInput(canvas, () => S, hooks);

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = W;
  canvas.height = H;
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
let announced = '';

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!S.paused && !shot) {
    S.time += dt;
    if (S.rotateAnim > 0) S.rotateAnim = Math.max(0, S.rotateAnim - dt * 1.6);
    S.popups = S.popups.filter((p) => S.time - p.born < p.life);
    S.particles = S.particles.filter((p) => S.time - p.born < p.life);
  }
  ctx.clearRect(0, 0, W, H);
  if (S.screen === 'title') drawTitle(ctx, S, drawDuel);
  else if (S.screen === 'codex') drawCodex(ctx, S);
  else if (S.screen === 'gallery') drawGallery(ctx, S);
  else if (S.screen === 'results') drawResults(ctx, S);
  else drawDuel(ctx, S);

  const line = `${S.screen}: Wren ${S.lifeP} life, Vesper ${S.lifeO} life, ` +
    `${S.trump} trump, vault shuts in ${S.vaultHands} hands. ${S.intent || ''}`;
  if (line !== announced) {
    announced = line;
    status.textContent = line;
  }
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Playtest / screenshot handle: live state plus the duel verbs.
window.__game = {
  get S() { return S; },
  set S(v) { S = v; },
  ...duel,
  restart: hooks.restart,
};
