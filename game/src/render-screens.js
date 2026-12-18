// render-screens.js — the other four screens: title, the codex of 72 card
// kinds and 18 combos, the atlas of 36 named tables, and the results ledger
// stamped VICTORY and DEFEAT. Each is a scene on the same lamplit table,
// never a pale spreadsheet.

import { CARD_KINDS, CHARMS, COMBOS, MONSTERS, suitById, TRAPS } from './cards.js';
import { RIVALS, TABLES } from './characters.js';
import {
  drawCardBack, drawCardFace, drawCandle, drawCreature, drawFoxPaw, drawPlaque,
  drawRivalFace, drawVaultKey, drawVesper, drawWren, ellipse, fitFontSize, paintFelt,
  paintWoodRim, rr, seeded, shadowEllipse, text, textShadow,
} from './art.js';
import { drawButton, drawPopups, drawRoom, hit, H, W } from './render-table.js';

function screenHeader(ctx, title, subtitle) {
  drawPlaque(ctx, 240, 10, 800, 72);
  textShadow(ctx, title, 640, 36, 32, '#ffe9a8');
  text(ctx, subtitle, 640, 64, 15, '#f0dcb2', 'center', 'italic');
}

// --- Title screen ----------------------------------------------------------
// The duel table behind, both duelists facing off, big title, how to play.
export function drawTitle(ctx, S, drawDuelScene) {
  drawDuelScene(ctx, S);
  ctx.fillStyle = 'rgba(12,8,24,0.55)';
  ctx.fillRect(0, 0, W, H);
  drawPlaque(ctx, 290, 96, 700, 150);
  textShadow(ctx, 'THE TILTING TABLE', 640, 150, 56, '#ffe9a8');
  text(ctx, 'Turn the table — the suit under the brass needle becomes trump,', 640, 196, 17, '#f0dcb2', 'center', 'italic');
  text(ctx, 'and every loose card slides to the new low edge.', 640, 220, 17, '#f0dcb2', 'center', 'italic');
  drawPlaque(ctx, 330, 262, 620, 218, 'HOW TO DUEL MADAME VESPER');
  const rules = [
    'Click a card in your hand, then a slot — summon monsters, set traps, play charms.',
    'Click your monster, then hers (or her nameplate) to attack. Life starts at 5000.',
    '⟳ ROTATE [R]: preview the turn, then commit — trump changes, loose cards slide,',
    'one candle burns and Vesper draws a card. Her intent is always stated: counter it.',
    'Suit pairs combo for +300 ATK. Win before the vault shuts in 12 hands,',
    'or hold more life than Vesper when it does. Codex [C] · Atlas [G] · Pause [Esc].',
  ];
  rules.forEach((line, i) => text(ctx, line, 640, 308 + i * 27, 15.5, '#e8dcc0'));
  drawButton(ctx, S, 500, 506, 280, 58, '▶  SIT DOWN & DUEL', 'startDuel', { primary: true, size: 21 });
  drawButton(ctx, S, 396, 582, 220, 42, 'CODEX [C]', 'openCodex', { size: 16 });
  drawButton(ctx, S, 664, 582, 220, 42, 'ATLAS [G]', 'openGallery', { size: 16 });
  text(ctx, '36 tables · 72 card kinds · 18 combos · 12 rivals · one vault key', 640, 662, 16, '#ffe9a8');
  drawPopups(ctx, S);
}

