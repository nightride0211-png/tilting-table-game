// art.js — all painting helpers: textured felt and wood, paper cards with
// curled corners, dimensional creatures standing up from their cards, and
// the character portraits (Vesper the fox, Wren, the rival faces).
// Everything is drawn in code; there are no image files and no flat fills
// without shading, grain or shadow.

import { suitById } from './cards.js';

// Deterministic speckle so textures are identical in every screenshot.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

export function shadowEllipse(ctx, x, y, rx, ry, alpha = 0.35) {
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ellipse(ctx, x, y, rx, ry);
  ctx.fill();
  ctx.restore();
}

export function text(ctx, str, x, y, size, colour, align = 'center', weight = 'bold', font = 'Georgia, serif') {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colour;
  ctx.fillText(str, x, y);
  ctx.restore();
}

// Shrink a font size until the string fits maxW, so plates and card names
// never spill past their frame. Returns the size to pass to text().
export function fitFontSize(ctx, str, size, maxW, weight = 'bold') {
  ctx.save();
  ctx.font = `${weight} ${size}px Georgia, serif`;
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w > maxW ? Math.max(6, size * (maxW / w)) : size;
}

export function textShadow(ctx, str, x, y, size, colour, align = 'center', weight = 'bold') {
  text(ctx, str, x + 1.5, y + 2, size, 'rgba(0,0,0,0.55)', align, weight);
  text(ctx, str, x, y, size, colour, align, weight);
}

// Painted felt: deep green base, radial lamplight, thousands of fibre
// speckles, darker worn patches where cards have slid for years.
export function paintFelt(ctx, cx, cy, rx, ry, base = '#14532f', seed = 7) {
  const rng = seeded(seed);
  ctx.save();
  ellipse(ctx, cx, cy, rx, ry);
  ctx.clip();
  const g = ctx.createRadialGradient(cx - rx * 0.25, cy - ry * 0.45, 40, cx, cy, rx * 1.15);
  g.addColorStop(0, lighten(base, 38));
  g.addColorStop(0.55, base);
  g.addColorStop(1, darken(base, 42));
  ctx.fillStyle = g;
  ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  for (let i = 0; i < 2600; i++) {
    const a = rng() * Math.PI * 2;
    const d = Math.sqrt(rng());
    const x = cx + Math.cos(a) * rx * d;
    const y = cy + Math.sin(a) * ry * d;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,230,0.05)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(x, y, 2.2, 1.1);
  }
  for (let i = 0; i < 26; i++) {
    const x = cx + (rng() - 0.5) * rx * 1.5;
    const y = cy + (rng() - 0.5) * ry * 1.5;
    ctx.strokeStyle = 'rgba(255,240,200,0.05)';
    ctx.lineWidth = 5 + rng() * 9;
    ctx.beginPath();
    ctx.arc(x, y, 18 + rng() * 46, rng() * 3, rng() * 3 + 1.4);
    ctx.stroke();
  }
  ctx.restore();
}

// Wood: warm brown with long grain strokes following the ellipse rim.
export function paintWoodRim(ctx, cx, cy, rx, ry, width) {
  const rng = seeded(31);
  ctx.save();
  for (let ring = 0; ring < 5; ring++) {
    const t = ring / 4;
    ctx.strokeStyle = ['#5a3a1e', '#6e4725', '#7d532c', '#65401f', '#4a2f16'][ring];
    ctx.lineWidth = width / 4.4;
    ellipse(ctx, cx, cy, rx - width * t, ry - width * t * 0.62);
    ctx.stroke();
  }
  for (let i = 0; i < 90; i++) {
    const a = rng() * Math.PI * 2;
    const rOff = rng() * width * 0.85;
    const x = cx + Math.cos(a) * (rx - rOff);
    const y = cy + Math.sin(a) * (ry - rOff * 0.62);
    ctx.strokeStyle = rng() > 0.5 ? 'rgba(30,16,6,0.35)' : 'rgba(255,205,140,0.16)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - Math.sin(a) * (16 + rng() * 30), y + Math.cos(a) * (7 + rng() * 12));
    ctx.stroke();
  }
  // Brass studs around the rim.
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const x = cx + Math.cos(a) * (rx - width * 0.5);
    const y = cy + Math.sin(a) * (ry - width * 0.31);
    const g = ctx.createRadialGradient(x - 1.5, y - 1.5, 0.5, x, y, 5);
    g.addColorStop(0, '#ffe9a8');
    g.addColorStop(1, '#8a6a1c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, Math.min(4.2, width * 0.16), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function lighten(hex, amt) {
  return shift(hex, amt);
}
export function darken(hex, amt) {
  return shift(hex, -amt);
}
function shift(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt);
  const g = clamp(((n >> 8) & 0xff) + amt);
  const b = clamp((n & 0xff) + amt);
  return `rgb(${r},${g},${b})`;
}

