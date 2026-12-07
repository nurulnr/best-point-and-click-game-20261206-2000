// Every pixel of the attic: the painted scene, the keeper, the hotspots, the inventory
// strip and the dialogue box. Drawing only — it never changes the state, so the same
// state always paints the same frame (the dust motes come from a fixed seed).

import { HOTSPOTS, PALETTE, STAGE_HEIGHT, STAGE_WIDTH, TITLE_TEXT, ENDING_TEXT } from './config.js';
import { dustMotes } from './rng.js';
import { inventorySlots, SCREEN_END, SCREEN_TITLE } from './state.js';

const MOTES = dustMotes(46, 20261206);
const INVENTORY_Y = 648;
const INVENTORY_H = 56;
const DIALOGUE_Y = 560;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plankWall(ctx, warm) {
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 0, STAGE_WIDTH, 560);
  // Horizontal planks with a soft light falloff from the window side.
  for (let y = 0; y < 560; y += 46) {
    ctx.fillStyle = y % 92 === 0 ? PALETTE.wallLight : PALETTE.wall;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(0, y, STAGE_WIDTH, 44);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
    ctx.fillRect(0, y + 44, STAGE_WIDTH, 2);
  }
  if (warm) {
    const wash = ctx.createRadialGradient(200, 400, 40, 200, 400, 620);
    wash.addColorStop(0, 'rgba(255, 190, 90, 0.22)');
    wash.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, STAGE_WIDTH, 560);
  }
}

function beams(ctx) {
  ctx.fillStyle = PALETTE.beam;
  ctx.fillRect(0, 0, STAGE_WIDTH, 26);
  for (const x of [120, 470, 830, 1215]) {
    ctx.save();
    ctx.translate(x, 0);
    ctx.rotate(0.12);
    ctx.fillRect(-16, 0, 32, 300);
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(0, 540, STAGE_WIDTH, 20);
}

function floorBoards(ctx) {
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 560, STAGE_WIDTH, 160);
  for (let y = 560; y < STAGE_HEIGHT; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? PALETTE.floorLight : PALETTE.floor;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(0, y, STAGE_WIDTH, 30);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(15, 9, 4, 0.6)';
    ctx.fillRect(0, y + 30, STAGE_WIDTH, 2);
  }
  // Perspective seams.
  ctx.strokeStyle = 'rgba(15, 9, 4, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const x = 80 + i * 140;
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x + (i - 4) * 26, STAGE_HEIGHT);
    ctx.stroke();
  }
}

function roundWindow(ctx, time) {
  const cx = 285;
  const cy = 200;
  const r = 96;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, PALETTE.duskSky);
  sky.addColorStop(0.62, '#b06a7e');
  sky.addColorStop(1, PALETTE.duskLow);
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // The low sun, breathing gently.
  const pulse = 1 + Math.sin(time * 0.0012) * 0.05;
  ctx.fillStyle = PALETTE.duskSun;
  ctx.beginPath();
  ctx.arc(cx + 34, cy + 42, 26 * pulse, 0, Math.PI * 2);
  ctx.fill();
  // Rooftops below.
  ctx.fillStyle = '#3c2c3e';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + 58);
  ctx.lineTo(cx - 52, cy + 18);
  ctx.lineTo(cx - 6, cy + 52);
  ctx.lineTo(cx + 48, cy + 26);
  ctx.lineTo(cx + r, cy + 62);
  ctx.lineTo(cx + r, cy + r);
  ctx.lineTo(cx - r, cy + r);
  ctx.closePath();
  ctx.fill();
  // Tiny lit windows in the town.
  ctx.fillStyle = '#ffd98a';
  for (const [wx, wy] of [[-58, 62], [-18, 44], [22, 58], [58, 46]]) {
    ctx.fillRect(cx + wx, cy + wy, 7, 9);
  }
  ctx.restore();
  // Frame and crossbars.
  ctx.strokeStyle = PALETTE.beam;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  // Cool dusk light spilling onto the floor.
  const spill = ctx.createLinearGradient(cx, cy, cx + 120, 640);
  spill.addColorStop(0, 'rgba(150, 140, 220, 0.20)');
  spill.addColorStop(1, 'rgba(150, 140, 220, 0)');
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.moveTo(cx - 70, cy + 60);
  ctx.lineTo(cx + 150, 640);
  ctx.lineTo(cx + 260, 640);
  ctx.lineTo(cx + 40, cy + 60);
  ctx.closePath();
  ctx.fill();
}