// --- Codex -----------------------------------------------------------------
// An open ledger on the felt: 72 kinds grouped with counts on the left page,
// 18 named combos and a before/after rotation on the right.
function codexTile(ctx, kind, x, y, w, h) {
  const suit = suitById(kind.suit);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#fff8e6');
  g.addColorStop(1, '#ecd9ae');
  rr(ctx, x, y, w, h, 6);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = suit.dark;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = suit.pale;
  rr(ctx, x + 3, y + 3, w - 6, h - 26, 4);
  ctx.fill();
  drawCreature(ctx, kind.creature, x + w / 2, y + (h - 26) / 2 + 4, Math.min(w, h) * 0.3, suit, kind.name);
  text(ctx, suit.glyph, x + 11, y + 12, 13, suit.colour);
  text(ctx, String(kind.cost), x + w - 10, y + 12, 12, '#8a6a1c');
  // Fit the full name by shrinking the font first; only the longest names
  // on the narrow trap/charm tiles still need an ellipsis.
  let nameSize = fitFontSize(ctx, kind.name, w < 60 ? 8.5 : 9.5, w - 6);
  let name = kind.name;
  if (nameSize <= 6.2) {
    nameSize = 6.2;
    ctx.save();
    ctx.font = `bold ${nameSize}px Georgia, serif`;
    while (name.length > 4 && ctx.measureText(name + '…').width > w - 6) name = name.slice(0, -1);
    ctx.restore();
    if (name !== kind.name) name += '…';
  }
  text(ctx, name, x + w / 2, y + h - 15, nameSize, '#3a2410');
  text(ctx, kind.type === 'monster' ? `${kind.atk}/${kind.guard}` : kind.type === 'trap' ? `trap ${kind.atk}` : `+${kind.atk}`,
    x + w / 2, y + h - 5, 8.5, suit.dark);
}

function ledgerPage(ctx, x, y, w, h) {
  shadowEllipse(ctx, x + w / 2, y + h + 6, w / 2, 12, 0.4);
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#f7ecd2');
  g.addColorStop(0.5, '#efdcb4');
  g.addColorStop(1, '#e0c48e');
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const rng = seeded(x);
  ctx.fillStyle = 'rgba(140,110,60,0.12)';
  for (let i = 0; i < 260; i++) ctx.fillRect(x + rng() * w, y + rng() * h, 2, 1.2);
  ctx.strokeStyle = 'rgba(160,120,70,0.25)';
  ctx.lineWidth = 1;
  for (let ly = y + 44; ly < y + h - 16; ly += 24) {
    ctx.beginPath();
    ctx.moveTo(x + 16, ly);
    ctx.lineTo(x + w - 16, ly);
    ctx.stroke();
  }
}

