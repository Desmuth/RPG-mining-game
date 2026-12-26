import { BOSS_SCHEDULE } from './data';
import type { EnemyKind, ForgedGearItem, OreId, OreInventory } from './types';

export type FurnitureZone = 'surface' | 'house';
export type FurnitureScope = 'both' | 'garden' | 'house';
export type FurnitureRotation = 0 | 1 | 2 | 3;
export type StationKind = 'anvil' | 'furnace' | 'raceAltar';

export interface StationPositions {
  anvil: { tx: number; ty: number };
  furnace: { tx: number; ty: number };
  raceAltar: { tx: number; ty: number };
}

export const DEFAULT_STATION_POSITIONS: StationPositions = {
  anvil: { tx: 10, ty: 12 },
  furnace: { tx: 8, ty: 11 },
  raceAltar: { tx: 4, ty: 11 },
};

export type FurnitureId =
  | 'potted_fern'
  | 'flower_box'
  | 'garden_lantern'
  | 'stone_bench'
  | 'bird_bath'
  | 'koi_fountain'
  | 'garden_swing'
  | 'garden_pool'
  | 'cozy_campfire'
  | 'woven_carpet'
  | 'oak_wardrobe'
  | 'dining_table'
  | 'cozy_armchair'
  | 'bookshelf'
  | 'gear_pedestal'
  | 'statue_mole_king'
  | 'statue_lawnmower'
  | 'statue_toaster'
  | 'statue_disco_skeleton'
  | 'statue_knit_mech'
  | 'statue_duck'
  | 'statue_nebula_warden'
  | 'statue_solar_colossus'
  | 'statue_void_leviathan'
  | 'statue_pulsar_architect';

export interface BossStatueBonus {
  damagePct?: number;
  gemDamagePct?: number;
  defensePct?: number;
  cooldownPct?: number;
  speedPct?: number;
  hpPct?: number;
  luckPct?: number;
}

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
  scope?: FurnitureScope;
  maxOwned?: number;
  requiresBossKind?: EnemyKind;
  bossLabel?: string;
  statueBonus?: BossStatueBonus;
  statueBonusLabel?: string;
  primaryColor: string;
  accentColor: string;
}

export interface PlacedFurniture {
  instanceId: string;
  id: FurnitureId;
  tx: number;
  ty: number;
  zone?: FurnitureZone;
  rotation?: FurnitureRotation;
  displayGear?: ForgedGearItem;
}

// Expanded Cozy Cottage interior grid (18x14 tiles at 32px each = 576x448 px)
export const HOUSE_WIDTH = 18;
export const HOUSE_HEIGHT = 14;

export const HOUSE_BED_RECT = { x: 2, y: 2, w: 2, h: 2 };
export const HOUSE_BLUEPRINT_RECT = { x: 14, y: 2, w: 2, h: 2 };
export const HOUSE_TABLE_RECT = { x: 8, y: 6, w: 2, h: 1 };
export const HOUSE_CHAIR_LEFT = { x: 7, y: 6 };
export const HOUSE_CHAIR_RIGHT = { x: 10, y: 6 };
export const HOUSE_EXIT_TILES = [
  { x: 8, y: 13 },
  { x: 9, y: 13 },
];
export const HOUSE_SPAWN_TILE = { x: 9, y: 11.4 };

// Outside cottage door world coordinates (matches painted cottage door at cx+108..142, cy+104..160 where cx=160, cy=128)
export const COTTAGE_DOOR_POS = { x: 285, y: 288 };
export const COTTAGE_RETURN_POS = { x: 285, y: 334 };

