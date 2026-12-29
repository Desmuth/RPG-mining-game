import { getSpaceDifficultyMult } from './spaceLogic';
import { TRIBE_DEFS, type TribeId } from './tribeLogic';

export const WAR_TILE_SIZE = 32;
export const WAR_WIDTH = 34;
export const WAR_HEIGHT = 22;

export type WarNpcRole = 'warrior' | 'archer' | 'brute' | 'captain';

export interface WarNpc {
  id: number;
  tribe: TribeId;
  role: WarNpcRole;
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  attackRange: number;
  attackCooldown: number;
  attackTimer: number;
  windupTimer: number;
  targetX: number;
  targetY: number;
  hitFlashTimer: number;
  facing: number;
  koTimer: number;
  state: 'active' | 'windup' | 'ko';
  walkPhase: number;
  swingAnim: number;
}

export interface WarObstacle {
  tx: number;
  ty: number;
  tw: number;
  th: number;
  kind: 'barricade' | 'ruin' | 'tent_red' | 'tent_blue';
}

export const WAR_OBSTACLES: readonly WarObstacle[] = [
  // Red West Camp tents
  { tx: 1, ty: 3, tw: 3, th: 2, kind: 'tent_red' },
  { tx: 1, ty: 17, tw: 3, th: 2, kind: 'tent_red' },
  // Blue East Camp tents
  { tx: 30, ty: 3, tw: 3, th: 2, kind: 'tent_blue' },
  { tx: 30, ty: 17, tw: 3, th: 2, kind: 'tent_blue' },
  // Center battlefield timber barricades & stone ruins (wide >= 3 tile lanes!)
  { tx: 11, ty: 5, tw: 1, th: 3, kind: 'barricade' },
  { tx: 11, ty: 14, tw: 1, th: 3, kind: 'barricade' },
  { tx: 22, ty: 5, tw: 1, th: 3, kind: 'barricade' },
  { tx: 22, ty: 14, tw: 1, th: 3, kind: 'barricade' },
  { tx: 16, ty: 9, tw: 2, th: 1, kind: 'ruin' },
  { tx: 16, ty: 12, tw: 2, th: 1, kind: 'ruin' },
];

export function isWarPointBlocked(x: number, y: number): boolean {
  const pad = 16;
  const maxW = WAR_WIDTH * WAR_TILE_SIZE;
  const maxH = WAR_HEIGHT * WAR_TILE_SIZE;
  if (x < WAR_TILE_SIZE + pad || y < WAR_TILE_SIZE * 1.5 + pad || x > maxW - WAR_TILE_SIZE - pad || y > maxH - WAR_TILE_SIZE - pad) {
    return true;
  }
  for (const ob of WAR_OBSTACLES) {
    const ox = ob.tx * WAR_TILE_SIZE;
    const oy = ob.ty * WAR_TILE_SIZE;
    const ow = ob.tw * WAR_TILE_SIZE;
    const oh = ob.th * WAR_TILE_SIZE;
    if (x > ox - 8 && x < ox + ow + 8 && y > oy - 8 && y < oy + oh + 8) {
      return true;
    }
  }
  return false;
}

export function getWarSpawnPoint(playerTribe: TribeId): { x: number; y: number } {
  if (playerTribe === 'red') {
    return { x: 6.5 * WAR_TILE_SIZE, y: 11 * WAR_TILE_SIZE };
  }
  return { x: 27.5 * WAR_TILE_SIZE, y: 11 * WAR_TILE_SIZE };
}

export function getWarExitPortal(playerTribe: TribeId): { x: number; y: number } {
  if (playerTribe === 'red') {
    return { x: 3.5 * WAR_TILE_SIZE, y: 11 * WAR_TILE_SIZE };
  }
  return { x: 30.5 * WAR_TILE_SIZE, y: 11 * WAR_TILE_SIZE };
}

