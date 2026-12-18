// duel.js — the game itself: state, turns, summoning, attacking, traps,
// charms, combos, the ROTATE THE TABLE verb with its forecast, Vesper's
// readable AI, and win / loss. Rendering lives elsewhere; this file only
// decides what is true.

import { buildDeck, effectiveAtk, kindByName, nextSuit, suitById, TRUMP_BONUS } from './cards.js';
import { VESPER_LINES, WREN_LINES } from './characters.js';

export const FIELD_SLOTS = 3;
export const START_LIFE = 5000;
export const START_CANDLES = 7;
export const VAULT_HANDS = 12;

export function makeRng(seed) {
  let s = (seed >>> 0) || 1234567;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function newDuel(seed = 20261218) {
  const rng = makeRng(seed);
  const S = {
    screen: 'title', // title | duel | codex | gallery | results
    result: null, // 'win' | 'loss'
    paused: false,
    rng,
    turn: 1,
    phase: 'player', // player | opponent | over
    lifeP: START_LIFE,
    lifeO: START_LIFE,
    candles: START_CANDLES,
    candlesSpent: 0,
    wax: 6,
    vaultHands: VAULT_HANDS,
    trump: 'clubs',
    tableAngle: 0,
    rotateAnim: 0, // 0..1 while the table is turning
    forecast: null, // rotate forecast while previewing
    deckP: buildDeck(rng),
    deckO: buildDeck(rng),
    handP: [],
    handO: [],
    fieldP: [null, null, null],
    fieldO: [null, null, null],
    trapsP: [null, null, null],
    trapsO: [null, null, null],
    summonedThisTurn: false,
    attacked: new Set(),
    selectedHand: -1,
    selectedField: -1,
    streak: 0,
    bestStreak: 0,
    score: 0,
    log: [],
    speech: 'Sit down, Wren. The table is already tilting.',
    speechWho: 'vesper',
    intent: 'Vesper is watching your hand.',
    popups: [],
    particles: [],
    peeked: false,
    time: 0,
    shot: 0,
    message: '',
    stats: { summoned: 0, rotations: 0, clashesWon: 0, trapsFired: 0, combos: 0, directHits: 0 },
  };
  for (let i = 0; i < 5; i++) drawCard(S, 'P');
  for (let i = 0; i < 5; i++) drawCard(S, 'O');
  logMove(S, 'Duel begins', 'vault shuts in 12 hands');
  logMove(S, '♣ Clubs trump', 'needle at the low edge');
  return S;
}

export function logMove(S, title, payoff) {
  S.log.unshift({ title, payoff });
  if (S.log.length > 7) S.log.length = 7;
}

export function popup(S, x, y, str, colour = '#ffd94d', size = 30) {
  S.popups.push({ x, y, str, colour, size, born: S.time, life: 1.5 });
}

export function burst(S, x, y, colour, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = S.rng() * Math.PI * 2;
    const v = 40 + S.rng() * 130;
    S.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      born: S.time, life: 0.7 + S.rng() * 0.5, colour, r: 2 + S.rng() * 3.4,
    });
  }
}

function drawCard(S, side) {
  const deck = side === 'P' ? S.deckP : S.deckO;
  const hand = side === 'P' ? S.handP : S.handO;
  if (deck.length === 0) {
    // An empty deck burns life: the house always collects.
    if (side === 'P') S.lifeP -= 300; else S.lifeO -= 300;
    logMove(S, 'Deck empty', '−300 life');
    return null;
  }
  const card = deck.pop();
  hand.push(card);
  return card;
}

export function fieldOf(S, side) {
  return side === 'P' ? S.fieldP : S.fieldO;
}
export function trapsOf(S, side) {
  return side === 'P' ? S.trapsP : S.trapsO;
}

// --- Summon / set / charm --------------------------------------------------