export const FURNITURE_CATALOG: readonly FurnitureDef[] = [
  // ---- Garden & Indoor Decor ----
  {
    id: 'potted_fern',
    name: 'Potted Fern',
    description: 'A lush little terracotta fern for brightening rooms or garden paths.',
    functional: false,
    scope: 'both',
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
    scope: 'both',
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
    description: 'A wrought-iron lantern casting a warm golden halo.',
    functional: false,
    scope: 'both',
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
    description: 'A carved oak-and-iron bench — sit down and enjoy the view!',
    functional: true,
    functionalLabel: 'Sit',
    scope: 'both',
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
    scope: 'garden',
    tileW: 1,
    tileH: 1,
    unlockGold: 320,
    unlockOres: { iron: 4, silver: 4 },
    buildGold: 200,
    primaryColor: '#94a3b8',
    accentColor: '#38bdf8',
  },
  // ---- Cozy Cottage Furniture ----
  {
    id: 'woven_carpet',
    name: 'Woven Carpet',
    description: 'A plush crimson-and-gold woven rug you can walk across.',
    functional: false,
    walkable: true,
    scope: 'both',
    tileW: 3,
    tileH: 2,
    unlockGold: 140,
    unlockOres: { copper: 4 },
    buildGold: 80,
    primaryColor: '#991b1b',
    accentColor: '#fbbf24',
  },
  {
    id: 'cozy_armchair',
    name: 'Cozy Armchair',
    description: 'A cushioned reading chair — sit down and take a breather!',
    functional: true,
    functionalLabel: 'Sit',
    scope: 'both',
    tileW: 1,
    tileH: 1,
    unlockGold: 200,
    unlockOres: { copper: 5, tin: 3 },
    buildGold: 120,
    primaryColor: '#7f1d1d',
    accentColor: '#fde68a',
  },
  {
    id: 'dining_table',
    name: 'Oak Side Table',
    description: 'A polished oak table topped with a candle and porcelain cup.',
    functional: false,
    scope: 'both',
    tileW: 2,
    tileH: 1,
    unlockGold: 210,
    unlockOres: { iron: 4, tin: 3 },
    buildGold: 130,
    primaryColor: '#7c4d2b',
    accentColor: '#f8fafc',
  },
  {
    id: 'oak_wardrobe',
    name: 'Oak Wardrobe',
    description: 'A tall brass-handled wardrobe for your cottage bedroom.',
    functional: false,
    scope: 'both',
    tileW: 2,
    tileH: 1,
    unlockGold: 280,
    unlockOres: { iron: 6, silver: 2 },
    buildGold: 170,
    primaryColor: '#5c3a21',
    accentColor: '#eab308',
  },
  {
    id: 'bookshelf',
    name: 'Smithing Bookshelf',
    description: 'Shelves packed with colorful forging manuals and star charts.',
    functional: false,
    scope: 'both',
    tileW: 2,
    tileH: 1,
    unlockGold: 300,
    unlockOres: { iron: 5, silver: 3 },
    buildGold: 180,
    primaryColor: '#4e311d',
    accentColor: '#38bdf8',
  },
  {
    id: 'gear_pedestal',
    name: 'Display Pedestal',
    description: 'Showcase any weapon, pickaxe, or armor with its full cosmic/celestial aura!',
    functional: true,
    functionalLabel: 'Display',
    scope: 'both',
    tileW: 1,
    tileH: 1,
    unlockGold: 350,
    unlockOres: { iron: 6, silver: 4 },
    buildGold: 220,
    primaryColor: '#475569',
    accentColor: '#c084fc',
  },
  // ---- Signature Interactive Garden Pieces ----
  {
    id: 'garden_swing',
    name: 'Oak Garden Swing',
    description: 'Sit down and spam Pump to fly higher — spin really fast for a full 360° loop!',
    functional: true,
    functionalLabel: 'Swing',
    scope: 'garden',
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
    scope: 'garden',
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
    description: 'Crackling fire pit — roast marshmallows solo or with friends!',
    functional: true,
    functionalLabel: 'Roast',
    scope: 'garden',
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
    description: 'Crystal-blue tiled pool — place adjacent pools to merge them into one big pool!',
    functional: true,
    functionalLabel: 'Splash',
    scope: 'garden',
    tileW: 3,
    tileH: 2,
    unlockGold: 950,
    unlockOres: { silver: 8, titanium: 4, platinum: 3 },
    buildGold: 600,
    walkable: true,
    primaryColor: '#e2e8f0',
    accentColor: '#06b6d4',
  },
  // ---- Boss Trophy Statues (Max 1 each, unlocked after defeating that boss, give stat boosts!) ----
  {
    id: 'statue_mole_king',
    name: 'Mole King Statue',
    description: 'Trophy of the Depth 5 Mole King. Boosts Damage (+4%). Max 1.',
    functional: false,
    scope: 'both',
    maxOwned: 1,
    requiresBossKind: 'mole_king',
    bossLabel: 'Depth 5 · Mole King',
    statueBonus: { damagePct: 0.04 },
    statueBonusLabel: '+4% DMG',
    tileW: 1,
    tileH: 1,
    unlockGold: 250,
    unlockOres: { copper: 6, iron: 4 },
    buildGold: 150,
    primaryColor: '#78350f',
    accentColor: '#facc15',
  },
  {
    id: 'statue_lawnmower',
    name: 'Lawnmower Statue',
    description: 'Trophy of the Depth 10 Haywire Lawnmower. Boosts Speed (+4%). Max 1.',
    functional: false,
    scope: 'both',
    maxOwned: 1,
    requiresBossKind: 'haywire_lawnmower',
    bossLabel: 'Depth 10 · Lawnmower',
    statueBonus: { speedPct: 0.04 },
    statueBonusLabel: '+4% SPD',
    tileW: 1,
    tileH: 1,
    unlockGold: 380,
    unlockOres: { iron: 8, nickel: 4 },
    buildGold: 220,
    primaryColor: '#dc2626',
    accentColor: '#e2e8f0',
  },
  {
    id: 'statue_toaster',
    name: 'Toaster Overlord Statue',
    description: 'Trophy of the Depth 15 Toaster Overlord. Boosts Defense (+4%). Max 1.',
    functional: false,
    scope: 'both',
    maxOwned: 1,
    requiresBossKind: 'toaster_overlord',
    bossLabel: 'Depth 15 · Toaster',
    statueBonus: { defensePct: 0.04 },
    statueBonusLabel: '+4% DEF',
    tileW: 1,
    tileH: 1,
    unlockGold: 520,
    unlockOres: { silver: 6, zinc: 6 },
    buildGold: 300,
    primaryColor: '#94a3b8',
    accentColor: '#f97316',
  },
  {
    id: 'statue_disco_skeleton',
    name: 'Disco Skeleton Statue',
    description: 'Trophy of the Depth 20 Disco Skeleton. Cuts Cooldowns (-5%). Max 1.',
    functional: false,
    scope: 'both',
    maxOwned: 1,
    requiresBossKind: 'disco_skeleton',
    bossLabel: 'Depth 20 · Disco Skel',
    statueBonus: { cooldownPct: 0.05 },
    statueBonusLabel: '-5% CD',
    tileW: 1,
    tileH: 1,
    unlockGold: 700,
    unlockOres: { gold: 6, silver: 6 },
    buildGold: 400,
    primaryColor: '#a855f7',
    accentColor: '#f8fafc',
  },
  {
    id: 'statue_knit_mech',
    name: 'Knit Mech Statue',
    description: 'Trophy of the Depth 25 Knit Mech. Boosts Max HP (+8%). Max 1.',
    functional: false,
    scope: 'both',
    maxOwned: 1,
    requiresBossKind: 'knit_mech',
    bossLabel: 'Depth 25 · Knit Mech',
    statueBonus: { hpPct: 0.08 },
    statueBonusLabel: '+8% HP',
    tileW: 1,
    tileH: 1,
    unlockGold: 900,
    unlockOres: { titanium: 6, gold: 6 },
    buildGold: 520,
    primaryColor: '#be123c',
    accentColor: '#fde68a',
  },
  {
    id: 'statue_duck',
    name: 'Golden Duck Statue',
    description: 'Trophy of the Depth 30 Cosmic Duck. Boosts Damage (+6%) & Luck (+5%). Max 1.',
    functional: false,
    scope: 'both',
    maxOwned: 1,
    requiresBossKind: 'cosmic_duck',
    bossLabel: 'Depth 30 · Cosmic Duck',
    statueBonus: { damagePct: 0.06, luckPct: 0.05 },
    statueBonusLabel: '+6% DMG · +5% LUCK',
    tileW: 1,
    tileH: 1,
    unlockGold: 1200,
    unlockOres: { gold: 8, mythril: 3 },
    buildGold: 750,
    primaryColor: '#facc15',
    accentColor: '#f97316',
  },
  {
    id: 'statue_nebula_warden',
    name: 'Nebula Warden Statue',
    description: 'Trophy of the Space Nebula Warden. Boosts Gem Damage (+6%). Max 1.',
    functional: false,
    scope: 'both',
    maxOwned: 1,
    requiresBossKind: 'nebula_warden',
    bossLabel: 'Space · Nebula Warden',
    statueBonus: { gemDamagePct: 0.06 },
    statueBonusLabel: '+6% GEM DMG',
    tileW: 1,
    tileH: 1,
    unlockGold: 1400,
    unlockOres: { starcore: 4, lunar_silver: 4 },
    buildGold: 850,
    primaryColor: '#6366f1',
    accentColor: '#67e8f9',
  },
  {
    id: 'statue_solar_colossus',
    name: 'Solar Colossus Statue',
    description: 'Trophy of the Space Solar Colossus. Boosts Damage (+6%). Max 1.',
    functional: false,
    scope: 'both',
    maxOwned: 1,
    requiresBossKind: 'solar_colossus',
    bossLabel: 'Space · Solar Colossus',
    statueBonus: { damagePct: 0.06 },
    statueBonusLabel: '+6% DMG',
    tileW: 1,
    tileH: 1,
    unlockGold: 1600,
    unlockOres: { solar_gold: 4, celestium: 4 },
    buildGold: 950,
    primaryColor: '#f59e0b',
    accentColor: '#fef08a',
  },
  {
    id: 'statue_void_leviathan',
    name: 'Void Leviathan Statue',
    description: 'Trophy of the Space Void Leviathan. Boosts Defense (+5%) & Speed (+4%). Max 1.',
    functional: false,
    scope: 'both',
    maxOwned: 1,
    requiresBossKind: 'void_leviathan',
    bossLabel: 'Space · Void Leviathan',
    statueBonus: { defensePct: 0.05, speedPct: 0.04 },
    statueBonusLabel: '+5% DEF · +4% SPD',
    tileW: 1,
    tileH: 1,
    unlockGold: 1800,
    unlockOres: { voidium: 4, quasarite: 4 },
    buildGold: 1050,
    primaryColor: '#312e81',
    accentColor: '#e879f9',
  },
  {
    id: 'statue_pulsar_architect',
    name: 'Pulsar Architect Statue',
    description: 'Trophy of the Space Pulsar Architect. Cuts Cooldowns (-6%) & +5% Luck. Max 1.',
    functional: false,
    scope: 'both',
    maxOwned: 1,
    requiresBossKind: 'pulsar_architect',
    bossLabel: 'Space · Pulsar Architect',
    statueBonus: { cooldownPct: 0.06, luckPct: 0.05 },
    statueBonusLabel: '-6% CD · +5% LUCK',
    tileW: 1,
    tileH: 1,
    unlockGold: 2000,
    unlockOres: { eternium: 4, celestium: 6 },
    buildGold: 1200,
    primaryColor: '#0891b2',
    accentColor: '#fef08a',
  },
];