function makeNpc(
  id: number,
  tribe: TribeId,
  role: WarNpcRole,
  x: number,
  y: number,
  hpMult: number,
  dmgMult: number,
): WarNpc {
  const clan = tribe === 'red' ? 'Crimson' : 'Sapphire';
  const base = {
    warrior: { name: `${clan} Raider`, hp: 65, dmg: 10, speed: 92, range: 34, cd: 0.95, r: 12 },
    archer: { name: `${clan} Archer`, hp: 46, dmg: 11, speed: 78, range: 210, cd: 1.55, r: 11 },
    brute: { name: `${clan} Brute`, hp: 130, dmg: 18, speed: 68, range: 40, cd: 1.3, r: 16 },
    captain: { name: `${clan} Captain`, hp: 200, dmg: 22, speed: 84, range: 42, cd: 1.05, r: 17 },
  }[role];
  const maxHp = Math.max(25, Math.round(base.hp * hpMult));
  const damage = Math.max(5, Math.round(base.dmg * dmgMult));
  return {
    id,
    tribe,
    role,
    name: base.name,
    x,
    y,
    vx: 0,
    vy: 0,
    radius: base.r,
    hp: maxHp,
    maxHp,
    damage,
    speed: base.speed,
    attackRange: base.range,
    attackCooldown: base.cd,
    attackTimer: 0.3 + Math.random() * 0.5,
    windupTimer: 0,
    targetX: x,
    targetY: y,
    hitFlashTimer: 0,
    facing: tribe === 'red' ? 1 : -1,
    koTimer: 0,
    state: 'active',
    walkPhase: Math.random() * 6,
    swingAnim: 0,
  };
}

export function spawnWarBattle(
  playerTribe: TribeId,
  playerPowerLevel: number,
  nextIdStart: number,
): WarNpc[] {
  const enemyTribe: TribeId = TRIBE_DEFS[playerTribe].enemyId;
  // Scale Tribe War difficulty with equipped gear power level using the exact same formula as Space
  const diff = getSpaceDifficultyMult(playerPowerLevel, 0);
  let id = nextIdStart;
  const out: WarNpc[] = [];

  const allyRoles: WarNpcRole[] = [
    'warrior', 'warrior', 'warrior', 'archer', 'archer', 'brute', 'warrior',
  ];
  const enemyRoles: WarNpcRole[] = [
    'warrior', 'warrior', 'warrior', 'archer', 'archer', 'brute', 'warrior', 'archer', 'captain',
  ];

  // Spawn Red on West, Blue on East regardless of which tribe player picked
  const spawnSquad = (tribe: TribeId, roles: WarNpcRole[]) => {
    const isWest = tribe === 'red';
    const isAlly = tribe === playerTribe;
    for (let i = 0; i < roles.length; i++) {
      const role = roles[i];
      const col = role === 'archer' ? (isWest ? 5.2 : 28.8) : role === 'captain' ? (isWest ? 8.2 : 25.8) : isWest ? 7.8 + (i % 2) * 1.4 : 26.2 - (i % 2) * 1.4;
      const rowSpan = 14;
      const row = 4 + ((i * 2.2) % rowSpan);
      out.push(
        makeNpc(
          id++,
          tribe,
          role,
          col * WAR_TILE_SIZE,
          row * WAR_TILE_SIZE,
          isAlly ? diff.hpMult * 0.96 : diff.hpMult,
          isAlly ? diff.dmgMult * 0.96 : diff.dmgMult,
        ),
      );
    }
  };

  spawnSquad(playerTribe, allyRoles);
  spawnSquad(enemyTribe, enemyRoles);
  return out;
}