export function canSummon(S, handIndex) {
  const card = S.handP[handIndex];
  if (!card || card.kind.type !== 'monster') return false;
  if (S.summonedThisTurn) return false;
  if (card.kind.cost > S.wax) return false;
  return S.fieldP.some((c) => !c);
}

export function summonFromHand(S, handIndex, slot) {
  const card = S.handP[handIndex];
  if (!card || card.kind.type !== 'monster') return false;
  if (slot === undefined || slot < 0) slot = S.fieldP.findIndex((c) => !c);
  if (slot < 0 || S.fieldP[slot]) return false;
  if (card.kind.cost > S.wax || S.summonedThisTurn) return false;
  S.handP.splice(handIndex, 1);
  S.wax -= card.kind.cost;
  card.born = S.time;
  S.fieldP[slot] = card;
  S.summonedThisTurn = true;
  S.selectedHand = -1;
  S.stats.summoned++;
  S.speech = WREN_LINES.summon(card);
  S.speechWho = 'wren';
  logMove(S, `Summoned ${card.kind.name}`, `ATK ${effectiveAtk(card, S.trump, S.fieldP)}`);
  popup(S, 640, 470, `${card.kind.name.toUpperCase()}!`, '#ffe9a8', 26);
  checkCombos(S, 'P');
  return true;
}

export function setTrapFromHand(S, handIndex, slot) {
  const card = S.handP[handIndex];
  if (!card || card.kind.type !== 'trap') return false;
  if (slot === undefined || slot < 0) slot = S.trapsP.findIndex((c) => !c);
  if (slot < 0 || S.trapsP[slot]) return false;
  if (card.kind.cost > S.wax) return false;
  S.handP.splice(handIndex, 1);
  S.wax -= card.kind.cost;
  S.trapsP[slot] = card;
  S.selectedHand = -1;
  logMove(S, 'Set a face-down card', 'it fires when she attacks');
  S.speech = 'Something face-down. Guess, Vesper.';
  S.speechWho = 'wren';
  return true;
}

export function playCharmFromHand(S, handIndex, slot) {
  const card = S.handP[handIndex];
  if (!card || card.kind.type !== 'charm') return false;
  if (card.kind.cost > S.wax) return false;
  const target = slot !== undefined && slot >= 0 ? S.fieldP[slot] : S.fieldP.find((c) => c);
  S.handP.splice(handIndex, 1);
  S.wax -= card.kind.cost;
  S.selectedHand = -1;
  if (target) {
    target.bonus = (target.bonus || 0) + card.kind.atk;
    logMove(S, `Charm: ${card.kind.name}`, `${target.kind.name} +${card.kind.atk} ATK`);
    popup(S, 640, 500, `+${card.kind.atk} ATK`, '#9fe8b4', 28);
  } else {
    S.lifeP += card.kind.atk;
    logMove(S, `Charm: ${card.kind.name}`, `+${card.kind.atk} life`);
    popup(S, 300, 640, `+${card.kind.atk} LIFE`, '#9fe8b4', 28);
  }
  return true;
}

// Suit pairs/trios and a full field pay out once per summon.
function checkCombos(S, side) {
  const field = fieldOf(S, side).filter(Boolean);
  const counts = {};
  for (const c of field) counts[c.kind.suit] = (counts[c.kind.suit] || 0) + 1;
  for (const [suit, n] of Object.entries(counts)) {
    if (n >= 2) {
      const s = suitById(suit);
      logMove(S, `Combo: ${s.name} Pair`, '+300 ATK each');
      if (side === 'P') {
        S.score += 300 * Math.max(1, S.streak);
        S.stats.combos++;
        popup(S, 640, 420, `${s.glyph} PAIR +300`, s.pale, 27);
      }
    }
    if (n >= 3 && suit === S.trump) {
      logMove(S, 'Combo: Trump Trio', '+600 ATK, draw 1');
      if (side === 'P') drawCard(S, 'P');
    }
  }
  if (field.length === FIELD_SLOTS) {
    logMove(S, 'Combo: Full Table', '+200 ATK each');
    if (side === 'P') S.score += 400;
  }
}

