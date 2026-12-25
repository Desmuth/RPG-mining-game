import type { OreId, OreInventory } from './types';

export type FurnitureId =
  | 'potted_fern'
  | 'flower_box'
  | 'garden_lantern'
  | 'stone_bench'
  | 'bird_bath'
  | 'koi_fountain'
  | 'statue_duck'
  | 'garden_swing'
  | 'garden_pool'
  | 'cozy_campfire';

export interface FurnitureDef {
  id: FurnitureId;
  name: string;
  description: string;
  functional: boolean;
  functionalLabel?: string;
  tileW: number;
  tileH: number;
  unlockGold: number;
  unlockOres: Partial<Record<OreId, number>>;
  buildGold: number;
  walkable?: boolean;
  primaryColor: string;
  accentColor: string;
}

export interface PlacedFurniture {
  instanceId: string;
  id: FurnitureId;
  tx: number;
  ty: number;
}

// Cozy Cottage interior grid (14x11 tiles at 32px each = 448x352 px)
export const HOUSE_WIDTH = 14;
export const HOUSE_HEIGHT = 11;

export const HOUSE_BED_RECT = { x: 2, y: 2, w: 2, h: 2 };
export const HOUSE_BLUEPRINT_RECT = { x: 10, y: 2, w: 2, h: 2 };
export const HOUSE_TABLE_RECT = { x: 6, y: 5, w: 2, h: 1 };
export const HOUSE_CHAIR_LEFT = { x: 5, y: 5 };
export const HOUSE_CHAIR_RIGHT = { x: 8, y: 5 };
export const HOUSE_EXIT_TILES = [
  { x: 6, y: 10 },
  { x: 7, y: 10 },
];
export const HOUSE_SPAWN_TILE = { x: 6.5, y: 8.6 };

// Outside cottage door world coordinates (matches painted cottage door at cx+108..142, cy+104..160 where cx=160, cy=128)
export const COTTAGE_DOOR_POS = { x: 285, y: 288 };
export const COTTAGE_RETURN_POS = { x: 285, y: 334 };

export const FURNITURE_CATALOG: readonly FurnitureDef[] = [
  {
    id: 'potted_fern',
    name: 'Potted Fern',
    description: 'A lush little terracotta fern for brightening the courtyard edges.',
    functional: false,
    tileW: 1,
    tileH: 1,
    unlockGold: 100,
    unlockOres: { copper: 3 },
    buildGold: 60,
    primaryColor: '#16a34a',
    accentColor: '#b45309',
  },
  {
    id: 'flower_box',
    name: 'Tulip Planter',
    description: 'A cedar flower box overflowing with painted red and gold tulips.',
    functional: false,
    tileW: 2,
    tileH: 1,
    unlockGold: 150,
    unlockOres: { copper: 4, tin: 2 },
    buildGold: 90,
    primaryColor: '#92400e',
    accentColor: '#f43f5e',
  },
  {
    id: 'garden_lantern',
    name: 'Lantern Post',
    description: 'A wrought-iron garden lantern casting a warm golden halo.',
    functional: false,
    tileW: 1,
    tileH: 1,
    unlockGold: 220,
    unlockOres: { iron: 4 },
    buildGold: 140,
    primaryColor: '#334155',
    accentColor: '#facc15',
  },
  {
    id: 'stone_bench',
    name: 'Garden Bench',
    description: 'A carved oak-and-iron bench along the garden path.',
    functional: false,
    tileW: 2,
    tileH: 1,
    unlockGold: 260,
    unlockOres: { iron: 5, zinc: 2 },
    buildGold: 160,
    primaryColor: '#78350f',
    accentColor: '#64748b',
  },
  {
    id: 'bird_bath',
    name: 'Stone Bird Bath',
    description: 'A dainty carved basin brimming with clear spring water.',
    functional: false,
    tileW: 1,
    tileH: 1,
    unlockGold: 320,
    unlockOres: { iron: 4, silver: 4 },
    buildGold: 200,
    primaryColor: '#94a3b8',
    accentColor: '#38bdf8',
  },
  {
    id: 'garden_swing',
    name: 'Oak Garden Swing',
    description: 'Sit down and spam Pump to fly higher — spin really fast for a full 360° loop!',
    functional: true,
    functionalLabel: 'Swing',
    tileW: 3,
    tileH: 2,
    unlockGold: 450,
    unlockOres: { iron: 6, nickel: 4 },
    buildGold: 280,
    walkable: true,
    primaryColor: '#92400e',
    accentColor: '#fde68a',
  },
  {
    id: 'koi_fountain',
    name: 'Mini Fountain',
    description: 'A sparkling stone courtyard fountain with shimmering ripples.',
    functional: false,
    tileW: 2,
    tileH: 2,
    unlockGold: 550,
    unlockOres: { silver: 6, gold: 4 },
    buildGold: 360,
    primaryColor: '#cbd5e1',
    accentColor: '#0ea5e9',
  },
  {
    id: 'cozy_campfire',
    name: 'Starlight Fire Pit',
    description: 'Crackling garden fire pit — interact to roast a cozy marshmallow!',
    functional: true,
    functionalLabel: 'Roast',
    tileW: 2,
    tileH: 2,
    unlockGold: 650,
    unlockOres: { coal: 4, gold: 4, emberite: 3 },
    buildGold: 400,
    primaryColor: '#475569',
    accentColor: '#f97316',
  },
  {
    id: 'garden_pool',
    name: 'Garden Pool',
    description: 'A crystal-blue tiled swimming pool — step in and splash around!',
    functional: true,
    functionalLabel: 'Splash',
    tileW: 3,
    tileH: 2,
    unlockGold: 950,
    unlockOres: { silver: 8, titanium: 4, platinum: 3 },
    buildGold: 600,
    walkable: true,
    primaryColor: '#e2e8f0',
    accentColor: '#06b6d4',
  },
  {
    id: 'statue_duck',
    name: 'Golden Duck Statue',
    description: 'A gloriously smug trophy honoring the dreaded Depth 30 Duck.',
    functional: false,
    tileW: 1,
    tileH: 1,
    unlockGold: 1200,
    unlockOres: { gold: 8, mythril: 3 },
    buildGold: 750,
    primaryColor: '#facc15',
    accentColor: '#f97316',
  },
];

