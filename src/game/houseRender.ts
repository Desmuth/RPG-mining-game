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
  POOL_BORDER_PX,
  getEffectiveFurnitureSize,
  getFurnitureDef,
  getMarshmallowColor,
  type FurnitureId,
  type FurnitureRotation,
  type PoolConnections,
} from './houseLogic';
import type { ForgedGearItem } from './types';

export interface CampfireRoasterVisual {
  peerName: string;
  distance: number;
  roast: number;
  finished: boolean;
}

export interface DrawFurnitureOptions {
  rotation?: FurnitureRotation;
  poolConnections?: PoolConnections;
  displayGear?: ForgedGearItem;
  roasters?: readonly CampfireRoasterVisual[];
  highlight?: boolean;
}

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

  // Warm wooden plank floorboards inside (tx 1..16, ty 2..12)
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
  // Decorative timber wall beams
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(TILE_SIZE * 4.5, 16, 6, TILE_SIZE * 2 - 24);
  ctx.fillRect(TILE_SIZE * 13.3, 16, 6, TILE_SIZE * 2 - 24);
  // Timber wainscoting trim along bottom of north wall
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(TILE_SIZE, TILE_SIZE * 2 - 12, worldW - TILE_SIZE * 2, 12);
  ctx.fillStyle = '#3e271d';
  ctx.fillRect(TILE_SIZE, TILE_SIZE * 2 - 14, worldW - TILE_SIZE * 2, 3);

  // Three cozy wall windows looking out onto the garden
  for (const wx of [5.5 * TILE_SIZE, 8.5 * TILE_SIZE, 11.5 * TILE_SIZE]) {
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
    // Warm sunlit curtains
    ctx.fillStyle = '#be123c';
    ctx.fillRect(wx - 4, 22, 5, 26);
    ctx.fillRect(wx + 31, 22, 5, 26);
    // Light ray onto floor
    ctx.fillStyle = 'rgba(254, 249, 195, 0.08)';
    ctx.fillRect(wx - 2, TILE_SIZE * 2, 36, 56);
  }

  // Soft woven centerpiece rug under the dining table
  const rugX = 6.2 * TILE_SIZE;
  const rugY = 5.0 * TILE_SIZE;
  const rugW = 5.6 * TILE_SIZE;
  const rugH = 3.2 * TILE_SIZE;
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(rugX, rugY, rugW, rugH);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(rugX + 5, rugY + 5, rugW - 10, rugH - 10);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(rugX + 9, rugY + 9, rugW - 18, 2);
  ctx.fillRect(rugX + 9, rugY + rugH - 11, rugW - 18, 2);
  ctx.fillRect(rugX + 9, rugY + 9, 2, rugH - 18);
  ctx.fillRect(rugX + rugW - 11, rugY + 9, 2, rugH - 18);

  // Subtle corner wall sconce glow near bed & blueprint desk
  for (const sx of [2 * TILE_SIZE + 8, 16 * TILE_SIZE - 8]) {
    const pulse = 0.8 + Math.sin(elapsed * 4 + sx) * 0.2;
    const g = ctx.createRadialGradient(sx, 40, 2, sx, 40, 42 * pulse);
    g.addColorStop(0, 'rgba(253, 224, 71, 0.28)');
    g.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, 40, 42 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(sx - 3, 38, 6, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(sx - 2, 34, 4, 5);
  }

  // Cozy Bed (top-left corner — sleepable, otherwise does nothing!)
  const bx = HOUSE_BED_RECT.x * TILE_SIZE;
  const by = HOUSE_BED_RECT.y * TILE_SIZE;
  const bw = HOUSE_BED_RECT.w * TILE_SIZE;
  const bh = HOUSE_BED_RECT.h * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(bx + 2, by + 6, bw, bh);
  ctx.fillStyle = '#4a2b17';
  ctx.fillRect(bx, by - 6, bw, 12);
  ctx.fillStyle = '#6b3e22';
  ctx.fillRect(bx + 2, by, bw - 4, bh - 2);
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(bx + 10, by + 6, bw - 20, 14);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(bx + 10, by + 18, bw - 20, 3);
  ctx.fillStyle = '#be123c';
  ctx.fillRect(bx + 6, by + 22, bw - 12, bh - 28);
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(bx + 10, by + 26, bw - 20, bh - 36);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(bx + 6, by + 22, bw - 12, 4);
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

  // Blueprint Drafting Table (top-right corner — unlock & build garden/cottage furniture!)
  const bpx = HOUSE_BLUEPRINT_RECT.x * TILE_SIZE;
  const bpy = HOUSE_BLUEPRINT_RECT.y * TILE_SIZE;
  const bpw = HOUSE_BLUEPRINT_RECT.w * TILE_SIZE;
  const bph = HOUSE_BLUEPRINT_RECT.h * TILE_SIZE;
  const glowPulse = 0.75 + Math.sin(elapsed * 3.5) * 0.25;
  const bpGlow = ctx.createRadialGradient(
    bpx + bpw / 2,
    bpy + bph / 2,
    4,
    bpx + bpw / 2,
    bpy + bph / 2,
    46 * glowPulse,
  );
  bpGlow.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
  bpGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = bpGlow;
  ctx.beginPath();
  ctx.arc(bpx + bpw / 2, bpy + bph / 2, 46 * glowPulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(bpx + 2, bpy + 8, bpw, bph - 4);
  ctx.fillStyle = '#4a2b17';
  ctx.fillRect(bpx, bpy + 6, bpw, bph - 10);
  ctx.fillStyle = '#7c4d2b';
  ctx.fillRect(bpx + 2, bpy + 8, bpw - 4, bph - 18);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(bpx + 10, bpy + 13, bpw - 24, bph - 30);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(bpx + 14, bpy + 17, 14, 2);
  ctx.fillRect(bpx + 14, bpy + 22, 22, 2);
  ctx.fillRect(bpx + 14, bpy + 27, 10, 8);
  ctx.fillRect(bpx + 28, bpy + 28, 8, 6);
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
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(tx + 2, ty + 6, tw, th);
  ctx.fillStyle = '#4e311d';
  ctx.fillRect(tx, ty + 2, tw, th + 2);
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(tx + 2, ty, tw - 4, th - 4);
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

  if (sleeping) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(0, 0, worldW, worldH);
  }
}