// --- Attacking -------------------------------------------------------------

export function attackWith(S, slot, targetSlot) {
  // targetSlot -1 means a direct attack on Vesper's life.
  const attacker = S.fieldP[slot];
  if (!attacker || S.phase !== 'player') return false;
  if (S.attacked.has(attacker.uid)) return false;
  S.attacked.add(attacker.uid);
  S.selectedField = -1;
  const atk = effectiveAtk(attacker, S.trump, S.fieldP);
  S.speech = WREN_LINES.attack(attacker.kind.name);
  S.speechWho = 'wren';
  if (targetSlot < 0) {
    if (S.fieldO.some(Boolean)) {
      S.message = 'Her monsters guard her — clear them first.';
      S.attacked.delete(attacker.uid);
      return false;
    }
    S.lifeO -= atk;
    S.stats.directHits++;
    winClash(S, atk);
    logMove(S, `${attacker.kind.name} hits directly`, `Vesper −${atk} life`);
    popup(S, 900, 210, `−${atk}`, '#ff8a7a', 38);
    burst(S, 900, 230, '#ffd94d', 20);
    checkEnd(S);
    return true;
  }
  const defender = S.fieldO[targetSlot];
  if (!defender) return false;
  const defAtk = effectiveAtk(defender, S.trump, S.fieldO);
  if (atk > defAtk) {
    const dmg = atk - defAtk;
    S.fieldO[targetSlot] = null;
    S.lifeO -= dmg;
    winClash(S, dmg);
    logMove(S, `${attacker.kind.name} beats ${defender.kind.name}`, `Vesper −${dmg} life`);
    popup(S, 640, 330, `−${dmg}`, '#ff8a7a', 36);
    burst(S, 500 + targetSlot * 140, 350, '#ffb340', 22);
    S.speech = VESPER_LINES.hurt(dmg);
    S.speechWho = 'vesper';
  } else if (atk < defAtk) {
    const dmg = defAtk - atk;
    S.fieldP[slot] = null;
    S.lifeP -= dmg;
    S.streak = 0;
    logMove(S, `${defender.kind.name} holds`, `Wren −${dmg} life`);
    popup(S, 640, 540, `−${dmg}`, '#ff8a7a', 36);
    burst(S, 500 + slot * 140, 530, '#e5484d', 20);
  } else {
    S.fieldO[targetSlot] = null;
    S.fieldP[slot] = null;
    logMove(S, 'Both monsters fall', 'the felt keeps the change');
    burst(S, 640, 440, '#cfdcff', 24);
  }
  checkEnd(S);
  return true;
}

function winClash(S, dmg) {
  S.streak++;
  S.bestStreak = Math.max(S.bestStreak, S.streak);
  S.stats.clashesWon++;
  S.score += dmg + S.streak * 150;
  if (S.streak >= 2) popup(S, 1010, 470, `STREAK ×${S.streak}`, '#ffd94d', 30);
}

// --- ROTATE THE TABLE ------------------------------------------------------
// The physical verb. Preview first: the forecast names the new trump, how
// many loose (face-down) cards slide to the other side, and the life swing
// if every trump monster struck home. Confirming burns 1 candle and deals
// Vesper an extra card. Brass-tray cards (monsters) stay locked in place.