export const FURNITURE_BY_ID: Record<FurnitureId, FurnitureDef> = Object.fromEntries(
  FURNITURE_CATALOG.map((item) => [item.id, item]),
) as Record<FurnitureId, FurnitureDef>;

export const VALID_FURNITURE_IDS = new Set<string>(FURNITURE_CATALOG.map((f) => f.id));

export function getFurnitureDef(id: FurnitureId): FurnitureDef {
  return FURNITURE_BY_ID[id];
}

export function canUnlockBlueprint(
  id: FurnitureId,
  unlockedIds: readonly FurnitureId[],
  gold: number,
  stash: OreInventory,
): { ok: boolean; reason: string | null } {
  if (unlockedIds.includes(id)) {
    return { ok: false, reason: 'Blueprint already unlocked.' };
  }
  const def = FURNITURE_BY_ID[id];
  if (!def) return { ok: false, reason: 'Unknown blueprint.' };
  if (gold < def.unlockGold) {
    return { ok: false, reason: `Need ${def.unlockGold}G to unlock.` };
  }
  for (const [oreId, req] of Object.entries(def.unlockOres) as Array<[OreId, number]>) {
    const have = stash[oreId] ?? 0;
    if (have < req) {
      return { ok: false, reason: `Need ${req} ${oreId.replace(/_/g, ' ')} ore.` };
    }
  }
  return { ok: true, reason: null };
}

export function unlockBlueprint(
  id: FurnitureId,
  unlockedIds: readonly FurnitureId[],
  gold: number,
  stash: OreInventory,
): {
  ok: boolean;
  message: string;
  nextUnlocked: FurnitureId[];
  nextGold: number;
  nextStash: OreInventory;
} {
  const check = canUnlockBlueprint(id, unlockedIds, gold, stash);
  if (!check.ok) {
    return {
      ok: false,
      message: check.reason ?? 'Cannot unlock blueprint.',
      nextUnlocked: [...unlockedIds],
      nextGold: gold,
      nextStash: { ...stash },
    };
  }
  const def = FURNITURE_BY_ID[id];
  const nextStash: OreInventory = { ...stash };
  for (const [oreId, req] of Object.entries(def.unlockOres) as Array<[OreId, number]>) {
    nextStash[oreId] = Math.max(0, (nextStash[oreId] ?? 0) - req);
  }
  return {
    ok: true,
    message: `Unlocked ${def.name} blueprint!`,
    nextUnlocked: [...unlockedIds, id],
    nextGold: gold - def.unlockGold,
    nextStash,
  };
}

