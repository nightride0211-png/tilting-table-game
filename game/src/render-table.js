// render-table.js — the duel scene: lamplit room, Madame Vesper large
// centre-top, the round felt table filling the frame, summoned monsters
// standing from their cards, both hands, life totals, the ROTATE verb with
// its forecast, rival row, move log, tools and candles. Also registers the
// click regions input.js dispatches on.

import { effectiveAtk, suitById, SUITS } from './cards.js';
import { RIVALS } from './characters.js';
import {
  drawCardBack, drawCardFace, drawCandle, drawCreature, drawFoxPaw, drawPlaque,
  drawRivalFace, drawSpeech, drawVaultKey, drawVesper, drawWren, ellipse, fitFontSize,
  paintFelt, paintWoodRim, rr, seeded, shadowEllipse, text, textShadow,
} from './art.js';

export const W = 1280;
export const H = 800;
export const TABLE = { cx: 640, cy: 458, rx: 392, ry: 260 };
export const SLOT_X = [472, 640, 808];
export const OPP_FIELD_Y = 368;
export const PLAYER_FIELD_Y = 516;
// Face-down set cards sit in the felt gap just right of their monster slot,
// level with the flat card — fully visible, never buried behind the name
// plate below or (on Vesper's side) behind her waistcoat.
export function trapSlotX(i) { return SLOT_X[i] + 84; }

export function hit(S, x, y, w, h, action, data = {}) {
  S.hits.push({ x, y, w, h, action, ...data });
}

export function drawButton(ctx, S, x, y, w, h, label, action, opts = {}) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (opts.primary) {
    g.addColorStop(0, '#e8b64c');
    g.addColorStop(1, '#b97e1e');
  } else if (opts.danger) {
    g.addColorStop(0, '#a83a44');
    g.addColorStop(1, '#6e1f2a');
  } else {
    g.addColorStop(0, '#3d5a45');
    g.addColorStop(1, '#22392b');
  }
  shadowEllipse(ctx, x + w / 2, y + h + 2, w / 2, 5, 0.35);
  rr(ctx, x, y, w, h, 9);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = opts.primary ? '#ffe9a8' : '#c9a227';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  textShadow(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 16, opts.primary ? '#3a2410' : '#ffe9a8');
  if (action) hit(S, x, y, w, h, action, opts.data || {});
}