export function rotateForecast(S) {
  const newTrump = nextSuit(S.trump);
  const suit = suitById(newTrump);
  const looseP = S.trapsP.filter(Boolean).length;
  const looseO = S.trapsO.filter(Boolean).length;
  const trumpP = S.fieldP.filter((c) => c && c.kind.suit === newTrump).length;
  const trumpO = S.fieldO.filter((c) => c && c.kind.suit === newTrump).length;
  const swing = (trumpP - trumpO) * TRUMP_BONUS;
  return {
    newTrump,
    suit,
    looseP,
    looseO,
    trumpP,
    trumpO,
    swing,
    lifeAfter: S.lifeO - Math.max(0, swing),
    lines: [
      `${suit.glyph} ${suit.name} TRUMP · +${TRUMP_BONUS} ATK`,
      looseP + looseO > 0
        ? `${looseP + looseO} loose card${looseP + looseO === 1 ? '' : 's'} slide${looseP ? ` · ${looseP} to Vesper` : ''}${looseO ? ` · ${looseO} to you` : ''}`
        : 'No loose cards — nothing slides',
      'Brass-tray monsters stay locked',
      swing !== 0
        ? `Life swing forecast: VESPER ${S.lifeO} → ${S.lifeO - Math.max(0, swing)}`
        : 'No trump monsters — swing is yours to make',
      'Cost: burn 1 candle · Vesper draws +1',
    ],
  };
}

export function previewRotate(S) {
  if (S.phase !== 'player' || S.candles <= 0) return false;
  S.forecast = rotateForecast(S);
  return true;
}

export function cancelRotate(S) {
  S.forecast = null;
}

export function confirmRotate(S, byOpponent = false) {
  const f = S.forecast || rotateForecast(S);
  S.forecast = null;
  S.trump = f.newTrump;
  S.tableAngle += Math.PI / 2;
  S.rotateAnim = 1;
  S.stats.rotations++;
  // Loose face-down cards slide across to the new low edge: the two trap
  // rows trade places, slot by slot. Monsters on the brass tray stay put.
  const mine = [...S.trapsP];
  S.trapsP = [...S.trapsO];
  S.trapsO = mine;
  if (!byOpponent) {
    S.candles = Math.max(0, S.candles - 1);
    S.candlesSpent++;
    drawCard(S, 'O');
    S.speech = WREN_LINES.rotate(f.suit.name.toLowerCase());
    S.speechWho = 'wren';
    logMove(S, `Turned table · ${f.suit.glyph} ${f.suit.name} trump`, `+${TRUMP_BONUS} ATK · −1 candle`);
    popup(S, 640, 300, `${f.suit.glyph} ${f.suit.name} TRUMP +${TRUMP_BONUS}`, f.suit.pale, 32);
  } else {
    S.speech = VESPER_LINES.rotate(f.suit.name.toLowerCase(), TRUMP_BONUS);
    S.speechWho = 'vesper';
    logMove(S, `Vesper turns it back · ${f.suit.glyph} ${f.suit.name}`, `+${TRUMP_BONUS} ATK to her`);
    popup(S, 640, 300, `${f.suit.glyph} ${f.suit.name} TRUMP`, f.suit.pale, 32);
  }
  burst(S, 640, 450, '#ffe9a8', 26);
  return true;
}

// Tools with costs and keys, shown on the cover.
export function peekTool(S) {
  if (S.candles <= 0 || S.phase !== 'player') return false;
  S.candles--;
  S.candlesSpent++;
  S.peeked = true;
  const names = S.handO.slice(0, 3).map((c) => c.kind.name).join(', ');
  logMove(S, 'Peek [P] · −1 candle', names || 'her hand is empty');
  S.intent = `Her hand holds: ${names || 'nothing'}.`;
  return true;
}

export function waxTool(S) {
  if (S.candles <= 0 || S.phase !== 'player') return false;
  S.candles--;
  S.candlesSpent++;
  S.wax += 3;
  logMove(S, 'Melt wax [W] · −1 candle', '+3 wax this turn');
  popup(S, 300, 640, '+3 WAX', '#ffe9a8', 26);
  return true;
}

// --- Turn flow and Vesper's AI ---------------------------------------------
// Her intent is always stated before she acts, so every move is counterable:
// set a trap, rotate the trump away, or clear the attacker first.