export function canBuildFurniture(
  id: FurnitureId,
  unlockedIds: readonly FurnitureId[],
  gold: number,
): { ok: boolean; reason: string | null } {
  const def = FURNITURE_BY_ID[id];
  if (!def) return { ok: false, reason: 'Unknown furniture.' };
  if (!unlockedIds.includes(id)) {
    return { ok: false, reason: 'Unlock this blueprint first!' };
  }
  if (gold < def.buildGold) {
    return { ok: false, reason: `Need ${def.buildGold}G to build.` };
  }
  return { ok: true, reason: null };
}

export function buildFurniture(
  id: FurnitureId,
  unlockedIds: readonly FurnitureId[],
  ownedCounts: Partial<Record<FurnitureId, number>>,
  gold: number,
): {
  ok: boolean;
  message: string;
  nextOwned: Partial<Record<FurnitureId, number>>;
  nextGold: number;
} {
  const check = canBuildFurniture(id, unlockedIds, gold);
  if (!check.ok) {
    return {
      ok: false,
      message: check.reason ?? 'Cannot build item.',
      nextOwned: { ...ownedCounts },
      nextGold: gold,
    };
  }
  const def = FURNITURE_BY_ID[id];
  const nextOwned = { ...ownedCounts };
  nextOwned[id] = (nextOwned[id] ?? 0) + 1;
  return {
    ok: true,
    message: `Built ${def.name}! Ready to place in your garden.`,
    nextOwned,
    nextGold: gold - def.buildGold,
  };
}

export function isFurnitureRectOverlapping(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function canPlaceFurnitureAt(
  id: FurnitureId,
  tx: number,
  ty: number,
  placed: readonly PlacedFurniture[],
  isBaseTileBlocked: (x: number, y: number) => boolean,
): boolean {
  const def = FURNITURE_BY_ID[id];
  if (!def) return false;
  for (let dy = 0; dy < def.tileH; dy++) {
    for (let dx = 0; dx < def.tileW; dx++) {
      const gx = tx + dx;
      const gy = ty + dy;
      if (isBaseTileBlocked(gx, gy)) return false;
      // Keep cottage doorway walkway & cave entrance mouth clear
      if (gx >= 8 && gx <= 9 && gy >= 9 && gy <= 10) return false;
      if (gx >= 26 && gx <= 28 && gy >= 11 && gy <= 13) return false;
    }
  }
  for (const existing of placed) {
    const eDef = FURNITURE_BY_ID[existing.id];
    if (!eDef) continue;
    if (isFurnitureRectOverlapping(tx, ty, def.tileW, def.tileH, existing.tx, existing.ty, eDef.tileW, eDef.tileH)) {
      return false;
    }
  }
  return true;
}

export function findNearestValidFurnitureTile(
  id: FurnitureId,
  originTx: number,
  originTy: number,
  placed: readonly PlacedFurniture[],
  isBaseTileBlocked: (x: number, y: number) => boolean,
  maxRadius = 10,
): { tx: number; ty: number } | null {
  for (let r = 0; r <= maxRadius; r++) {
    let best: { tx: number; ty: number; dist: number } | null = null;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const tx = originTx + dx;
        const ty = originTy + dy;
        if (!canPlaceFurnitureAt(id, tx, ty, placed, isBaseTileBlocked)) continue;
        const dist = dx * dx + dy * dy;
        if (!best || dist < best.dist) {
          best = { tx, ty, dist };
        }
      }
    }
    if (best) return { tx: best.tx, ty: best.ty };
  }
  return null;
}

