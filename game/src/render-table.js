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
export const TABLE = { cx: 640, cy: 478, rx: 548, ry: 292 };
export const SLOT_X = [330, 640, 950];
export const OPP_FIELD_Y = 366;
export const PLAYER_FIELD_Y = 538;
// Face-down set cards sit in the felt gap just right of their monster slot,
// level with the flat card — fully visible, never buried behind the name
// plate below or (on Vesper's side) behind her waistcoat.
export function trapSlotX(i) { return SLOT_X[i] + 112; }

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
  for (const wx of [300, 980]) {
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

// Slim top bar: title + rule on the left, scale numbers on the right.
// One translucent strip, so the arena owns the rest of the frame.
function drawTitleBanner(ctx, S) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, 48);
  g.addColorStop(0, 'rgba(24,14,8,0.94)');
  g.addColorStop(1, 'rgba(24,14,8,0.82)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 48);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(0, 47, W, 1.6);
  ctx.restore();
  textShadow(ctx, 'THE TILTING TABLE', 22, 25, 30, '#ffe9a8', 'left');
  text(ctx, 'Turn the table — the suit under the needle becomes trump.', 338, 26, 15, '#f0dcb2', 'left', 'italic');
  textShadow(ctx, '36 tables · 72 card kinds · 12 rivals · 18 combos', 1258, 25, 16.5, '#ffe9a8', 'right');
}

// Vesper's hand: fanned card backs (faces only after a peek), with count,
// tucked beside her shoulder above the rim.
function drawOpponentHand(ctx, S) {
  const n = S.handO.length;
  const cx = 505;
  const cy = 152;
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1) - 0.5;
    const x = cx + t * 112;
    const y = cy + Math.abs(t) * 18;
    if (S.peeked) {
      drawCardFace(ctx, S.handO[i], x, y, 54, 78, { angle: t * 0.42 });
    } else {
      drawCardBack(ctx, x, y, 54, 78, t * 0.42);
    }
  }
  ctx.save();
  ctx.fillStyle = 'rgba(24,14,8,0.78)';
  rr(ctx, cx - 104, cy + 48, 184, 27, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,39,0.7)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
  text(ctx, S.peeked ? 'VESPER\u2019S HAND — PEEKED' : `VESPER\u2019S HAND × ${n}`, cx - 12, cy + 62, 13.5, '#ffe9a8');
}

