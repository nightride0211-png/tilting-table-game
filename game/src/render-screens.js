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
  const parlourStyle = {
    'Candle Parlour': { rim: '#c9862e', strip: '#e8b64c', tag: 'CANDLE' },
    'Vault Parlour': { rim: '#8c7ab8', strip: '#6b5a9e', tag: 'VAULT' },
    'Orchard Parlour': { rim: '#7da653', strip: '#4c7a3a', tag: 'ORCHARD' },
    'Tide Parlour': { rim: '#5a9ec9', strip: '#2e6b99', tag: 'TIDE' },
  };
  TABLES.forEach((table, i) => {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = 40 + col * 158;
    const y = 112 + row * 108;
    const w = 146;
    const h = 98;
    const style = parlourStyle[table.parlour];
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, table.locked ? '#3a3340' : '#4a3421');
    g.addColorStop(1, table.locked ? '#241f2c' : '#2e1f12');
    rr(ctx, x, y, w, h, 9);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = table.index === 35 ? '#ffd94d' : 'rgba(201,162,39,0.55)';
    ctx.lineWidth = table.index === 35 ? 2.6 : 1.4;
    ctx.stroke();
    // Parlour strip + tag across the tile top.
    ctx.save();
    rr(ctx, x, y, w, h, 9);
    ctx.clip();
    ctx.fillStyle = style.strip;
    ctx.fillRect(x, y, w, 5);
    ctx.restore();
    // Mini table: felt shade, rim tone, centre emblem and candle count all
    // vary by parlour and table, so the atlas reads as 36 different tables.
    const tcx = x + w / 2;
    const tcy = y + 42;
    paintWoodRim(ctx, tcx, tcy, 52, 27, 9);
    ctx.strokeStyle = style.rim;
    ctx.lineWidth = 2.6;
    ellipse(ctx, tcx, tcy, 50, 25.5);
    ctx.stroke();
    paintFelt(ctx, tcx, tcy, 44, 21, table.felt, 100 + i);
    if (table.locked) {
      ctx.fillStyle = 'rgba(24,20,36,0.48)';
      ellipse(ctx, tcx, tcy, 44, 21);
      ctx.fill();
    }
    // Centre inlay emblem, four families cycling by table.
    ctx.save();
    ctx.translate(tcx, tcy);
    ctx.strokeStyle = 'rgba(255,233,168,0.75)';
    ctx.fillStyle = 'rgba(255,233,168,0.75)';
    ctx.lineWidth = 1.6;
    const emblem = i % 4;
    if (emblem === 0) {
      ellipse(ctx, 0, 0, 15, 8);
      ctx.stroke();
    } else if (emblem === 1) {
      ctx.beginPath();
      ctx.moveTo(0, -10); ctx.lineTo(13, 0); ctx.lineTo(0, 10); ctx.lineTo(-13, 0);
      ctx.closePath(); ctx.stroke();
    } else if (emblem === 2) {
      for (let k = 0; k < 4; k++) {
        ctx.save();
        ctx.rotate((k / 4) * Math.PI * 2);
        ctx.beginPath();
        ctx.moveTo(0, -12); ctx.lineTo(4, 0); ctx.lineTo(-4, 0);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    } else {
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
        const r = k % 2 ? 6 : 13;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r * 0.72;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
    // Cards on the mini table: count and fan vary.
    const cardCount = 2 + (i % 3 === 2 ? 1 : 0);
    for (let k = 0; k < cardCount; k++) {
      const off = (k - (cardCount - 1) / 2) * 19;
      drawCardBack(ctx, tcx + off, tcy - 1 + Math.abs(off) * 0.08, 14, 20, off * 0.016);
    }
    text(ctx, ['♠', '♥', '♣', '♦'][i % 4], tcx, tcy - 17, 13, '#ffe9a8');
    // Candles on the rim: one to three, lit unless the table is locked.
    const candleCount = (i % 3) + 1;
    for (let k = 0; k < candleCount; k++) {
      const side = k === 2 ? 1 : -1;
      const cxp = tcx + side * (40 + (k === 1 ? 9 : 0));
      drawCandle(ctx, cxp, tcy + 17, 15 + ((i + k) % 3) * 3, !table.locked, 0.68);
    }
    const name = table.name.length > 19 ? table.name.slice(0, 18) + '…' : table.name;
    text(ctx, name, tcx, y + 76, 11.5, table.locked ? '#9a92a8' : '#ffe9a8');
    text(ctx, table.owner.name, tcx, y + 90, 10, '#cdbb96', 'center', 'normal');
    if (table.locked) {
      text(ctx, '🔒', x + w - 16, y + 16, 15, '#cfc4de');
    } else {
      for (let sIdx = 0; sIdx < 3; sIdx++) {
        text(ctx, '★', x + 16 + sIdx * 15, y + 16, 14, sIdx < table.stars ? '#ffd94d' : 'rgba(255,240,200,0.3)');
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
// One outcome fills the scene — VICTORY with the key, or DEFEAT under her
// paw. The other outcome is only a small stamped alternate in the corner,
// never a second ledger with contradictory life totals.
function stamp(ctx, x, y, word, colour, angle, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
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
  const victory = S.result !== 'loss';
  // One outcome is the whole scene; the other is only a small stamped
  // alternate in the corner, with no second set of life totals to contradict
  // the primary ledger.
  ledgerPage(ctx, 64, 100, 742, 600);
  if (victory) {
    drawWren(ctx, 176, 208, 52);
    text(ctx, 'WREN HALLOWAY', 470, 152, 30, '#274b73');
    text(ctx, 'duelist of the low edge — the key is hers', 470, 182, 15, '#7a5a34', 'center', 'italic');
    stamp(ctx, 470, 252, 'VICTORY', '#1f7a45', -0.07);
    ledgerRows(ctx, [
      ['Vesper\u2019s life', both ? '4200 → 0' : `${S.lifeO}`],
      ['Your life remaining', both ? '3600' : `${S.lifeP}`],
      ['Candles spent', both ? '2 of 7' : `${S.candlesSpent} of 7`],
      ['Table rotations', both ? '2' : `${S.stats.rotations}`],
      ['Clashes won · best streak', both ? '4 · ×3' : `${S.stats.clashesWon} · ×${S.bestStreak}`],
      ['Combos named', both ? '2' : `${S.stats.combos}`],
      ['Score', both ? '2,840 + key bonus' : S.score.toLocaleString('en-US')],
    ], 120, 336, 630);
    // The winning hand, fanned under the rows.
    const fan = ['Candle Knight', 'Lantern Moth', 'Brassback Tortoise'];
    fan.forEach((name, i) => {
      const kind = MONSTERS.find((m) => m.name === name);
      drawCardFace(ctx, { kind, bonus: 0 }, 218 + i * 106, 612, 96, 132, { angle: (i - 1) * 0.14 });
    });
    drawVaultKey(ctx, 640, 596, 44, -0.2);
    text(ctx, 'THE VAULT KEY IS YOURS', 640, 652, 19, '#8a6a1c');
    text(ctx, 'Madame Vesper bows, exactly once.', 640, 678, 13.5, '#7a5a34', 'center', 'italic');
  } else {
    drawVesper(ctx, 176, 200, 50, 'smug');
    text(ctx, 'MADAME VESPER', 470, 152, 30, '#8f1f2e');
    text(ctx, 'fox croupier, keeper of the key', 470, 182, 15, '#7a5a34', 'center', 'italic');
    stamp(ctx, 470, 252, 'DEFEAT', '#8f1f2e', 0.06);
    ledgerRows(ctx, [
      ['Your life', `${S.lifeP}`],
      ['Vesper\u2019s life remaining', `${S.lifeO}`],
      ['Candles burned out', `${S.candlesSpent} of 7`],
      ['Vault hands left', `${S.vaultHands}`],
      ['Traps she walked into', `${S.stats.trapsFired}`],
      ['What she took', 'the key · your best card'],
      ['Her advice', '\u201CTurn earlier, darling.\u201D'],
    ], 120, 336, 630);
    for (let i = 0; i < 5; i++) drawCardBack(ctx, 252 + i * 66, 612, 58, 82, (i - 2) * 0.14);
    text(ctx, 'she keeps your best card', 640, 600, 14, '#7a5a34', 'center', 'italic');
    drawFoxPaw(ctx, 640, 652, 36, 0.4);
    text(ctx, 'HER PAW STAMPS THE PAGE', 640, 692, 17, '#8f1f2e');
  }
  // Right scene column: the loser, the witnesses, the alternate stamp.
  if (victory) {
    drawVesper(ctx, 1032, 232, 54, 'angry');
    text(ctx, 'MADAME VESPER', 1032, 382, 19, '#ffb3a0');
    text(ctx, 'beaten at her own table', 1032, 404, 13, '#cdbb96', 'center', 'italic');
  } else {
    drawWren(ctx, 1032, 240, 54);
    text(ctx, 'WREN HALLOWAY', 1032, 382, 19, '#9fe8b4');
    text(ctx, 'the vault shuts without her', 1032, 404, 13, '#cdbb96', 'center', 'italic');
  }
  RIVALS.slice(0, 5).forEach((rival, i) => drawRivalFace(ctx, rival, 896 + i * 68, 460, 26));
  text(ctx, 'the rivals witnessed it', 1032, 502, 13, '#cdbb96', 'center', 'italic');
  // Candle stubs: the spent ones stay burned.
  for (let i = 0; i < 7; i++) {
    drawCandle(ctx, 900 + i * 44, 566, 24 + (i % 3) * 6, i >= (both ? 2 : S.candlesSpent));
  }
  text(ctx, both ? '2 candles spent · 5 still burning' : `${S.candlesSpent} candles spent`, 1032, 584, 12.5, '#f0dcb2');
  // The alternate outcome, small and clearly secondary — no numbers.
  ctx.save();
  ctx.translate(1032, 652);
  ctx.rotate(victory ? 0.06 : -0.06);
  ctx.strokeStyle = victory ? 'rgba(255,138,122,0.85)' : 'rgba(159,232,180,0.85)';
  ctx.lineWidth = 2.6;
  rr(ctx, -132, -34, 264, 68, 10);
  ctx.stroke();
  ctx.lineWidth = 1.2;
  rr(ctx, -125, -28, 250, 56, 8);
  ctx.stroke();
  text(ctx, victory ? 'or the vault keeps her —' : 'or turn the table earlier —', 0, -13, 13.5,
    victory ? 'rgba(255,179,160,0.95)' : 'rgba(159,232,180,0.95)', 'center', 'italic');
  text(ctx, victory ? 'DEFEAT' : 'VICTORY', 0, 14, 27,
    victory ? 'rgba(255,138,122,0.95)' : 'rgba(159,232,180,0.95)');
  ctx.restore();
  if (both) {
    drawButton(ctx, S, 500, 716, 280, 44, '▶ DUEL AGAIN [R]', 'restart', { primary: true, size: 17 });
  } else if (S.result === 'win') {
    drawButton(ctx, S, 470, 716, 340, 44, '▶ TAKE THE KEY & DUEL AGAIN [R]', 'restart', { primary: true, size: 16 });
  } else {
    drawButton(ctx, S, 470, 716, 340, 44, '▶ CHALLENGE HER AGAIN [R]', 'restart', { primary: true, size: 16 });
  }
  drawPopups(ctx, S);
}