function portrait(ctx) {
  const x = 985;
  const y = 108;
  ctx.fillStyle = '#7a5a28';
  ctx.fillRect(x - 8, y - 8, 166, 206);
  ctx.fillStyle = '#2e1f14';
  ctx.fillRect(x, y, 150, 190);
  // Grandmother, painted in flat warm tones: shawl, face, grey bun.
  ctx.fillStyle = '#6e4a5e';
  ctx.beginPath();
  ctx.ellipse(x + 75, y + 138, 52, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0a878';
  ctx.beginPath();
  ctx.ellipse(x + 75, y + 82, 30, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfc8b8';
  ctx.beginPath();
  ctx.arc(x + 75, y + 52, 26, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x + 58, y + 76, 8, 4);
  ctx.fillRect(x + 84, y + 76, 8, 4);
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 75, y + 96, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Gilded name plate, wide enough for the whole name.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + 27, y + 196, 96, 14);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GRANDMOTHER', x + 75, y + 206);
}

function hangingLantern(ctx, lit, time) {
  const x = 193;
  const y = 330;
  // Chain and hook.
  ctx.strokeStyle = '#191008';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, 26);
  ctx.lineTo(x, y - 52);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(x, y - 56, 9, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    const flicker = 1 + Math.sin(time * 0.009) * 0.06 + Math.sin(time * 0.023) * 0.04;
    const halo = ctx.createRadialGradient(x, y, 10, x, y, 300 * flicker);
    halo.addColorStop(0, 'rgba(255, 200, 100, 0.5)');
    halo.addColorStop(1, 'rgba(255, 200, 100, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 320, y - 320, 640, 640);
  }
  // Cage: brass frame, glass, flame.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x - 34, y - 44, 68, 10);
  ctx.fillRect(x - 34, y + 34, 68, 10);
  ctx.fillRect(x - 38, y - 44, 8, 88);
  ctx.fillRect(x + 30, y - 44, 8, 88);
  ctx.fillStyle = lit ? 'rgba(255, 226, 150, 0.85)' : 'rgba(190, 200, 220, 0.28)';
  ctx.fillRect(x - 30, y - 34, 60, 68);
  if (lit) {
    const f = 1 + Math.sin(time * 0.011) * 0.12;
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 9, 20 * f, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.flameCore;
    ctx.beginPath();
    ctx.ellipse(x, y + 12, 4.5, 10 * f, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // The unlit wick and a cold candle stub.
    ctx.fillStyle = PALETTE.candleWax;
    ctx.fillRect(x - 7, y + 14, 14, 20);
    ctx.strokeStyle = '#3a2a16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + 14);
    ctx.lineTo(x, y + 6);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(x, y - 50, 12, Math.PI, 0);
  ctx.fill();
}

function keeper(ctx, state, time) {
  const x = 635;
  const baseY = 570;
  const sway = Math.sin(time * 0.001) * 3;
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath();
  ctx.ellipse(x, baseY + 2, 74, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Long coat.
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(x - 52, baseY);
  ctx.quadraticCurveTo(x - 62, baseY - 170, x - 30, baseY - 196);
  ctx.lineTo(x + 30, baseY - 196);
  ctx.quadraticCurveTo(x + 62, baseY - 170, x + 52, baseY);
  ctx.closePath();
  ctx.fill();
  // Shawl and clasp.
  ctx.fillStyle = '#7a4a3a';
  ctx.beginPath();
  ctx.moveTo(x - 34, baseY - 188);
  ctx.quadraticCurveTo(x, baseY - 158, x + 34, baseY - 188);
  ctx.lineTo(x + 22, baseY - 210);
  ctx.lineTo(x - 22, baseY - 210);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x, baseY - 172, 6, 0, Math.PI * 2);
  ctx.fill();
  // Head, hair, face.
  ctx.fillStyle = PALETTE.keeperSkin;
  ctx.beginPath();
  ctx.arc(x, baseY - 236, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.keeperHair;
  ctx.beginPath();
  ctx.arc(x, baseY - 244, 31, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 26, baseY - 222, 10, 0, Math.PI * 2);
  ctx.arc(x + 26, baseY - 222, 10, 0, Math.PI * 2);
  ctx.fill();
  // Bun.
  ctx.beginPath();
  ctx.arc(x, baseY - 272, 12, 0, Math.PI * 2);
  ctx.fill();
  // Eyes, smile, wrinkles of a kind face.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x - 13, baseY - 240, 6, 3);
  ctx.fillRect(x + 7, baseY - 240, 6, 3);
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, baseY - 226, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Her arm, holding a small unlit hand-lamp toward the player.
  ctx.strokeStyle = PALETTE.keeperCoat;
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 24, baseY - 180);
  ctx.quadraticCurveTo(x + 62, baseY - 160, x + 66 + sway, baseY - 128);
  ctx.stroke();
  ctx.fillStyle = PALETTE.keeperSkin;
  ctx.beginPath();
  ctx.arc(x + 66 + sway, baseY - 126, 9, 0, Math.PI * 2);
  ctx.fill();
  // A small brass hand-lamp that glows once the big lantern is lit.
  ctx.fillStyle = state.flags.lanternLit ? PALETTE.brass : PALETTE.brassDark;
  ctx.fillRect(x + 52 + sway, baseY - 148, 28, 18);
  if (state.flags.lanternLit) {
    ctx.fillStyle = PALETTE.flameCore;
    ctx.beginPath();
    ctx.arc(x + 66 + sway, baseY - 150, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawer(ctx, state) {
  const x = 880;
  const y = 380;
  const open = state.flags.drawerOpen;
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(x, y, 210, 180);
  ctx.fillStyle = '#5d3c1e';
  ctx.fillRect(x + 8, y + 8, 194, 164);
  // Two drawer fronts; the top one slides open.
  ctx.fillStyle = '#6b4522';
  ctx.fillRect(x + 16, y + 16, 178, 62);
  ctx.strokeStyle = 'rgba(20, 10, 4, 0.6)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 16, y + 16, 178, 62);
  ctx.fillStyle = '#6b4522';
  ctx.fillRect(x + 16, y + 94, 178, 62);
  ctx.strokeRect(x + 16, y + 94, 178, 62);
  // Brass knobs.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + 105, y + 47, 9, 0, Math.PI * 2);
  ctx.arc(x + 105, y + 125, 9, 0, Math.PI * 2);
  ctx.fill();
  if (open) {
    // The open drawer, dark inside, with the cloth the candle was wrapped in.
    ctx.fillStyle = '#1d1208';
    ctx.fillRect(x + 16, y - 26, 178, 44);
    ctx.fillStyle = '#cbb98f';
    ctx.beginPath();
    ctx.moveTo(x + 30, y - 22);
    ctx.quadraticCurveTo(x + 105, y - 34, x + 180, y - 22);
    ctx.lineTo(x + 170, y + 4);
    ctx.lineTo(x + 40, y + 4);
    ctx.closePath();
    ctx.fill();
  } else {
    // Keyhole.
    ctx.fillStyle = '#1d1208';
    ctx.beginPath();
    ctx.arc(x + 105, y + 47, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 103, y + 47, 4, 10);
  }
  // Books stacked on top.
  const bookColors = ['#7a3b2e', '#2e4a6e', '#4a6e3a'];
  bookColors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(x + 18 + i * 8, y - 22 - i * 14, 120, 13);
  });
}

function rug(ctx, state) {
  const x = 470;
  const y = 570;
  const lifted = state.flags.rugLifted;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 330, y);
  ctx.lineTo(x + 318, y + 84);
  ctx.lineTo(x + 12, y + 84);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = PALETTE.rugRed;
  ctx.fillRect(x, y, 330, 90);
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 10, y + 8, 310, 74);
  ctx.fillStyle = PALETTE.rugGold;
  ctx.beginPath();
  ctx.ellipse(x + 165, y + 45, 66, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.rugRed;
  ctx.beginPath();
  ctx.ellipse(x + 165, y + 45, 44, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (lifted) {
    // The curled corner and the loose floorboard beneath it.
    ctx.fillStyle = '#241608';
    ctx.beginPath();
    ctx.moveTo(x + 250, y + 84);
    ctx.lineTo(x + 330, y + 84);
    ctx.lineTo(x + 330, y + 30);
    ctx.quadraticCurveTo(x + 300, y + 52, x + 250, y + 84);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.rugRed;
    ctx.beginPath();
    ctx.moveTo(x + 250, y + 84);
    ctx.quadraticCurveTo(x + 290, y + 30, x + 330, y + 30);
    ctx.quadraticCurveTo(x + 318, y + 62, x + 250, y + 84);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#160d05';
    ctx.fillRect(x + 258, y + 58, 52, 22);
  }
}

function motes(ctx, time, lit) {
  for (const m of MOTES) {
    const drift = Math.sin(time * 0.0004 * m.speed + m.phase) * 8;
    const alpha = lit ? 0.5 : 0.28;
    ctx.fillStyle = `rgba(255, 230, 170, ${alpha})`;
    ctx.beginPath();
    ctx.arc(m.x + drift, m.y + Math.sin(time * 0.0002 + m.phase) * 5, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function itemIcon(ctx, id, x, y, size) {
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x + size * 0.28, y + size * 0.42, size * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + size * 0.44, y + size * 0.5);
    ctx.lineTo(x + size * 0.86, y + size * 0.72);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + size * 0.68, y + size * 0.6);
    ctx.lineTo(x + size * 0.6, y + size * 0.78);
    ctx.moveTo(x + size * 0.78, y + size * 0.66);
    ctx.lineTo(x + size * 0.7, y + size * 0.84);
    ctx.stroke();
  } else {
    ctx.fillStyle = PALETTE.candleWax;
    roundRect(ctx, x + size * 0.36, y + size * 0.3, size * 0.28, size * 0.55, 3);
    ctx.fill();
    ctx.strokeStyle = '#3a2a16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + size * 0.5, y + size * 0.3);
    ctx.lineTo(x + size * 0.5, y + size * 0.18);
    ctx.stroke();
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.ellipse(x + size * 0.5, y + size * 0.13, size * 0.07, size * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function inventoryStrip(ctx, state) {
  const slots = inventorySlots(state);
  ctx.fillStyle = PALETTE.barBg;
  ctx.fillRect(0, INVENTORY_Y, STAGE_WIDTH, INVENTORY_H);
  ctx.fillStyle = PALETTE.barEdge;
  ctx.fillRect(0, INVENTORY_Y, STAGE_WIDTH, 3);
  ctx.fillStyle = '#c9b48a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SATCHEL', 24, INVENTORY_Y + 34);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#8a7a5c';
  ctx.fillText('click a thing, then click where it belongs', 150, INVENTORY_Y + 34);
  slots.forEach((slot, i) => {
    const x = 980 + i * 130;
    const y = INVENTORY_Y + 8;
    ctx.fillStyle = state.selectedItem && slot && state.selectedItem === slot.id ? '#3a2c14' : '#241a10';
    roundRect(ctx, x, y, 116, 40, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.barEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, 116, 40, 8);
    ctx.stroke();
    if (slot) {
      itemIcon(ctx, slot.id, x + 6, y + 2, 36);
      ctx.fillStyle = '#efe6c8';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(slot.name, x + 46, y + 25);
    } else {
      ctx.fillStyle = '#6b5c44';
      ctx.font = 'italic 12px Georgia, serif';
      ctx.fillText('empty', x + 14, y + 25);
    }
  });
}

function dialogueBox(ctx, state) {
  if (!state.dialogue) return;
  const x = 60;
  const y = DIALOGUE_Y;
  const w = STAGE_WIDTH - 120;
  const h = 76;
  ctx.fillStyle = PALETTE.dialogueBg;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  if (state.speaker) ctx.fillText(state.speaker.toUpperCase(), x + 18, y + 22);
  ctx.fillStyle = '#f2e8cd';
  ctx.font = '16px Georgia, serif';
  wrapText(ctx, state.dialogue, x + 18, y + (state.speaker ? 46 : 34), w - 36, 21);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function hotspotHints(ctx, state, time) {
  const hovered = state.hoveredId ? HOTSPOTS.find((h) => h.id === state.hoveredId) : null;
  const focused = state.focusedIndex >= 0 ? HOTSPOTS[state.focusedIndex] : null;
  const shown = hovered ?? focused;
  for (const h of HOTSPOTS) {
    const active = h === hovered || h === focused;
    if (!active) continue;
    const pulse = 0.55 + Math.sin(time * 0.004) * 0.2;
    ctx.strokeStyle = `rgba(255, 220, 130, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 7]);
    roundRect(ctx, h.rect.x - 6, h.rect.y - 6, h.rect.w + 12, h.rect.h + 12, 12);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (shown) {
    const label = `${shown.label} — ${shown.hint}`;
    ctx.font = '15px Georgia, serif';
    const w = ctx.measureText(label).width + 28;
    const x = Math.max(12, Math.min(STAGE_WIDTH - w - 12, shown.rect.x + shown.rect.w / 2 - w / 2));
    const y = Math.max(34, shown.rect.y - 40);
    ctx.fillStyle = 'rgba(24, 18, 12, 0.92)';
    roundRect(ctx, x, y, w, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 14, y + 20);
  }
}

function titleOverlay(ctx, time) {
  ctx.fillStyle = 'rgba(12, 8, 5, 0.55)';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  const bob = Math.sin(time * 0.0012) * 4;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7e8c4';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(TITLE_TEXT.title, STAGE_WIDTH / 2, 250 + bob);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText(TITLE_TEXT.subtitle, STAGE_WIDTH / 2, 292 + bob);
  ctx.fillStyle = '#efe6c8';
  ctx.font = '19px Georgia, serif';
  ctx.fillText(TITLE_TEXT.prompt, STAGE_WIDTH / 2, 380 + bob);
  ctx.fillStyle = '#b8a888';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(TITLE_TEXT.howto, STAGE_WIDTH / 2, 414 + bob);
}

function endingOverlay(ctx, time) {
  const glow = ctx.createRadialGradient(193, 380, 20, 193, 380, 700);
  glow.addColorStop(0, 'rgba(255, 205, 110, 0.5)');
  glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  ctx.fillStyle = 'rgba(20, 12, 4, 0.45)';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(ENDING_TEXT.heading, STAGE_WIDTH / 2, 250);
  ctx.fillStyle = '#f2e8cd';
  ctx.font = '19px Georgia, serif';
  ctx.textAlign = 'center';
  wrapText(ctx, ENDING_TEXT.body, STAGE_WIDTH / 2, 300, 660, 27);
  ctx.fillStyle = '#c9b48a';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(ENDING_TEXT.prompt, STAGE_WIDTH / 2, 420);
}

// One frame of the game. `time` is a millisecond clock; shots pass a fixed value.
export function drawGame(ctx, state, time) {
  const lit = state.flags.lanternLit;
  ctx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  plankWall(ctx, lit);
  roundWindow(ctx, time);
  portrait(ctx);
  floorBoards(ctx);
  rug(ctx, state);
  drawer(ctx, state);
  hangingLantern(ctx, lit, time);
  keeper(ctx, state, time);
  beams(ctx);
  motes(ctx, time, lit);
  if (state.screen !== SCREEN_TITLE) {
    hotspotHints(ctx, state, time);
    dialogueBox(ctx, state);
    inventoryStrip(ctx, state);
  }
  if (state.screen === SCREEN_TITLE) titleOverlay(ctx, time);
  if (state.screen === SCREEN_END) endingOverlay(ctx, time);
}