// Suit medallions around the rim; the current trump sits under the needle
// at the right, the next suit waits at the top where the arrow will carry it.
function drawSuitMedallions(ctx, S) {
  const { cx, cy, rx, ry } = TABLE;
  const positions = [
    { angle: 0, label: 'TRUMP' },              // right, under the needle
    { angle: -Math.PI * 0.30, label: 'NEXT' }, // top-right, arrow carries it to the needle
    { angle: Math.PI, label: '' },             // left
    { angle: -Math.PI * 0.78, label: '' },     // top-left rim, clear of Wren and the hand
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
      const lx = x + (i === 0 ? -78 : -64);
      const ly = y + (i === 0 ? 0 : -30);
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
  ctx.translate(1065, 285);
  ctx.rotate(0.72);
  drawPlaque(ctx, -96, -18, 192, 36);
  textShadow(ctx, 'ROTATE TABLE 90°', 0, 1, 19, '#ffd94d');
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
      ctx.quadraticCurveTo(x + 56, TABLE.cy, x + 30, OPP_FIELD_Y + 56);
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
  ellipse(ctx, x, y + 58, 94, 27);
  ctx.stroke();
  ctx.setLineDash([]);
  if (!card) {
    text(ctx, side === 'P' ? 'SUMMON HERE' : 'EMPTY', x, y + 4, 15, 'rgba(255,240,200,0.6)');
    ctx.restore();
    hit(S, x - 92, y - 78, 184, 190, side === 'P' ? 'fieldSlot' : 'oppSlot', { slot });
    return;
  }
  const suit = suitById(card.kind.suit);
  const isTrump = card.kind.suit === S.trump;
  if (isTrump) {
    const glow = ctx.createRadialGradient(x, y - 8, 8, x, y - 8, 112);
    glow.addColorStop(0, 'rgba(255,217,77,0.4)');
    glow.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y - 8, 112, 0, Math.PI * 2); ctx.fill();
  }
  // The card lying flat, in perspective, creature rising from it.
  shadowEllipse(ctx, x, y + 64, 82, 17, 0.4);
  ctx.beginPath();
  ctx.moveTo(x - 72, y + 36);
  ctx.lineTo(x + 72, y + 36);
  ctx.lineTo(x + 86, y + 70);
  ctx.lineTo(x - 86, y + 70);
  ctx.closePath();
  const cg = ctx.createLinearGradient(x, y + 32, x, y + 72);
  cg.addColorStop(0, '#fff8e6');
  cg.addColorStop(1, '#e2cda0');
  ctx.fillStyle = cg;
  ctx.fill();
  ctx.strokeStyle = suit.dark;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.strokeStyle = suit.colour;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 62, y + 42);
  ctx.lineTo(x + 62, y + 42);
  ctx.lineTo(x + 74, y + 65);
  ctx.lineTo(x - 74, y + 65);
  ctx.closePath();
  ctx.stroke();
  text(ctx, suit.glyph, x, y + 54, 19, suit.colour);
  // Summon rise: scale + lift in the first half-second.
  const age = S.time - (card.born || 0);
  const rise = age < 0.55 ? age / 0.55 : 1;
  const ease = 1 - Math.pow(1 - rise, 3);
  const bob = Math.sin(S.time * 2 + slot * 1.7 + (side === 'O' ? 2 : 0)) * 2.4;
  const cs = 68 * (0.55 + 0.45 * ease);
  drawCreature(ctx, card.kind.creature, x, y - 4 - (1 - ease) * 30 + bob, cs, suit, card.kind.name);
  if (rise < 1) {
    ctx.strokeStyle = 'rgba(255,233,168,0.85)';
    ctx.lineWidth = 3;
    ellipse(ctx, x, y + 60, 36 + rise * 54, 10 + rise * 13);
    ctx.stroke();
  }
  // Name + ATK plate under the card. Text is fitted to the plate width so
  // long names / TRUMP lines never spill past the plate edge.
  const atk = effectiveAtk(card, S.trump, side === 'P' ? S.fieldP : S.fieldO);
  drawPlaque(ctx, x - 85, y + 70, 170, 40);
  const plateName = card.kind.name.toUpperCase();
  text(ctx, plateName, x, y + 82,
    fitFontSize(ctx, plateName, 14.5, 154), '#ffe9a8');
  const atkLine = `${suit.glyph} ATK ${atk}${isTrump ? ' · TRUMP' : ''}`;
  text(ctx, atkLine, x, y + 99, fitFontSize(ctx, atkLine, 15.5, 154), isTrump ? '#ffd94d' : '#f0dcb2');
  if (side === 'P' && S.attacked.has(card.uid)) {
    text(ctx, 'SPENT', x, y - 88, 13, 'rgba(255,240,200,0.75)');
  }
  ctx.restore();
  hit(S, x - 92, y - 82, 184, 200, side === 'P' ? 'fieldSlot' : 'oppSlot', { slot });
}

// Face-down set cards (the loose cards that slide on a rotation), drawn
// after the field slots so they sit fully visible in the gap beside each
// monster instead of half-hidden behind its name plate.
function drawTrapRow(ctx, S, traps, fieldY, side) {
  const y = fieldY + 48;
  traps.forEach((card, i) => {
    const x = trapSlotX(i);
    if (card) {
      drawCardBack(ctx, x, y, 40, 58, side === 'O' ? Math.PI : 0);
      drawPlaque(ctx, x - 17, y - 9, 34, 18);
      text(ctx, 'SET', x, y + 1, 10.5, '#d8b4fe');
    } else {
      ctx.save();
      ctx.strokeStyle = 'rgba(216,180,254,0.35)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.8;
      rr(ctx, x - 20, y - 29, 40, 58, 8);
      ctx.stroke();
      ctx.restore();
    }
    hit(S, x - 24, y - 32, 48, 64, side === 'P' ? 'trapSlot' : 'oppTrapSlot', { slot: i });
  });
}