export function drawCodex(ctx, S) {
  S.hits = [];
  drawRoom(ctx, S);
  paintWoodRim(ctx, 640, 470, 600, 330, 34);
  paintFelt(ctx, 640, 470, 566, 306, '#14532f', 21);
  screenHeader(ctx, 'THE CODEX OF THE TILTING TABLE',
    '72 card kinds — 36 monsters · 18 traps · 18 charms — and 18 named combos');
  // Left page: monsters.
  ledgerPage(ctx, 36, 96, 596, 664);
  text(ctx, 'MONSTERS · 36 KINDS', 334, 122, 20, '#5a2c14');
  text(ctx, 'cost in wax (top right) · ATK / guard below · suit by colour and shape', 334, 144, 12.5, '#7a5a34', 'center', 'italic');
  MONSTERS.forEach((kind, i) => {
    const col = i % 6;
    const row = Math.floor(i / 6);
    codexTile(ctx, kind, 52 + col * 96, 158 + row * 98, 88, 92);
  });
  // Right page top: traps and charms.
  ledgerPage(ctx, 648, 96, 596, 356);
  text(ctx, 'TRAPS · 18 — set face-down, they slide when the table turns', 946, 120, 15.5, '#5a2c6b');
  TRAPS.forEach((kind, i) => {
    const col = i % 9;
    const row = Math.floor(i / 9);
    codexTile(ctx, kind, 662 + col * 63, 134 + row * 68, 58, 64);
  });
  text(ctx, 'CHARMS · 18 — played onto a monster for +ATK', 946, 286, 15.5, '#14532f');
  CHARMS.forEach((kind, i) => {
    const col = i % 9;
    const row = Math.floor(i / 9);
    codexTile(ctx, kind, 662 + col * 63, 300 + row * 68, 58, 64);
  });
  // Right page bottom: combos + before/after.
  ledgerPage(ctx, 648, 464, 596, 296);
  text(ctx, '18 NAMED COMBOS', 806, 490, 18, '#5a2c14');
  COMBOS.forEach((combo, i) => {
    const col = Math.floor(i / 9);
    const row = i % 9;
    const x = 662 + col * 188;
    const y = 518 + row * 26;
    const suit = suitById(combo.suit);
    text(ctx, suit.glyph, x + 8, y, 15, suit.colour);
    text(ctx, combo.name, x + 22, y - 6, 12.5, '#3a2410', 'left');
    const detail = `${combo.need} → ${combo.payoff}`;
    text(ctx, detail.length > 34 ? detail.slice(0, 33) + '…' : detail, x + 22, y + 8, 9.5, '#7a5a34', 'left', 'normal');
  });
  // Before / after rotation mini-example.
  const bx = 1064;
  text(ctx, 'BEFORE → AFTER A TURN', bx + 76, 490, 13.5, '#5a2c14');
  drawCardBack(ctx, bx + 34, 552, 52, 74, -0.12);
  text(ctx, 'your set card', bx + 34, 604, 11, '#7a5a34');
  ctx.strokeStyle = '#c9862e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(bx + 82, 552, 30, Math.PI * 0.75, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = '#c9862e';
  ctx.beginPath();
  ctx.moveTo(bx + 112, 540);
  ctx.lineTo(bx + 96, 528);
  ctx.lineTo(bx + 94, 548);
  ctx.closePath();
  ctx.fill();
  drawCardBack(ctx, bx + 132, 552, 52, 74, Math.PI + 0.12);
  text(ctx, 'slides to Vesper', bx + 132, 604, 11, '#7a5a34');
  text(ctx, '♠ trump → ♥ trump · +400 ATK', bx + 82, 634, 12.5, '#8f1f2e');
  text(ctx, 'cost: 1 candle · Vesper draws +1', bx + 82, 656, 11.5, '#7a5a34', 'center', 'normal');
  drawCandle(ctx, bx + 30, 726, 30, true);
  drawCandle(ctx, bx + 58, 726, 22, false);
  text(ctx, 'burned stubs stay burned', bx + 118, 716, 11.5, '#7a5a34', 'center', 'italic');
  drawButton(ctx, S, 1064, 16, 200, 44, '◂ BACK TO DUEL [C]', 'closeScreen', { primary: true, size: 15 });
  drawPopups(ctx, S);
}