export function endTurn(S) {
  if (S.phase !== 'player' || S.screen !== 'duel') return false;
  S.phase = 'opponent';
  S.selectedHand = -1;
  S.selectedField = -1;
  S.forecast = null;
  opponentTurn(S);
  if (S.phase === 'over') return true;
  // New hand for Wren.
  S.turn++;
  S.vaultHands--;
  S.phase = 'player';
  S.wax = 6;
  S.summonedThisTurn = false;
  S.attacked.clear();
  S.peeked = false;
  drawCard(S, 'P');
  if (S.vaultHands <= 0) {
    // The vault shuts: whoever holds more life takes the key.
    if (S.lifeP > S.lifeO) finish(S, 'win', 'The vault shuts — your ledger is ahead.');
    else finish(S, 'loss', 'The vault shuts with Vesper ahead.');
    return true;
  }
  S.intent = planIntent(S);
  logMove(S, `Hand ${S.turn}`, `vault shuts in ${S.vaultHands}`);
  checkEnd(S);
  return true;
}

function planIntent(S) {
  const strongest = S.fieldO.filter(Boolean)
    .sort((a, b) => effectiveAtk(b, S.trump, S.fieldO) - effectiveAtk(a, S.trump, S.fieldO))[0];
  if (strongest && S.fieldP.some(Boolean)) {
    return `Intent: ${strongest.kind.name} → your weakest`;
  }
  if (strongest) return `Intent: ${strongest.kind.name} → your life`;
  const summonable = S.handO.find((c) => c.kind.type === 'monster');
  if (summonable) return `Intent: she summons ${summonable.kind.name}`;
  return 'Intent: she is low — press her now';
}