// Centre hub: brass compass the needle answers to, trump suit in the middle.
function drawHub(ctx, S) {
  // Small and low in the gap between the rows, clear of every plate's text.
  const cx = 486;
  const cy = 494;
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

// Vesper's life nameplate on the felt in front of her, under her chin.
function drawVesperPlate(ctx, S) {
  drawPlaque(ctx, 528, 236, 224, 46);
  textShadow(ctx, 'MADAME VESPER', 640, 252, 16, '#ffe9a8');
  textShadow(ctx, `♥ ${S.lifeO}`, 640, 271, 21, '#ff8a7a');
  hit(S, 528, 236, 224, 46, 'vesperPlate');
}

// Rival row along the top-left of the room: faces and names only.
function drawRivalRow(ctx, S) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,8,0.85)';
  rr(ctx, 6, 52, 392, 88, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,39,0.4)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
  text(ctx, 'RIVALS AT THE RIM', 16, 62, 11.5, '#cdbb96', 'left');
  RIVALS.slice(0, 5).forEach((rival, i) => {
    const x = 46 + i * 78;
    drawRivalFace(ctx, rival, x, 94, 24);
    text(ctx, rival.name, x, 128, fitFontSize(ctx, rival.name, 11.5, 76), '#ffe9a8');
  });
}

// Move log: three short lines on a translucent ribbon over the room,
// with her stated intent as the last line. No plaque column.
function drawMoveLog(ctx, S) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,8,0.66)';
  rr(ctx, 12, 142, 344, 100, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,39,0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
  text(ctx, `MOVE LOG · HAND ${S.turn}`, 24, 158, 11.5, '#cdbb96', 'left');
  S.log.slice(0, 3).forEach((entry, i) => {
    const y = 178 + i * 21;
    text(ctx, entry.title, 24, y, fitFontSize(ctx, entry.title, 13.5, 210), '#ffe9a8', 'left');
    text(ctx, entry.payoff, 344, y, fitFontSize(ctx, entry.payoff, 11.5, 118), '#cdbb96', 'right', 'normal');
  });
  const intent = (S.intent || '').replace(/^Intent: /, 'Intent: ');
  text(ctx, intent, 24, 234, fitFontSize(ctx, intent, 12.5, 320), '#ffb3a0', 'left');
}

// Wren large in the bottom-left foreground, the near duelist facing
// up-table toward Vesper; name and life beside her.
function drawWrenForeground(ctx, S) {
  drawWren(ctx, 104, 652, 68);
  drawPlaque(ctx, 202, 644, 152, 96);
  text(ctx, 'YOU ARE', 278, 660, 11, '#cdbb96');
  textShadow(ctx, 'WREN HALLOWAY', 278, 679, 15.5, '#ffe9a8');
  textShadow(ctx, `♥ ${S.lifeP}`, 278, 705, 27, '#9fe8b4');
  text(ctx, `wax ${'●'.repeat(Math.min(6, S.wax))}${'○'.repeat(Math.max(0, 6 - S.wax))}`, 278, 726, 13.5, '#e9c968');
  hit(S, 8, 536, 346, 256, 'wrenPlate');
}

// Tools and candles, compact in the top-right corner over the room.
function drawTools(ctx, S) {
  drawButton(ctx, S, 1052, 56, 220, 34, '👁 Peek her hand · 1🕯 [P]', 'peek', { size: 14 });
  drawButton(ctx, S, 1052, 96, 220, 34, '🕯 Melt wax +3 · 1🕯 [W]', 'wax', { size: 14 });
  for (let i = 0; i < 7; i++) {
    drawCandle(ctx, 1078 + i * 28, 170, 19 + (i % 3) * 4, i < S.candles);
  }
  text(ctx, `${S.candles} candles left · ${S.candlesSpent} spent`, 1162, 184, 12.5, '#f0dcb2');
}

