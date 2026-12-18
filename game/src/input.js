// input.js — mouse and keyboard. Clicks land on the regions the renderers
// registered; keys mirror every button. Selection model: click a hand card,
// then a slot; click your monster, then a target.

import {
  attackWith, cancelRotate, confirmRotate, endTurn, peekTool, playCharmFromHand,
  previewRotate, setTrapFromHand, summonFromHand, waxTool,
} from './duel.js';

export function handleAction(S, action, data, hooks) {
  switch (action) {
    case 'startDuel':
      S.screen = 'duel';
      S.message = 'Summon a monster, set a trap, or turn the table.';
      break;
    case 'openCodex':
      S.returnTo = S.screen === 'title' ? 'title' : 'duel';
      S.screen = 'codex';
      break;
    case 'openGallery':
      S.returnTo = S.screen === 'title' ? 'title' : 'duel';
      S.screen = 'gallery';
      break;
    case 'closeScreen':
      S.screen = S.returnTo || 'duel';
      break;
    case 'restart':
      hooks.restart();
      break;
    case 'resume':
      S.paused = false;
      break;
    case 'previewRotate':
      if (!previewRotate(S)) S.message = 'No candles left to burn.';
      break;
    case 'confirmRotate':
      confirmRotate(S);
      S.message = '';
      break;
    case 'cancelRotate':
      cancelRotate(S);
      break;
    case 'peek':
      if (!peekTool(S)) S.message = 'Peeking costs a candle — none left.';
      break;
    case 'wax':
      if (!waxTool(S)) S.message = 'Melting wax costs a candle — none left.';
      break;
    case 'endTurn':
      endTurn(S);
      break;
    case 'handCard':
      clickHandCard(S, data.index);
      break;
    case 'fieldSlot':
      clickFieldSlot(S, data.slot);
      break;
    case 'trapSlot':
      clickTrapSlot(S, data.slot);
      break;
    case 'oppSlot':
      clickOpponentSlot(S, data.slot);
      break;
    case 'vesperPlate':
      if (S.selectedField >= 0) attackWith(S, S.selectedField, -1);
      else S.message = 'Select your monster first, then strike her life.';
      break;
    case 'tableTile':
      S.message = '';
      break;
    default:
      break;
  }
}

function clickHandCard(S, index) {
  if (S.screen !== 'duel' || S.phase !== 'player') return;
  const card = S.handP[index];
  if (!card) return;
  if (S.selectedHand === index) {
    // Second click plays it to the first sensible place.
    if (card.kind.type === 'monster') summonFromHand(S, index);
    else if (card.kind.type === 'trap') setTrapFromHand(S, index);
    else playCharmFromHand(S, index);
    return;
  }
  S.selectedHand = index;
  S.selectedField = -1;
  if (card.kind.type === 'monster') {
    S.message = `${card.kind.name}: click a SUMMON slot (cost ${card.kind.cost} wax).`;
  } else if (card.kind.type === 'trap') {
    S.message = `${card.kind.name}: click a face-down slot to set it.`;
  } else {
    S.message = `${card.kind.name}: click your monster to charm it (+${card.kind.atk} ATK).`;
  }
}

function clickFieldSlot(S, slot) {
  if (S.screen !== 'duel' || S.phase !== 'player') return;
  if (S.selectedHand >= 0) {
    const card = S.handP[S.selectedHand];
    if (card && card.kind.type === 'monster') {
      if (!summonFromHand(S, S.selectedHand, slot)) {
        S.message = S.summonedThisTurn
          ? 'One summon per turn — attack, rotate, or end the turn.'
          : `Not enough wax (need ${card.kind.cost}, have ${S.wax}).`;
      } else {
        S.message = '';
      }
      return;
    }
    if (card && card.kind.type === 'charm') {
      if (playCharmFromHand(S, S.selectedHand, slot)) S.message = '';
      return;
    }
  }
  if (S.fieldP[slot]) {
    S.selectedField = S.selectedField === slot ? -1 : slot;
    S.selectedHand = -1;
    S.message = S.selectedField >= 0
      ? `${S.fieldP[slot].kind.name} ready — click her monster, or her nameplate.`
      : '';
  }
}

function clickTrapSlot(S, slot) {
  if (S.screen !== 'duel' || S.phase !== 'player') return;
  if (S.selectedHand >= 0) {
    const card = S.handP[S.selectedHand];
    if (card && card.kind.type === 'trap') {
      if (setTrapFromHand(S, S.selectedHand, slot)) S.message = '';
      else S.message = 'That slot is taken, or not enough wax.';
      return;
    }
  }
  if (S.trapsP[slot]) {
    S.message = `Face-down: ${S.trapsP[slot].kind.name} — fires for ${S.trapsP[slot].kind.atk} when she attacks.`;
  }
}

function clickOpponentSlot(S, slot) {
  if (S.screen !== 'duel' || S.phase !== 'player') return;
  if (S.selectedField >= 0 && S.fieldO[slot]) {
    attackWith(S, S.selectedField, slot);
    S.message = '';
  } else if (S.fieldO[slot]) {
    const c = S.fieldO[slot];
    S.message = `${c.kind.name} — select your monster, then click it to attack.`;
  }
}

export function handleKey(S, key, hooks) {
  const k = key.toLowerCase();
  if (k === 'escape') {
    if (S.forecast) { cancelRotate(S); return; }
    if (S.screen === 'codex' || S.screen === 'gallery') { S.screen = S.returnTo || 'duel'; return; }
    if (S.screen === 'duel') S.paused = !S.paused;
    return;
  }
  if (S.screen === 'title') {
    if (k === 'enter' || k === ' ') handleAction(S, 'startDuel', {}, hooks);
    if (k === 'c') handleAction(S, 'openCodex', {}, hooks);
    if (k === 'g') handleAction(S, 'openGallery', {}, hooks);
    return;
  }
  if (k === 'c') {
    if (S.screen === 'codex') S.screen = S.returnTo || 'duel';
    else handleAction(S, 'openCodex', {}, hooks);
    return;
  }
  if (k === 'g') {
    if (S.screen === 'gallery') S.screen = S.returnTo || 'duel';
    else handleAction(S, 'openGallery', {}, hooks);
    return;
  }
  if (S.screen === 'results') {
    if (k === 'r' || k === 'enter') hooks.restart();
    return;
  }
  if (S.screen !== 'duel' || S.paused) return;
  if (k === 'r') {
    if (S.forecast) confirmRotate(S);
    else if (!previewRotate(S)) S.message = 'No candles left to burn.';
  } else if (k === 'enter') {
    if (S.forecast) confirmRotate(S);
  } else if (k === 'e') {
    endTurn(S);
  } else if (k === 'p') {
    handleAction(S, 'peek', {}, hooks);
  } else if (k === 'w') {
    handleAction(S, 'wax', {}, hooks);
  } else if (k >= '1' && k <= '9') {
    const index = Number(k) - 1;
    if (index < S.handP.length) clickHandCard(S, index);
  }
}

export function attachInput(canvas, getState, hooks) {
  canvas.addEventListener('pointerdown', (event) => {
    const S = getState();
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 800;
    // Last registered region wins (topmost drawn).
    for (let i = (S.hits || []).length - 1; i >= 0; i--) {
      const h = S.hits[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        handleAction(S, h.action, h, hooks);
        return;
      }
    }
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === ' ') event.preventDefault();
    handleKey(getState(), event.key, hooks);
  });
}