function opponentTurn(S) {
  drawCard(S, 'O');
  let wax = 6;
  // Sometimes she rotates the table back when trump favours Wren.
  const myTrump = S.fieldO.filter((c) => c && c.kind.suit === S.trump).length;
  const yourTrump = S.fieldP.filter((c) => c && c.kind.suit === S.trump).length;
  if (yourTrump > myTrump && S.rng() < 0.75) {
    S.forecast = rotateForecast(S);
    confirmRotate(S, true);
  }
  // Set a trap if she holds one.
  const trapIdx = S.handO.findIndex((c) => c.kind.type === 'trap' && c.kind.cost <= wax);
  const trapSlot = S.trapsO.findIndex((c) => !c);
  if (trapIdx >= 0 && trapSlot >= 0 && S.rng() < 0.7) {
    const [trap] = S.handO.splice(trapIdx, 1);
    wax -= trap.kind.cost;
    S.trapsO[trapSlot] = trap;
    logMove(S, 'Vesper sets a face-down card', 'careful attacking');
  }
  // Summon the strongest affordable monster.
  const monsters = S.handO
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => c.kind.type === 'monster' && c.kind.cost <= wax)
    .sort((a, b) => b.c.kind.atk - a.c.kind.atk);
  const slot = S.fieldO.findIndex((c) => !c);
  if (monsters.length && slot >= 0) {
    const { c, i } = monsters[0];
    S.handO.splice(i, 1);
    wax -= c.kind.cost;
    c.born = S.time;
    S.fieldO[slot] = c;
    S.speech = VESPER_LINES.summon(c);
    S.speechWho = 'vesper';
    logMove(S, `Vesper summons ${c.kind.name}`, `ATK ${effectiveAtk(c, S.trump, S.fieldO)}`);
    checkCombos(S, 'O');
  }
  // Play a charm on her strongest monster.
  const charmIdx = S.handO.findIndex((c) => c.kind.type === 'charm' && c.kind.cost <= wax);
  const charmTarget = S.fieldO.filter(Boolean)
    .sort((a, b) => effectiveAtk(b, S.trump, S.fieldO) - effectiveAtk(a, S.trump, S.fieldO))[0];
  if (charmIdx >= 0 && charmTarget) {
    const [charm] = S.handO.splice(charmIdx, 1);
    charmTarget.bonus = (charmTarget.bonus || 0) + charm.kind.atk;
    logMove(S, `Vesper's charm: ${charm.kind.name}`, `${charmTarget.kind.name} +${charm.kind.atk} ATK`);
  }
  // Attack with each monster, weakest target first. Player traps fire.
  for (let i = 0; i < FIELD_SLOTS; i++) {
    const attacker = S.fieldO[i];
    if (!attacker || S.phase === 'over') continue;
    const trapSlotP = S.trapsP.findIndex((c) => c);
    if (trapSlotP >= 0) {
      const trap = S.trapsP[trapSlotP];
      S.trapsP[trapSlotP] = null;
      S.lifeO -= trap.kind.atk;
      S.stats.trapsFired++;
      logMove(S, `Your trap fires: ${trap.kind.name}`, `Vesper −${trap.kind.atk}, attack stopped`);
      popup(S, 640, 360, `TRAP −${trap.kind.atk}`, '#d8b4fe', 30);
      burst(S, 500 + i * 140, 350, '#b388ff', 20);
      if (checkEnd(S)) return;
      continue;
    }
    const atk = effectiveAtk(attacker, S.trump, S.fieldO);
    const targets = S.fieldP
      .map((c, j) => ({ c, j }))
      .filter(({ c }) => c)
      .sort((a, b) => effectiveAtk(a.c, S.trump, S.fieldP) - effectiveAtk(b.c, S.trump, S.fieldP));
    if (targets.length === 0) {
      S.lifeP -= atk;
      S.streak = 0;
      S.speech = VESPER_LINES.direct(atk);
      S.speechWho = 'vesper';
      logMove(S, `${attacker.kind.name} hits directly`, `Wren −${atk} life`);
      popup(S, 300, 620, `−${atk}`, '#ff8a7a', 36);
    } else {
      const { c: defender, j } = targets[0];
      const defAtk = effectiveAtk(defender, S.trump, S.fieldP);
      if (atk > defAtk) {
        const dmg = atk - defAtk;
        S.fieldP[j] = null;
        S.lifeP -= dmg;
        S.streak = 0;
        S.speech = VESPER_LINES.attack(attacker.kind.name, dmg);
        S.speechWho = 'vesper';
        logMove(S, `${attacker.kind.name} beats ${defender.kind.name}`, `Wren −${dmg} life`);
        popup(S, 640, 540, `−${dmg}`, '#ff8a7a', 34);
        burst(S, 500 + j * 140, 530, '#e5484d', 18);
      } else if (atk < defAtk) {
        const dmg = defAtk - atk;
        S.fieldO[i] = null;
        S.lifeO -= dmg;
        logMove(S, `${defender.kind.name} holds the line`, `Vesper −${dmg} life`);
        popup(S, 640, 340, `−${dmg}`, '#9fe8b4', 32);
      } else {
        S.fieldO[i] = null;
        S.fieldP[j] = null;
        logMove(S, 'Both monsters fall', 'Vesper frowns');
      }
    }
    if (checkEnd(S)) return;
  }
}

export function checkEnd(S) {
  if (S.phase === 'over') return true;
  if (S.lifeO <= 0) {
    S.lifeO = 0;
    finish(S, 'win', 'Vesper\u2019s ledger hits zero. The vault key is yours.');
    return true;
  }
  if (S.lifeP <= 0) {
    S.lifeP = 0;
    finish(S, 'loss', 'Your ledger hits zero. Vesper keeps the key.');
    return true;
  }
  return false;
}

function finish(S, result, reason) {
  S.phase = 'over';
  S.result = result;
  S.resultReason = reason;
  S.screen = 'results';
  S.speech = result === 'win' ? VESPER_LINES.lose : VESPER_LINES.win;
  S.speechWho = 'vesper';
  if (result === 'win') {
    S.score += S.lifeP + S.candles * 250 + S.vaultHands * 200;
    burst(S, 640, 400, '#ffd94d', 40);
  }
  logMove(S, result === 'win' ? 'VICTORY' : 'DEFEAT', reason);
}

