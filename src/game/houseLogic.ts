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
    description: 'Hop onto the wooden swing for a gentle swaying breeze!',
    functional: true,
    functionalLabel: 'Swing',
    tileW: 2,
    tileH: 1,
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