// The room behind the table: panelled walls, cool blue arched windows,
// hanging lamps, shelves of jars and ledgers, floorboards and a rug.
export function drawRoom(ctx, S) {
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#2a1d2e');
  wall.addColorStop(0.55, '#3a2430');
  wall.addColorStop(1, '#241612');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  // Wall panels.
  const rng = seeded(12);
  ctx.strokeStyle = 'rgba(201,162,39,0.13)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    rr(ctx, 24 + i * 158, 86, 132, 470, 8);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,170,0.028)';
  for (let i = 0; i < 500; i++) ctx.fillRect(rng() * W, rng() * 580, 2, 2);
  // Arched blue windows, left and right of Vesper.
  for (const wx of [268, 940]) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(wx - 62, 330);
    ctx.lineTo(wx - 62, 150);
    ctx.quadraticCurveTo(wx, 62, wx + 62, 150);
    ctx.lineTo(wx + 62, 330);
    ctx.closePath();
    const sky = ctx.createLinearGradient(0, 70, 0, 330);
    sky.addColorStop(0, '#16294d');
    sky.addColorStop(0.6, '#274b73');
    sky.addColorStop(1, '#3d6b99');
    ctx.fillStyle = sky;
    ctx.fill();
    ctx.clip();
    // Moon and stars.
    ctx.fillStyle = '#f7ecd2';
    ctx.beginPath(); ctx.arc(wx + 30, 128, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#274b73';
    ctx.beginPath(); ctx.arc(wx + 40, 120, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    const srng = seeded(wx);
    for (let i = 0; i < 42; i++) ctx.fillRect(wx - 58 + srng() * 116, 84 + srng() * 220, 1.8, 1.8);
    // Rooftops.
    ctx.fillStyle = '#101c33';
    ctx.beginPath();
    ctx.moveTo(wx - 62, 330);
    ctx.lineTo(wx - 62, 282); ctx.lineTo(wx - 30, 256); ctx.lineTo(wx - 6, 282);
    ctx.lineTo(wx + 22, 264); ctx.lineTo(wx + 44, 288); ctx.lineTo(wx + 62, 276);
    ctx.lineTo(wx + 62, 330);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd94d';
    for (const [lx, ly] of [[-38, 300], [-14, 308], [16, 296], [40, 306]]) ctx.fillRect(wx + lx, ly, 5, 7);
    ctx.restore();
    ctx.strokeStyle = '#5a3a1e';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(wx - 62, 330);
    ctx.lineTo(wx - 62, 150);
    ctx.quadraticCurveTo(wx, 62, wx + 62, 150);
    ctx.lineTo(wx + 62, 330);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wx, 86); ctx.lineTo(wx, 330);
    ctx.moveTo(wx - 62, 212); ctx.lineTo(wx + 62, 212);
    ctx.stroke();
  }
  // Shelves with jars, books and a spare deck, top corners.
  for (const sx of [18, 1078]) {
    ctx.fillStyle = '#4a2f16';
    ctx.fillRect(sx, 150, 184, 9);
    const jrng = seeded(sx);
    let bx = sx + 8;
    while (bx < sx + 168) {
      const bw = 13 + jrng() * 12;
      const bh = 34 + jrng() * 30;
      const cols = ['#7a2c3a', '#274b73', '#1f5c40', '#8a6a1c', '#4a2c5a', '#a85a2e'];
      ctx.fillStyle = cols[Math.floor(jrng() * cols.length)];
      rr(ctx, bx, 150 - bh, bw, bh, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,233,168,0.75)';
      ctx.fillRect(bx + 2, 150 - bh + 6, bw - 4, 3);
      bx += bw + 3;
    }
  }
  // Hanging lamps.
  for (const lx of [150, 640, 1130]) {
    ctx.strokeStyle = '#1a1208';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 44); ctx.stroke();
    const glow = ctx.createRadialGradient(lx, 74, 4, lx, 74, 150);
    glow.addColorStop(0, 'rgba(255,205,110,0.4)');
    glow.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, 74, 150, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a1c';
    ctx.beginPath();
    ctx.moveTo(lx - 30, 72);
    ctx.quadraticCurveTo(lx, 34, lx + 30, 72);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a4310';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(lx, 76, 9, 0, Math.PI * 2); ctx.fill();
  }
  // Floorboards and rug under the table.
  const floor = ctx.createLinearGradient(0, 600, 0, H);
  floor.addColorStop(0, '#3a2414');
  floor.addColorStop(1, '#241407');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 600, W, 200);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 118 - 40, 800);
    ctx.lineTo(430 + i * 38, 600);
    ctx.stroke();
  }
  ctx.save();
  ellipse(ctx, 640, 700, 540, 118);
  ctx.clip();
  ctx.fillStyle = '#5e2233';
  ctx.fillRect(80, 570, 1120, 260);
  ctx.strokeStyle = 'rgba(233,201,104,0.5)';
  for (const r of [0.92, 0.74, 0.55]) {
    ctx.lineWidth = 3;
    ellipse(ctx, 640, 700, 540 * r, 118 * r);
    ctx.stroke();
  }
  const rrng = seeded(4);
  ctx.fillStyle = 'rgba(255,220,180,0.06)';
  for (let i = 0; i < 900; i++) ctx.fillRect(110 + rrng() * 1060, 590 + rrng() * 220, 2.4, 1.4);
  ctx.restore();
  // Warm centre light, cool edges.
  const vig = ctx.createRadialGradient(640, 400, 240, 640, 420, 820);
  vig.addColorStop(0, 'rgba(255,190,100,0.10)');
  vig.addColorStop(0.65, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4,6,18,0.5)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

// Title banner: game name, rule sentence, scale numbers, vault deadline.
function drawTitleBanner(ctx, S) {
  drawPlaque(ctx, 10, 8, 448, 66);
  textShadow(ctx, 'THE TILTING TABLE', 234, 30, 34, '#ffe9a8');
  text(ctx, 'Turn the table — the suit under the needle becomes trump.', 234, 58, 14.5, '#f0dcb2', 'center', 'italic');
  drawPlaque(ctx, 822, 8, 448, 66);
  textShadow(ctx, '36 tables · 72 card kinds · 12 rivals', 1046, 29, 19, '#ffe9a8');
  text(ctx, `18 combos · vault shuts in ${S.vaultHands} hands · hand ${S.turn}`, 1046, 55, 15, '#ffb3a0');
}