export const FURNITURE_BY_ID: Record<FurnitureId, FurnitureDef> = Object.fromEntries(
  FURNITURE_CATALOG.map((item) => [item.id, item]),
) as Record<FurnitureId, FurnitureDef>;

export const VALID_FURNITURE_IDS = new Set<string>(FURNITURE_CATALOG.map((f) => f.id));

export function getFurnitureDef(id: FurnitureId): FurnitureDef {
  return FURNITURE_BY_ID[id];
}

export function getEffectiveFurnitureSize(
  id: FurnitureId,
  rotation: FurnitureRotation = 0,
): { tileW: number; tileH: number } {
  const def = FURNITURE_BY_ID[id];
  if (!def) return { tileW: 1, tileH: 1 };
  return rotation % 2 === 1
    ? { tileW: def.tileH, tileH: def.tileW }
    : { tileW: def.tileW, tileH: def.tileH };
}

export function isFurnitureAllowedInZone(id: FurnitureId, zone: FurnitureZone): boolean {
  const def = FURNITURE_BY_ID[id];
  if (!def) return false;
  const scope = def.scope ?? 'both';
  if (scope === 'both') return true;
  if (scope === 'garden') return zone === 'surface';
  return zone === 'house';
}

export function getBossKindsFromDepths(defeatedBossDepths: readonly number[]): EnemyKind[] {
  const out = new Set<EnemyKind>();
  for (const d of defeatedBossDepths) {
    const kind = BOSS_SCHEDULE[d];
    if (kind) out.add(kind);
    if (d >= 30) out.add('cosmic_duck');
  }
  return Array.from(out);
}