// --- Deterministic screenshot states ---------------------------------------
// Shot 1 is the cover duel mid-action; the numbers below are the ones the
// forecast labels quote, so the picture and the logic agree.

function place(S, side, slot, name, bonus = 0) {
  const kind = kindByName(name);
  const card = { uid: 'shot-' + name, kind, bonus, born: -10 };
  fieldOf(S, side)[slot] = card;
  return card;
}

function handCard(name) {
  return { uid: 'shot-hand-' + name, kind: kindByName(name), bonus: 0, born: -10 };
}

export function setupShot(S, shot) {
  S.shot = shot;
  S.screen = 'duel';
  S.phase = 'player';
  S.turn = 4;
  S.vaultHands = 9;
  S.candles = 5;
  S.candlesSpent = 2;
  S.wax = 6;
  S.lifeO = 4200;
  S.lifeP = 3600;
  S.trump = 'spades';
  S.streak = 3;
  S.bestStreak = 3;
  S.score = 2840;
  S.fieldP = [null, null, null];
  S.fieldO = [null, null, null];
  S.trapsP = [null, null, null];
  S.trapsO = [null, null, null];
  place(S, 'O', 0, 'Vault Serpent');
  place(S, 'O', 1, 'Velvet Foxhound');
  place(S, 'O', 2, 'Clockwork Heron');
  place(S, 'P', 0, 'Brassback Tortoise');
  place(S, 'P', 1, 'Lantern Moth');
  place(S, 'P', 2, 'Candle Knight');
  S.trapsP[0] = handCard('Wax Snare');
  S.trapsP[2] = handCard('Sliding Drawer');
  S.trapsO[1] = handCard('Foxhole');
  S.handP = [
    handCard('Porcelain Mare'),
    handCard('Saffron Cat'),
    handCard('Trump Polish'),
    handCard('Needle\u2019s Revenge'),
    handCard('Thistledown Stag'),
  ];
  S.handO = [
    handCard('Gilded Raven'),
    handCard('Ember Badger'),
    handCard('Mirror Table'),
    handCard('Moonmoth Duchess'),
    handCard('Copperclaw Crab'),
    handCard('Candle Blessing'),
  ];
  S.log = [
    { title: 'Summoned Lantern Moth', payoff: 'ATK 1400 · ♥ pair +300' },
    { title: 'Turned table · ♠ Spades trump', payoff: '+400 ATK · −1 candle' },
    { title: 'Knight beats Velvet Foxhound', payoff: 'Vesper −380 life' },
    { title: 'Combo: Hearts Pair', payoff: 'Moth + Knight +300 each' },
    { title: 'Set a face-down card', payoff: 'fires when she attacks' },
  ];
  S.speech = 'I turn it back — spades trump, +400 to me.';
  S.speechWho = 'vesper';
  S.intent = 'Intent: Vault Serpent → Lantern Moth';
  S.forecast = rotateForecast(S);
  S.attacked = new Set();
  S.selectedHand = -1;
  S.selectedField = -1;
  S.paused = false;
  S.message = '';
  S.popups = shot === 1 ? [
    { x: 332, y: 392, str: 'STREAK ×3', colour: '#ffd94d', size: 27, born: -0.4, life: 99 },
    { x: 332, y: 422, str: '+840', colour: '#ffe9a8', size: 23, born: -0.4, life: 99 },
  ] : [];
  S.stats = { summoned: 5, rotations: 2, clashesWon: 4, trapsFired: 1, combos: 2, directHits: 1 };
  if (shot === 2) S.screen = 'codex';
  if (shot === 3) S.screen = 'gallery';
  if (shot === 4) {
    S.screen = 'results';
    S.result = 'both';
    S.resultReason = 'The ledger is stamped both ways: win the key, or lose it.';
  }
  return S;
}