// --- Atlas / gallery -------------------------------------------------------
// 36 named tables in 4 parlours, each a mini table with its owning rival,
// stars or a lock; rival ladder down the side.
export function drawGallery(ctx, S) {
  S.hits = [];
  drawRoom(ctx, S);
  screenHeader(ctx, 'ATLAS OF THE 36 TABLES',
    'Four parlours · every table owned by a named rival · win to light its stars');
  drawPlaque(ctx, 24, 96, 964, 664);
  TABLES.forEach((table, i) => {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = 40 + col * 158;
    const y = 112 + row * 108;
    const w = 146;
    const h = 98;
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, table.locked ? '#3a3340' : '#4a3421');
    g.addColorStop(1, table.locked ? '#241f2c' : '#2e1f12');
    rr(ctx, x, y, w, h, 9);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = table.index === 35 ? '#ffd94d' : 'rgba(201,162,39,0.55)';
    ctx.lineWidth = table.index === 35 ? 2.6 : 1.4;
    ctx.stroke();
    // Mini table.
    const tcx = x + w / 2;
    const tcy = y + 34;
    paintWoodRim(ctx, tcx, tcy, 52, 27, 9);
    paintFelt(ctx, tcx, tcy, 44, 21, table.locked ? '#3c4450' : table.felt, 100 + i);
    // Tiny cards on the mini table.
    drawCardBack(ctx, tcx - 16, tcy - 2, 17, 24, -0.3);
    drawCardBack(ctx, tcx + 15, tcy + 1, 17, 24, 0.35);
    text(ctx, ['♠', '♥', '♣', '♦'][i % 4], tcx, tcy - 16, 13, '#ffe9a8');
    const name = table.name.length > 19 ? table.name.slice(0, 18) + '…' : table.name;
    text(ctx, name, tcx, y + 72, 11.5, table.locked ? '#9a92a8' : '#ffe9a8');
    text(ctx, table.owner.name, tcx, y + 86, 10, '#cdbb96', 'center', 'normal');
    if (table.locked) {
      text(ctx, '🔒', x + w - 16, y + 16, 15, '#cfc4de');
    } else {
      for (let sIdx = 0; sIdx < 3; sIdx++) {
        text(ctx, '★', x + 16 + sIdx * 15, y + 15, 14, sIdx < table.stars ? '#ffd94d' : 'rgba(255,240,200,0.3)');
      }
    }
    hit(S, x, y, w, h, 'tableTile', { index: i });
  });
  // Rival ladder.
  drawPlaque(ctx, 1004, 96, 252, 664, 'THE 12 RIVALS');
  RIVALS.forEach((rival, i) => {
    const y = 146 + i * 50;
    drawRivalFace(ctx, rival, 1042, y, 20);
    text(ctx, rival.name, 1072, y - 8, 13.5, '#ffe9a8', 'left');
    text(ctx, `${rival.role} · ${rival.wins} wins`, 1072, y + 10, 10.5, '#cdbb96', 'left', 'normal');
  });
  text(ctx, 'Beat Vesper to unlock the Vault Parlour.', 1130, 742, 11.5, '#ffb3a0', 'center', 'italic');
  drawButton(ctx, S, 1064, 16, 200, 44, '◂ BACK TO DUEL [G]', 'closeScreen', { primary: true, size: 15 });
  drawPopups(ctx, S);
}

// --- Results ledger --------------------------------------------------------
// One ledger, two pages: VICTORY stamped in gold, DEFEAT in oxblood, so the
// win and loss screens are both real, readable states.
function stamp(ctx, x, y, word, colour, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 4;
  rr(ctx, -128, -34, 256, 68, 10);
  ctx.stroke();
  ctx.lineWidth = 1.6;
  rr(ctx, -120, -27, 240, 54, 8);
  ctx.stroke();
  ctx.globalAlpha = 0.92;
  text(ctx, word, 0, 2, 44, colour);
  // Ink wear.
  const rng = seeded(word.length * 77);
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 60; i++) ctx.fillRect(-128 + rng() * 256, -34 + rng() * 68, 3, 2);
  ctx.restore();
}

function ledgerRows(ctx, rows, x, y, w) {
  rows.forEach(([label, value], i) => {
    const ry = y + i * 32;
    text(ctx, label, x, ry, 15, '#5a4632', 'left', 'normal');
    text(ctx, value, x + w, ry, 16, '#3a2410', 'right');
    ctx.strokeStyle = 'rgba(160,120,70,0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, ry + 13);
    ctx.lineTo(x + w, ry + 13);
    ctx.stroke();
  });
}