export function isBossStatueUnlocked(
  id: FurnitureId,
  defeatedBossKinds: readonly string[],
): boolean {
  const def = FURNITURE_BY_ID[id];
  if (!def?.requiresBossKind) return true;
  return defeatedBossKinds.includes(def.requiresBossKind);
}

export function countTotalFurnitureOwnedAndPlaced(
  id: FurnitureId,
  ownedCounts: Partial<Record<FurnitureId, number>>,
  placed: readonly PlacedFurniture[],
): number {
  const owned = ownedCounts[id] ?? 0;
  const placedCount = placed.filter((p) => p.id === id).length;
  return owned + placedCount;
}

export function computeBossStatueBonuses(placed: readonly PlacedFurniture[]): {
  damagePct: number;
  gemDamagePct: number;
  defensePct: number;
  cooldownPct: number;
  speedPct: number;
  hpPct: number;
  luckPct: number;
} {
  const totals = {
    damagePct: 0,
    gemDamagePct: 0,
    defensePct: 0,
    cooldownPct: 0,
    speedPct: 0,
    hpPct: 0,
    luckPct: 0,
  };
  const seen = new Set<FurnitureId>();
  for (const pf of placed) {
    if (seen.has(pf.id)) continue;
    const bonus = FURNITURE_BY_ID[pf.id]?.statueBonus;
    if (!bonus) continue;
    seen.add(pf.id);
    totals.damagePct += bonus.damagePct ?? 0;
    totals.gemDamagePct += bonus.gemDamagePct ?? 0;
    totals.defensePct += bonus.defensePct ?? 0;
    totals.cooldownPct += bonus.cooldownPct ?? 0;
    totals.speedPct += bonus.speedPct ?? 0;
    totals.hpPct += bonus.hpPct ?? 0;
    totals.luckPct += bonus.luckPct ?? 0;
  }
  return totals;
}