// Vesper's hand: fanned card backs (faces only after a peek), with count.
function drawOpponentHand(ctx, S) {
  const n = S.handO.length;
  const cx = 352;
  const cy = 142;
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1) - 0.5;
    const x = cx + t * 150;
    const y = cy + Math.abs(t) * 22;
    if (S.peeked) {
      drawCardFace(ctx, S.handO[i], x, y, 58, 84, { angle: t * 0.42 });
    } else {
      drawCardBack(ctx, x, y, 58, 84, t * 0.42);
    }
  }
  drawPlaque(ctx, cx - 92, cy + 52, 184, 30);
  text(ctx, S.peeked ? 'VESPER\u2019S HAND — PEEKED' : `VESPER\u2019S HAND × ${n}`, cx, cy + 68, 14, '#ffe9a8');
}

// Suit medallions around the rim; the current trump sits under the needle
// at the right, the next suit waits at the top where the arrow will carry it.
function drawSuitMedallions(ctx, S) {
  const { cx, cy, rx, ry } = TABLE;
  const positions = [
    { angle: 0, label: 'TRUMP' },              // right, under the needle
    { angle: -Math.PI * 0.30, label: 'NEXT' }, // top-right, arrow carries it to the needle
    { angle: Math.PI, label: '' },             // left
    { angle: Math.PI * 0.78, label: '' },      // bottom-left
  ];
  const order = [S.trump];
  let cur = S.trump;
  for (let i = 0; i < 3; i++) {
    const idx = SUITS.findIndex((s) => s.id === cur);
    cur = SUITS[(idx + 1) % SUITS.length].id;
    order.push(cur);
  }
  // order[0]=right(current), order[1]=top(next), then left, bottom follow
  // the turn sequence so the picture matches the logic.
  const placed = [order[0], order[1], order[3], order[2]];
  positions.forEach((pos, i) => {
    const suit = suitById(placed[i]);
    const x = cx + Math.cos(pos.angle) * (rx - 17);
    const y = cy + Math.sin(pos.angle) * (ry - 15);
    const isTrump = i === 0;
    const isNext = i === 1;
    if (isTrump || (isNext && S.forecast)) {
      const glow = ctx.createRadialGradient(x, y, 4, x, y, 52);
      glow.addColorStop(0, isTrump ? 'rgba(255,217,77,0.75)' : 'rgba(255,140,120,0.65)');
      glow.addColorStop(1, 'rgba(255,180,60,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y, 52, 0, Math.PI * 2); ctx.fill();
    }
    const g = ctx.createRadialGradient(x - 7, y - 8, 3, x, y, 27);
    g.addColorStop(0, '#fff3d6');
    g.addColorStop(0.55, suit.pale);
    g.addColorStop(1, suit.colour);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 25, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = isTrump ? '#ffd94d' : '#8a6a1c';
    ctx.lineWidth = isTrump ? 4 : 2.4;
    ctx.stroke();
    text(ctx, suit.glyph, x, y + 1, 30, suit.dark);
    if (pos.label) {
      const lx = x + (i === 0 ? -6 : -64);
      const ly = y + (i === 0 ? 42 : -30);
      drawPlaque(ctx, lx - 44, ly - 13, 88, 26);
      text(ctx, isTrump ? `${suit.glyph} TRUMP` : `${suit.glyph} NEXT`, lx, ly + 1, 13.5, isTrump ? '#ffd94d' : '#ffb3a0');
    }
  });
  // Brass needle at the right rim, pointing in at the trump medallion.
  const nx = cx + rx + 6;
  const ny = cy;
  ctx.save();
  ctx.translate(nx, ny);
  const ng = ctx.createLinearGradient(0, -16, 0, 16);
  ng.addColorStop(0, '#ffe9a8');
  ng.addColorStop(1, '#8a6a1c');
  ctx.fillStyle = ng;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(16, -13);
  ctx.lineTo(16, 13);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a4310';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath(); ctx.arc(18, 0, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#c9a227'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7a1f1f';
  ctx.beginPath(); ctx.arc(18, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The big curved brass arrow: ROTATE 90°, drawn around the top-right rim
// from the NEXT suit toward the needle, with ghost cards sliding.
function drawRotateArrow(ctx, S) {
  const { cx, cy, rx, ry } = TABLE;
  const preview = !!S.forecast;
  ctx.save();
  ctx.globalAlpha = preview ? 1 : 0.82;
  const start = -Math.PI * 0.36;
  const end = -Math.PI * 0.045;
  const arcRx = rx + 20;
  const arcRy = ry + 20;
  // Glow underlay then brass band.
  for (const [width, colour] of [[30, 'rgba(255,180,60,0.30)'], [19, '#c9862e'], [11, '#e9c968']]) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(cx, cy, arcRx, arcRy, 0, start, end);
    ctx.stroke();
  }
  // Arrowhead at the end, tangent to the arc.
  const ex = cx + Math.cos(end) * arcRx;
  const ey = cy + Math.sin(end) * arcRy;
  const tangent = Math.atan2(Math.cos(end) * arcRy, -Math.sin(end) * arcRx);
  ctx.translate(ex, ey);
  ctx.rotate(tangent);
  const hg = ctx.createLinearGradient(-10, -30, 46, 30);
  hg.addColorStop(0, '#ffe9a8');
  hg.addColorStop(1, '#b97e1e');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(48, 0);
  ctx.lineTo(-14, -30);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-14, 30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a4310';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
  // Label riding the arrow, clear of Vesper's face.
  ctx.save();
  ctx.translate(958, 252);
  ctx.rotate(0.72);
  drawPlaque(ctx, -86, -17, 172, 34);
  textShadow(ctx, 'ROTATE TABLE 90°', 0, 1, 17, '#ffd94d');
  ctx.restore();
  if (preview) drawGhostSlides(ctx, S);
}

// Ghost outlines where loose face-down cards will slide when the table
// turns: your set cards glide up to her side, hers glide down to yours.
function drawGhostSlides(ctx, S) {
  ctx.save();
  ctx.setLineDash([7, 6]);
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 3; i++) {
    if (S.trapsP[i]) {
      const x = trapSlotX(i);
      ctx.strokeStyle = 'rgba(255,179,160,0.95)';
      rr(ctx, x - 21, OPP_FIELD_Y + 48 - 30, 42, 60, 8);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255,179,160,0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 30, PLAYER_FIELD_Y + 40);
      ctx.quadraticCurveTo(x + 78, TABLE.cy, x + 30, OPP_FIELD_Y + 56);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,179,160,0.95)';
      ctx.beginPath();
      ctx.moveTo(x + 30, OPP_FIELD_Y + 42);
      ctx.lineTo(x + 19, OPP_FIELD_Y + 63);
      ctx.lineTo(x + 44, OPP_FIELD_Y + 61);
      ctx.closePath();
      ctx.fill();
      ctx.setLineDash([7, 6]);
      ctx.lineWidth = 2.6;
    }
    if (S.trapsO[i]) {
      const x = trapSlotX(i);
      ctx.strokeStyle = 'rgba(159,232,180,0.95)';
      rr(ctx, x - 21, PLAYER_FIELD_Y + 48 - 30, 42, 60, 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// One field slot: flat card on the felt, creature standing up from it,
// name + effective ATK plate, trump glow, selection ring.
function drawFieldSlot(ctx, S, card, x, y, side, slot) {
  const selected = side === 'P' && S.selectedField === slot;
  // Slot outline on the felt.
  ctx.save();
  ctx.strokeStyle = selected ? '#ffd94d' : 'rgba(255,240,200,0.38)';
  ctx.lineWidth = selected ? 3.4 : 2;
  ctx.setLineDash(card ? [] : [8, 7]);
  ellipse(ctx, x, y + 50, 76, 24);
  ctx.stroke();
  ctx.setLineDash([]);
  if (!card) {
    text(ctx, side === 'P' ? 'SUMMON HERE' : 'EMPTY', x, y + 4, 14, 'rgba(255,240,200,0.6)');
    ctx.restore();
    hit(S, x - 74, y - 62, 148, 132, side === 'P' ? 'fieldSlot' : 'oppSlot', { slot });
    return;
  }
  const suit = suitById(card.kind.suit);
  const isTrump = card.kind.suit === S.trump;
  if (isTrump) {
    const glow = ctx.createRadialGradient(x, y - 6, 8, x, y - 6, 92);
    glow.addColorStop(0, 'rgba(255,217,77,0.4)');
    glow.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y - 6, 92, 0, Math.PI * 2); ctx.fill();
  }
  // The card lying flat, in perspective, creature rising from it.
  shadowEllipse(ctx, x, y + 56, 66, 15, 0.4);
  ctx.beginPath();
  ctx.moveTo(x - 58, y + 34);
  ctx.lineTo(x + 58, y + 34);
  ctx.lineTo(x + 70, y + 64);
  ctx.lineTo(x - 70, y + 64);
  ctx.closePath();
  const cg = ctx.createLinearGradient(x, y + 30, x, y + 66);
  cg.addColorStop(0, '#fff8e6');
  cg.addColorStop(1, '#e2cda0');
  ctx.fillStyle = cg;
  ctx.fill();
  ctx.strokeStyle = suit.dark;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.strokeStyle = suit.colour;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - 50, y + 39);
  ctx.lineTo(x + 50, y + 39);
  ctx.lineTo(x + 60, y + 60);
  ctx.lineTo(x - 60, y + 60);
  ctx.closePath();
  ctx.stroke();
  text(ctx, suit.glyph, x, y + 50, 17, suit.colour);
  // Summon rise: scale + lift in the first half-second.
  const age = S.time - (card.born || 0);
  const rise = age < 0.55 ? age / 0.55 : 1;
  const ease = 1 - Math.pow(1 - rise, 3);
  const bob = Math.sin(S.time * 2 + slot * 1.7 + (side === 'O' ? 2 : 0)) * 2.4;
  const cs = 47 * (0.55 + 0.45 * ease);
  drawCreature(ctx, card.kind.creature, x, y - 2 - (1 - ease) * 26 + bob, cs, suit);
  if (rise < 1) {
    ctx.strokeStyle = 'rgba(255,233,168,0.85)';
    ctx.lineWidth = 3;
    ellipse(ctx, x, y + 52, 30 + rise * 44, 8 + rise * 11);
    ctx.stroke();
  }
  // Name + ATK plate under the card. Text is fitted to the plate width so
  // long names / TRUMP lines never spill past the plate edge.
  const atk = effectiveAtk(card, S.trump, side === 'P' ? S.fieldP : S.fieldO);
  drawPlaque(ctx, x - 71, y + 66, 142, 38);
  const plateName = card.kind.name.toUpperCase();
  text(ctx, plateName, x, y + 78,
    fitFontSize(ctx, plateName, card.kind.name.length > 17 ? 11.5 : 13, 124), '#ffe9a8');
  const atkLine = `${suit.glyph} ATK ${atk}${isTrump ? ' · TRUMP' : ''}`;
  text(ctx, atkLine, x, y + 94, fitFontSize(ctx, atkLine, 14, 124), isTrump ? '#ffd94d' : '#f0dcb2');
  if (side === 'P' && S.attacked.has(card.uid)) {
    text(ctx, 'SPENT', x, y - 72, 13, 'rgba(255,240,200,0.75)');
  }
  ctx.restore();
  hit(S, x - 76, y - 66, 152, 176, side === 'P' ? 'fieldSlot' : 'oppSlot', { slot });
}

// Face-down set cards (the loose cards that slide on a rotation), drawn
// after the field slots so they sit fully visible in the gap beside each
// monster instead of half-hidden behind its name plate.
function drawTrapRow(ctx, S, traps, fieldY, side) {
  const y = fieldY + 48;
  traps.forEach((card, i) => {
    const x = trapSlotX(i);
    if (card) {
      drawCardBack(ctx, x, y, 38, 54, side === 'O' ? Math.PI : 0);
      drawPlaque(ctx, x - 17, y - 9, 34, 18);
      text(ctx, 'SET', x, y + 1, 10.5, '#d8b4fe');
    } else {
      ctx.save();
      ctx.strokeStyle = 'rgba(216,180,254,0.35)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.8;
      rr(ctx, x - 19, y - 27, 38, 54, 8);
      ctx.stroke();
      ctx.restore();
    }
    hit(S, x - 24, y - 32, 48, 64, side === 'P' ? 'trapSlot' : 'oppTrapSlot', { slot: i });
  });
}

// Centre hub: brass compass the needle answers to, trump suit in the middle.
function drawHub(ctx, S) {
  // Small and low in the gap between the rows, clear of every plate's text.
  const cx = 552;
  const cy = TABLE.cy + 12;
  const suit = suitById(S.trump);
  const spin = S.rotateAnim > 0 ? (1 - S.rotateAnim) * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(cx, cy);
  shadowEllipse(ctx, 0, 4, 24, 7, 0.4);
  const g = ctx.createRadialGradient(-6, -7, 3, 0, 0, 24);
  g.addColorStop(0, '#ffe9a8');
  g.addColorStop(0.6, '#c9a227');
  g.addColorStop(1, '#7a5a14');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a4310';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.save();
  ctx.rotate(spin);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = i % 2 ? '#8a6a1c' : '#fff3d6';
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(6.5, 0);
    ctx.lineTo(-6.5, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = suit.dark;
  ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  text(ctx, suit.glyph, 0, 1, 15, suit.pale);
  ctx.restore();
}

// Life nameplate for Vesper, on the table rim under her chin.
function drawVesperPlate(ctx, S) {
  drawPlaque(ctx, 244, 232, 216, 54);
  textShadow(ctx, 'MADAME VESPER', 352, 249, 16, '#ffe9a8');
  textShadow(ctx, `♥ ${S.lifeO}`, 352, 272, 25, '#ff8a7a');
  hit(S, 244, 232, 216, 54, 'vesperPlate');
}

// Left column: move log, rival row, Wren's portrait and life.
function drawLeftColumn(ctx, S) {
  drawPlaque(ctx, 10, 84, 206, 226, 'MOVE LOG');
  S.log.slice(0, 5).forEach((entry, i) => {
    const y = 128 + i * 36;
    text(ctx, entry.title, 22, y, 12.5, '#ffe9a8', 'left');
    text(ctx, entry.payoff, 22, y + 15, 11.5, '#cdbb96', 'left', 'normal');
  });
  drawPlaque(ctx, 10, 320, 206, 282, 'RIVALS AT THE RIM');
  RIVALS.slice(0, 5).forEach((rival, i) => {
    const y = 372 + i * 46;
    drawRivalFace(ctx, rival, 42, y, 21);
    text(ctx, rival.name, 72, y - 9, 13.5, '#ffe9a8', 'left');
    text(ctx, `${rival.role} · ${rival.wins} wins`, 72, y + 9, 11, '#cdbb96', 'left', 'normal');
  });
  // Wren, bottom-left, with her life total.
  drawPlaque(ctx, 10, 612, 206, 178);
  drawWren(ctx, 66, 678, 40);
  text(ctx, 'YOU ARE', 152, 640, 12, '#cdbb96');
  textShadow(ctx, 'WREN', 152, 662, 22, '#ffe9a8');
  text(ctx, 'HALLOWAY', 152, 684, 13, '#f0dcb2');
  textShadow(ctx, `♥ ${S.lifeP}`, 152, 722, 30, '#9fe8b4');
  text(ctx, `wax ${'●'.repeat(Math.min(6, S.wax))}${'○'.repeat(Math.max(0, 6 - S.wax))}`, 152, 754, 14, '#e9c968');
  hit(S, 10, 612, 206, 178, 'wrenPlate');
}

// Right column: rotate forecast, tools with costs/keys, candles and vault.
function drawRightColumn(ctx, S) {
  // Forecast / rotate panel.
  drawPlaque(ctx, 1064, 150, 206, 232, S.forecast ? 'IF YOU TURN IT…' : 'ROTATE THE TABLE');
  if (S.forecast) {
    const f = S.forecast;
    textShadow(ctx, `${f.suit.glyph} ${f.suit.name} TRUMP`, 1167, 196, 19, f.suit.pale);
    text(ctx, `+400 ATK to ${f.suit.name.toLowerCase()} monsters`, 1167, 218, 12, '#f0dcb2');
    const lines = [
      f.looseP ? `${f.looseP} loose card${f.looseP===1?'':'s'} slide to Vesper` : 'your side holds no loose cards',
      f.looseO ? `${f.looseO} loose card slides to you` : 'her side holds no loose cards',
      'brass-tray monsters stay locked',
      `VESPER ${S.lifeO} → ${f.lifeAfter} forecast`,
      'cost: 1 candle · she draws +1',
    ];
    lines.forEach((line, i) => {
      text(ctx, line, 1167, 242 + i * 20, 12, i === 3 ? '#ffb3a0' : '#e8dcc0', 'center', i === 3 ? 'bold' : 'normal');
    });
    drawButton(ctx, S, 1076, 346, 88, 30, 'TURN IT ⏎', 'confirmRotate', { primary: true, size: 14 });
    drawButton(ctx, S, 1170, 346, 88, 30, 'NOT YET', 'cancelRotate', { size: 14 });
  } else {
    const suit = suitById(S.trump);
    text(ctx, `${suit.glyph} ${suit.name} is trump now`, 1167, 198, 14, '#f0dcb2');
    const lines = [
      'Turn the round table 90°:',
      'the next suit takes the needle,',
      'loose face-down cards slide',
      'to the new low edge.',
      'Monsters stay locked.',
      'Cost: 1 candle · she draws +1.',
    ];
    lines.forEach((line, i) => text(ctx, line, 1167, 224 + i * 19, 12, '#e8dcc0', 'center', 'normal'));
    drawButton(ctx, S, 1084, 340, 166, 34, '⟳ ROTATE [R]', 'previewRotate', { primary: true, size: 16 });
  }
  // Tools.
  drawPlaque(ctx, 1064, 392, 206, 132, 'TOOLS');
  drawButton(ctx, S, 1076, 428, 182, 30, '👁 Peek her hand · 1🕯 [P]', 'peek', { size: 13.5 });
  drawButton(ctx, S, 1076, 464, 182, 30, '🕯 Melt wax +3 · 1🕯 [W]', 'wax', { size: 13.5 });
  text(ctx, 'HER INTENT — COUNTER IT', 1167, 500, 10.5, '#ffb3a0');
  text(ctx, (S.intent || '').replace(/^Intent: /, ''), 1167, 514, 11, '#f0dcb2', 'center', 'normal');
  // Candles, vault key, end turn.
  drawPlaque(ctx, 1064, 534, 206, 256, 'CANDLES & VAULT');
  for (let i = 0; i < 7; i++) {
    const lit = i < S.candles;
    drawCandle(ctx, 1096 + i * 24, 606, 26 + (i % 3) * 6, lit);
  }
  text(ctx, `${S.candles} candle${S.candles === 1 ? '' : 's'} left · ${S.candlesSpent} spent`, 1167, 622, 12.5, '#f0dcb2');
  // Key and paw sit below the candle line, clear of its text.
  drawVaultKey(ctx, 1106, 664, 26, -0.25);
  drawFoxPaw(ctx, 1230, 658, 17, 0.9);
  textShadow(ctx, `VAULT SHUTS IN ${S.vaultHands}`, 1167, 704, 16, '#ffb3a0');
  text(ctx, S.vaultHands === 1 ? 'hand — last chance' : 'hands — win before it shuts', 1167, 720, 11.5, '#cdbb96', 'center', 'normal');
  drawButton(ctx, S, 1084, 738, 166, 40, 'END TURN [E] ▸', 'endTurn', { danger: true, size: 16 });
}

// Player hand fanned at the bottom, readable costs and numbers.
function drawPlayerHand(ctx, S) {
  const n = S.handP.length;
  if (!n) {
    drawPlaque(ctx, 520, 716, 240, 40);
    text(ctx, 'YOUR HAND IS EMPTY — END THE TURN', 640, 737, 14, '#ffb3a0');
    return;
  }
  // Wider, flatter fan raised clear of the frame bottom: every card name
  // and ATK/GRD foot stays fully inside, neighbours barely touch.
  const cardW = n > 6 ? 84 : 96;
  const cardH = cardW * 1.375;
  const spread = n === 1 ? 0 : Math.min(112, 620 / (n - 1));
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1) - 0.5;
    const selected = S.selectedHand === i;
    const x = 640 + t * spread * (n - 1);
    const y = 704 + Math.abs(t) * 10 - (selected ? 34 : 0);
    drawCardFace(ctx, S.handP[i], x, y, cardW, cardH, {
      angle: t * 0.16,
      selected,
    });
    hit(S, x - cardW / 2, y - cardH / 2, cardW, cardH, 'handCard', { index: i });
  }
}