export function placeFurniture(
  id: FurnitureId,
  tx: number,
  ty: number,
  ownedCounts: Partial<Record<FurnitureId, number>>,
  placed: readonly PlacedFurniture[],
  isBaseTileBlocked: (x: number, y: number) => boolean,
  instanceId: string,
): {
  ok: boolean;
  message: string;
  nextOwned: Partial<Record<FurnitureId, number>>;
  nextPlaced: PlacedFurniture[];
} {
  const def = FURNITURE_BY_ID[id];
  if (!def) {
    return { ok: false, message: 'Unknown furniture.', nextOwned: { ...ownedCounts }, nextPlaced: [...placed] };
  }
  const have = ownedCounts[id] ?? 0;
  if (have <= 0) {
    return { ok: false, message: `Build a ${def.name} first!`, nextOwned: { ...ownedCounts }, nextPlaced: [...placed] };
  }
  if (!canPlaceFurnitureAt(id, tx, ty, placed, isBaseTileBlocked)) {
    return { ok: false, message: 'Cannot place there — pick an open garden spot!', nextOwned: { ...ownedCounts }, nextPlaced: [...placed] };
  }
  const nextOwned = { ...ownedCounts };
  nextOwned[id] = Math.max(0, have - 1);
  return {
    ok: true,
    message: `Placed ${def.name} in your garden!`,
    nextOwned,
    nextPlaced: [...placed, { instanceId, id, tx, ty }],
  };
}

export function removePlacedFurniture(
  placed: readonly PlacedFurniture[],
  ownedCounts: Partial<Record<FurnitureId, number>>,
  instanceId: string,
): {
  ok: boolean;
  removed?: PlacedFurniture;
  nextPlaced: PlacedFurniture[];
  nextOwned: Partial<Record<FurnitureId, number>>;
} {
  const target = placed.find((p) => p.instanceId === instanceId);
  if (!target) {
    return { ok: false, nextPlaced: [...placed], nextOwned: { ...ownedCounts } };
  }
  const nextOwned = { ...ownedCounts };
  nextOwned[target.id] = (nextOwned[target.id] ?? 0) + 1;
  return {
    ok: true,
    removed: target,
    nextPlaced: placed.filter((p) => p.instanceId !== instanceId),
    nextOwned,
  };
}

export function normalizeHouseState(parsed: {
  unlockedBlueprints?: unknown;
  ownedFurniture?: unknown;
  placedFurniture?: unknown;
}): {
  unlockedBlueprints: FurnitureId[];
  ownedFurniture: Partial<Record<FurnitureId, number>>;
  placedFurniture: PlacedFurniture[];
} {
  const unlockedBlueprints: FurnitureId[] = [];
  if (Array.isArray(parsed.unlockedBlueprints)) {
    const seen = new Set<string>();
    for (const raw of parsed.unlockedBlueprints) {
      if (typeof raw === 'string' && VALID_FURNITURE_IDS.has(raw) && !seen.has(raw)) {
        seen.add(raw);
        unlockedBlueprints.push(raw as FurnitureId);
      }
    }
  }

  const ownedFurniture: Partial<Record<FurnitureId, number>> = {};
  if (parsed.ownedFurniture && typeof parsed.ownedFurniture === 'object') {
    for (const [key, val] of Object.entries(parsed.ownedFurniture as Record<string, unknown>)) {
      if (VALID_FURNITURE_IDS.has(key) && typeof val === 'number' && Number.isFinite(val) && val > 0) {
        ownedFurniture[key as FurnitureId] = Math.floor(val);
      }
    }
  }

  const placedFurniture: PlacedFurniture[] = [];
  if (Array.isArray(parsed.placedFurniture)) {
    for (const raw of parsed.placedFurniture) {
      if (
        raw &&
        typeof raw === 'object' &&
        typeof (raw as PlacedFurniture).instanceId === 'string' &&
        typeof (raw as PlacedFurniture).id === 'string' &&
        VALID_FURNITURE_IDS.has((raw as PlacedFurniture).id) &&
        typeof (raw as PlacedFurniture).tx === 'number' &&
        typeof (raw as PlacedFurniture).ty === 'number'
      ) {
        placedFurniture.push({
          instanceId: (raw as PlacedFurniture).instanceId,
          id: (raw as PlacedFurniture).id,
          tx: Math.round((raw as PlacedFurniture).tx),
          ty: Math.round((raw as PlacedFurniture).ty),
        });
      }
    }
  }

  return { unlockedBlueprints, ownedFurniture, placedFurniture };
}