export function canUnlockBlueprint(
  id: FurnitureId,
  unlockedIds: readonly FurnitureId[],
  gold: number,
  stash: OreInventory,
  defeatedBossKinds?: readonly string[],
): { ok: boolean; reason: string | null } {
  if (unlockedIds.includes(id)) {
    return { ok: false, reason: 'Blueprint already unlocked.' };
  }
  const def = FURNITURE_BY_ID[id];
  if (!def) return { ok: false, reason: 'Unknown blueprint.' };
  if (def.requiresBossKind && defeatedBossKinds && !defeatedBossKinds.includes(def.requiresBossKind)) {
    return { ok: false, reason: `Defeat ${def.bossLabel ?? def.requiresBossKind} first!` };
  }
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
  defeatedBossKinds?: readonly string[],
): {
  ok: boolean;
  message: string;
  nextUnlocked: FurnitureId[];
  nextGold: number;
  nextStash: OreInventory;
} {
  const check = canUnlockBlueprint(id, unlockedIds, gold, stash, defeatedBossKinds);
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
  ownedCounts?: Partial<Record<FurnitureId, number>>,
  placed?: readonly PlacedFurniture[],
): { ok: boolean; reason: string | null } {
  const def = FURNITURE_BY_ID[id];
  if (!def) return { ok: false, reason: 'Unknown furniture.' };
  if (!unlockedIds.includes(id)) {
    return { ok: false, reason: 'Unlock this blueprint first!' };
  }
  if (def.maxOwned && ownedCounts && placed) {
    const total = countTotalFurnitureOwnedAndPlaced(id, ownedCounts, placed);
    if (total >= def.maxOwned) {
      return { ok: false, reason: `Limit reached: only ${def.maxOwned} ${def.name} allowed.` };
    }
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
  placed: readonly PlacedFurniture[] = [],
): {
  ok: boolean;
  message: string;
  nextOwned: Partial<Record<FurnitureId, number>>;
  nextGold: number;
} {
  const check = canBuildFurniture(id, unlockedIds, gold, ownedCounts, placed);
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
    message: `Built ${def.name}! Ready to place.`,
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
  options?: {
    zone?: FurnitureZone;
    rotation?: FurnitureRotation;
    ignoreInstanceId?: string;
  },
): boolean {
  const def = FURNITURE_BY_ID[id];
  if (!def) return false;
  const zone: FurnitureZone = options?.zone ?? 'surface';
  if (!isFurnitureAllowedInZone(id, zone)) return false;
  const rotation: FurnitureRotation = options?.rotation ?? 0;
  const { tileW, tileH } = getEffectiveFurnitureSize(id, rotation);

  for (let dy = 0; dy < tileH; dy++) {
    for (let dx = 0; dx < tileW; dx++) {
      const gx = tx + dx;
      const gy = ty + dy;
      if (isBaseTileBlocked(gx, gy)) return false;
      if (zone === 'surface') {
        // Keep cottage doorway walkway & cave entrance mouth clear
        if (gx >= 8 && gx <= 9 && gy >= 9 && gy <= 10) return false;
        if (gx >= 26 && gx <= 28 && gy >= 11 && gy <= 13) return false;
      } else {
        // Keep cottage exit tiles clear
        if (HOUSE_EXIT_TILES.some((e) => e.x === gx && e.y === gy)) return false;
      }
    }
  }
  for (const existing of placed) {
    if (options?.ignoreInstanceId && existing.instanceId === options.ignoreInstanceId) continue;
    const eZone: FurnitureZone = existing.zone ?? 'surface';
    if (eZone !== zone) continue;
    const eDef = FURNITURE_BY_ID[existing.id];
    if (!eDef) continue;
    // Allow placing solid furniture on top of a walkable carpet!
    if (eDef.walkable && !def.walkable && eDef.id === 'woven_carpet') continue;
    if (def.walkable && !eDef.walkable && def.id === 'woven_carpet') continue;
    const eSize = getEffectiveFurnitureSize(existing.id, existing.rotation ?? 0);
    if (isFurnitureRectOverlapping(tx, ty, tileW, tileH, existing.tx, existing.ty, eSize.tileW, eSize.tileH)) {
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
  options?: { zone?: FurnitureZone; rotation?: FurnitureRotation; ignoreInstanceId?: string },
): { tx: number; ty: number } | null {
  for (let r = 0; r <= maxRadius; r++) {
    let best: { tx: number; ty: number; dist: number } | null = null;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const tx = originTx + dx;
        const ty = originTy + dy;
        if (!canPlaceFurnitureAt(id, tx, ty, placed, isBaseTileBlocked, options)) continue;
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
  options?: { zone?: FurnitureZone; rotation?: FurnitureRotation },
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
  const zone: FurnitureZone = options?.zone ?? 'surface';
  const rotation: FurnitureRotation = options?.rotation ?? 0;
  const have = ownedCounts[id] ?? 0;
  if (have <= 0) {
    return { ok: false, message: `Build a ${def.name} first!`, nextOwned: { ...ownedCounts }, nextPlaced: [...placed] };
  }
  if (!isFurnitureAllowedInZone(id, zone)) {
    return { ok: false, message: `${def.name} can only be placed outdoors in your garden!`, nextOwned: { ...ownedCounts }, nextPlaced: [...placed] };
  }
  if (!canPlaceFurnitureAt(id, tx, ty, placed, isBaseTileBlocked, { zone, rotation })) {
    return { ok: false, message: 'Cannot place there — pick an open spot!', nextOwned: { ...ownedCounts }, nextPlaced: [...placed] };
  }
  const nextOwned = { ...ownedCounts };
  nextOwned[id] = Math.max(0, have - 1);
  return {
    ok: true,
    message: `Placed ${def.name}!`,
    nextOwned,
    nextPlaced: [...placed, { instanceId, id, tx, ty, zone, rotation }],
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
  stationPositions?: unknown;
  defeatedBossKinds?: unknown;
}): {
  unlockedBlueprints: FurnitureId[];
  ownedFurniture: Partial<Record<FurnitureId, number>>;
  placedFurniture: PlacedFurniture[];
  stationPositions: StationPositions;
  defeatedBossKinds: string[];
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
        const entry = raw as PlacedFurniture;
        const zone: FurnitureZone = entry.zone === 'house' ? 'house' : 'surface';
        const rot = typeof entry.rotation === 'number' ? ((Math.round(entry.rotation) % 4 + 4) % 4) as FurnitureRotation : 0;
        const item: PlacedFurniture = {
          instanceId: entry.instanceId,
          id: entry.id,
          tx: Math.round(entry.tx),
          ty: Math.round(entry.ty),
          zone,
          rotation: rot,
        };
        if (entry.displayGear && typeof entry.displayGear === 'object' && typeof entry.displayGear.name === 'string') {
          item.displayGear = { ...entry.displayGear };
        }
        placedFurniture.push(item);
      }
    }
  }

  const rawStations = parsed.stationPositions as Partial<StationPositions> | undefined;
  const stationPositions: StationPositions = {
    anvil:
      rawStations?.anvil && typeof rawStations.anvil.tx === 'number' && typeof rawStations.anvil.ty === 'number'
        ? { tx: Math.round(rawStations.anvil.tx), ty: Math.round(rawStations.anvil.ty) }
        : { ...DEFAULT_STATION_POSITIONS.anvil },
    furnace:
      rawStations?.furnace && typeof rawStations.furnace.tx === 'number' && typeof rawStations.furnace.ty === 'number'
        ? { tx: Math.round(rawStations.furnace.tx), ty: Math.round(rawStations.furnace.ty) }
        : { ...DEFAULT_STATION_POSITIONS.furnace },
    raceAltar:
      rawStations?.raceAltar && typeof rawStations.raceAltar.tx === 'number' && typeof rawStations.raceAltar.ty === 'number'
        ? { tx: Math.round(rawStations.raceAltar.tx), ty: Math.round(rawStations.raceAltar.ty) }
        : { ...DEFAULT_STATION_POSITIONS.raceAltar },
  };

  const defeatedBossKinds: string[] = Array.isArray(parsed.defeatedBossKinds)
    ? Array.from(new Set(parsed.defeatedBossKinds.filter((x): x is string => typeof x === 'string')))
    : [];

  return { unlockedBlueprints, ownedFurniture, placedFurniture, stationPositions, defeatedBossKinds };
}

// ---------------------------------------------------------------------------
// Connected Pool Water Bounds (adjacent garden_pools dynamically merge!)
// ---------------------------------------------------------------------------
export const POOL_BORDER_PX = 8;

export interface PoolConnections {
  n: boolean;
  s: boolean;
  e: boolean;
  w: boolean;
}

export function getPoolConnections(
  target: PlacedFurniture,
  allPlaced: readonly PlacedFurniture[],
): PoolConnections {
  const zone: FurnitureZone = target.zone ?? 'surface';
  const size = getEffectiveFurnitureSize(target.id, target.rotation ?? 0);
  const conn: PoolConnections = { n: false, s: false, e: false, w: false };

  for (const other of allPlaced) {
    if (other.instanceId === target.instanceId || other.id !== 'garden_pool') continue;
    if ((other.zone ?? 'surface') !== zone) continue;
    const oSize = getEffectiveFurnitureSize(other.id, other.rotation ?? 0);

    const xOverlap = target.tx < other.tx + oSize.tileW && target.tx + size.tileW > other.tx;
    const yOverlap = target.ty < other.ty + oSize.tileH && target.ty + size.tileH > other.ty;

    if (xOverlap && other.ty + oSize.tileH === target.ty) conn.n = true;
    if (xOverlap && target.ty + size.tileH === other.ty) conn.s = true;
    if (yOverlap && other.tx + oSize.tileW === target.tx) conn.w = true;
    if (yOverlap && target.tx + size.tileW === other.tx) conn.e = true;
  }
  return conn;
}

export function getPoolWaterRect(
  tx: number,
  ty: number,
  tileSize = 32,
  rotation: FurnitureRotation = 0,
  connections?: PoolConnections,
): { x: number; y: number; w: number; h: number } {
  const { tileW, tileH } = getEffectiveFurnitureSize('garden_pool', rotation);
  const padN = connections?.n ? 0 : POOL_BORDER_PX;
  const padS = connections?.s ? 0 : POOL_BORDER_PX;
  const padW = connections?.w ? 0 : POOL_BORDER_PX;
  const padE = connections?.e ? 0 : POOL_BORDER_PX;
  return {
    x: tx * tileSize + padW,
    y: ty * tileSize + padN,
    w: tileW * tileSize - padW - padE,
    h: tileH * tileSize - padN - padS,
  };
}

export function getPoolContainingPoint(
  px: number,
  py: number,
  placed: readonly PlacedFurniture[],
  tileSize = 32,
  zone: FurnitureZone = 'surface',
): { instanceId: string; rect: { x: number; y: number; w: number; h: number } } | null {
  for (const pf of placed) {
    if (pf.id !== 'garden_pool') continue;
    if ((pf.zone ?? 'surface') !== zone) continue;
    const conn = getPoolConnections(pf, placed);
    const rect = getPoolWaterRect(pf.tx, pf.ty, tileSize, pf.rotation ?? 0, conn);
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
  lastLoopIndex: number;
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