// Speech label beside Vesper, tail toward her, never over her face.
function drawSpeechLabel(ctx, S) {
  if (!S.speech) return;
  const words = S.speech.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    if ((line + ' ' + word).trim().length > 27) {
      lines.push(line.trim());
      line = word;
    } else {
      line += ' ' + word;
    }
  }
  if (line.trim()) lines.push(line.trim());
  if (S.speechWho === 'wren') {
    drawSpeech(ctx, 236, 560, 226, lines.slice(0, 3), '#274b73');
  } else {
    drawSpeech(ctx, 824, 88, 232, lines.slice(0, 3), '#8f1f2e');
  }
}

export function drawPopups(ctx, S) {
  for (const p of S.popups) {
    const age = S.time - p.born;
    if (age < 0 || age > p.life) continue;
    const t = age / p.life;
    ctx.save();
    ctx.globalAlpha = t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1;
    const y = p.y - t * 34;
    textShadow(ctx, p.str, p.x, y, p.size, p.colour);
    ctx.restore();
  }
  for (const p of S.particles) {
    const age = S.time - p.born;
    if (age < 0 || age > p.life) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / p.life;
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 160 * age * age, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// The whole duel scene.
export function drawDuel(ctx, S) {
  S.hits = [];
  drawRoom(ctx, S);
  drawOpponentHand(ctx, S);
  // Table: shadow, wood rim, felt.
  shadowEllipse(ctx, TABLE.cx, TABLE.cy + 26, TABLE.rx + 22, TABLE.ry + 16, 0.5);
  paintWoodRim(ctx, TABLE.cx, TABLE.cy, TABLE.rx, TABLE.ry, 36);
  paintFelt(ctx, TABLE.cx, TABLE.cy, TABLE.rx - 34, TABLE.ry - 24, '#14532f', 7);
  // Vesper large centre-top, leaning over the rim; her waistcoat ends at
  // the table edge so the felt and her monsters stay in front of her.
  ctx.save();
  ctx.beginPath();
  ctx.rect(430, 0, 420, 284);
  ctx.clip();
  drawVesper(ctx, 640, 162, 68, 'smug');
  ctx.restore();
  // Felt centre pattern: compass rose inlay.
  ctx.save();
  ctx.translate(TABLE.cx, TABLE.cy);
  ctx.strokeStyle = 'rgba(233,201,104,0.28)';
  ctx.lineWidth = 2;
  ellipse(ctx, 0, 0, 210, 118);
  ctx.stroke();
  ellipse(ctx, 0, 0, 128, 70);
  ctx.stroke();
  ctx.restore();
  drawSuitMedallions(ctx, S);
  // Player row first, opponent row over it: opponent name plates stay fully
  // readable instead of a player monster's plume/antennae covering digits.
  for (let i = 0; i < 3; i++) drawFieldSlot(ctx, S, S.fieldP[i], SLOT_X[i], PLAYER_FIELD_Y, 'P', i);
  for (let i = 0; i < 3; i++) drawFieldSlot(ctx, S, S.fieldO[i], SLOT_X[i], OPP_FIELD_Y, 'O', i);
  drawHub(ctx, S);
  drawTrapRow(ctx, S, S.trapsO, OPP_FIELD_Y, 'O');
  drawTrapRow(ctx, S, S.trapsP, PLAYER_FIELD_Y, 'P');
  drawRotateArrow(ctx, S);
  // Vesper's paw gripping the rim mid-turn, sleeve from her shoulder.
  ctx.save();
  ctx.strokeStyle = '#1f5c40';
  ctx.lineWidth = 40;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(728, 282);
  ctx.quadraticCurveTo(820, 278, 872, 304);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,39,0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(728, 265);
  ctx.quadraticCurveTo(820, 261, 872, 287);
  ctx.stroke();
  ctx.restore();
  drawFoxPaw(ctx, 888, 318, 34, 0.5);
  drawVesperPlate(ctx, S);
  drawSpeechLabel(ctx, S);
  drawLeftColumn(ctx, S);
  drawRightColumn(ctx, S);
  drawTitleBanner(ctx, S);
  drawPlayerHand(ctx, S);
  if (S.message) {
    drawPlaque(ctx, 390, 96, 500, 36);
    text(ctx, S.message, 640, 115, 15, '#ffd9d4');
  }
  drawPopups(ctx, S);
  if (S.paused) {
    ctx.fillStyle = 'rgba(10,8,20,0.62)';
    ctx.fillRect(0, 0, W, H);
    drawPlaque(ctx, 440, 300, 400, 190, 'PAUSED');
    text(ctx, 'The candles wait. So does Vesper.', 640, 368, 16, '#f0dcb2');
    drawButton(ctx, S, 540, 398, 200, 44, 'RESUME [Esc]', 'resume', { primary: true });
  }
}
