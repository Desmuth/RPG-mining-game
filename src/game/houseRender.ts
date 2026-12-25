import { TILE_SIZE } from './data';
import {
  HOUSE_BED_RECT,
  HOUSE_BLUEPRINT_RECT,
  HOUSE_CHAIR_LEFT,
  HOUSE_CHAIR_RIGHT,
  HOUSE_EXIT_TILES,
  HOUSE_HEIGHT,
  HOUSE_TABLE_RECT,
  HOUSE_WIDTH,
  getFurnitureDef,
  type FurnitureId,
} from './houseLogic';

export function renderHouseInterior(
  ctx: CanvasRenderingContext2D,
  elapsed: number,
  sleeping: boolean,
  santa: boolean,
): void {
  const worldW = HOUSE_WIDTH * TILE_SIZE;
  const worldH = HOUSE_HEIGHT * TILE_SIZE;

  // Warm cozy dark backdrop outside walls
  ctx.fillStyle = '#0c0a0e';
  ctx.fillRect(-160, -160, worldW + 320, worldH + 320);

  // Outer timber wall frame
  ctx.fillStyle = '#2d1b14';
  ctx.fillRect(0, 0, worldW, worldH);

  // Warm wooden plank floorboards inside (tx 1..12, ty 2..9)
  for (let ty = 2; ty <= HOUSE_HEIGHT - 2; ty++) {
    for (let tx = 1; tx <= HOUSE_WIDTH - 2; tx++) {
      const px = tx * TILE_SIZE;
      const py = ty * TILE_SIZE;
      const alt = (tx + ty) % 2 === 0;
      ctx.fillStyle = alt ? '#6f4a2e' : '#654229';
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      // Plank seams
      ctx.fillStyle = '#4e311d';
      ctx.fillRect(px, py + 15, TILE_SIZE, 1);
      ctx.fillRect(px, py + 31, TILE_SIZE, 1);
      if ((tx * 7 + ty * 3) % 3 === 0) {
        ctx.fillRect(px + 10, py, 1, 15);
      }
      if ((tx * 5 + ty * 11) % 3 === 0) {
        ctx.fillRect(px + 22, py + 16, 1, 15);
      }
    }
  }

  // Interior plaster north wall (ty 0..1)
  ctx.fillStyle = '#3b261d';
  ctx.fillRect(TILE_SIZE, 0, worldW - TILE_SIZE * 2, TILE_SIZE * 2);
  ctx.fillStyle = '#c8aa82';
  ctx.fillRect(TILE_SIZE, 16, worldW - TILE_SIZE * 2, TILE_SIZE * 2 - 20);
  // Timber wainscoting trim along bottom of north wall
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(TILE_SIZE, TILE_SIZE * 2 - 12, worldW - TILE_SIZE * 2, 12);
  ctx.fillStyle = '#3e271d';
  ctx.fillRect(TILE_SIZE, TILE_SIZE * 2 - 14, worldW - TILE_SIZE * 2, 3);

  // Two cozy wall windows looking out onto the garden
  for (const wx of [5 * TILE_SIZE + 8, 8 * TILE_SIZE - 8]) {
    ctx.fillStyle = '#4e3528';
    ctx.fillRect(wx - 3, 22, 38, 28);
    ctx.fillStyle = santa ? '#cbd5e1' : '#7dd3fc';
    ctx.fillRect(wx, 25, 32, 22);
    // Little rolling green/snow hills visible outside
    ctx.fillStyle = santa ? '#f8fafc' : '#4ade80';
    ctx.fillRect(wx, 38, 32, 9);
    // Window crossbars
    ctx.fillStyle = '#4e3528';
    ctx.fillRect(wx + 15, 25, 3, 22);
    ctx.fillRect(wx, 35, 32, 3);
    // Light ray onto floor
    ctx.fillStyle = 'rgba(254, 249, 195, 0.08)';
    ctx.fillRect(wx - 2, TILE_SIZE * 2, 36, 48);
  }

  // Woven centerpiece rug under the table
  const rugX = 4.6 * TILE_SIZE;
  const rugY = 4.4 * TILE_SIZE;
  const rugW = 4.8 * TILE_SIZE;
  const rugH = 2.6 * TILE_SIZE;
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(rugX, rugY, rugW, rugH);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(rugX + 5, rugY + 5, rugW - 10, rugH - 10);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(rugX + 9, rugY + 9, rugW - 18, 2);
  ctx.fillRect(rugX + 9, rugY + rugH - 11, rugW - 18, 2);
  ctx.fillRect(rugX + 9, rugY + 9, 2, rugH - 18);
  ctx.fillRect(rugX + rugW - 11, rugY + 9, 2, rugH - 18);

  // Cozy Bed (top-left corner — sleepable, otherwise does nothing!)
  const bx = HOUSE_BED_RECT.x * TILE_SIZE;
  const by = HOUSE_BED_RECT.y * TILE_SIZE;
  const bw = HOUSE_BED_RECT.w * TILE_SIZE;
  const bh = HOUSE_BED_RECT.h * TILE_SIZE;
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(bx + 2, by + 6, bw, bh);
  // Headboard & frame
  ctx.fillStyle = '#4a2b17';
  ctx.fillRect(bx, by - 6, bw, 12);
  ctx.fillStyle = '#6b3e22';
  ctx.fillRect(bx + 2, by, bw - 4, bh - 2);
  // Crisp pillow
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(bx + 10, by + 6, bw - 20, 14);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(bx + 10, by + 18, bw - 20, 3);
  // Warm patchwork quilt
  ctx.fillStyle = '#be123c';
  ctx.fillRect(bx + 6, by + 22, bw - 12, bh - 28);
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(bx + 10, by + 26, bw - 20, bh - 36);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(bx + 6, by + 22, bw - 12, 4);
  // If sleeping, tuck a tiny peaceful head on the pillow with drifting Zzz
  if (sleeping) {
    ctx.fillStyle = '#f5cfa0';
    ctx.fillRect(bx + 24, by + 8, 16, 14);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(bx + 27, by + 15, 4, 2);
    ctx.fillRect(bx + 34, by + 15, 4, 2);
    ctx.font = 'bold 9px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef08a';
    const drift = (elapsed * 18) % 24;
    ctx.globalAlpha = Math.max(0.2, 1 - drift / 24);
    ctx.fillText('Z', bx + 48 + Math.sin(elapsed * 4) * 3, by + 4 - drift);
    ctx.fillText('z', bx + 56 + Math.cos(elapsed * 3) * 3, by + 12 - drift * 0.7);
    ctx.globalAlpha = 1;
  }
  ctx.font = 'bold 6px Silkscreen, monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fecdd3';
  ctx.fillText('BED', bx + bw / 2, by - 10);

  // Blueprint Drafting Table (top-right corner — unlock & build garden furniture!)
  const bpx = HOUSE_BLUEPRINT_RECT.x * TILE_SIZE;
  const bpy = HOUSE_BLUEPRINT_RECT.y * TILE_SIZE;
  const bpw = HOUSE_BLUEPRINT_RECT.w * TILE_SIZE;
  const bph = HOUSE_BLUEPRINT_RECT.h * TILE_SIZE;
  // Soft cyan blueprint lantern glow
  const glowPulse = 0.75 + Math.sin(elapsed * 3.5) * 0.25;
  const bpGlow = ctx.createRadialGradient(
    bpx + bpw / 2,
    bpy + bph / 2,
    4,
    bpx + bpw / 2,
    bpy + bph / 2,
    44 * glowPulse,
  );
  bpGlow.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
  bpGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = bpGlow;
  ctx.beginPath();
  ctx.arc(bpx + bpw / 2, bpy + bph / 2, 44 * glowPulse, 0, Math.PI * 2);
  ctx.fill();
  // Wooden drafting desk
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(bpx + 2, bpy + 8, bpw, bph - 4);
  ctx.fillStyle = '#4a2b17';
  ctx.fillRect(bpx, bpy + 6, bpw, bph - 10);
  ctx.fillStyle = '#7c4d2b';
  ctx.fillRect(bpx + 2, bpy + 8, bpw - 4, bph - 18);
  // Crisp cyan blueprint sheet rolled out on desk
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(bpx + 10, bpy + 13, bpw - 24, bph - 30);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(bpx + 14, bpy + 17, 14, 2);
  ctx.fillRect(bpx + 14, bpy + 22, 22, 2);
  ctx.fillRect(bpx + 14, bpy + 27, 10, 8);
  ctx.fillRect(bpx + 28, bpy + 28, 8, 6);
  // Rolled paper scroll + brass lamp
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(bpx + bpw - 11, bpy + 12, 6, 20);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(bpx + bpw - 12, bpy + 34, 8, 6);
  ctx.font = 'bold 6px Silkscreen, monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText('BLUEPRINTS', bpx + bpw / 2, bpy - 4);

  // Decorative wooden Table & two Chairs (strictly decor!)
  const tx = HOUSE_TABLE_RECT.x * TILE_SIZE;
  const ty = HOUSE_TABLE_RECT.y * TILE_SIZE;
  const tw = HOUSE_TABLE_RECT.w * TILE_SIZE;
  const th = HOUSE_TABLE_RECT.h * TILE_SIZE;
  // Chairs
  for (const ch of [HOUSE_CHAIR_LEFT, HOUSE_CHAIR_RIGHT]) {
    const cx = ch.x * TILE_SIZE;
    const cy = ch.y * TILE_SIZE;
    ctx.fillStyle = '#3e271d';
    ctx.fillRect(cx + 8, cy + 4, 16, 22);
    ctx.fillStyle = '#7c4d2b';
    ctx.fillRect(cx + 10, cy + 12, 12, 12);
    ctx.fillStyle = '#a16207';
    ctx.fillRect(cx + 10, cy + 6, 12, 6);
  }
  // Table shadow + top
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(tx + 2, ty + 6, tw, th);
  ctx.fillStyle = '#4e311d';
  ctx.fillRect(tx, ty + 2, tw, th + 2);
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(tx + 2, ty, tw - 4, th - 4);
  // Cute teapot & mug on the table
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(tx + 18, ty + 9, 8, 8);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(tx + 19, ty + 11, 6, 3);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(tx + 38, ty + 11, 6, 6);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(tx + 39, ty + 12, 4, 2);

  // Welcome door mat at exit (bottom center)
  const ex = HOUSE_EXIT_TILES[0].x * TILE_SIZE;
  const ey = (HOUSE_EXIT_TILES[0].y - 0.15) * TILE_SIZE;
  ctx.fillStyle = '#92400e';
  ctx.fillRect(ex + 2, ey, TILE_SIZE * 2 - 4, 24);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(ex + 6, ey + 4, TILE_SIZE * 2 - 12, 16);
  ctx.font = 'bold 6px Silkscreen, monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.fillText('EXIT DOOR', ex + TILE_SIZE, ey - 10);

  // Subtle sleepy overlay fade while napping
  if (sleeping) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(0, 0, worldW, worldH);
  }
}