// Paper card face: cream stock with grain, suit-coloured frame, curled
// corner, name plate, creature window, cost wax drops, ATK / guard foot.
export function drawCardFace(ctx, card, x, y, w, h, opts = {}) {
  const kind = card.kind || card;
  const suit = suitById(kind.suit);
  ctx.save();
  ctx.translate(x, y);
  if (opts.angle) ctx.rotate(opts.angle);
  shadowEllipse(ctx, 3, h / 2 - 3, w * 0.5, 9, 0.3);
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  g.addColorStop(0, '#fff8e6');
  g.addColorStop(0.6, '#f3e5c3');
  g.addColorStop(1, '#e2cda0');
  rr(ctx, -w / 2, -h / 2, w, h, 9);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = opts.selected ? 4 : 2;
  ctx.strokeStyle = opts.selected ? '#ffd94d' : suit.dark;
  ctx.stroke();
  rr(ctx, -w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 7);
  ctx.strokeStyle = suit.colour;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Paper grain.
  const rng = seeded(kind.name.length * 131 + kind.atk);
  ctx.fillStyle = 'rgba(140,110,60,0.10)';
  for (let i = 0; i < 40; i++) ctx.fillRect(-w / 2 + rng() * w, -h / 2 + rng() * h, 1.6, 1);
  // Name plate.
  ctx.fillStyle = suit.dark;
  rr(ctx, -w / 2 + 5, -h / 2 + 5, w - 10, 19, 5);
  ctx.fill();
  const nameSize = fitFontSize(ctx, kind.name.toUpperCase(),
    kind.name.length > 16 ? 9.5 : kind.name.length > 12 ? 10.5 : 11.5, w - 16);
  text(ctx, kind.name.toUpperCase(), 0, -h / 2 + 15, nameSize, '#fff3d6');
  // Cost wax drops, top-left over the plate edge.
  for (let i = 0; i < kind.cost; i++) {
    const dx = -w / 2 + 11 + i * 11;
    const dg = ctx.createRadialGradient(dx - 1, -h / 2 + 30, 0.5, dx, -h / 2 + 32, 6);
    dg.addColorStop(0, '#ffe9a8');
    dg.addColorStop(1, '#c9862e');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(dx, -h / 2 + 32, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a4d12';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  text(ctx, suit.glyph, w / 2 - 13, -h / 2 + 33, 17, suit.colour);
  // Creature window with painted backdrop.
  const wy = -h / 2 + 42;
  const wh = h - 78;
  const bg = ctx.createLinearGradient(0, wy, 0, wy + wh);
  bg.addColorStop(0, suit.pale);
  bg.addColorStop(1, suit.colour);
  rr(ctx, -w / 2 + 7, wy, w - 14, wh, 6);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.save();
  rr(ctx, -w / 2 + 7, wy, w - 14, wh, 6);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(w * 0.24, wy + wh * 0.26, w * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ellipse(ctx, 0, wy + wh * 0.94, w * 0.42, wh * 0.16);
  ctx.fill();
  drawCreature(ctx, kind.creature, 0, wy + wh * 0.58, Math.min(w, wh) * 0.36, suit, kind.name);
  ctx.restore();
  ctx.strokeStyle = 'rgba(60,40,10,0.5)';
  ctx.lineWidth = 1;
  rr(ctx, -w / 2 + 7, wy, w - 14, wh, 6);
  ctx.stroke();
  // Foot: type + numbers.
  const fy = h / 2 - 15;
  if (kind.type === 'monster') {
    const atkStr = `ATK ${kind.atk + (card.bonus || 0)}`;
    const grdStr = `GRD ${kind.guard}`;
    text(ctx, atkStr, -w / 4 + 1, fy, fitFontSize(ctx, atkStr, 13.5, w / 2 - 10), '#7a1f1f');
    text(ctx, grdStr, w / 4 - 1, fy, fitFontSize(ctx, grdStr, 13.5, w / 2 - 10), '#274b73');
  } else if (kind.type === 'trap') {
    const str = `TRAP · ${kind.atk}`;
    text(ctx, str, 0, fy, fitFontSize(ctx, str, 13, w - 16), '#5a2c6b');
  } else {
    const str = `CHARM +${kind.atk}`;
    text(ctx, str, 0, fy, fitFontSize(ctx, str, 13, w - 16), '#14532f');
  }
  // Curled corner, bottom-right.
  ctx.fillStyle = '#d9c08d';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 13, h / 2);
  ctx.lineTo(w / 2, h / 2 - 13);
  ctx.lineTo(w / 2, h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,20,0.6)';
  ctx.stroke();
  ctx.restore();
}

// Card back: deep green with a brass compass rose — the house deck.
export function drawCardBack(ctx, x, y, w, h, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  shadowEllipse(ctx, 3, h / 2 - 3, w * 0.5, 9, 0.32);
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  g.addColorStop(0, '#1f6b45');
  g.addColorStop(1, '#0d3a24');
  rr(ctx, -w / 2, -h / 2, w, h, 9);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  rr(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 6);
  ctx.strokeStyle = 'rgba(233,201,104,0.75)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // Compass rose.
  ctx.save();
  ctx.translate(0, 0);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = i % 2 ? '#c9a227' : '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.3);
    ctx.lineTo(w * 0.09, 0);
    ctx.lineTo(-w * 0.09, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#7a1f1f';
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  text(ctx, '♥ ♠ ♦ ♣', 0, h / 2 - 13, 11, 'rgba(255,233,168,0.9)');
  ctx.restore();
}

// --- Creatures -------------------------------------------------------------
// One painter per silhouette family, shaded with a light side and a dark
// side so they read as small dimensional figures, not flat icons.
export function drawCreature(ctx, creature, x, y, s, suit, variantName = '') {
  // Per-kind variant (from the card name) so traps/charms don't all share
  // one identical icon in the codex grid.
  let variant = 0;
  for (let i = 0; i < variantName.length; i++) variant = (variant * 31 + variantName.charCodeAt(i)) >>> 0;
  ctx.save();
  ctx.translate(x, y);
  const c = suit ? suit.colour : '#888';
  const d = suit ? suit.dark : '#444';
  shadowEllipse(ctx, 0, s * 0.94, s * 0.9, s * 0.24, 0.38);
  ctx.lineWidth = Math.max(1.6, s * 0.062);
  ctx.strokeStyle = 'rgba(24,13,5,0.88)';
  const body = (bx, by, rx, ry, col) => {
    const base = col.startsWith('#') ? col : '#999999';
    const g = ctx.createRadialGradient(bx - rx * 0.42, by - ry * 0.55, rx * 0.18, bx, by, rx * 1.3);
    g.addColorStop(0, lighten(base, 58));
    g.addColorStop(0.55, col);
    g.addColorStop(1, darken(base, 34));
    ctx.fillStyle = g;
    ellipse(ctx, bx, by, rx, ry);
    ctx.fill();
    // Two-tone modelling: warm rim light top-left, cool shade bottom-right.
    ctx.save();
    ellipse(ctx, bx, by, rx, ry);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,236,190,0.55)';
    ctx.lineWidth = Math.max(1.2, s * 0.045);
    ctx.beginPath();
    ctx.ellipse(bx, by, rx * 0.94, ry * 0.94, 0, Math.PI * 1.02, Math.PI * 1.62);
    ctx.stroke();
    ctx.fillStyle = 'rgba(20,16,40,0.20)';
    ellipse(ctx, bx + rx * 0.42, by + ry * 0.62, rx * 0.85, ry * 0.62);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(24,13,5,0.88)';
    ctx.lineWidth = Math.max(1.6, s * 0.062);
    ellipse(ctx, bx, by, rx, ry);
    ctx.stroke();
  };
  const eye = (ex, ey, r = s * 0.07) => {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex, ey, r * 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1208';
    ctx.beginPath(); ctx.arc(ex, ey, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex - r * 0.3, ey - r * 0.3, r * 0.35, 0, Math.PI * 2); ctx.fill();
  };
  switch (creature) {
    case 'tortoise': {
      for (const lx of [-0.72, 0.52]) body(lx * s, s * 0.8, s * 0.22, s * 0.17, '#7d9c4e');
      body(0, s * 0.25, s * 0.95, s * 0.62, '#6e4f24');
      // Brassback shell: domed plates, each rimmed and riveted like a strongbox.
      for (const [px, py, pr] of [[-0.5, 0.08, 0.3], [0.02, -0.08, 0.37], [0.52, 0.1, 0.28], [-0.18, 0.44, 0.3], [0.42, 0.5, 0.24], [-0.68, 0.42, 0.2]]) {
        const pg = ctx.createRadialGradient((px - pr * 0.35) * s, (py - pr * 0.4) * s, pr * s * 0.2, px * s, py * s, pr * s * 1.25);
        pg.addColorStop(0, '#e9c968');
        pg.addColorStop(0.6, '#a8842e');
        pg.addColorStop(1, '#6e5518');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px * s, py * s, pr * s, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(70,48,10,0.75)';
        ctx.lineWidth = Math.max(1, s * 0.035);
        ctx.beginPath();
        ctx.arc(px * s, py * s, pr * s * 0.66, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#fff3d6';
        ctx.beginPath();
        ctx.arc(px * s, py * s, Math.max(1.2, s * 0.045), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(24,13,5,0.88)';
        ctx.lineWidth = Math.max(1.6, s * 0.062);
      }
      // Shell rim band.
      ctx.strokeStyle = '#e9c968';
      ctx.lineWidth = Math.max(1.6, s * 0.07);
      ctx.beginPath();
      ctx.ellipse(0, s * 0.25, s * 0.95, s * 0.62, 0, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(24,13,5,0.88)';
      body(s * 0.98, s * 0.02, s * 0.31, s * 0.27, '#8fae5a');
      ctx.fillStyle = 'rgba(70,96,40,0.8)';
      for (const [px, py] of [[0.86, -0.12], [1.08, 0.12], [0.94, 0.18]]) {
        ctx.beginPath(); ctx.arc(px * s, py * s, s * 0.05, 0, Math.PI * 2); ctx.fill();
      }
      eye(s * 1.05, -s * 0.05);
      ctx.strokeStyle = '#42563a';
      ctx.lineWidth = Math.max(1.2, s * 0.05);
      ctx.beginPath();
      ctx.moveTo(s * 1.12, s * 0.14);
      ctx.quadraticCurveTo(s * 1.24, s * 0.18, s * 1.28, s * 0.1);
      ctx.stroke();
      break;
    }
    case 'moth': {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        const g = ctx.createLinearGradient(0, -s, s * 1.2, s * 0.6);
        g.addColorStop(0, '#ffe9a8');
        g.addColorStop(1, c);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.2);
        ctx.quadraticCurveTo(s * 1.25, -s * 1.05, s * 1.1, -s * 0.1);
        ctx.quadraticCurveTo(s * 1.0, s * 0.55, 0, s * 0.45);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Wing veins and eye-spots.
        ctx.strokeStyle = 'rgba(120,52,16,0.55)';
        ctx.lineWidth = Math.max(1, s * 0.035);
        for (const [vx, vy] of [[0.95, -0.62], [1.08, -0.18], [0.92, 0.28]]) {
          ctx.beginPath();
          ctx.moveTo(s * 0.06, -s * 0.08);
          ctx.quadraticCurveTo(s * vx * 0.6, s * vy * 0.8, s * vx, s * vy);
          ctx.stroke();
        }
        ctx.fillStyle = '#7a2c3a';
        ctx.beginPath(); ctx.arc(s * 0.74, -s * 0.34, s * 0.17, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe9a8';
        ctx.beginPath(); ctx.arc(s * 0.74, -s * 0.34, s * 0.1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3a2410';
        ctx.beginPath(); ctx.arc(s * 0.74, -s * 0.34, s * 0.05, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(122,44,58,0.75)';
        for (const [px, py, pr] of [[0.45, -0.55, 0.07], [0.95, 0.08, 0.08], [0.55, 0.3, 0.06]]) {
          ctx.beginPath(); ctx.arc(px * s, py * s, pr * s, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      body(0, s * 0.1, s * 0.26, s * 0.62, '#6b4a2a');
      // Lantern belly glow.
      const glow = ctx.createRadialGradient(0, s * 0.35, 2, 0, s * 0.35, s * 0.55);
      glow.addColorStop(0, 'rgba(255,230,150,0.95)');
      glow.addColorStop(1, 'rgba(255,180,60,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, s * 0.35, s * 0.55, 0, Math.PI * 2); ctx.fill();
      // Fuzzy body stripes over the lantern belly.
      ctx.strokeStyle = 'rgba(46,28,12,0.65)';
      ctx.lineWidth = Math.max(1.2, s * 0.05);
      for (const sy of [-0.18, 0.02, 0.55]) {
        ctx.beginPath();
        ctx.moveTo(-s * 0.2, s * sy);
        ctx.quadraticCurveTo(0, s * (sy + 0.09), s * 0.2, s * sy);
        ctx.stroke();
      }
      eye(-s * 0.1, -s * 0.42); eye(s * 0.1, -s * 0.42);
      ctx.strokeStyle = '#4a2f16';
      ctx.lineWidth = Math.max(1.4, s * 0.055);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * s * 0.08, -s * 0.55);
        ctx.quadraticCurveTo(side * s * 0.45, -s * 0.98, side * s * 0.64, -s * 0.9);
        ctx.stroke();
        // Feather ticks on the antenna.
        ctx.lineWidth = Math.max(1, s * 0.032);
        for (let f = 0; f < 4; f++) {
          const t = 0.3 + f * 0.2;
          const ax = side * s * (0.08 + t * 0.52);
          const ay = -s * (0.55 + t * 0.42);
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax + side * s * 0.13, ay - s * 0.1);
          ctx.stroke();
        }
        ctx.lineWidth = Math.max(1.4, s * 0.055);
      }
      break;
    }
    case 'knight': {
      body(0, s * 0.45, s * 0.52, s * 0.55, '#9aa7b8');
      ctx.fillStyle = '#c7d2e0';
      rr(ctx, -s * 0.42, -s * 0.05, s * 0.84, s * 0.5, s * 0.12); ctx.fill(); ctx.stroke();
      body(0, -s * 0.42, s * 0.4, s * 0.42, '#b8c4d4');
      ctx.fillStyle = '#2c3550';
      rr(ctx, -s * 0.3, -s * 0.48, s * 0.6, s * 0.13, 4); ctx.fill();
      // Candle plume.
      ctx.fillStyle = '#fff3d6';
      rr(ctx, -s * 0.09, -s * 1.05, s * 0.18, s * 0.3, 3); ctx.fill(); ctx.stroke();
      const flame = ctx.createRadialGradient(0, -s * 1.18, 1, 0, -s * 1.18, s * 0.3);
      flame.addColorStop(0, '#fff6c9'); flame.addColorStop(0.5, '#ffb340'); flame.addColorStop(1, 'rgba(255,110,40,0)');
      ctx.fillStyle = flame;
      ctx.beginPath(); ctx.ellipse(0, -s * 1.18, s * 0.14, s * 0.26, 0, 0, Math.PI * 2); ctx.fill();
      // Shield with suit.
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(-s * 0.85, -s * 0.1); ctx.lineTo(-s * 0.3, -s * 0.1);
      ctx.lineTo(-s * 0.32, s * 0.55); ctx.quadraticCurveTo(-s * 0.58, s * 0.85, -s * 0.83, s * 0.55);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffe9a8';
      ctx.lineWidth = Math.max(1.2, s * 0.045);
      ctx.beginPath();
      ctx.moveTo(-s * 0.78, -s * 0.03); ctx.lineTo(-s * 0.37, -s * 0.03);
      ctx.lineTo(-s * 0.39, s * 0.5); ctx.quadraticCurveTo(-s * 0.58, s * 0.76, -s * 0.76, s * 0.5);
      ctx.closePath(); ctx.stroke();
      text(ctx, suit ? suit.glyph : '♥', -s * 0.57, s * 0.22, s * 0.42, '#fff');
      // Armour plate seams and rivets.
      ctx.strokeStyle = 'rgba(52,64,84,0.8)';
      ctx.lineWidth = Math.max(1.1, s * 0.04);
      for (const py of [0.14, 0.32]) {
        ctx.beginPath();
        ctx.moveTo(-s * 0.4, s * py);
        ctx.quadraticCurveTo(0, s * (py + 0.07), s * 0.4, s * py);
        ctx.stroke();
      }
      ctx.fillStyle = '#e9c968';
      for (const [px, py] of [[-0.34, 0.02], [0.34, 0.02], [-0.34, 0.44], [0.34, 0.44], [0, 0.23]]) {
        ctx.beginPath(); ctx.arc(px * s, py * s, Math.max(1.1, s * 0.04), 0, Math.PI * 2); ctx.fill();
      }
      // Candle-flame emblem on the breastplate.
      const chestFlame = ctx.createRadialGradient(0, s * 0.24, 1, 0, s * 0.24, s * 0.2);
      chestFlame.addColorStop(0, '#fff6c9');
      chestFlame.addColorStop(0.55, '#ffb340');
      chestFlame.addColorStop(1, 'rgba(255,110,40,0)');
      ctx.fillStyle = chestFlame;
      ctx.beginPath();
      ctx.ellipse(0, s * 0.24, s * 0.1, s * 0.17, 0, 0, Math.PI * 2);
      ctx.fill();
      // Visor slits.
      ctx.fillStyle = '#ffd94d';
      for (let i = -1; i <= 1; i++) {
        rr(ctx, i * s * 0.17 - s * 0.045, -s * 0.47, s * 0.09, s * 0.11, 2);
        ctx.fill();
      }
      // Sword.
      ctx.strokeStyle = '#dfe7f2'; ctx.lineWidth = s * 0.11;
      ctx.beginPath(); ctx.moveTo(s * 0.55, s * 0.5); ctx.lineTo(s * 0.95, -s * 0.55); ctx.stroke();
      ctx.strokeStyle = '#8a6a1c'; ctx.lineWidth = s * 0.09;
      ctx.beginPath(); ctx.moveTo(s * 0.38, s * 0.38); ctx.lineTo(s * 0.72, s * 0.62); ctx.stroke();
      break;
    }
    case 'serpent': case 'eel': case 'leviathan': {
      ctx.strokeStyle = creature === 'eel' ? '#2e6b8f' : '#1f6b4a';
      ctx.lineWidth = s * 0.42;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s * 0.9, s * 0.75);
      ctx.quadraticCurveTo(-s * 0.2, s * 0.15, s * 0.25, s * 0.7);
      ctx.quadraticCurveTo(s * 0.6, s * 1.0, s * 0.55, s * 0.25);
      ctx.stroke();
      ctx.strokeStyle = creature === 'eel' ? '#4a90b8' : '#2e9e62';
      ctx.lineWidth = s * 0.3;
      ctx.beginPath();
      ctx.moveTo(-s * 0.9, s * 0.7);
      ctx.quadraticCurveTo(-s * 0.2, s * 0.1, s * 0.25, s * 0.65);
      ctx.quadraticCurveTo(s * 0.58, s * 0.95, s * 0.53, s * 0.22);
      ctx.stroke();
      // Scale arcs and belly bands along the coil.
      ctx.strokeStyle = creature === 'eel' ? 'rgba(20,60,90,0.65)' : 'rgba(10,60,36,0.7)';
      ctx.lineWidth = Math.max(1.1, s * 0.04);
      for (const [px, py] of [[-0.72, 0.62], [-0.42, 0.38], [-0.08, 0.34], [0.22, 0.52], [0.42, 0.78], [0.56, 0.5], [0.54, 0.26]]) {
        ctx.beginPath();
        ctx.arc(px * s, py * s, s * 0.13, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc((px + 0.14) * s, (py + 0.1) * s, s * 0.11, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,233,168,0.75)';
      ctx.lineWidth = Math.max(1.4, s * 0.055);
      for (const [px, py, a] of [[-0.55, 0.52, 0.7], [-0.2, 0.3, 0.2], [0.18, 0.44, -0.5], [0.48, 0.68, -1.1]]) {
        ctx.beginPath();
        ctx.moveTo((px - Math.cos(a) * 0.14) * s, (py - Math.sin(a) * 0.14) * s);
        ctx.lineTo((px + Math.cos(a) * 0.14) * s, (py + Math.sin(a) * 0.14) * s);
        ctx.stroke();
      }
      // Hoard coins under the coil.
      if (creature === 'serpent') {
        for (const [px, py] of [[-0.62, 0.92], [-0.3, 0.98], [0.05, 0.94], [0.38, 0.99]]) {
          ctx.fillStyle = '#e9c968';
          ctx.beginPath(); ctx.arc(px * s, py * s, s * 0.1, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#8a6a1c';
          ctx.lineWidth = Math.max(1, s * 0.032);
          ctx.stroke();
          ctx.fillStyle = '#8a6a1c';
          ctx.beginPath(); ctx.arc(px * s, py * s, s * 0.04, 0, Math.PI * 2); ctx.fill();
        }
      }
      body(s * 0.55, -s * 0.05, s * 0.36, s * 0.3, creature === 'eel' ? '#4a90b8' : '#2e9e62');
      // Gold collar where neck meets head.
      if (creature === 'serpent') {
        ctx.strokeStyle = '#e9c968';
        ctx.lineWidth = Math.max(2, s * 0.09);
        ctx.beginPath();
        ctx.moveTo(s * 0.34, s * 0.2);
        ctx.quadraticCurveTo(s * 0.55, s * 0.3, s * 0.76, s * 0.18);
        ctx.stroke();
        ctx.fillStyle = '#e5484d';
        ctx.beginPath(); ctx.arc(s * 0.55, s * 0.3, s * 0.07, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffe9a8';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 0.55 + side * s * 0.18, -s * 0.3);
        ctx.lineTo(s * 0.55 + side * s * 0.34, -s * 0.68);
        ctx.lineTo(s * 0.55 + side * s * 0.02, -s * 0.36);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      eye(s * 0.45, -s * 0.1); eye(s * 0.68, -s * 0.1);
      // Fangs.
      ctx.fillStyle = '#fff8e6';
      for (const fx of [0.42, 0.68]) {
        ctx.beginPath();
        ctx.moveTo(s * (fx - 0.045), s * 0.14);
        ctx.lineTo(s * (fx + 0.045), s * 0.14);
        ctx.lineTo(s * fx, s * 0.3);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = '#c22f3d'; ctx.lineWidth = s * 0.06;
      ctx.beginPath(); ctx.moveTo(s * 0.55, s * 0.16); ctx.lineTo(s * 0.55, s * 0.42); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.55, s * 0.42); ctx.lineTo(s * 0.42, s * 0.56); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.55, s * 0.42); ctx.lineTo(s * 0.68, s * 0.56); ctx.stroke();
      break;
    }
    case 'owl': case 'raven': case 'crane': case 'heron': case 'bat': case 'piper': {
      if (creature === 'bat') {
        for (const side of [-1, 1]) {
          ctx.fillStyle = d;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(side * s * 1.25, -s * 0.75, side * s * 1.15, s * 0.25);
          ctx.quadraticCurveTo(side * s * 0.6, -s * 0.05, side * s * 0.45, s * 0.45);
          ctx.quadraticCurveTo(side * s * 0.2, s * 0.1, 0, s * 0.4);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      } else {
        const wing = { owl: '#6e4f30', raven: '#232b45', crane: '#e2d5ba', heron: '#5a7d99', piper: '#2e6b6b' }[creature] || c;
        for (const side of [-1, 1]) {
          ctx.fillStyle = wing;
          ctx.beginPath();
          ctx.ellipse(side * s * 0.58, s * 0.25, s * 0.34, s * 0.58, side * 0.5, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(0,0,0,0.25)';
          for (let f = 0; f < 3; f++) {
            ctx.beginPath();
            ctx.moveTo(side * s * 0.42, s * (0.02 + f * 0.24));
            ctx.quadraticCurveTo(side * s * 0.72, s * (0.16 + f * 0.24), side * s * 0.8, s * (0.42 + f * 0.2));
            ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(30,18,8,0.75)';
        }
      }
      const plumage = { owl: '#8a6a44', raven: '#333c55', crane: '#f2ead8', heron: '#7d9db8', bat: '#4a3a5e', piper: '#3d8a8a' }[creature] || c;
      body(0, s * 0.28, s * 0.52, s * 0.62, plumage);
      // Pale breast.
      ctx.fillStyle = 'rgba(255,246,224,0.85)';
      ellipse(ctx, 0, s * 0.42, s * 0.3, s * 0.42);
      ctx.fill();
      body(0, -s * 0.48, s * 0.42, s * 0.4, lighten(plumage, 20));
      if (creature === 'owl') {
        ctx.fillStyle = '#fff3d6';
        ctx.beginPath(); ctx.arc(-s * 0.18, -s * 0.52, s * 0.19, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.18, -s * 0.52, s * 0.19, 0, Math.PI * 2); ctx.fill();
        eye(-s * 0.18, -s * 0.52, s * 0.09); eye(s * 0.18, -s * 0.52, s * 0.09);
        ctx.fillStyle = '#e8862e';
        ctx.beginPath(); ctx.moveTo(-s * 0.09, -s * 0.36); ctx.lineTo(s * 0.09, -s * 0.36); ctx.lineTo(0, -s * 0.2); ctx.closePath(); ctx.fill();
        // Spectacles.
        ctx.strokeStyle = '#c9a227'; ctx.lineWidth = s * 0.045;
        ctx.beginPath(); ctx.arc(-s * 0.18, -s * 0.52, s * 0.23, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.18, -s * 0.52, s * 0.23, 0, Math.PI * 2); ctx.stroke();
      } else {
        eye(-s * 0.16, -s * 0.52); eye(s * 0.16, -s * 0.52);
        ctx.fillStyle = creature === 'raven' || creature === 'bat' ? '#2c2c34' : '#e8862e';
        const beak = creature === 'heron' || creature === 'crane' ? s * 0.68 : s * 0.42;
        ctx.beginPath();
        ctx.moveTo(-s * 0.11, -s * 0.4); ctx.lineTo(s * 0.11, -s * 0.4); ctx.lineTo(0, -s * 0.4 + beak);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      if (creature === 'raven') {
        ctx.fillStyle = '#ffe9a8';
        ctx.beginPath(); ctx.arc(0, s * 0.35, s * 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      if (creature === 'heron') {
        // Crest feathers swept back.
        ctx.strokeStyle = '#3d5a73';
        ctx.lineWidth = Math.max(1.6, s * 0.07);
        ctx.lineCap = 'round';
        for (const [dx, dy] of [[-0.5, -0.95], [-0.34, -1.08], [-0.14, -1.12]]) {
          ctx.beginPath();
          ctx.moveTo(-s * 0.1, -s * 0.78);
          ctx.quadraticCurveTo(s * dx * 0.7, s * dy * 0.92, s * dx, s * dy);
          ctx.stroke();
        }
        // Brass clockwork gear on the breast, wind-up key at the shoulder.
        const gx = 0;
        const gy = s * 0.56;
        ctx.fillStyle = '#c9a227';
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.save();
          ctx.translate(gx + Math.cos(a) * s * 0.2, gy + Math.sin(a) * s * 0.2);
          ctx.rotate(a);
          rr(ctx, -s * 0.045, -s * 0.07, s * 0.13, s * 0.14, 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath(); ctx.arc(gx, gy, s * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7a5a14';
        ctx.beginPath(); ctx.arc(gx, gy, s * 0.09, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#8a6a1c';
        ctx.lineWidth = Math.max(1.6, s * 0.06);
        ctx.beginPath();
        ctx.moveTo(s * 0.52, s * 0.05);
        ctx.lineTo(s * 0.78, -s * 0.18);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.86, -s * 0.26, s * 0.13, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.72, -s * 0.38, s * 0.1, 0, Math.PI * 2); ctx.stroke();
        // Breast feather scallops.
        ctx.strokeStyle = 'rgba(61,90,115,0.55)';
        ctx.lineWidth = Math.max(1, s * 0.035);
        for (const [px, py] of [[-0.18, 0.08], [0.16, 0.1], [-0.2, 0.68], [0.18, 0.7]]) {
          ctx.beginPath();
          ctx.arc(px * s, py * s, s * 0.11, Math.PI * 0.1, Math.PI * 0.9);
          ctx.stroke();
        }
      }
      break;
    }
    case 'stag': case 'mare': case 'boar': case 'ram': case 'hound': case 'bear': case 'cat': case 'badger': {
      const fur = { stag: '#9a6b3f', mare: '#e8ddcb', boar: '#6e5138', ram: '#cbb99a', hound: '#b06a2c', bear: '#6b4a2f', cat: '#e8a33d', badger: '#8d8d96' }[creature];
      for (const lx of [-0.55, -0.2, 0.3, 0.62]) {
        ctx.fillStyle = darken(fur, 22);
        rr(ctx, lx * s - s * 0.09, s * 0.35, s * 0.18, s * 0.55, s * 0.07); ctx.fill(); ctx.stroke();
      }
      body(0, s * 0.05, s * 0.85, s * 0.55, fur);
      body(s * 0.78, -s * 0.42, s * 0.38, s * 0.36, lighten(fur, 14));
      // Ears / horns / antlers.
      ctx.strokeStyle = '#5a4028'; ctx.lineWidth = s * 0.07; ctx.lineCap = 'round';
      if (creature === 'stag') {
        for (const side of [-1, 1]) {
          const bx = s * 0.78 + side * s * 0.2;
          ctx.beginPath(); ctx.moveTo(bx, -s * 0.72); ctx.lineTo(bx + side * s * 0.28, -s * 1.25); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(bx + side * s * 0.13, -s * 0.98); ctx.lineTo(bx + side * s * 0.42, -s * 1.05); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(bx + side * s * 0.22, -s * 1.14); ctx.lineTo(bx + side * s * 0.3, -s * 1.42); ctx.stroke();
        }
        ctx.fillStyle = '#e5484d';
        for (const [rx2, ry2] of [[0.55, -1.0], [1.05, -0.95], [0.8, -1.2]]) {
          ctx.beginPath(); ctx.arc(rx2 * s, ry2 * s, s * 0.07, 0, Math.PI * 2); ctx.fill();
        }
      } else if (creature === 'ram') {
        ctx.strokeStyle = '#8a7350'; ctx.lineWidth = s * 0.13;
        for (const side of [-1, 1]) {
          ctx.beginPath(); ctx.arc(s * 0.78 + side * s * 0.36, -s * 0.5, s * 0.24, 0, Math.PI * 1.6); ctx.stroke();
        }
      } else {
        for (const side of [-1, 1]) {
          ctx.fillStyle = darken(fur, 12);
          ctx.beginPath();
          ctx.moveTo(s * 0.78 + side * s * 0.28, -s * 0.68);
          ctx.lineTo(s * 0.78 + side * s * 0.42, -s * 1.02);
          ctx.lineTo(s * 0.78 + side * s * 0.02, -s * 0.78);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
      if (creature === 'mare') {
        ctx.fillStyle = '#c9a227';
        ctx.beginPath();
        ctx.moveTo(s * 0.45, -s * 0.75);
        ctx.quadraticCurveTo(s * 0.1, -s * 0.1, s * 0.35, s * 0.45);
        ctx.quadraticCurveTo(s * 0.62, -s * 0.05, s * 0.72, -s * 0.6);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(90,64,20,0.7)'; ctx.lineWidth = s * 0.035;
        ctx.beginPath(); ctx.moveTo(s * 0.62, -s * 0.3); ctx.lineTo(s * 0.78, -s * 0.05); ctx.stroke();
      }
      if (creature === 'boar') {
        ctx.fillStyle = '#fff3d6';
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(s * 1.05 + side * s * 0.08, -s * 0.28);
          ctx.quadraticCurveTo(s * 1.2 + side * s * 0.1, -s * 0.55, s * 1.02 + side * s * 0.14, -s * 0.5);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
      if (creature === 'badger') {
        ctx.fillStyle = '#f2ead8';
        ellipse(ctx, s * 0.78, -s * 0.42, s * 0.3, s * 0.3); ctx.fill();
        ctx.fillStyle = '#2c2c34';
        for (const side of [-1, 1]) {
          ctx.save(); ctx.translate(s * 0.78 + side * s * 0.16, -s * 0.48); ctx.rotate(side * 0.5);
          rr(ctx, -s * 0.07, -s * 0.3, s * 0.14, s * 0.55, s * 0.06); ctx.fill(); ctx.restore();
        }
      }
      if (creature === 'hound') {
        // Velvet saddle patch and spots.
        ctx.fillStyle = 'rgba(90,44,20,0.85)';
        ellipse(ctx, -s * 0.28, -s * 0.08, s * 0.42, s * 0.34); ctx.fill();
        ctx.fillStyle = 'rgba(90,44,20,0.7)';
        for (const [px, py, pr] of [[0.28, 0.22, 0.13], [-0.62, 0.3, 0.11], [0.05, -0.32, 0.09]]) {
          ctx.beginPath(); ctx.arc(px * s, py * s, pr * s, 0, Math.PI * 2); ctx.fill();
        }
        // Cream chest.
        ctx.fillStyle = 'rgba(255,243,214,0.9)';
        ellipse(ctx, s * 0.62, s * 0.28, s * 0.24, s * 0.34); ctx.fill();
        // Tail curving up behind.
        ctx.strokeStyle = '#8a4f1e';
        ctx.lineWidth = Math.max(2.4, s * 0.13);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-s * 0.82, -s * 0.05);
        ctx.quadraticCurveTo(-s * 1.22, -s * 0.3, -s * 1.14, -s * 0.72);
        ctx.stroke();
        ctx.fillStyle = '#fff3d6';
        ctx.beginPath(); ctx.arc(-s * 1.14, -s * 0.74, s * 0.11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Long floppy ear over the head side.
        ctx.fillStyle = '#6e3a14';
        ctx.beginPath();
        ctx.moveTo(s * 0.46, -s * 0.72);
        ctx.quadraticCurveTo(s * 0.22, -s * 0.2, s * 0.36, s * 0.18);
        ctx.quadraticCurveTo(s * 0.56, s * 0.22, s * 0.58, -s * 0.3);
        ctx.quadraticCurveTo(s * 0.58, -s * 0.62, s * 0.46, -s * 0.72);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Velvet collar with brass bell.
        ctx.strokeStyle = '#7a1f3a';
        ctx.lineWidth = Math.max(2.6, s * 0.14);
        ctx.beginPath();
        ctx.moveTo(s * 0.48, -s * 0.28);
        ctx.quadraticCurveTo(s * 0.66, s * 0.02, s * 0.92, -s * 0.18);
        ctx.stroke();
        ctx.fillStyle = '#e9c968';
        ctx.beginPath(); ctx.arc(s * 0.7, s * 0.06, s * 0.11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7a5a14';
        ctx.beginPath(); ctx.arc(s * 0.7, s * 0.1, s * 0.04, 0, Math.PI * 2); ctx.fill();
      }
      eye(s * 0.66, -s * 0.5); eye(s * 0.94, -s * 0.5);
      ctx.fillStyle = '#3a2418';
      ellipse(ctx, s * 1.08, -s * 0.3, s * 0.11, s * 0.09); ctx.fill();
      if (creature === 'bear') {
        ctx.fillStyle = '#e8b64c';
        ctx.beginPath(); ctx.arc(-s * 0.1, s * 0.05, s * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c9862e';
        for (let i = 0; i < 7; i++) {
          ctx.beginPath(); ctx.arc(-s * 0.1 + (i % 3 - 1) * s * 0.17, s * 0.05 + (Math.floor(i / 3) - 1) * s * 0.17, s * 0.06, 0, Math.PI * 2); ctx.fill();
        }
      }
      break;
    }
    case 'crab': case 'scorpion': case 'beetle': case 'spider': case 'mantis': {
      ctx.strokeStyle = darken(c.startsWith('#') ? c : '#888', 25);
      ctx.lineWidth = s * 0.09; ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(side * s * 0.4, s * (0.15 + i * 0.22));
          ctx.quadraticCurveTo(side * s * 1.0, s * (0.0 + i * 0.3), side * s * 1.08, s * (0.55 + i * 0.24));
          ctx.stroke();
        }
      }
      body(0, s * 0.3, s * 0.68, s * 0.5, c);
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = s * 0.04;
      ctx.beginPath(); ctx.moveTo(0, -s * 0.15); ctx.lineTo(0, s * 0.75); ctx.stroke();
      if (creature === 'crab') {
        for (const side of [-1, 1]) {
          body(side * s * 0.95, -s * 0.35, s * 0.34, s * 0.3, lighten(c.startsWith('#') ? c : '#888', 22));
          ctx.fillStyle = '#fff3d6';
          ctx.beginPath();
          ctx.moveTo(side * s * 0.95, -s * 0.62);
          ctx.lineTo(side * s * 1.22, -s * 0.95);
          ctx.lineTo(side * s * 0.78, -s * 0.72);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#ffe9a8';
        ctx.beginPath(); ctx.arc(0, s * 0.3, s * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        text(ctx, '¢', 0, s * 0.32, s * 0.34, '#8a6a1c');
      }
      if (creature === 'scorpion') {
        ctx.strokeStyle = darken(c.startsWith('#') ? c : '#888', 10);
        ctx.lineWidth = s * 0.2;
        ctx.beginPath();
        ctx.moveTo(-s * 0.55, s * 0.35);
        ctx.quadraticCurveTo(-s * 1.25, -s * 0.2, -s * 0.75, -s * 0.85);
        ctx.stroke();
        ctx.fillStyle = '#ffe9a8';
        ctx.beginPath();
        ctx.moveTo(-s * 0.75, -s * 1.15); ctx.lineTo(-s * 0.5, -s * 0.72); ctx.lineTo(-s * 0.95, -s * 0.68);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      eye(-s * 0.2, s * 0.05); eye(s * 0.2, s * 0.05);
      break;
    }
    case 'phoenix': {
      for (const side of [-1, 1]) {
        const g = ctx.createLinearGradient(0, 0, side * s * 1.2, -s);
        g.addColorStop(0, '#ffb340'); g.addColorStop(1, '#c22f3d');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.1);
        ctx.quadraticCurveTo(side * s * 1.3, -s * 1.15, side * s * 1.15, -s * 0.15);
        ctx.quadraticCurveTo(side * s * 0.75, -s * 0.35, side * s * 0.85, s * 0.25);
        ctx.quadraticCurveTo(side * s * 0.4, s * 0.05, 0, s * 0.5);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      body(0, s * 0.25, s * 0.42, s * 0.58, '#e8862e');
      body(0, -s * 0.5, s * 0.32, s * 0.32, '#f2a03d');
      ctx.fillStyle = '#c22f3d';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * s * 0.16, -s * 0.75);
        ctx.quadraticCurveTo(i * s * 0.3, -s * 1.2, i * s * 0.42, -s * 0.95);
        ctx.quadraticCurveTo(i * s * 0.2, -s * 0.85, i * s * 0.16, -s * 0.75);
        ctx.fill();
      }
      eye(-s * 0.12, -s * 0.55); eye(s * 0.12, -s * 0.55);
      ctx.fillStyle = '#8a4a12';
      ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.42); ctx.lineTo(s * 0.1, -s * 0.42); ctx.lineTo(0, -s * 0.12); ctx.closePath(); ctx.fill();
      break;
    }
    case 'toad': case 'walrus': case 'salamander': case 'squid': {
      body(0, s * 0.35, s * 0.8, s * 0.55, creature === 'walrus' ? '#a97c5f' : c);
      body(0, -s * 0.25, s * 0.55, s * 0.42, lighten((creature === 'walrus' ? '#a97c5f' : c).startsWith('#') ? (creature === 'walrus' ? '#a97c5f' : c) : '#888', 16));
      eye(-s * 0.26, -s * 0.42, s * 0.09); eye(s * 0.26, -s * 0.42, s * 0.09);
      if (creature === 'walrus') {
        ctx.fillStyle = '#fff8e6';
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(side * s * 0.18, -s * 0.05);
          ctx.lineTo(side * s * 0.3, s * 0.62);
          ctx.lineTo(side * s * 0.42, -s * 0.02);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
      if (creature === 'toad') {
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        for (const [px, py] of [[-0.4, 0.2], [0.3, 0.05], [0.05, 0.45], [-0.15, -0.1]]) {
          ctx.beginPath(); ctx.arc(px * s, py * s, s * 0.09, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (creature === 'squid') {
        ctx.strokeStyle = c; ctx.lineWidth = s * 0.13; ctx.lineCap = 'round';
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(i * s * 0.22, s * 0.75);
          ctx.quadraticCurveTo(i * s * 0.34, s * 1.05, i * s * 0.2, s * 1.25);
          ctx.stroke();
        }
      }
      break;
    }
    case 'dryad': case 'warden': case 'trumpeter': case 'golem': {
      const robe = creature === 'golem' ? '#5a6b4c' : c;
      ctx.fillStyle = robe;
      ctx.beginPath();
      ctx.moveTo(-s * 0.55, s * 0.95);
      ctx.quadraticCurveTo(-s * 0.5, -s * 0.1, -s * 0.3, -s * 0.35);
      ctx.lineTo(s * 0.3, -s * 0.35);
      ctx.quadraticCurveTo(s * 0.5, -s * 0.1, s * 0.55, s * 0.95);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.3); ctx.lineTo(s * 0.3, -s * 0.35);
      ctx.quadraticCurveTo(s * 0.5, -s * 0.1, s * 0.55, s * 0.95);
      ctx.lineTo(0, s * 0.95); ctx.closePath(); ctx.fill();
      body(0, -s * 0.62, s * 0.34, s * 0.36, creature === 'golem' ? '#7d8f6a' : '#f0c8a0');
      eye(-s * 0.12, -s * 0.66); eye(s * 0.12, -s * 0.66);
      if (creature === 'dryad' || creature === 'warden') {
        ctx.fillStyle = '#2e7d46';
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI - Math.PI * 0.05;
          const lx = Math.cos(a) * s * 0.42;
          const ly = -s * 0.78 - Math.sin(a) * s * 0.34;
          ctx.save(); ctx.translate(lx, ly); ctx.rotate(-a + 0.6);
          ellipse(ctx, 0, 0, s * 0.16, s * 0.08); ctx.fill(); ctx.restore();
        }
      }
      if (creature === 'trumpeter') {
        ctx.fillStyle = '#c9a227';
        ctx.beginPath();
        ctx.moveTo(s * 0.15, -s * 0.5); ctx.lineTo(s * 1.05, -s * 0.85); ctx.lineTo(s * 1.05, -s * 0.25);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#8f1f2e';
        rr(ctx, -s * 0.36, -s * 1.05, s * 0.72, s * 0.28, 4); ctx.fill(); ctx.stroke();
      }
      if (creature === 'golem') {
        ctx.fillStyle = '#42563a';
        rr(ctx, -s * 0.62, -s * 0.2, s * 0.3, s * 0.75, s * 0.1); ctx.fill(); ctx.stroke();
        rr(ctx, s * 0.32, -s * 0.2, s * 0.3, s * 0.75, s * 0.1); ctx.fill(); ctx.stroke();
        text(ctx, suit ? suit.glyph : '♣', 0, s * 0.3, s * 0.55, '#ffe9a8');
      }
      break;
    }
    case 'trap': {
      // A sprung trap with teeth; jaw metal, base wood, tooth count and the
      // centre emblem all vary by kind so the codex grid isn't copy-paste.
      const metals = ['#8a6a1c', '#7a7f8c', '#a85a2e', '#5a6b8c', '#8c5a7a', '#4c7a5a'];
      const woods = ['#6e4725', '#4a2c3a', '#2c3a52', '#5e2233', '#274b3a', '#6b3a14'];
      const metal = metals[variant % metals.length];
      const teeth = 5 + (variant % 5);
      ctx.strokeStyle = metal; ctx.lineWidth = s * 0.13;
      ctx.beginPath(); ctx.arc(0, s * 0.35, s * 0.72, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = lighten(metal, 42);
      for (let i = 0; i < teeth; i++) {
        const a = Math.PI + (i / (teeth - 1)) * Math.PI;
        const tx = Math.cos(a) * s * 0.72;
        const ty = s * 0.35 + Math.sin(a) * s * 0.72;
        ctx.beginPath();
        ctx.moveTo(tx - s * 0.08, ty); ctx.lineTo(tx + s * 0.08, ty); ctx.lineTo(tx, ty + s * 0.24);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      body(0, s * 0.55, s * 0.55, s * 0.28, woods[(variant >>> 3) % woods.length]);
      // Centre emblem, six families cycling by kind, in the suit colour.
      const ey = s * 0.55;
      const emblem = variant % 6;
      ctx.fillStyle = suit ? suit.pale : '#ffe9a8';
      ctx.strokeStyle = suit ? suit.pale : '#ffe9a8';
      if (emblem === 0) {
        text(ctx, suit ? suit.glyph : '♣', 0, ey, s * 0.42, suit ? suit.pale : '#ffe9a8');
      } else if (emblem === 1) { // coin
        ctx.beginPath(); ctx.arc(0, ey, s * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        text(ctx, '¢', 0, ey, s * 0.34, '#6e4725');
      } else if (emblem === 2) { // keyhole
        ctx.beginPath(); ctx.arc(0, ey - s * 0.08, s * 0.13, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-s * 0.07, ey); ctx.lineTo(s * 0.07, ey); ctx.lineTo(s * 0.12, ey + s * 0.2);
        ctx.lineTo(-s * 0.12, ey + s * 0.2); ctx.closePath(); ctx.fill();
      } else if (emblem === 3) { // candle flame
        ctx.beginPath();
        ctx.ellipse(0, ey, s * 0.13, s * 0.24, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e8862e';
        ctx.beginPath(); ctx.ellipse(0, ey + s * 0.06, s * 0.07, s * 0.13, 0, 0, Math.PI * 2); ctx.fill();
      } else if (emblem === 4) { // undertow wave
        ctx.lineWidth = s * 0.09; ctx.lineCap = 'round';
        for (const dy of [-0.1, 0.08]) {
          ctx.beginPath();
          ctx.moveTo(-s * 0.3, ey + dy * s);
          ctx.quadraticCurveTo(-s * 0.15, ey + (dy - 0.14) * s, 0, ey + dy * s);
          ctx.quadraticCurveTo(s * 0.15, ey + (dy + 0.14) * s, s * 0.3, ey + dy * s);
          ctx.stroke();
        }
      } else { // thorn / star spike
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const r = i % 2 ? s * 0.1 : s * 0.26;
          const px = Math.cos(a) * r;
          const py = ey + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill();
      }
      break;
    }
    case 'charm': {
      // A hanging charm on a suit-coloured ribbon; pendant shape and gem
      // colour vary by kind so the codex grid isn't copy-paste.
      const gems = ['#e5484d', '#3d5a99', '#2e9e62', '#e8862e', '#8c5aa8', '#2e8a8a'];
      const gem = gems[(variant >>> 2) % gems.length];
      ctx.strokeStyle = suit ? suit.dark : '#8f1f2e'; ctx.lineWidth = s * 0.09;
      ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.95); ctx.lineTo(0, -s * 0.25); ctx.lineTo(s * 0.5, -s * 0.95); ctx.stroke();
      const g = ctx.createRadialGradient(-s * 0.2, s * 0.05, 2, 0, s * 0.3, s * 0.75);
      g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, '#b8860b');
      ctx.fillStyle = g;
      const shape = variant % 5;
      const cy2 = s * 0.32;
      ctx.beginPath();
      if (shape === 0) { // round medallion
        ctx.arc(0, cy2, s * 0.58, 0, Math.PI * 2);
      } else if (shape === 1) { // diamond pendant
        ctx.moveTo(0, cy2 - s * 0.62); ctx.lineTo(s * 0.5, cy2);
        ctx.lineTo(0, cy2 + s * 0.62); ctx.lineTo(-s * 0.5, cy2); ctx.closePath();
      } else if (shape === 2) { // shield
        ctx.moveTo(-s * 0.48, cy2 - s * 0.5); ctx.lineTo(s * 0.48, cy2 - s * 0.5);
        ctx.lineTo(s * 0.44, cy2 + s * 0.18);
        ctx.quadraticCurveTo(s * 0.4, cy2 + s * 0.55, 0, cy2 + s * 0.66);
        ctx.quadraticCurveTo(-s * 0.4, cy2 + s * 0.55, -s * 0.44, cy2 + s * 0.18);
        ctx.closePath();
      } else if (shape === 3) { // key
        ctx.arc(-s * 0.28, cy2 - s * 0.18, s * 0.3, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#b8860b'; ctx.lineWidth = s * 0.17; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-s * 0.05, cy2 + s * 0.02); ctx.lineTo(s * 0.52, cy2 + s * 0.52); ctx.stroke();
        ctx.lineWidth = s * 0.13;
        ctx.beginPath();
        ctx.moveTo(s * 0.34, cy2 + s * 0.34); ctx.lineTo(s * 0.34, cy2 + s * 0.62);
        ctx.moveTo(s * 0.52, cy2 + s * 0.52); ctx.lineTo(s * 0.52, cy2 + s * 0.8);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(90,64,20,0.75)'; ctx.lineWidth = s * 0.05;
        ctx.beginPath(); ctx.arc(-s * 0.28, cy2 - s * 0.18, s * 0.15, 0, Math.PI * 2);
      } else { // crescent moon
        ctx.arc(0, cy2, s * 0.56, Math.PI * 0.35, Math.PI * 1.65);
        ctx.quadraticCurveTo(s * 0.42, cy2, Math.cos(Math.PI * 0.35) * s * 0.56, cy2 + Math.sin(Math.PI * 0.35) * s * 0.56);
        ctx.closePath();
      }
      ctx.fill(); ctx.stroke();
      if (shape !== 3) {
        ctx.strokeStyle = '#7a4d12'; ctx.lineWidth = s * 0.05;
        ctx.beginPath(); ctx.arc(0, cy2, s * 0.4, 0, Math.PI * 2); ctx.stroke();
        // Gem in the middle, suit glyph over it.
        ctx.fillStyle = gem;
        ctx.beginPath(); ctx.arc(0, cy2, s * 0.3, 0, Math.PI * 2); ctx.fill();
        text(ctx, suit ? suit.glyph : '♦', 0, cy2 + s * 0.02, s * 0.44, '#fff3d6');
      } else {
        ctx.fillStyle = gem;
        ctx.beginPath(); ctx.arc(-s * 0.28, cy2 - s * 0.18, s * 0.14, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    default: {
      body(0, s * 0.2, s * 0.7, s * 0.6, c);
      eye(-s * 0.22, -s * 0.05); eye(s * 0.22, -s * 0.05);
    }
  }
  ctx.restore();
}

// --- Characters ------------------------------------------------------------
// Madame Vesper: large fox head and shoulders, green waistcoat, brass
// spectacles, cream shirt, bow tie, one paw ready for the table rim.
// Drawn centred at (x, y) = face centre; `s` is face half-width.
export function drawVesper(ctx, x, y, s, mood = 'smug') {
  ctx.save();
  ctx.translate(x, y);
  // Shoulders / waistcoat.
  const coat = ctx.createLinearGradient(-s * 1.5, s * 0.6, s * 1.5, s * 2.4);
  coat.addColorStop(0, '#2a7a52');
  coat.addColorStop(0.5, '#1f5c40');
  coat.addColorStop(1, '#123c29');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-s * 1.55, s * 2.5);
  ctx.quadraticCurveTo(-s * 1.5, s * 0.95, -s * 0.62, s * 0.72);
  ctx.lineTo(s * 0.62, s * 0.72);
  ctx.quadraticCurveTo(s * 1.5, s * 0.95, s * 1.55, s * 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,30,18,0.8)';
  ctx.lineWidth = s * 0.045;
  ctx.stroke();
  // Cream shirt front and bow tie.
  ctx.fillStyle = '#f7ecd2';
  ctx.beginPath();
  ctx.moveTo(-s * 0.42, s * 0.78);
  ctx.lineTo(s * 0.42, s * 0.78);
  ctx.lineTo(s * 0.16, s * 2.1);
  ctx.lineTo(-s * 0.16, s * 2.1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8f1f2e';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.95);
    ctx.lineTo(side * s * 0.42, s * 0.78);
    ctx.lineTo(side * s * 0.42, s * 1.14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, s * 0.96, s * 0.1, 0, Math.PI * 2); ctx.fill();
  // Waistcoat buttons and pocket watch chain.
  ctx.fillStyle = '#e9c968';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(-s * 0.52, s * (1.25 + i * 0.42), s * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.52, s * (1.25 + i * 0.42), s * 0.07, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#e9c968';
  ctx.lineWidth = s * 0.04;
  ctx.beginPath();
  ctx.moveTo(-s * 0.95, s * 1.5);
  ctx.quadraticCurveTo(-s * 0.45, s * 1.95, -s * 0.1, s * 1.62);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(-s * 0.95, s * 1.62, s * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = '#c9a227'; ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.beginPath(); ctx.arc(-s * 0.95, s * 1.62, s * 0.11, 0, Math.PI * 2); ctx.fill();
  // Ears.
  for (const side of [-1, 1]) {
    const earG = ctx.createLinearGradient(side * s * 0.5, -s * 1.5, side * s, -s * 0.4);
    earG.addColorStop(0, '#e8762e');
    earG.addColorStop(1, '#b34a14');
    ctx.fillStyle = earG;
    ctx.beginPath();
    ctx.moveTo(side * s * 0.32, -s * 0.72);
    ctx.lineTo(side * s * 0.92, -s * 1.62);
    ctx.lineTo(side * s * 1.02, -s * 0.38);
    ctx.quadraticCurveTo(side * s * 0.6, -s * 0.55, side * s * 0.32, -s * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,40,10,0.7)';
    ctx.lineWidth = s * 0.04;
    ctx.stroke();
    ctx.fillStyle = '#5a2c3a';
    ctx.beginPath();
    ctx.moveTo(side * s * 0.52, -s * 0.72);
    ctx.lineTo(side * s * 0.86, -s * 1.34);
    ctx.lineTo(side * s * 0.88, -s * 0.55);
    ctx.closePath();
    ctx.fill();
  }
  // Face: orange crown, cream cheeks tapering to the muzzle.
  const faceG = ctx.createRadialGradient(-s * 0.3, -s * 0.55, s * 0.3, 0, 0, s * 1.35);
  faceG.addColorStop(0, '#f49a4a');
  faceG.addColorStop(0.65, '#e8762e');
  faceG.addColorStop(1, '#c2541a');
  ctx.fillStyle = faceG;
  ctx.beginPath();
  ctx.moveTo(-s * 0.98, -s * 0.55);
  ctx.quadraticCurveTo(-s * 1.05, s * 0.25, -s * 0.62, s * 0.72);
  ctx.quadraticCurveTo(-s * 0.3, s * 1.02, 0, s * 1.04);
  ctx.quadraticCurveTo(s * 0.3, s * 1.02, s * 0.62, s * 0.72);
  ctx.quadraticCurveTo(s * 1.05, s * 0.25, s * 0.98, -s * 0.55);
  ctx.quadraticCurveTo(s * 0.55, -s * 1.02, 0, -s * 1.0);
  ctx.quadraticCurveTo(-s * 0.55, -s * 1.02, -s * 0.98, -s * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,10,0.65)';
  ctx.lineWidth = s * 0.04;
  ctx.stroke();
  // Fur strokes on the crown.
  const rng = seeded(99);
  ctx.strokeStyle = 'rgba(140,60,15,0.35)';
  ctx.lineWidth = s * 0.028;
  for (let i = 0; i < 46; i++) {
    const fx = (rng() - 0.5) * s * 1.6;
    const fy = -s * 0.95 + rng() * s * 0.75;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + (rng() - 0.5) * s * 0.14, fy + s * 0.16);
    ctx.stroke();
  }
  // Cream cheek ruffs.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#fdf3dd';
    ctx.beginPath();
    ctx.moveTo(side * s * 0.98, -s * 0.28);
    ctx.quadraticCurveTo(side * s * 1.08, s * 0.42, side * s * 0.6, s * 0.78);
    ctx.quadraticCurveTo(side * s * 0.78, s * 0.42, side * s * 0.66, s * 0.12);
    ctx.quadraticCurveTo(side * s * 0.82, -s * 0.12, side * s * 0.98, -s * 0.28);
    ctx.closePath();
    ctx.fill();
  }
  // Muzzle.
  const muzG = ctx.createRadialGradient(0, s * 0.5, s * 0.1, 0, s * 0.72, s * 0.62);
  muzG.addColorStop(0, '#fff8e9');
  muzG.addColorStop(1, '#eed9b4');
  ctx.fillStyle = muzG;
  ctx.beginPath();
  ctx.moveTo(-s * 0.5, s * 0.34);
  ctx.quadraticCurveTo(0, s * 0.16, s * 0.5, s * 0.34);
  ctx.quadraticCurveTo(s * 0.44, s * 0.9, 0, s * 1.02);
  ctx.quadraticCurveTo(-s * 0.44, s * 0.9, -s * 0.5, s * 0.34);
  ctx.closePath();
  ctx.fill();
  // Nose and mouth.
  ctx.fillStyle = '#33201c';
  ctx.beginPath();
  ctx.moveTo(-s * 0.17, s * 0.6);
  ctx.quadraticCurveTo(0, s * 0.5, s * 0.17, s * 0.6);
  ctx.quadraticCurveTo(s * 0.1, s * 0.8, 0, s * 0.8);
  ctx.quadraticCurveTo(-s * 0.1, s * 0.8, -s * 0.17, s * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ellipse(ctx, -s * 0.06, s * 0.62, s * 0.05, s * 0.03);
  ctx.fill();
  ctx.strokeStyle = '#7a4632';
  ctx.lineWidth = s * 0.038;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, s * 0.8);
  ctx.lineTo(0, s * 0.9);
  ctx.stroke();
  ctx.beginPath();
  if (mood === 'angry') {
    ctx.moveTo(-s * 0.24, s * 0.98);
    ctx.quadraticCurveTo(0, s * 0.86, s * 0.24, s * 0.98);
  } else {
    ctx.moveTo(-s * 0.26, s * 0.88);
    ctx.quadraticCurveTo(-s * 0.05, s * 1.0, s * 0.3, s * 0.84);
  }
  ctx.stroke();
  // One visible fang when smug.
  if (mood === 'smug') {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(s * 0.18, s * 0.88);
    ctx.lineTo(s * 0.26, s * 0.88);
    ctx.lineTo(s * 0.21, s * 1.02);
    ctx.closePath();
    ctx.fill();
  }
  // Eyes: amber, heavy lids, raised brow on her left.
  for (const side of [-1, 1]) {
    const ex = side * s * 0.42;
    const ey = -s * 0.14;
    ctx.fillStyle = '#fff8ec';
    ellipse(ctx, ex, ey, s * 0.21, s * 0.17);
    ctx.fill();
    const iris = ctx.createRadialGradient(ex, ey, 1, ex, ey, s * 0.13);
    iris.addColorStop(0, '#f2c14e');
    iris.addColorStop(1, '#9a5a10');
    ctx.fillStyle = iris;
    ctx.beginPath(); ctx.arc(ex, ey, s * 0.115, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a0f08';
    ellipse(ctx, ex, ey, s * 0.045, s * 0.095);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex - s * 0.04, ey - s * 0.05, s * 0.032, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a2c10';
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.arc(ex, ey - s * 0.03, s * 0.2, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    // Brow.
    ctx.lineWidth = s * 0.055;
    ctx.beginPath();
    const lift = side < 0 ? s * 0.1 : 0;
    ctx.moveTo(ex - s * 0.24, ey - s * 0.34 - lift);
    ctx.quadraticCurveTo(ex, ey - s * 0.46 - lift, ex + s * 0.24, ey - s * 0.36);
    ctx.stroke();
  }
  // Brass spectacles over the eyes, chain to one ear.
  ctx.strokeStyle = '#d8ae3e';
  ctx.lineWidth = s * 0.045;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * s * 0.42, -s * 0.13, s * 0.3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-s * 0.12, -s * 0.2);
  ctx.quadraticCurveTo(0, -s * 0.3, s * 0.12, -s * 0.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(s * 0.72, -s * 0.2);
  ctx.quadraticCurveTo(s * 1.0, -s * 0.28, s * 1.0, -s * 0.5);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * s * 0.42, -s * 0.13, s * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Vesper's paw, drawn separately so it can rest ON the table rim.
export function drawFoxPaw(ctx, x, y, s, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  shadowEllipse(ctx, 2, s * 0.32, s * 0.85, s * 0.3, 0.35);
  const g = ctx.createRadialGradient(-s * 0.25, -s * 0.25, s * 0.15, 0, 0, s);
  g.addColorStop(0, '#f49a4a');
  g.addColorStop(1, '#c2541a');
  ctx.fillStyle = g;
  ellipse(ctx, 0, 0, s * 0.82, s * 0.52);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,10,0.7)';
  ctx.lineWidth = s * 0.05;
  ctx.stroke();
  // Toes with dark claws.
  for (let i = -1; i <= 1; i++) {
    const tx = i * s * 0.42;
    ctx.fillStyle = '#e8762e';
    ellipse(ctx, tx, s * 0.38, s * 0.2, s * 0.26);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#33201c';
    ctx.beginPath();
    ctx.moveTo(tx - s * 0.07, s * 0.58);
    ctx.lineTo(tx + s * 0.07, s * 0.58);
    ctx.lineTo(tx, s * 0.8);
    ctx.closePath();
    ctx.fill();
  }
  // Green cuff with brass button.
  ctx.fillStyle = '#1f5c40';
  rr(ctx, -s * 0.85, -s * 0.78, s * 1.7, s * 0.42, s * 0.12);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = s * 0.05;
  ctx.stroke();
  ctx.fillStyle = '#e9c968';
  ctx.beginPath(); ctx.arc(0, -s * 0.57, s * 0.09, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Wren Halloway, the player duelist: auburn bun, teal coat, gold scarf.
export function drawWren(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  // Coat shoulders.
  const coat = ctx.createLinearGradient(-s * 1.3, s * 0.5, s * 1.3, s * 2.2);
  coat.addColorStop(0, '#35628f');
  coat.addColorStop(1, '#1b3550');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-s * 1.35, s * 2.3);
  ctx.quadraticCurveTo(-s * 1.3, s * 0.85, -s * 0.55, s * 0.68);
  ctx.lineTo(s * 0.55, s * 0.68);
  ctx.quadraticCurveTo(s * 1.3, s * 0.85, s * 1.35, s * 2.3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,24,40,0.8)';
  ctx.lineWidth = s * 0.045;
  ctx.stroke();
  // Scarf.
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.moveTo(-s * 0.5, s * 0.66);
  ctx.quadraticCurveTo(0, s * 1.0, s * 0.5, s * 0.66);
  ctx.lineTo(s * 0.42, s * 1.25);
  ctx.quadraticCurveTo(0, s * 1.5, -s * 0.42, s * 1.25);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a97c1e';
  ctx.lineWidth = s * 0.035;
  ctx.stroke();
  ctx.save();
  ctx.translate(s * 0.3, s * 1.2);
  ctx.rotate(0.1);
  const tailG = ctx.createLinearGradient(0, 0, 0, s * 0.85);
  tailG.addColorStop(0, '#e8b64c');
  tailG.addColorStop(1, '#c9862e');
  ctx.fillStyle = tailG;
  rr(ctx, -s * 0.13, 0, s * 0.26, s * 0.8, s * 0.07);
  ctx.fill();
  ctx.strokeStyle = '#a97c1e';
  ctx.lineWidth = s * 0.03;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(140,96,24,0.8)';
  for (const fy of [0.22, 0.44, 0.66]) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.13, s * fy);
    ctx.lineTo(s * 0.13, s * fy);
    ctx.stroke();
  }
  ctx.restore();
  // Hair behind face.
  ctx.fillStyle = '#7a3b1e';
  ellipse(ctx, 0, -s * 0.18, s * 0.92, s * 1.02);
  ctx.fill();
  // Bun.
  const bunG = ctx.createRadialGradient(-s * 0.15, -s * 1.35, s * 0.1, 0, -s * 1.22, s * 0.55);
  bunG.addColorStop(0, '#a85a2e');
  bunG.addColorStop(1, '#6e3318');
  ctx.fillStyle = bunG;
  ctx.beginPath(); ctx.arc(0, -s * 1.22, s * 0.46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = s * 0.07;
  ctx.beginPath();
  ctx.moveTo(-s * 0.55, -s * 1.3);
  ctx.lineTo(s * 0.55, -s * 1.05);
  ctx.stroke();
  ctx.fillStyle = '#e5484d';
  ctx.beginPath(); ctx.arc(s * 0.58, -s * 1.04, s * 0.11, 0, Math.PI * 2); ctx.fill();
  // Face.
  const skin = ctx.createRadialGradient(-s * 0.25, -s * 0.4, s * 0.2, 0, 0, s * 1.1);
  skin.addColorStop(0, '#ffd9b8');
  skin.addColorStop(1, '#eda878');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-s * 0.72, -s * 0.55);
  ctx.quadraticCurveTo(-s * 0.78, s * 0.35, -s * 0.38, s * 0.72);
  ctx.quadraticCurveTo(0, s * 0.95, s * 0.38, s * 0.72);
  ctx.quadraticCurveTo(s * 0.78, s * 0.35, s * 0.72, -s * 0.55);
  ctx.quadraticCurveTo(s * 0.4, -s * 0.95, 0, -s * 0.93);
  ctx.quadraticCurveTo(-s * 0.4, -s * 0.95, -s * 0.72, -s * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,64,32,0.55)';
  ctx.lineWidth = s * 0.035;
  ctx.stroke();
  // Fringe sweep.
  ctx.fillStyle = '#8a4522';
  ctx.beginPath();
  ctx.moveTo(-s * 0.74, -s * 0.5);
  ctx.quadraticCurveTo(-s * 0.55, -s * 1.02, s * 0.1, -s * 0.95);
  ctx.quadraticCurveTo(s * 0.72, -s * 0.88, s * 0.74, -s * 0.42);
  ctx.quadraticCurveTo(s * 0.3, -s * 0.72, -s * 0.15, -s * 0.62);
  ctx.quadraticCurveTo(-s * 0.55, -s * 0.55, -s * 0.74, -s * 0.5);
  ctx.closePath();
  ctx.fill();
  // Side hair strands.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#7a3b1e';
    ctx.beginPath();
    ctx.moveTo(side * s * 0.72, -s * 0.55);
    ctx.quadraticCurveTo(side * s * 0.92, s * 0.3, side * s * 0.7, s * 0.95);
    ctx.quadraticCurveTo(side * s * 0.52, s * 0.3, side * s * 0.55, -s * 0.45);
    ctx.closePath();
    ctx.fill();
  }
  // Eyes, brows, nose, determined mouth, freckles.
  for (const side of [-1, 1]) {
    const ex = side * s * 0.32;
    const ey = -s * 0.08;
    ctx.fillStyle = '#fff';
    ellipse(ctx, ex, ey, s * 0.16, s * 0.13);
    ctx.fill();
    ctx.fillStyle = '#2e6b46';
    ctx.beginPath(); ctx.arc(ex, ey, s * 0.085, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#140d08';
    ctx.beginPath(); ctx.arc(ex, ey, s * 0.045, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex - s * 0.03, ey - s * 0.04, s * 0.025, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a2c14';
    ctx.lineWidth = s * 0.045;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - s * 0.18, ey - s * 0.3);
    ctx.quadraticCurveTo(ex, ey - s * 0.4, ex + s * 0.18, ey - s * 0.28);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(160,90,50,0.8)';
  ctx.lineWidth = s * 0.035;
  ctx.beginPath();
  ctx.moveTo(s * 0.03, s * 0.08);
  ctx.quadraticCurveTo(s * 0.1, s * 0.3, 0, s * 0.36);
  ctx.stroke();
  ctx.strokeStyle = '#a8483c';
  ctx.lineWidth = s * 0.055;
  ctx.beginPath();
  ctx.moveTo(-s * 0.2, s * 0.58);
  ctx.quadraticCurveTo(0, s * 0.68, s * 0.24, s * 0.54);
  ctx.stroke();
  // Blush, lashes, gold earring.
  ctx.fillStyle = 'rgba(232,120,110,0.4)';
  ellipse(ctx, -s * 0.48, s * 0.34, s * 0.16, s * 0.1); ctx.fill();
  ellipse(ctx, s * 0.48, s * 0.34, s * 0.16, s * 0.1); ctx.fill();
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = s * 0.035;
  for (const side of [-1, 1]) {
    for (let l = 0; l < 3; l++) {
      ctx.beginPath();
      ctx.moveTo(side * s * (0.42 + l * 0.05), -s * (0.16 - l * 0.03));
      ctx.lineTo(side * s * (0.52 + l * 0.05), -s * (0.22 - l * 0.03));
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.arc(-s * 0.74, s * 0.42, s * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180,100,60,0.55)';
  const rng = seeded(55);
  for (let i = 0; i < 14; i++) {
    const fx = (rng() - 0.5) * s * 1.05;
    const fy = s * 0.18 + rng() * s * 0.3;
    ctx.beginPath(); ctx.arc(fx, fy, s * 0.022, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Small rival portrait: species face + hat, inside a brass-ringed medallion.
export function drawRivalFace(ctx, rival, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  const ring = ctx.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.2, 0, 0, r);
  ring.addColorStop(0, '#ffe9a8');
  ring.addColorStop(1, '#8a6a1c');
  ctx.fillStyle = ring;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2); ctx.clip();
  const bg = ctx.createLinearGradient(0, -r, 0, r);
  bg.addColorStop(0, lighten(rival.colour, 34));
  bg.addColorStop(1, darken(rival.colour, 30));
  ctx.fillStyle = bg;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  const s = r * 0.62;
  const fur = { badger: '#9a9aa2', owl: '#8a6a4a', cat: '#d98e3d', bear: '#7a5638', raven: '#333c55', human: '#f0c8a0', toad: '#6b9e4c', hound: '#b07a42', mouse: '#b8a89a' }[rival.species] || '#c8a878';
  // Ears.
  if (['cat', 'bear', 'mouse', 'hound'].includes(rival.species)) {
    for (const side of [-1, 1]) {
      ctx.fillStyle = darken(fur, 14);
      if (rival.species === 'cat') {
        ctx.beginPath();
        ctx.moveTo(side * s * 0.55, -s * 0.55);
        ctx.lineTo(side * s * 0.85, -s * 1.25);
        ctx.lineTo(side * s * 0.12, -s * 0.85);
        ctx.closePath(); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(side * s * 0.72, -s * 0.72, s * 0.34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e8b8a8';
        ctx.beginPath(); ctx.arc(side * s * 0.72, -s * 0.72, s * 0.18, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  const faceG = ctx.createRadialGradient(-s * 0.3, -s * 0.4, s * 0.2, 0, 0, s * 1.25);
  faceG.addColorStop(0, lighten(fur, 30));
  faceG.addColorStop(1, fur);
  ctx.fillStyle = faceG;
  ellipse(ctx, 0, s * 0.08, s * 0.88, s * 0.95);
  ctx.fill();
  if (rival.species === 'badger') {
    ctx.fillStyle = '#f2ead8';
    ellipse(ctx, 0, s * 0.02, s * 0.78, s * 0.88); ctx.fill();
    ctx.fillStyle = '#2c2c34';
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(side * s * 0.34, -s * 0.18); ctx.rotate(side * 0.42);
      rr(ctx, -s * 0.15, -s * 0.72, s * 0.3, s * 1.25, s * 0.14); ctx.fill(); ctx.restore();
    }
  }
  if (rival.species === 'owl') {
    ctx.fillStyle = '#f7ecd2';
    ctx.beginPath(); ctx.arc(-s * 0.34, -s * 0.22, s * 0.36, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.34, -s * 0.22, s * 0.36, 0, Math.PI * 2); ctx.fill();
  }
  // Eyes.
  for (const side of [-1, 1]) {
    const ex = side * s * 0.34;
    const ey = -s * 0.2;
    ctx.fillStyle = '#fff';
    ellipse(ctx, ex, ey, s * 0.17, s * 0.15); ctx.fill();
    ctx.fillStyle = '#1a1208';
    ctx.beginPath(); ctx.arc(ex, ey, s * 0.085, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex - s * 0.03, ey - s * 0.04, s * 0.03, 0, Math.PI * 2); ctx.fill();
  }
  // Nose / beak / muzzle.
  if (rival.species === 'owl' || rival.species === 'raven') {
    ctx.fillStyle = rival.species === 'owl' ? '#e8862e' : '#22222c';
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, s * 0.02); ctx.lineTo(s * 0.16, s * 0.02); ctx.lineTo(0, s * 0.52);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,248,233,0.85)';
    ellipse(ctx, 0, s * 0.42, s * 0.42, s * 0.34); ctx.fill();
    ctx.fillStyle = '#33201c';
    ellipse(ctx, 0, s * 0.3, s * 0.16, s * 0.11); ctx.fill();
    ctx.strokeStyle = '#7a4632';
    ctx.lineWidth = Math.max(1.2, s * 0.05);
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, s * 0.62);
    ctx.quadraticCurveTo(0, s * 0.74, s * 0.2, s * 0.6);
    ctx.stroke();
  }
  // Hat.
  ctx.fillStyle = darken(rival.colour, 18);
  const hatY = -s * 0.82;
  if (rival.hat === 'tophat' || rival.hat === 'tricorn') {
    rr(ctx, -s * 0.52, hatY - s * 0.62, s * 1.04, s * 0.68, 3); ctx.fill();
    ellipse(ctx, 0, hatY, s * 0.95, s * 0.16); ctx.fill();
    ctx.fillStyle = '#c9a227';
    rr(ctx, -s * 0.52, hatY - s * 0.2, s * 1.04, s * 0.14, 2); ctx.fill();
  } else if (rival.hat === 'veil' || rival.hat === 'shawl') {
    ctx.fillStyle = 'rgba(40,26,54,0.55)';
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, s * 0.75);
    ctx.quadraticCurveTo(-s * 0.95, -s * 1.15, 0, -s * 1.18);
    ctx.quadraticCurveTo(s * 0.95, -s * 1.15, s * 0.95, s * 0.75);
    ctx.quadraticCurveTo(s * 0.6, -s * 0.55, 0, -s * 0.6);
    ctx.quadraticCurveTo(-s * 0.6, -s * 0.55, -s * 0.95, s * 0.75);
    ctx.closePath(); ctx.fill();
  } else if (rival.hat === 'bun' || rival.hat === 'plume') {
    ctx.fillStyle = rival.hat === 'bun' ? '#4a2c1a' : '#8f3b6b';
    ctx.beginPath(); ctx.arc(0, hatY - s * 0.22, s * 0.4, 0, Math.PI * 2); ctx.fill();
    if (rival.hat === 'plume') {
      ctx.strokeStyle = '#e5489e'; ctx.lineWidth = s * 0.1; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s * 0.2, hatY - s * 0.4);
      ctx.quadraticCurveTo(s * 0.85, hatY - s * 1.0, s * 1.0, hatY - s * 0.35); ctx.stroke();
    }
  } else if (rival.hat === 'bow') {
    ctx.fillStyle = '#e5484d';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, hatY - s * 0.1);
      ctx.lineTo(side * s * 0.55, hatY - s * 0.42);
      ctx.lineTo(side * s * 0.55, hatY + s * 0.2);
      ctx.closePath(); ctx.fill();
    }
  } else if (rival.hat === 'spectacles') {
    ctx.strokeStyle = '#d8ae3e'; ctx.lineWidth = Math.max(1.4, s * 0.06);
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.arc(side * s * 0.34, -s * 0.2, s * 0.27, 0, Math.PI * 2); ctx.stroke();
    }
  } else {
    // cap / visor / flatcap / bandana: a simple crown band.
    ctx.beginPath();
    ctx.ellipse(0, hatY + s * 0.12, s * 0.88, s * 0.42, 0, Math.PI, 0);
    ctx.closePath(); ctx.fill();
    ellipse(ctx, 0, hatY + s * 0.14, s * 1.0, s * 0.15); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(90,64,20,0.8)';
  ctx.lineWidth = Math.max(1.2, r * 0.045);
  ctx.beginPath(); ctx.arc(0, 0, r * 0.97, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

// A lit candle stub with dripping wax and a warm halo.
export function drawCandle(ctx, x, y, h, lit = true, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (lit) {
    const halo = ctx.createRadialGradient(0, -h - 8, 2, 0, -h - 8, 34);
    halo.addColorStop(0, 'rgba(255,205,110,0.55)');
    halo.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, -h - 8, 34, 0, Math.PI * 2); ctx.fill();
  }
  const g = ctx.createLinearGradient(-6, 0, 6, 0);
  g.addColorStop(0, '#e8d5ae');
  g.addColorStop(0.5, '#fff6dd');
  g.addColorStop(1, '#cbb27e');
  ctx.fillStyle = g;
  rr(ctx, -6, -h, 12, h, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,40,0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Wax drips.
  ctx.fillStyle = '#fff6dd';
  for (const [dx, dl] of [[-4, 10], [2, 15], [5, 7]]) {
    rr(ctx, dx - 2, -h, 4, dl, 2);
    ctx.fill();
  }
  if (lit) {
    const flame = ctx.createRadialGradient(0, -h - 9, 1, 0, -h - 9, 13);
    flame.addColorStop(0, '#fff9d9');
    flame.addColorStop(0.45, '#ffb340');
    flame.addColorStop(1, 'rgba(255,110,40,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.ellipse(0, -h - 9, 5.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(80,80,80,0.7)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -h - 2);
    ctx.quadraticCurveTo(4, -h - 10, 1, -h - 17);
    ctx.stroke();
  }
  ctx.restore();
}

// The vault key: brass, with a heart-shaped bow.
export function drawVaultKey(ctx, x, y, s, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  shadowEllipse(ctx, 2, s * 0.2, s * 1.1, s * 0.3, 0.3);
  const g = ctx.createLinearGradient(-s, -s * 0.4, s, s * 0.4);
  g.addColorStop(0, '#ffe9a8');
  g.addColorStop(0.55, '#d8ae3e');
  g.addColorStop(1, '#8a6a1c');
  ctx.strokeStyle = g;
  ctx.lineWidth = s * 0.24;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-s * 0.35, 0);
  ctx.lineTo(s * 0.95, 0);
  ctx.stroke();
  ctx.lineWidth = s * 0.2;
  ctx.beginPath();
  ctx.moveTo(s * 0.72, 0); ctx.lineTo(s * 0.72, s * 0.42);
  ctx.moveTo(s * 0.98, 0); ctx.lineTo(s * 0.98, s * 0.55);
  ctx.stroke();
  // Heart bow.
  ctx.fillStyle = g;
  ctx.beginPath();
  const hx = -s * 0.68;
  ctx.moveTo(hx, s * 0.48);
  ctx.bezierCurveTo(hx - s * 0.62, -s * 0.05, hx - s * 0.34, -s * 0.62, hx, -s * 0.3);
  ctx.bezierCurveTo(hx + s * 0.34, -s * 0.62, hx + s * 0.62, -s * 0.05, hx, s * 0.48);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,20,0.75)';
  ctx.lineWidth = s * 0.05;
  ctx.stroke();
  ctx.fillStyle = '#7a4d12';
  ctx.beginPath(); ctx.arc(hx, -s * 0.05, s * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Speech label with a tail, parchment on dark outline. Text may wrap to
// two lines; the caller keeps it clear of every face.
export function drawSpeech(ctx, x, y, w, lines, accent = '#8f1f2e') {
  const lineH = 19;
  const h = lines.length * lineH + 16;
  ctx.save();
  shadowEllipse(ctx, x + w / 2, y + h + 4, w / 2, 8, 0.3);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#fff8e6');
  g.addColorStop(1, '#f0dcb2');
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // Tail pointing left toward the speaker.
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.moveTo(x + 2, y + h * 0.42);
  ctx.lineTo(x - 17, y + h * 0.58);
  ctx.lineTo(x + 2, y + h * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + h * 0.42);
  ctx.lineTo(x - 17, y + h * 0.58);
  ctx.lineTo(x + 2, y + h * 0.72);
  ctx.stroke();
  lines.forEach((line, i) => {
    text(ctx, line, x + w / 2, y + 17 + i * lineH, 15.5, '#3a2410');
  });
  ctx.restore();
  return h;
}

// Dark wooden plaque with brass corners — the house style for panels.
export function drawPlaque(ctx, x, y, w, h, title) {
  ctx.save();
  shadowEllipse(ctx, x + w / 2, y + h + 3, w / 2, 7, 0.32);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(46,29,15,0.96)');
  g.addColorStop(1, 'rgba(28,17,9,0.96)');
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 8);
  ctx.strokeStyle = 'rgba(233,201,104,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  if (title) {
    text(ctx, title, x + w / 2, y + 17, 14.5, '#ffe9a8');
    ctx.strokeStyle = 'rgba(201,162,39,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 30);
    ctx.lineTo(x + w - 14, y + 30);
    ctx.stroke();
  }
  ctx.restore();
}