// Rotate forecast as an in-scene label on the right rim, under the needle:
// the consequence chain, then TURN IT / NOT YET on the rim. When not
// previewing it is the ROTATE button with the cost and the vault deadline.
function drawForecast(ctx, S) {
  const x = 1092;
  const y = 498;
  const w = 180;
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,8,0.78)';
  rr(ctx, x, y, w, 196, 12);
  ctx.fill();
  ctx.strokeStyle = S.forecast ? '#ffb3a0' : 'rgba(201,162,39,0.75)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();
  const cx = x + w / 2;
  if (S.forecast) {
    const f = S.forecast;
    text(ctx, 'IF YOU TURN IT…', cx, y + 18, 12, '#ffb3a0');
    textShadow(ctx, `${f.suit.glyph} ${f.suit.name} TRUMP`, cx, y + 42, fitFontSize(ctx, `${f.suit.glyph} ${f.suit.name} TRUMP`, 19, w - 26), f.suit.pale);
    text(ctx, `+400 ATK to ${f.suit.name.toLowerCase()} monsters`, cx, y + 64, fitFontSize(ctx, `+400 ATK to ${f.suit.name.toLowerCase()} monsters`, 13, w - 22), '#f0dcb2');
    textShadow(ctx, `VESPER ${S.lifeO} → ${f.lifeAfter}`, cx, y + 88, fitFontSize(ctx, `VESPER ${S.lifeO} → ${f.lifeAfter}`, 17, w - 22), '#ffb3a0');
    const slide = `${f.looseP} loose slide to her · ${f.looseO} to you`;
    text(ctx, slide, cx, y + 110, fitFontSize(ctx, slide, 12.5, w - 12), '#e8dcc0', 'center', 'normal');
    text(ctx, 'cost 1 candle · she draws +1', cx, y + 130, fitFontSize(ctx, 'cost 1 candle · she draws +1', 12.5, w - 12), '#e8dcc0', 'center', 'normal');
    drawButton(ctx, S, x + 10, y + 146, 76, 38, 'TURN IT', 'confirmRotate', { primary: true, size: 14.5 });
    drawButton(ctx, S, x + 94, y + 146, 76, 38, 'NOT YET', 'cancelRotate', { size: 14.5 });
  } else {
    const suit = suitById(S.trump);
    text(ctx, `${suit.glyph} ${suit.name} is trump now`, cx, y + 24, fitFontSize(ctx, `${suit.glyph} ${suit.name} is trump now`, 15, w - 14), '#f0dcb2');
    text(ctx, 'Turn the table 90°:', cx, y + 50, 13, '#e8dcc0', 'center', 'normal');
    text(ctx, 'next suit takes the needle,', cx, y + 70, 12.5, '#e8dcc0', 'center', 'normal');
    text(ctx, 'loose cards slide to her.', cx, y + 90, 12.5, '#e8dcc0', 'center', 'normal');
    text(ctx, 'cost 1 candle · she draws +1', cx, y + 112, fitFontSize(ctx, 'cost 1 candle · she draws +1', 12.5, w - 12), '#e8dcc0', 'center', 'normal');
    drawButton(ctx, S, x + 10, y + 128, w - 20, 40, '⟳ ROTATE [R]', 'previewRotate', { primary: true, size: 17 });
  }
  // Vault deadline under the forecast, key beside it.
  drawVaultKey(ctx, x + 22, y + 224, 17, -0.25);
  textShadow(ctx, `VAULT SHUTS IN ${S.vaultHands}`, x + w - 4, y + 218, 15, '#ffb3a0', 'right');
  text(ctx, S.vaultHands === 1 ? 'hand — last chance' : 'hands — win before it shuts', x + w - 4, y + 238, 11, '#cdbb96', 'right', 'normal');
  drawButton(ctx, S, x, 748, w, 42, 'END TURN [E] ▸', 'endTurn', { danger: true, size: 16 });
}