export function drawResults(ctx, S) {
  S.hits = [];
  drawRoom(ctx, S);
  paintWoodRim(ctx, 640, 480, 610, 340, 36);
  paintFelt(ctx, 640, 480, 576, 316, '#14532f', 33);
  screenHeader(ctx, 'THE CASINO LEDGER',
    S.resultReason || 'Every duel is written down. Vesper insists.');
  const both = S.result === 'both';
  // Left page: victory.
  ledgerPage(ctx, 56, 100, 556, 596);
  drawWren(ctx, 150, 196, 46);
  text(ctx, 'WREN HALLOWAY', 330, 150, 24, '#274b73');
  text(ctx, 'duelist of the low edge', 330, 176, 13.5, '#7a5a34', 'center', 'italic');
  stamp(ctx, 392, 252, 'VICTORY', '#1f7a45', -0.09);
  ledgerRows(ctx, [
    ['Vesper\u2019s life', both ? '4200 → 0' : `${S.lifeO}`],
    ['Your life remaining', both ? '3600' : `${S.lifeP}`],
    ['Candles spent', both ? '2 of 7' : `${S.candlesSpent} of 7`],
    ['Table rotations', both ? '2' : `${S.stats.rotations}`],
    ['Clashes won · best streak', both ? '4 · ×3' : `${S.stats.clashesWon} · ×${S.bestStreak}`],
    ['Combos named', both ? '2' : `${S.stats.combos}`],
    ['Score', both ? '2,840 + key bonus' : S.score.toLocaleString('en-US')],
  ], 96, 324, 476);
  // Witness row with its caption clear below it — no text under the faces.
  RIVALS.slice(0, 5).forEach((rival, i) => drawRivalFace(ctx, rival, 150 + i * 74, 554, 23));
  text(ctx, 'the rivals witnessed it', 298, 592, 12, '#7a5a34', 'center', 'italic');
  drawVaultKey(ctx, 182, 632, 38, -0.2);
  text(ctx, 'THE VAULT KEY IS YOURS', 402, 622, 18, '#8a6a1c');
  text(ctx, 'Madame Vesper bows, exactly once.', 402, 648, 13.5, '#7a5a34', 'center', 'italic');
  // Right page: defeat.
  ledgerPage(ctx, 668, 100, 556, 596);
  drawVesper(ctx, 772, 188, 44, 'smug');
  text(ctx, 'MADAME VESPER', 972, 150, 24, '#8f1f2e');
  text(ctx, 'fox croupier, keeper of the key', 972, 176, 13.5, '#7a5a34', 'center', 'italic');
  stamp(ctx, 972, 252, 'DEFEAT', '#8f1f2e', 0.07);
  ledgerRows(ctx, [
    ['Your life', both ? '3600 → 0' : `${S.lifeP}`],
    ['Vesper\u2019s life remaining', both ? '4200' : `${S.lifeO}`],
    ['Candles burned out', both ? '7 of 7' : `${S.candlesSpent} of 7`],
    ['Vault hands left', both ? '0 — it shut' : `${S.vaultHands}`],
    ['Traps she walked into', both ? '1' : `${S.stats.trapsFired}`],
    ['What she took', 'the key · your best card'],
    ['Her advice', '\u201CTurn earlier, darling.\u201D'],
  ], 708, 324, 476);
  // Kept-card fan left, its caption clear to the right — no text under art.
  for (let i = 0; i < 5; i++) drawCardBack(ctx, 766 + i * 40, 560, 44, 62, (i - 2) * 0.16);
  text(ctx, 'she keeps your best card', 1082, 562, 12, '#7a5a34', 'center', 'italic');
  drawFoxPaw(ctx, 792, 634, 34, 0.4);
  text(ctx, 'HER PAW STAMPS THE PAGE', 1012, 622, 18, '#8f1f2e');
  text(ctx, 'The ledger never forgets a hand.', 1012, 648, 13.5, '#7a5a34', 'center', 'italic');
  // Candle stubs along the ledger spine.
  for (let i = 0; i < 5; i++) drawCandle(ctx, 596 + i * 22, 742, 20 + (i % 3) * 7, i < 2);
  if (both) {
    drawButton(ctx, S, 500, 716, 280, 44, '▶ DUEL AGAIN [R]', 'restart', { primary: true, size: 17 });
  } else if (S.result === 'win') {
    drawButton(ctx, S, 470, 716, 340, 44, '▶ TAKE THE KEY & DUEL AGAIN [R]', 'restart', { primary: true, size: 16 });
  } else {
    drawButton(ctx, S, 470, 716, 340, 44, '▶ CHALLENGE HER AGAIN [R]', 'restart', { primary: true, size: 16 });
  }
  drawPopups(ctx, S);
}