function drawGearOnPedestal(
  ctx: CanvasRenderingContext2D,
  gear: ForgedGearItem,
  cx: number,
  cy: number,
  elapsed: number,
): void {
  const floatY = Math.sin(elapsed * 3.0) * 2.5;
  const gx = cx;
  const gy = cy + floatY;

  // Full Cosmic / Celestial / Master aura glow!
  if (gear.isCelestial) {
    const pulse = 0.85 + Math.sin(elapsed * 5.2) * 0.15;
    const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, 28 * pulse);
    g.addColorStop(0, 'rgba(254, 240, 138, 0.82)');
    g.addColorStop(0.45, 'rgba(56, 189, 248, 0.5)');
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(gx, gy, 28 * pulse, 0, Math.PI * 2);
    ctx.fill();
    // Orbiting celestial stars
    for (let i = 0; i < 4; i++) {
      const a = elapsed * 2.6 + (i * Math.PI) / 2;
      const sx = gx + Math.cos(a) * 15;
      const sy = gy + Math.sin(a) * 11;
      ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#7dd3fc';
      ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
    }
  } else if (gear.isCosmic) {
    const pulse = 0.85 + Math.sin(elapsed * 4.5) * 0.15;
    const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, 24 * pulse);
    g.addColorStop(0, 'rgba(192, 132, 252, 0.78)');
    g.addColorStop(0.5, 'rgba(34, 211, 238, 0.35)');
    g.addColorStop(1, 'rgba(139, 92, 246, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(gx, gy, 24 * pulse, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      const a = elapsed * 2.2 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = i === 0 ? '#e879f9' : '#67e8f9';
      ctx.fillRect(gx + Math.cos(a) * 12 - 1, gy + Math.sin(a) * 9 - 1, 2.5, 2.5);
    }
  } else if (gear.isMaster) {
    const pulse = 0.85 + Math.sin(elapsed * 4.0) * 0.15;
    const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, 20 * pulse);
    g.addColorStop(0, 'rgba(250, 204, 21, 0.72)');
    g.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(gx, gy, 20 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(gx, gy);
  const c1 = gear.color || '#cbd5e1';
  const c2 = gear.accentColor || '#fde68a';

  if (gear.category === 'armor') {
    // Crisp miniature chestplate
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-8, -7, 16, 14);
    ctx.fillStyle = c1;
    ctx.fillRect(-7, -6, 14, 12);
    ctx.fillStyle = c2;
    ctx.fillRect(-4, -5, 8, 4);
    ctx.fillRect(-2, -1, 4, 6);
  } else if (gear.category === 'pickaxe') {
    ctx.rotate(-Math.PI / 5);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-1.5, -2, 3, 14);
    ctx.fillStyle = c1;
    ctx.fillRect(-8, -6, 16, 4);
    ctx.fillStyle = c2;
    ctx.fillRect(-9, -4, 3, 4);
    ctx.fillRect(6, -4, 3, 4);
  } else {
    // Weapon (sword, katana, greataxe, dagger, master)
    ctx.rotate(-Math.PI / 4);
    if (gear.weaponType === 'greataxe') {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-1.5, -6, 3, 18);
      ctx.fillStyle = c1;
      ctx.fillRect(-8, -9, 16, 8);
      ctx.fillStyle = c2;
      ctx.fillRect(-9, -8, 2, 6);
      ctx.fillRect(7, -8, 2, 6);
    } else if (gear.weaponType === 'dagger') {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-1.5, 4, 3, 6);
      ctx.fillStyle = c2;
      ctx.fillRect(-4, 2, 8, 2);
      ctx.fillStyle = c1;
      ctx.fillRect(-2, -8, 4, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-1, -10, 2, 2);
    } else {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-1.5, 5, 3, 7);
      ctx.fillStyle = c2;
      ctx.fillRect(-5, 3, 10, 2.5);
      ctx.fillStyle = c1;
      ctx.fillRect(-2, -13, 4, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-1, -15, 2, 14);
    }
  }
  ctx.restore();
}