export function drawGardenFurniture(
  ctx: CanvasRenderingContext2D,
  id: FurnitureId,
  worldX: number,
  worldY: number,
  elapsed: number,
  active: boolean,
  alpha = 1,
): void {
  const def = getFurnitureDef(id);
  const w = def.tileW * TILE_SIZE;
  const h = def.tileH * TILE_SIZE;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(worldX), Math.round(worldY));

  switch (id) {
    case 'potted_fern': {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(16, 26, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(10, 16, 12, 11);
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(8, 14, 16, 4);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(12, 6, 8, 9);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(7, 8, 7, 5);
      ctx.fillRect(18, 8, 7, 5);
      ctx.fillRect(13, 3, 6, 5);
      break;
    }
    case 'flower_box': {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(4, 24, w - 8, 6);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(4, 14, w - 8, 13);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(6, 12, w - 12, 4);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(8, 8, w - 16, 6);
      const colors = ['#f43f5e', '#facc15', '#ec4899', '#fb923c', '#f43f5e'];
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = colors[i];
        ctx.fillRect(10 + i * 9, 4 + (i % 2) * 2, 5, 5);
      }
      break;
    }
    case 'garden_lantern': {
      const pulse = 0.85 + Math.sin(elapsed * 4.2) * 0.15;
      const g = ctx.createRadialGradient(16, 10, 2, 16, 10, 34 * pulse);
      g.addColorStop(0, 'rgba(250, 204, 21, 0.45)');
      g.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(16, 10, 34 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(14, 12, 4, 17);
      ctx.fillRect(10, 27, 12, 3);
      ctx.fillStyle = '#334155';
      ctx.fillRect(10, 3, 12, 4);
      ctx.fillRect(11, 12, 10, 3);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(12, 7, 8, 5);
      break;
    }
    case 'stone_bench': {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(4, 24, w - 8, 6);
      ctx.fillStyle = '#475569';
      ctx.fillRect(8, 18, 6, 10);
      ctx.fillRect(w - 14, 18, 6, 10);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(4, 13, w - 8, 7);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(5, 6, w - 10, 6);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(7, 14, w - 14, 2);
      break;
    }
    case 'bird_bath': {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(16, 26, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(11, 22, 10, 5);
      ctx.fillRect(13, 12, 6, 11);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(6, 7, 20, 6);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(8, 8, 16, 3);
      // Shimmer
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(11 + Math.round(Math.sin(elapsed * 3) * 3), 8, 3, 2);
      break;
    }
    case 'garden_swing': {
      // Ground shadow under the large 3x2 swing set (96x64 px)
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(w / 2, h - 8, w / 2 - 6, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Back & front sturdy timber A-frame legs
      ctx.fillStyle = '#4a2b17';
      // Left A-frame legs
      ctx.beginPath();
      ctx.moveTo(12, 8);
      ctx.lineTo(18, 8);
      ctx.lineTo(10, h - 8);
      ctx.lineTo(4, h - 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6b3e22';
      ctx.beginPath();
      ctx.moveTo(14, 8);
      ctx.lineTo(20, 8);
      ctx.lineTo(26, h - 8);
      ctx.lineTo(20, h - 8);
      ctx.closePath();
      ctx.fill();
      // Right A-frame legs
      ctx.fillStyle = '#4a2b17';
      ctx.beginPath();
      ctx.moveTo(w - 18, 8);
      ctx.lineTo(w - 12, 8);
      ctx.lineTo(w - 4, h - 8);
      ctx.lineTo(w - 10, h - 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6b3e22';
      ctx.beginPath();
      ctx.moveTo(w - 20, 8);
      ctx.lineTo(w - 14, 8);
      ctx.lineTo(w - 20, h - 8);
      ctx.lineTo(w - 26, h - 8);
      ctx.closePath();
      ctx.fill();
      // Horizontal side braces
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(8, h - 24, 15, 4);
      ctx.fillRect(w - 23, h - 24, 15, 4);
      // Heavy overhead crossbar + iron brackets
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(6, 5, w - 12, 7);
      ctx.fillStyle = '#854d27';
      ctx.fillRect(8, 6, w - 16, 2);
      ctx.fillStyle = '#334155';
      ctx.fillRect(28, 4, 5, 9);
      ctx.fillRect(w - 33, 4, 5, 9);

      // When nobody is riding, render gentle idle swaying ropes & wide oak seat
      if (!active) {
        const sway = Math.sin(elapsed * 1.4) * 2.2;
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(30, 11);
        ctx.lineTo(30 + sway, h - 18);
        ctx.moveTo(w - 30, 11);
        ctx.lineTo(w - 30 + sway, h - 18);
        ctx.stroke();
        ctx.fillStyle = '#78350f';
        ctx.fillRect(23 + sway, h - 20, w - 46, 8);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(25 + sway, h - 19, w - 50, 3);
      }
      break;
    }
    case 'koi_fountain': {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(w / 2, h - 10, w / 2 - 2, h / 2 - 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Stone outer basin
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2 + 4, w / 2 - 2, h / 2 - 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2 + 1, w / 2 - 4, h / 2 - 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Water pool
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2 + 2, w / 2 - 9, h / 2 - 13, 0, 0, Math.PI * 2);
      ctx.fill();
      // Animated ripple ring
      const r = 6 + ((elapsed * 14) % 14);
      ctx.strokeStyle = 'rgba(224,242,254,0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2 + 2, r, r * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Center spout
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(w / 2 - 5, h / 2 - 10, 10, 14);
      ctx.fillStyle = '#7dd3fc';
      const jetH = 4 + Math.sin(elapsed * 9) * 2;
      ctx.fillRect(w / 2 - 2, h / 2 - 12 - jetH, 4, jetH + 4);
      break;
    }
    case 'cozy_campfire': {
      const fPulse = 0.8 + Math.sin(elapsed * 8.5) * 0.2;
      const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, 46 * fPulse);
      g.addColorStop(0, 'rgba(249, 115, 22, 0.45)');
      g.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 46 * fPulse, 0, Math.PI * 2);
      ctx.fill();
      // Stone ring
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.fillStyle = i % 2 === 0 ? '#64748b' : '#475569';
        ctx.fillRect(w / 2 + Math.cos(a) * 18 - 5, h / 2 + Math.sin(a) * 13 - 4, 10, 8);
      }
      // Crossed logs
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(w / 2 - 13, h / 2 - 2, 26, 6);
      ctx.fillRect(w / 2 - 6, h / 2 - 7, 12, 16);
      // Dancing flames
      const flicker = Math.sin(elapsed * 14) * 3;
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(w / 2 - 8, h / 2 - 10 + flicker * 0.4, 16, 12);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(w / 2 - 5, h / 2 - 16 - flicker * 0.4, 10, 14);
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(w / 2 - 2, h / 2 - 11, 4, 6);
      if (active) {
        // Marshmallow stick roasting over the fire!
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(w / 2 + 24, h / 2 - 18);
        ctx.lineTo(w / 2 + 4, h / 2 - 12);
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(w / 2 + 1, h / 2 - 15, 6, 5);
      }
      break;
    }
    case 'garden_pool': {
      // Stone deck border
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, h - 4, w, 4);
      // Inner recessed tiles
      ctx.fillStyle = '#0891b2';
      ctx.fillRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(8, 8, w - 16, h - 16);
      // Shimmering water wave bands
      ctx.fillStyle = 'rgba(207, 250, 254, 0.35)';
      for (let i = 0; i < 4; i++) {
        const rx = 12 + ((i * 21 + elapsed * 10) % (w - 30));
        const ry = 14 + (i % 2) * 20;
        ctx.fillRect(rx, ry, 14, 3);
      }
      // Chrome pool ladder
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(14, 2, 3, 14);
      ctx.fillRect(24, 2, 3, 14);
      ctx.fillRect(14, 9, 13, 2);
      // Splash rings if player is splashing!
      if (active) {
        const sr = 8 + ((elapsed * 22) % 22);
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(w / 2, h / 2, sr, sr * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case 'statue_duck': {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(6, 24, 20, 6);
      // Stone pedestal
      ctx.fillStyle = '#475569';
      ctx.fillRect(6, 18, 20, 11);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(4, 16, 24, 4);
      // Golden Duck!
      ctx.fillStyle = '#eab308';
      ctx.fillRect(9, 8, 14, 9);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(12, 2, 9, 8);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(20, 5, 5, 3);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(17, 4, 2, 2);
      // Sparkle glint
      if (Math.sin(elapsed * 5) > 0.4) {
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(10, 1, 3, 3);
      }
      break;
    }
  }

  ctx.restore();
}

export interface PoolRipple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  maxRadius: number;
}

/**
 * Renders animated expanding water ripples strictly clipped inside the pool's inner water bounds,
 * guaranteeing ripples never spill out onto the stone deck or surrounding grass.
 */
export function drawPoolRipplesClipped(
  ctx: CanvasRenderingContext2D,
  waterRect: { x: number; y: number; w: number; h: number },
  ripples: readonly PoolRipple[],
): void {
  if (ripples.length === 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(waterRect.x, waterRect.y, waterRect.w, waterRect.h);
  ctx.clip();

  for (const r of ripples) {
    const t = Math.max(0, Math.min(1, r.age / Math.max(0.01, r.maxAge)));
    const rad = 4 + t * r.maxRadius;
    const alpha = (1 - t) * 0.78;
    ctx.strokeStyle = `rgba(224, 242, 254, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 1.6 - t * 0.8;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, rad, rad * 0.56, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (t > 0.22) {
      const innerRad = Math.max(2, rad - 5);
      ctx.strokeStyle = `rgba(103, 232, 249, ${(alpha * 0.6).toFixed(3)})`;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, innerRad, innerRad * 0.56, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Draws the moving ropes, oak seat, and seated player sprite rotating around the top crossbar pivot
 * of the 3x2 garden swing. Supports full 360-degree overhead loops when spammed really fast!
 */
export function drawActiveSwingRider(
  ctx: CanvasRenderingContext2D,
  worldX: number,
  worldY: number,
  angle: number,
  riderSprite: HTMLCanvasElement,
  omega: number,
): void {
  const def = getFurnitureDef('garden_swing');
  const w = def.tileW * TILE_SIZE;
  const pivotX = Math.round(worldX + w * 0.5);
  const pivotY = Math.round(worldY + 10);
  const ropeLen = 36;

  // Dynamic motion trail arc when swinging really fast
  const absSpeed = Math.abs(omega);
  if (absSpeed > 4.2) {
    ctx.save();
    ctx.strokeStyle = `rgba(253, 230, 138, ${Math.min(0.42, (absSpeed - 4.2) * 0.06).toFixed(3)})`;
    ctx.lineWidth = 3;
    const dir = omega >= 0 ? -1 : 1;
    ctx.beginPath();
    ctx.arc(
      pivotX,
      pivotY,
      ropeLen,
      Math.PI / 2 - angle,
      Math.PI / 2 - angle + dir * Math.min(0.95, absSpeed * 0.1),
      dir < 0,
    );
    ctx.stroke();
    ctx.restore();
  }

  // Rotate ropes, seat, and seated player together around the crossbar pivot!
  ctx.save();
  ctx.translate(pivotX, pivotY);
  // Swing left/right cleanly in 2D front-elevation pendulum (PI = straight upside down above the bar!)
  ctx.rotate(-angle);

  // Ropes
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-18, ropeLen);
  ctx.moveTo(18, 0);
  ctx.lineTo(18, ropeLen);
  ctx.stroke();

  // Wide oak seat plank
  ctx.fillStyle = '#78350f';
  ctx.fillRect(-25, ropeLen - 2, 50, 8);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(-23, ropeLen - 1, 46, 3);

  // Seated player sprite riding on the plank (hands gripping ropes!)
  ctx.drawImage(riderSprite, -14, ropeLen - 24, 28, 28);
  // Little gripping hands on ropes
  ctx.fillStyle = '#f5cfa0';
  ctx.fillRect(-20, ropeLen - 12, 5, 5);
  ctx.fillRect(15, ropeLen - 12, 5, 5);

  ctx.restore();
}