// Player hand fanned at the bottom, readable costs and numbers.
function drawPlayerHand(ctx, S) {
  const n = S.handP.length;
  if (!n) {
    drawPlaque(ctx, 520, 700, 240, 40);
    text(ctx, 'YOUR HAND IS EMPTY — END THE TURN', 640, 721, 14, '#ffb3a0');
    return;
  }
  // Wider, flatter fan raised clear of the frame bottom: every card name
  // and ATK/GRD foot stays fully inside, neighbours barely touch.
  const cardW = n > 6 ? 80 : 90;
  const cardH = cardW * 1.375;
  const spread = n === 1 ? 0 : Math.min(108, 560 / (n - 1));
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1) - 0.5;
    const selected = S.selectedHand === i;
    const x = 640 + t * spread * (n - 1);
    const y = 718 + Math.abs(t) * 10 - (selected ? 34 : 0);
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
    drawSpeech(ctx, 170, 442, 228, lines.slice(0, 3), '#274b73');
  } else {
    drawSpeech(ctx, 792, 58, 244, lines.slice(0, 3), '#8f1f2e');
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
  drawRivalRow(ctx, S);
  drawMoveLog(ctx, S);
  drawTools(ctx, S);
  // Table: shadow, wood rim, felt. The arena fills the frame; Vesper leans
  // over the far rim, Wren stands in the near foreground.
  shadowEllipse(ctx, TABLE.cx, TABLE.cy + 26, TABLE.rx + 22, TABLE.ry + 16, 0.5);
  paintWoodRim(ctx, TABLE.cx, TABLE.cy, TABLE.rx, TABLE.ry, 38);
  paintFelt(ctx, TABLE.cx, TABLE.cy, TABLE.rx - 36, TABLE.ry - 25, '#14532f', 7);
  drawOpponentHand(ctx, S);
  // Vesper large centre-top, leaning over the rim; her waistcoat ends at
  // the table edge so the felt and her monsters stay in front of her.
  ctx.save();
  ctx.beginPath();
  ctx.rect(430, 44, 420, 196);
  ctx.clip();
  drawVesper(ctx, 640, 142, 58, 'smug');
  ctx.restore();
  // Felt centre pattern: compass rose inlay.
  ctx.save();
  ctx.translate(TABLE.cx, TABLE.cy);
  ctx.strokeStyle = 'rgba(233,201,104,0.28)';
  ctx.lineWidth = 2;
  ellipse(ctx, 0, 0, 300, 160);
  ctx.stroke();
  ellipse(ctx, 0, 0, 190, 100);
  ctx.stroke();
  ctx.restore();
  drawSuitMedallions(ctx, S);
  drawWrenForeground(ctx, S);
  // Player row first, opponent row over it: opponent name plates stay fully
  // readable instead of a player monster's plume/antennae covering digits.
  for (let i = 0; i < 3; i++) drawFieldSlot(ctx, S, S.fieldP[i], SLOT_X[i], PLAYER_FIELD_Y, 'P', i);
  for (let i = 0; i < 3; i++) drawFieldSlot(ctx, S, S.fieldO[i], SLOT_X[i], OPP_FIELD_Y, 'O', i);
  drawHub(ctx, S);
  drawTrapRow(ctx, S, S.trapsO, OPP_FIELD_Y, 'O');
  drawTrapRow(ctx, S, S.trapsP, PLAYER_FIELD_Y, 'P');
  drawForecast(ctx, S);
  drawRotateArrow(ctx, S);
  // Vesper's paw gripping the rim mid-turn, sleeve from her shoulder.
  ctx.save();
  ctx.strokeStyle = '#1f5c40';
  ctx.lineWidth = 38;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(716, 238);
  ctx.quadraticCurveTo(800, 262, 838, 318);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,39,0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(716, 222);
  ctx.quadraticCurveTo(800, 246, 838, 302);
  ctx.stroke();
  ctx.restore();
  drawFoxPaw(ctx, 852, 332, 32, 0.5);
  drawVesperPlate(ctx, S);
  drawSpeechLabel(ctx, S);
  drawTitleBanner(ctx, S);
  drawPlayerHand(ctx, S);
  if (S.message) {
    ctx.save();
    ctx.fillStyle = 'rgba(20,12,8,0.82)';
    rr(ctx, 12, 250, 344, 40, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,162,39,0.6)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
    text(ctx, S.message, 184, 271, fitFontSize(ctx, S.message, 14, 324), '#ffd9d4');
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