function drawStatueBase(ctx: CanvasRenderingContext2D, trimColor = '#94a3b8'): void {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(6, 24, 20, 6);
  ctx.fillStyle = '#475569';
  ctx.fillRect(6, 18, 20, 11);
  ctx.fillStyle = trimColor;
  ctx.fillRect(4, 16, 24, 4);
}

export function drawGardenFurniture(
  ctx: CanvasRenderingContext2D,
  id: FurnitureId,
  worldX: number,
  worldY: number,
  elapsed: number,
  active: boolean,
  alpha = 1,
  options?: DrawFurnitureOptions,
): void {
  const def = getFurnitureDef(id);
  const rotation: FurnitureRotation = options?.rotation ?? 0;
  const baseW = def.tileW * TILE_SIZE;
  const baseH = def.tileH * TILE_SIZE;
  const effSize = getEffectiveFurnitureSize(id, rotation);
  const effW = effSize.tileW * TILE_SIZE;
  const effH = effSize.tileH * TILE_SIZE;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Connected pools draw directly in effective (rotated) axis-aligned space so seams merge seamlessly!
  if (id === 'garden_pool') {
    const conn = options?.poolConnections ?? { n: false, s: false, e: false, w: false };
    ctx.translate(Math.round(worldX), Math.round(worldY));
    const padN = conn.n ? 0 : POOL_BORDER_PX;
    const padS = conn.s ? 0 : POOL_BORDER_PX;
    const padW = conn.w ? 0 : POOL_BORDER_PX;
    const padE = conn.e ? 0 : POOL_BORDER_PX;

    // Outer stone deck only along unconnected edges
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, effW, effH);
    if (!conn.s) {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, effH - 4, effW, 4);
    }
    // Inner recessed crystal pool water extending flush through connected borders (1px overlap prevents anti-alias seam)
    const extL = conn.w ? 1 : 0;
    const extR = conn.e ? 1 : 0;
    const extT = conn.n ? 1 : 0;
    const extB = conn.s ? 1 : 0;
    ctx.fillStyle = '#0891b2';
    ctx.fillRect(
      padW - (conn.w ? 1 : 2),
      padN - (conn.n ? 1 : 2),
      effW - padW - padE + (conn.w ? 1 : 2) + (conn.e ? 1 : 2),
      effH - padN - padS + (conn.n ? 1 : 2) + (conn.s ? 1 : 2),
    );
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(
      padW - extL,
      padN - extT,
      effW - padW - padE + extL + extR,
      effH - padN - padS + extT + extB,
    );

    // Subtle tile grid lines underwater
    ctx.fillStyle = 'rgba(8, 145, 178, 0.35)';
    for (let gx = padW + 16; gx < effW - padE; gx += 16) {
      ctx.fillRect(gx, padN, 1, effH - padN - padS);
    }
    for (let gy = padN + 16; gy < effH - padS; gy += 16) {
      ctx.fillRect(padW, gy, effW - padW - padE, 1);
    }

    // Shimmering water wave bands
    ctx.fillStyle = 'rgba(207, 250, 254, 0.35)';
    const bandCount = Math.max(2, Math.floor((effW - padW - padE) / 22));
    for (let i = 0; i < bandCount; i++) {
      const innerW = Math.max(12, effW - padW - padE - 18);
      const rx = padW + 4 + ((i * 21 + elapsed * 10) % innerW);
      const ry = padN + 8 + (i % 2) * Math.max(12, (effH - padN - padS) * 0.42);
      ctx.fillRect(rx, ry, Math.min(14, effW - padE - rx), 3);
    }
    // Chrome ladder only on outer north-west corner edge (so merged pools share a single ladder!)
    if (!conn.n && !conn.w) {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(padW + 8, 2, 3, 14);
      ctx.fillRect(padW + 18, 2, 3, 14);
      ctx.fillRect(padW + 8, 9, 13, 2);
    }
    if (options?.highlight) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, effW - 2, effH - 2);
    }
    ctx.restore();
    return;
  }

  // Rotate other furniture smoothly around the center of its effective tile footprint
  if (rotation !== 0) {
    ctx.translate(Math.round(worldX + effW / 2), Math.round(worldY + effH / 2));
    ctx.rotate((rotation * Math.PI) / 2);
    ctx.translate(-baseW / 2, -baseH / 2);
  } else {
    ctx.translate(Math.round(worldX), Math.round(worldY));
  }

  const w = baseW;
  const h = baseH;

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
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(11 + Math.round(Math.sin(elapsed * 3) * 3), 8, 3, 2);
      break;
    }
    case 'woven_carpet': {
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(9, 9, w - 18, 2);
      ctx.fillRect(9, h - 11, w - 18, 2);
      ctx.fillRect(9, 9, 2, h - 18);
      ctx.fillRect(w - 11, 9, 2, h - 18);
      // Center woven diamond motif
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.moveTo(w / 2, h / 2 - 11);
      ctx.lineTo(w / 2 + 16, h / 2);
      ctx.lineTo(w / 2, h / 2 + 11);
      ctx.lineTo(w / 2 - 16, h / 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(w / 2 - 4, h / 2 - 4, 8, 8);
      // Tassels
      ctx.fillStyle = '#fef3c7';
      for (let i = 6; i < h - 6; i += 8) {
        ctx.fillRect(0, i, 2, 4);
        ctx.fillRect(w - 2, i, 2, 4);
      }
      break;
    }
    case 'cozy_armchair': {
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      ctx.fillRect(4, 24, 24, 6);
      // Wooden legs
      ctx.fillStyle = '#4e311d';
      ctx.fillRect(6, 22, 4, 6);
      ctx.fillRect(22, 22, 4, 6);
      // Plush crimson backrest & arms
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(4, 4, 24, 18);
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(7, 6, 18, 9);
      // Side armrests
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(3, 12, 5, 11);
      ctx.fillRect(24, 12, 5, 11);
      // Soft golden seat cushion
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(8, 15, 16, 7);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(8, 20, 16, 2);
      break;
    }
    case 'dining_table': {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(4, 22, w - 8, 7);
      // Legs
      ctx.fillStyle = '#4e311d';
      ctx.fillRect(8, 18, 5, 11);
      ctx.fillRect(w - 13, 18, 5, 11);
      // Tabletop
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(2, 6, w - 4, 15);
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(4, 4, w - 8, 13);
      // Table runner
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(w / 2 - 7, 4, 14, 13);
      // Little candle & saucer
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(w / 2 - 2, 1, 4, 7);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(w / 2 - 1, -2 + (Math.sin(elapsed * 8) > 0 ? 0 : 1), 2, 3);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(14, 7, 6, 5);
      break;
    }
    case 'oak_wardrobe': {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(4, 24, w - 8, 7);
      // Tall cabinet body (drawn slightly taller visually for depth)
      ctx.fillStyle = '#3e271d';
      ctx.fillRect(4, -14, w - 8, 42);
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(6, -12, w - 12, 37);
      // Crown trim
      ctx.fillStyle = '#7c4d2b';
      ctx.fillRect(2, -16, w - 4, 5);
      // Twin paneled doors
      ctx.fillStyle = '#784421';
      ctx.fillRect(9, -6, 20, 26);
      ctx.fillRect(w - 29, -6, 20, 26);
      // Brass handles
      ctx.fillStyle = '#facc15';
      ctx.fillRect(26, 7, 3, 5);
      ctx.fillRect(w - 29, 7, 3, 5);
      break;
    }
    case 'bookshelf': {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(4, 24, w - 8, 6);
      ctx.fillStyle = '#3e271d';
      ctx.fillRect(4, -10, w - 8, 38);
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(6, -8, w - 12, 34);
      // Shelves with colorful books
      const bookCols = ['#ef4444', '#38bdf8', '#22c55e', '#facc15', '#a855f7', '#fb923c'];
      for (let row = 0; row < 3; row++) {
        const sy = -4 + row * 10;
        ctx.fillStyle = '#2d1b14';
        ctx.fillRect(8, sy, w - 16, 8);
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = bookCols[(i + row * 2) % bookCols.length];
          ctx.fillRect(10 + i * 5.5, sy + 1 + ((i + row) % 2), 4, 7 - ((i + row) % 2));
        }
      }
      break;
    }
    case 'gear_pedestal': {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(16, 27, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      // Marble pillar base & fluted column
      ctx.fillStyle = '#334155';
      ctx.fillRect(5, 22, 22, 7);
      ctx.fillStyle = '#475569';
      ctx.fillRect(8, 12, 16, 11);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(5, 10, 22, 4);
      // Velvet display cushion
      ctx.fillStyle = '#6d28d9';
      ctx.fillRect(8, 8, 16, 3);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(10, 8, 12, 1);

      if (options?.displayGear) {
        drawGearOnPedestal(ctx, options.displayGear, 16, -4, elapsed);
      } else {
        // Gentle empty pedestal glint
        const p = 0.4 + Math.sin(elapsed * 3) * 0.25;
        ctx.fillStyle = `rgba(192, 132, 252, ${p.toFixed(2)})`;
        ctx.fillRect(14, -2, 4, 4);
      }
      break;
    }
    case 'garden_swing': {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(w / 2, h - 8, w / 2 - 6, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a2b17';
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
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(8, h - 24, 15, 4);
      ctx.fillRect(w - 23, h - 24, 15, 4);
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(6, 5, w - 12, 7);
      ctx.fillStyle = '#854d27';
      ctx.fillRect(8, 6, w - 16, 2);
      ctx.fillStyle = '#334155';
      ctx.fillRect(28, 4, 5, 9);
      ctx.fillRect(w - 33, 4, 5, 9);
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
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2 + 4, w / 2 - 2, h / 2 - 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2 + 1, w / 2 - 4, h / 2 - 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2 + 2, w / 2 - 9, h / 2 - 13, 0, 0, Math.PI * 2);
      ctx.fill();
      const r = 6 + ((elapsed * 14) % 14);
      ctx.strokeStyle = 'rgba(224,242,254,0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2 + 2, r, r * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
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
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.fillStyle = i % 2 === 0 ? '#64748b' : '#475569';
        ctx.fillRect(w / 2 + Math.cos(a) * 18 - 5, h / 2 + Math.sin(a) * 13 - 4, 10, 8);
      }
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(w / 2 - 13, h / 2 - 2, 26, 6);
      ctx.fillRect(w / 2 - 6, h / 2 - 7, 12, 16);
      const flicker = Math.sin(elapsed * 14) * 3;
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(w / 2 - 8, h / 2 - 10 + flicker * 0.4, 16, 12);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(w / 2 - 5, h / 2 - 16 - flicker * 0.4, 10, 14);
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(w / 2 - 2, h / 2 - 11, 4, 6);

      const roasters = options?.roasters ?? [];
      if (roasters.length > 0) {
        roasters.forEach((roaster, idx) => {
          const baseAngle = (-Math.PI * 0.25) + idx * (Math.PI * 0.68);
          const distPx = 6 + Math.max(0, Math.min(1, roaster.distance)) * 18;
          const tipX = w / 2 + Math.cos(baseAngle) * distPx;
          const tipY = h / 2 - 8 + Math.sin(baseAngle) * (distPx * 0.65);
          const handleX = w / 2 + Math.cos(baseAngle) * (distPx + 22);
          const handleY = h / 2 - 12 + Math.sin(baseAngle) * ((distPx + 22) * 0.65);
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(handleX, handleY);
          ctx.lineTo(tipX, tipY);
          ctx.stroke();
          ctx.fillStyle = getMarshmallowColor(roaster.roast);
          ctx.fillRect(tipX - 3, tipY - 3, 6, 5);
          ctx.strokeStyle = '#451a03';
          ctx.lineWidth = 0.6;
          ctx.strokeRect(tipX - 3, tipY - 3, 6, 5);
        });
      } else if (active) {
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
    // ---- 10 Boss Trophy Statues ----
    case 'statue_mole_king': {
      drawStatueBase(ctx, '#a16207');
      ctx.fillStyle = '#78350f';
      ctx.fillRect(9, 7, 14, 10);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(10, 4, 12, 6);
      ctx.fillStyle = '#facc15'; // tiny royal crown
      ctx.fillRect(10, 0, 12, 4);
      ctx.fillRect(10, -2, 3, 3);
      ctx.fillRect(15, -3, 2, 4);
      ctx.fillRect(19, -2, 3, 3);
      ctx.fillStyle = '#f9a8d4'; // mole nose
      ctx.fillRect(14, 8, 4, 3);
      break;
    }
    case 'statue_lawnmower': {
      drawStatueBase(ctx, '#cbd5e1');
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(7, 9, 18, 8);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(8, 14, 5, 4);
      ctx.fillRect(19, 14, 5, 4);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(21, 1, 3, 10);
      ctx.fillRect(18, 1, 7, 2);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(10, 6, 5, 3);
      break;
    }
    case 'statue_toaster': {
      drawStatueBase(ctx, '#cbd5e1');
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(8, 6, 16, 11);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(10, 7, 12, 3);
      ctx.fillStyle = '#d97706'; // popping toast!
      ctx.fillRect(11, 2, 10, 5);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(23, 10, 3, 3);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(12, 11, 2, 2);
      ctx.fillRect(18, 11, 2, 2);
      break;
    }
    case 'statue_disco_skeleton': {
      drawStatueBase(ctx, '#c084fc');
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(11, 4, 10, 8);
      ctx.fillRect(13, 11, 6, 6);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(13, 7, 2, 2);
      ctx.fillRect(17, 7, 2, 2);
      // Sparkling disco ball hovering above
      const shimmer = Math.sin(elapsed * 7) > 0 ? '#e879f9' : '#67e8f9';
      ctx.fillStyle = shimmer;
      ctx.fillRect(13, -3, 6, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(15, -2, 2, 2);
      break;
    }
    case 'statue_knit_mech': {
      drawStatueBase(ctx, '#fde68a');
      ctx.fillStyle = '#be123c';
      ctx.fillRect(7, 5, 18, 12);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(9, 7, 14, 4);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(11, 2, 10, 5);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(13, 4, 2, 2);
      ctx.fillRect(17, 4, 2, 2);
      break;
    }
    case 'statue_duck': {
      drawStatueBase(ctx, '#94a3b8');
      ctx.fillStyle = '#eab308';
      ctx.fillRect(9, 8, 14, 9);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(12, 2, 9, 8);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(20, 5, 5, 3);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(17, 4, 2, 2);
      if (Math.sin(elapsed * 5) > 0.4) {
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(10, 1, 3, 3);
      }
      break;
    }
    case 'statue_nebula_warden': {
      drawStatueBase(ctx, '#67e8f9');
      ctx.fillStyle = '#4338ca';
      ctx.fillRect(9, 5, 14, 12);
      ctx.fillStyle = '#6366f1';
      ctx.fillRect(11, 1, 10, 7);
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(13, 4, 6, 2);
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(6, 7, 3, 6);
      ctx.fillRect(23, 7, 3, 6);
      break;
    }
    case 'statue_solar_colossus': {
      drawStatueBase(ctx, '#fef08a');
      ctx.fillStyle = '#b45309';
      ctx.fillRect(8, 5, 16, 12);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(10, 2, 12, 7);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(13, 4, 6, 3);
      ctx.fillRect(14, -2, 4, 4);
      break;
    }
    case 'statue_void_leviathan': {
      drawStatueBase(ctx, '#e879f9');
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(8, 6, 16, 11);
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(10, 2, 12, 6);
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(12, 4, 3, 2);
      ctx.fillRect(17, 4, 3, 2);
      ctx.fillRect(7, 10, 4, 3);
      ctx.fillRect(21, 10, 4, 3);
      break;
    }
    case 'statue_pulsar_architect': {
      drawStatueBase(ctx, '#fef08a');
      ctx.fillStyle = '#0891b2';
      ctx.fillRect(9, 6, 14, 11);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(12, 0, 8, 9);
      ctx.fillStyle = '#fef08a';
      const orbitX = Math.round(Math.cos(elapsed * 4) * 9);
      ctx.fillRect(15 + orbitX, 3, 3, 3);
      ctx.fillRect(15 - orbitX, 11, 3, 3);
      break;
    }
  }

  if (options?.highlight) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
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

export function drawActiveSwingRider(
  ctx: CanvasRenderingContext2D,
  worldX: number,
  worldY: number,
  angle: number,
  riderSprite: HTMLCanvasElement,
  omega: number,
  options?: {
    drawBack?: (c: CanvasRenderingContext2D) => void;
    drawFront?: (c: CanvasRenderingContext2D) => void;
  },
): void {
  const def = getFurnitureDef('garden_swing');
  const w = def.tileW * TILE_SIZE;
  const pivotX = Math.round(worldX + w * 0.5);
  const pivotY = Math.round(worldY + 10);
  const ropeLen = 36;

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

  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(-angle);

  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-18, ropeLen);
  ctx.moveTo(18, 0);
  ctx.lineTo(18, ropeLen);
  ctx.stroke();

  ctx.fillStyle = '#78350f';
  ctx.fillRect(-25, ropeLen - 2, 50, 8);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(-23, ropeLen - 1, 46, 3);

  ctx.save();
  ctx.translate(0, ropeLen - 10);
  options?.drawBack?.(ctx);
  ctx.drawImage(riderSprite, -14, -14, 28, 28);
  options?.drawFront?.(ctx);
  ctx.restore();

  ctx.fillStyle = '#f5cfa0';
  ctx.fillRect(-20, ropeLen - 12, 5, 5);
  ctx.fillRect(15, ropeLen - 12, 5, 5);

  ctx.restore();
}