export function renderWarMap(
  ctx: CanvasRenderingContext2D,
  playerTribe: TribeId,
  elapsed: number,
): void {
  const worldW = WAR_WIDTH * WAR_TILE_SIZE;
  const worldH = WAR_HEIGHT * WAR_TILE_SIZE;

  // Deep forest border outside arena
  ctx.fillStyle = '#0d1a14';
  ctx.fillRect(-200, -200, worldW + 400, worldH + 400);

  // Ground tiles: lush grass transitioning to dusty battleground in center
  for (let ty = 0; ty < WAR_HEIGHT; ty++) {
    for (let tx = 0; tx < WAR_WIDTH; tx++) {
      const px = tx * WAR_TILE_SIZE;
      const py = ty * WAR_TILE_SIZE;
      const isEdge = tx === 0 || ty === 0 || tx === WAR_WIDTH - 1 || ty === WAR_HEIGHT - 1;
      if (isEdge) {
        ctx.fillStyle = (tx + ty) % 2 === 0 ? '#1b3526' : '#162c20';
        ctx.fillRect(px, py, WAR_TILE_SIZE, WAR_TILE_SIZE);
        // Palisade wall trim
        ctx.fillStyle = '#4a3525';
        ctx.fillRect(px + 2, py + 2, WAR_TILE_SIZE - 4, WAR_TILE_SIZE - 4);
        continue;
      }

      const distCenter = Math.abs(tx - WAR_WIDTH / 2);
      if (distCenter < 5) {
        ctx.fillStyle = (tx + ty) % 2 === 0 ? '#6e563c' : '#634c35';
      } else if (tx < 7) {
        ctx.fillStyle = (tx + ty) % 2 === 0 ? '#3b4a33' : '#35432e';
      } else if (tx >= WAR_WIDTH - 7) {
        ctx.fillStyle = (tx + ty) % 2 === 0 ? '#2f4642' : '#283d39';
      } else {
        ctx.fillStyle = (tx + ty) % 2 === 0 ? '#335933' : '#2e512e';
      }
      ctx.fillRect(px, py, WAR_TILE_SIZE, WAR_TILE_SIZE);

      // Subtle grass tufts & dirt pebbles
      if ((tx * 13 + ty * 7) % 11 === 0 && distCenter >= 5) {
        ctx.fillStyle = '#4b7a42';
        ctx.fillRect(px + 6, py + 12, 3, 4);
        ctx.fillRect(px + 10, py + 10, 3, 6);
      } else if ((tx * 17 + ty * 5) % 9 === 0 && distCenter < 5) {
        ctx.fillStyle = '#4d3a28';
        ctx.fillRect(px + 12, py + 16, 4, 3);
      }
    }
  }

  // Painted center clash line
  ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
  ctx.fillRect(Math.floor(worldW / 2) - 2, WAR_TILE_SIZE, 4, worldH - WAR_TILE_SIZE * 2);

  // Subtle Red West & Blue East ground territory wash
  const redGrad = ctx.createLinearGradient(0, 0, 9 * WAR_TILE_SIZE, 0);
  redGrad.addColorStop(0, 'rgba(220, 38, 38, 0.22)');
  redGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
  ctx.fillStyle = redGrad;
  ctx.fillRect(WAR_TILE_SIZE, WAR_TILE_SIZE, 8 * WAR_TILE_SIZE, worldH - WAR_TILE_SIZE * 2);

  const blueGrad = ctx.createLinearGradient(worldW, 0, worldW - 9 * WAR_TILE_SIZE, 0);
  blueGrad.addColorStop(0, 'rgba(37, 99, 235, 0.22)');
  blueGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');
  ctx.fillStyle = blueGrad;
  ctx.fillRect(worldW - 9 * WAR_TILE_SIZE, WAR_TILE_SIZE, 8 * WAR_TILE_SIZE, worldH - WAR_TILE_SIZE * 2);

  // Waving tribe war banners at both camps
  const drawBanner = (bx: number, by: number, color: string, trim: string) => {
    const wave = Math.sin(elapsed * 5 + bx * 0.02) * 3;
    ctx.fillStyle = '#1e1b18';
    ctx.fillRect(bx - 2, by - 46, 4, 48);
    ctx.fillStyle = trim;
    ctx.fillRect(bx - 3, by - 49, 6, 4);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(bx + 2, by - 44);
    ctx.lineTo(bx + 26, by - 38 + wave);
    ctx.lineTo(bx + 22, by - 26 + wave * 0.6);
    ctx.lineTo(bx + 2, by - 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = trim;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };
  drawBanner(4 * WAR_TILE_SIZE, 6.5 * WAR_TILE_SIZE, '#dc2626', '#fbbf24');
  drawBanner(4 * WAR_TILE_SIZE, 15.5 * WAR_TILE_SIZE, '#dc2626', '#fbbf24');
  drawBanner(30 * WAR_TILE_SIZE, 6.5 * WAR_TILE_SIZE, '#2563eb', '#67e8f9');
  drawBanner(30 * WAR_TILE_SIZE, 15.5 * WAR_TILE_SIZE, '#2563eb', '#67e8f9');

  // Obstacles (tents, wooden barricades, stone ruins)
  for (const ob of WAR_OBSTACLES) {
    const ox = ob.tx * WAR_TILE_SIZE;
    const oy = ob.ty * WAR_TILE_SIZE;
    const ow = ob.tw * WAR_TILE_SIZE;
    const oh = ob.th * WAR_TILE_SIZE;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fillRect(ox + 4, oy + 6, ow, oh);

    if (ob.kind === 'barricade') {
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(ox + 2, oy + 2, ow - 4, oh - 4);
      ctx.fillStyle = '#78350f';
      for (let py = oy + 4; py < oy + oh - 6; py += 14) {
        ctx.fillRect(ox + 4, py, ow - 8, 8);
      }
      ctx.fillStyle = '#3e271d';
      ctx.fillRect(ox + 2, oy + 2, ow - 4, 3);
      ctx.fillRect(ox + 2, oy + oh - 5, ow - 4, 3);
    } else if (ob.kind === 'ruin') {
      ctx.fillStyle = '#475569';
      ctx.fillRect(ox, oy, ow, oh);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(ox + 2, oy + 2, ow - 4, 10);
      ctx.fillStyle = '#334155';
      ctx.fillRect(ox + ow * 0.45, oy, 3, oh);
    } else {
      const isRedTent = ob.kind === 'tent_red';
      ctx.fillStyle = isRedTent ? '#991b1b' : '#1e3a8a';
      ctx.fillRect(ox, oy, ow, oh);
      ctx.fillStyle = isRedTent ? '#dc2626' : '#2563eb';
      ctx.fillRect(ox + 4, oy + 4, ow - 8, oh - 12);
      ctx.fillStyle = isRedTent ? '#fbbf24' : '#67e8f9';
      ctx.fillRect(ox + ow * 0.42, oy, ow * 0.16, oh - 4);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(ox + ow * 0.36, oy + oh - 22, ow * 0.28, 22);
    }
  }

  // Retreat / Home portal at player's camp
  const portal = getWarExitPortal(playerTribe);
  const pulse = 0.86 + Math.sin(elapsed * 4) * 0.14;
  ctx.save();
  ctx.translate(portal.x, portal.y);
  const pg = ctx.createRadialGradient(0, 0, 4, 0, 0, 28 * pulse);
  pg.addColorStop(0, 'rgba(134, 239, 172, 0.85)');
  pg.addColorStop(1, 'rgba(34, 197, 94, 0)');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(0, 0, 28 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#86efac';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 14 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = 'bold 7px Silkscreen, monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#dcfce7';
  ctx.fillText('HOME [E]', 0, -20);
  ctx.restore();
}

export function renderWarNpc(
  ctx: CanvasRenderingContext2D,
  npc: WarNpc,
  isAlly: boolean,
  elapsed: number,
): void {
  const isRed = npc.tribe === 'red';
  const mainCol = isRed ? '#dc2626' : '#2563eb';
  const darkCol = isRed ? '#7f1d1d' : '#1e3a8a';
  const trimCol = isRed ? '#fbbf24' : '#67e8f9';
  const scale = npc.role === 'captain' ? 1.38 : npc.role === 'brute' ? 1.28 : 1;
  const bob = npc.state === 'ko' ? 0 : Math.sin(npc.walkPhase * 4) * 1.6;

  ctx.save();
  ctx.translate(Math.round(npc.x), Math.round(npc.y));
  if (npc.state === 'ko') {
    ctx.globalAlpha = Math.max(0, npc.koTimer / 0.35);
    ctx.rotate(npc.facing * 0.9);
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 10 * scale, 9 * scale, 4 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle ally ring underfoot so friendlies are always super readable in chaotic fights
  if (isAlly && npc.state !== 'ko') {
    ctx.strokeStyle = isRed ? 'rgba(251, 191, 36, 0.55)' : 'rgba(103, 232, 249, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 10 * scale, 11 * scale, 5 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Body
  ctx.save();
  ctx.scale(npc.facing * scale, scale);
  ctx.translate(0, bob);

  const flash = npc.hitFlashTimer > 0;
  // Legs
  ctx.fillStyle = flash ? '#ffffff' : '#1f2937';
  ctx.fillRect(-5, 3, 4, 6);
  ctx.fillRect(1, 3, 4, 6);
  // Armor torso
  ctx.fillStyle = flash ? '#ffffff' : '#111827';
  ctx.fillRect(-8, -7, 16, 12);
  ctx.fillStyle = flash ? '#ffffff' : mainCol;
  ctx.fillRect(-6, -5, 12, 9);
  ctx.fillStyle = flash ? '#ffffff' : trimCol;
  ctx.fillRect(-6, -1, 12, 2);

  // Head
  ctx.fillStyle = flash ? '#ffffff' : '#f5cfa0';
  ctx.fillRect(-5, -14, 10, 8);
  // Eyes
  if (!flash) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(1, -11, 2, 2);
  }

  // Role headgear
  if (npc.role === 'captain') {
    ctx.fillStyle = flash ? '#ffffff' : darkCol;
    ctx.fillRect(-6, -18, 12, 5);
    // Golden warlord crown!
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-6, -21, 12, 3);
    ctx.fillRect(-6, -24, 3, 3);
    ctx.fillRect(-1, -25, 3, 4);
    ctx.fillRect(3, -24, 3, 3);
  } else if (npc.role === 'brute') {
    ctx.fillStyle = flash ? '#ffffff' : '#334155';
    ctx.fillRect(-7, -17, 14, 5);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-9, -19, 3, 5);
    ctx.fillRect(6, -19, 3, 5);
  } else if (npc.role === 'archer') {
    ctx.fillStyle = flash ? '#ffffff' : darkCol;
    ctx.fillRect(-6, -17, 12, 5);
    ctx.fillRect(-7, -14, 3, 5);
  } else {
    ctx.fillStyle = flash ? '#ffffff' : mainCol;
    ctx.fillRect(-6, -17, 12, 4);
    ctx.fillStyle = trimCol;
    ctx.fillRect(-1, -20, 2, 4);
  }

  // Weapon & shield
  ctx.save();
  ctx.translate(6, -2);
  const swingTilt = npc.swingAnim > 0 ? Math.sin(npc.swingAnim * 20) * 1.1 : 0;
  ctx.rotate((npc.state === 'windup' ? -0.9 : 0.2) + swingTilt);
  if (npc.role === 'archer') {
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(2, 0, 8, -1.2, 1.2);
    ctx.stroke();
  } else {
    ctx.fillStyle = npc.role === 'captain' ? '#fde047' : '#cbd5e1';
    ctx.fillRect(-1, -13, 3, 14);
    ctx.fillStyle = trimCol;
    ctx.fillRect(-3, -1, 7, 2);
  }
  ctx.restore();

  if (npc.role !== 'archer') {
    ctx.fillStyle = darkCol;
    ctx.fillRect(-11, -6, 5, 10);
    ctx.fillStyle = trimCol;
    ctx.fillRect(-10, -4, 3, 6);
  }
  ctx.restore();

  // Compact HP bar overhead
  if (npc.state !== 'ko' && (npc.hp < npc.maxHp || npc.role === 'captain')) {
    const bw = npc.role === 'captain' ? 32 : 22;
    const by = -28 * scale;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-bw / 2 - 1, by - 1, bw + 2, 5);
    ctx.fillStyle = isAlly ? '#22c55e' : '#ef4444';
    const pct = Math.max(0, npc.hp / Math.max(1, npc.maxHp));
    ctx.fillRect(-bw / 2, by, Math.round(bw * pct), 3);
  }

  // Captain crown pulse label
  if (npc.role === 'captain' && npc.state !== 'ko') {
    const glow = 0.75 + Math.sin(elapsed * 5) * 0.25;
    ctx.globalAlpha = glow;
    ctx.font = 'bold 6px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = isRed ? '#fca5a5' : '#93c5fd';
    ctx.fillText('CAPTAIN', 0, -34 * scale);
  }

  ctx.restore();
}