// ---------------------------------------------------------------------------
// Pool Water Bounds (inner recessed water inside the 3x2 stone deck border)
// ---------------------------------------------------------------------------
export const POOL_BORDER_PX = 8;

export function getPoolWaterRect(
  tx: number,
  ty: number,
  tileSize = 32,
): { x: number; y: number; w: number; h: number } {
  const def = FURNITURE_BY_ID.garden_pool;
  return {
    x: tx * tileSize + POOL_BORDER_PX,
    y: ty * tileSize + POOL_BORDER_PX,
    w: def.tileW * tileSize - POOL_BORDER_PX * 2,
    h: def.tileH * tileSize - POOL_BORDER_PX * 2,
  };
}

export function getPoolContainingPoint(
  px: number,
  py: number,
  placed: readonly PlacedFurniture[],
  tileSize = 32,
): { instanceId: string; rect: { x: number; y: number; w: number; h: number } } | null {
  for (const pf of placed) {
    if (pf.id !== 'garden_pool') continue;
    const rect = getPoolWaterRect(pf.tx, pf.ty, tileSize);
    if (px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h) {
      return { instanceId: pf.instanceId, rect };
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Garden Swing Pendulum Physics (supports full 360-degree overhead loops!)
// ---------------------------------------------------------------------------
export interface SwingState {
  instanceId: string;
  /** Unwrapped angle in radians (0 = resting straight down, ±PI = straight upside down) */
  angle: number;
  /** Angular velocity in radians/sec */
  omega: number;
  /** Completed full 360° loops over the top bar */
  fullLoops: number;
  /** Highest absolute angle bucket crossed for loop counting */
  lastLoopIndex: number;
  /** Peak |angle| reached during this session (0..PI+) */
  peakAngle: number;
}

export const SWING_GRAVITY = 11.5;
export const SWING_DAMPING = 0.62;
export const SWING_MAX_OMEGA = 11.5;
export const SWING_PUMP_IMPULSE = 2.85;

export function createSwingState(instanceId: string): SwingState {
  return {
    instanceId,
    angle: 0.14,
    omega: 1.6,
    fullLoops: 0,
    lastLoopIndex: 0,
    peakAngle: 0.14,
  };
}

export function pumpSwing(state: SwingState): SwingState {
  // Always push in the direction of motion (or forward if nearly paused)
  const dir = state.omega >= -0.25 && state.angle >= -Math.PI ? (state.omega >= 0 ? 1 : -1) : state.omega >= 0 ? 1 : -1;
  const speedBoost = Math.abs(state.angle) < 0.7 ? 1.15 : 1.0;
  const nextOmega = Math.max(
    -SWING_MAX_OMEGA,
    Math.min(SWING_MAX_OMEGA, state.omega + dir * SWING_PUMP_IMPULSE * speedBoost),
  );
  return { ...state, omega: nextOmega };
}

export function stepSwingPhysics(
  state: SwingState,
  dt: number,
): { next: SwingState; completedLoop: boolean } {
  const clampedDt = Math.min(0.05, Math.max(0, dt));
  const alpha = -SWING_GRAVITY * Math.sin(state.angle) - SWING_DAMPING * state.omega;
  let omega = state.omega + alpha * clampedDt;
  omega = Math.max(-SWING_MAX_OMEGA, Math.min(SWING_MAX_OMEGA, omega));
  const angle = state.angle + omega * clampedDt;

  // Count a full loop every time the rider crosses straight upside down (odd multiples of PI)
  const prevTop = Math.floor((state.angle + Math.PI) / (Math.PI * 2));
  const nextTop = Math.floor((angle + Math.PI) / (Math.PI * 2));
  const completedLoop = nextTop !== prevTop;
  const fullLoops = state.fullLoops + (completedLoop ? Math.abs(nextTop - prevTop) : 0);

  return {
    next: {
      ...state,
      angle,
      omega,
      fullLoops,
      lastLoopIndex: nextTop,
      peakAngle: Math.max(state.peakAngle, Math.abs(angle)),
    },
    completedLoop,
  };
}

// ---------------------------------------------------------------------------
// 5-Second Marshmallow Roasting Minigame Pure Logic
// ---------------------------------------------------------------------------
export const MARSHMALLOW_ROAST_DURATION = 5.0;

export type MarshmallowTierId =
  | 'ice_cold'
  | 'cold'
  | 'lukewarm'
  | 'warm'
  | 'hot'
  | 'golden'
  | 'golden_brown'
  | 'brown'
  | 'burnt';

export interface MarshmallowTier {
  id: MarshmallowTierId;
  label: string;
  minRoast: number;
  color: string;
  badgeColor: string;
  perfect?: boolean;
  blurb: string;
}

export const MARSHMALLOW_TIERS: readonly MarshmallowTier[] = [
  { id: 'ice_cold', label: 'Ice Cold', minRoast: 0.0, color: '#dbeafe', badgeColor: '#60a5fa', blurb: 'Still chilly straight from the bag!' },
  { id: 'cold', label: 'Cold', minRoast: 0.06, color: '#f1f5f9', badgeColor: '#94a3b8', blurb: 'Barely felt the warmth of the embers.' },
  { id: 'lukewarm', label: 'Lukewarm', minRoast: 0.18, color: '#fefce8', badgeColor: '#cbd5e1', blurb: 'Softly warming up — get closer next time!' },
  { id: 'warm', label: 'Warm', minRoast: 0.32, color: '#fef08a', badgeColor: '#fde047', blurb: 'Getting cozy and squishy!' },
  { id: 'hot', label: 'Hot', minRoast: 0.46, color: '#fde047', badgeColor: '#facc15', blurb: 'Steam rising — almost golden!' },
  { id: 'golden', label: 'Golden', minRoast: 0.58, color: '#f59e0b', badgeColor: '#fbbf24', blurb: 'Ooh, crisp golden glow!' },
  { id: 'golden_brown', label: 'Golden Brown', minRoast: 0.70, color: '#b45309', badgeColor: '#f59e0b', perfect: true, blurb: 'PERFECT! Gooey inside, toasted perfection!' },
  { id: 'brown', label: 'Brown', minRoast: 0.82, color: '#5c2d16', badgeColor: '#c2410c', blurb: 'A touch over-toasted, still tasty!' },
  { id: 'burnt', label: 'Burnt', minRoast: 0.93, color: '#1c1917', badgeColor: '#ef4444', blurb: 'Oops! Charred to a smoky crisp!' },
];

/**
 * Heat rate per second based on normalized distance from the flame (0 = right in flames, 1 = far away).
 * - Right in the flame (d=0): ~0.58/s (burns fast in ~1.7s!)
 * - Mid-sweet spot (d=0.5): ~0.16/s (reaches Golden Brown ~0.76 in ~4.8s!)
 * - Far away (d=1.0): ~0.006/s (stays Ice Cold after 5s!)
 */
export function getMarshmallowHeatRate(distance: number): number {
  const d = Math.max(0, Math.min(1, distance));
  return 0.006 + Math.pow(1 - d, 2.2) * 0.58;
}

export function getMarshmallowDoneness(roast: number): MarshmallowTier {
  const r = Math.max(0, Math.min(1, roast));
  let chosen = MARSHMALLOW_TIERS[0];
  for (const tier of MARSHMALLOW_TIERS) {
    if (r >= tier.minRoast) {
      chosen = tier;
    }
  }
  return chosen;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function getMarshmallowColor(roast: number): string {
  const r = Math.max(0, Math.min(1, roast));
  let low = MARSHMALLOW_TIERS[0];
  let high = MARSHMALLOW_TIERS[MARSHMALLOW_TIERS.length - 1];
  for (let i = 0; i < MARSHMALLOW_TIERS.length - 1; i++) {
    if (r >= MARSHMALLOW_TIERS[i].minRoast && r <= MARSHMALLOW_TIERS[i + 1].minRoast) {
      low = MARSHMALLOW_TIERS[i];
      high = MARSHMALLOW_TIERS[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, high.minRoast - low.minRoast);
  const t = Math.max(0, Math.min(1, (r - low.minRoast) / span));
  const [r1, g1, b1] = hexToRgb(low.color);
  const [r2, g2, b2] = hexToRgb(high.color);
  const rr = Math.round(r1 + (r2 - r1) * t);
  const gg = Math.round(g1 + (g2 - g1) * t);
  const bb = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${rr}, ${gg}, ${bb})`;
}

