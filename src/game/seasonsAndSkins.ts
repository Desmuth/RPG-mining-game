import type { GemType, OreId, WeaponType } from './types';

// ============================================================================
// 1. SEASONS (rotates every 2 months; Season 1 ends at start of March 2027)
// ============================================================================

export type SeasonId = 'winter_christmas_s1' | 'season_2_pending' | string;

export interface SeasonDef {
  id: SeasonId;
  number: number;
  name: string;
  shortName: string;
  theme: string;
  description: string;
  startsAtIso: string;
  endsAtIso: string;
  accentColor: string;
  secondaryColor: string;
  bgTint: string;
}

export const SEASON_1_WINTER: SeasonDef = {
  id: 'winter_christmas_s1',
  number: 1,
  name: 'Winter & Christmas',
  shortName: 'Season 1',
  theme: 'winter_christmas',
  description: 'Frosthearth Festival — Holiday skins, aurora armor, candy-cane blades & festive Tribal Pass.',
  startsAtIso: '2026-12-01T00:00:00.000Z',
  endsAtIso: '2027-03-01T00:00:00.000Z',
  accentColor: '#67e8f9',
  secondaryColor: '#f87171',
  bgTint: 'rgba(14, 116, 144, 0.25)',
};

export const SEASON_REGISTRY: SeasonDef[] = [SEASON_1_WINTER];

const TWO_MONTHS_MS = 60 * 24 * 60 * 60 * 1000;

export function getActiveSeason(nowMs = Date.now()): SeasonDef {
  for (const season of SEASON_REGISTRY) {
    const start = Date.parse(season.startsAtIso);
    const end = Date.parse(season.endsAtIso);
    if (nowMs >= start && nowMs < end) {
      return season;
    }
  }
  const s1End = Date.parse(SEASON_1_WINTER.endsAtIso);
  if (nowMs < s1End) {
    return SEASON_1_WINTER;
  }
  // Auto-rotate every 2 months after March 1, 2027 until custom season content is deployed
  const extraCycles = Math.floor((nowMs - s1End) / TWO_MONTHS_MS);
  const seasonNumber = 2 + extraCycles;
  const startMs = s1End + extraCycles * TWO_MONTHS_MS;
  const endMs = startMs + TWO_MONTHS_MS;
  return {
    id: `season_${seasonNumber}`,
    number: seasonNumber,
    name: `Season ${seasonNumber}`,
    shortName: `S${seasonNumber}`,
    theme: 'rotation',
    description: `Season ${seasonNumber} — Fresh Tribal Pass and tribe allegiance unlocked!`,
    startsAtIso: new Date(startMs).toISOString(),
    endsAtIso: new Date(endMs).toISOString(),
    accentColor: '#fde047',
    secondaryColor: '#a78bfa',
    bgTint: 'rgba(88, 28, 135, 0.25)',
  };
}

export function formatSeasonCountdown(season: SeasonDef, nowMs = Date.now()): string {
  const endMs = Date.parse(season.endsAtIso);
  const diff = Math.max(0, endMs - nowMs);
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  const endDate = new Date(endMs);
  const monthLabel = endDate.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const dayLabel = endDate.getUTCDate();
  if (days <= 0) return `Ends ${monthLabel} ${dayLabel} (Soon!)`;
  return `Ends ${monthLabel} ${dayLabel} (${days}d left)`;
}

export function shouldResetForNewSeason(
  savedSeasonId: string | null | undefined,
  nowMs = Date.now(),
): boolean {
  const active = getActiveSeason(nowMs);
  if (!savedSeasonId) return false; // First migration keeps current progress under Season 1
  return savedSeasonId !== active.id;
}

// ============================================================================
// 2. FUEL TIERS & COAL SHOP (Fuel no longer drops in caves!)
// ============================================================================

export type FuelTier = 1 | 2 | 3 | 4 | 5;

export interface FuelTierDef {
  tier: FuelTier;
  name: string;
  shortName: string;
  description: string;
  price: number;
  maxOreTier: number;
  color: string;
  highlight: string;
}

export const FUEL_TIERS: readonly FuelTierDef[] = [
  {
    tier: 1,
    name: 'Timber Coal',
    shortName: 'Lv.1 Coal',
    description: 'Smelts Common & Uncommon alloys (Ore T1–T2).',
    price: 25,
    maxOreTier: 2,
    color: '#3f3f46',
    highlight: '#a1a1aa',
  },
  {
    tier: 2,
    name: 'Coking Coal',
    shortName: 'Lv.2 Coal',
    description: 'Smelts Rare alloys (up to Ore T3).',
    price: 85,
    maxOreTier: 3,
    color: '#475569',
    highlight: '#93c5fd',
  },
  {
    tier: 3,
    name: 'Anthracite Core',
    shortName: 'Lv.3 Fuel',
    description: 'Smelts Epic alloys (up to Ore T4).',
    price: 220,
    maxOreTier: 4,
    color: '#7c2d12',
    highlight: '#fb923c',
  },
  {
    tier: 4,
    name: 'Magma Briquette',
    shortName: 'Lv.4 Fuel',
    description: 'Smelts Legendary alloys (up to Ore T5).',
    price: 520,
    maxOreTier: 5,
    color: '#991b1b',
    highlight: '#facc15',
  },
  {
    tier: 5,
    name: 'Starcore Ember',
    shortName: 'Lv.5 Fuel',
    description: 'Smelts Mythical & Space alloys (any Ore Tier!).',
    price: 1200,
    maxOreTier: 99,
    color: '#581c87',
    highlight: '#67e8f9',
  },
];

export type FuelInventory = Record<FuelTier, number>;

export function createDefaultFuelInventory(): FuelInventory {
  return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
}

export function normalizeFuelInventory(raw: unknown, legacyCoal = 0): FuelInventory {
  const base = createDefaultFuelInventory();
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    for (const t of [1, 2, 3, 4, 5] as FuelTier[]) {
      const v = obj[String(t)];
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        base[t] = Math.floor(v);
      }
    }
  }
  if (legacyCoal > base[1]) {
    base[1] = Math.floor(legacyCoal);
  }
  return base;
}

export function getFuelTierDef(tier: FuelTier): FuelTierDef {
  return FUEL_TIERS.find((f) => f.tier === tier) ?? FUEL_TIERS[0];
}

export function getRequiredFuelTierForMaxOreTier(maxOreTier: number): FuelTier {
  if (maxOreTier <= 2) return 1;
  if (maxOreTier === 3) return 2;
  if (maxOreTier === 4) return 3;
  if (maxOreTier === 5) return 4;
  return 5;
}

export function findAvailableFuelTier(
  fuelInv: FuelInventory,
  requiredTier: FuelTier,
): FuelTier | null {
  for (const t of [1, 2, 3, 4, 5] as FuelTier[]) {
    if (t >= requiredTier && (fuelInv[t] ?? 0) > 0) {
      return t;
    }
  }
  return null;
}

export function buyFuelFromShop(
  gold: number,
  fuelInv: FuelInventory,
  tier: FuelTier,
  qty = 1,
): { ok: boolean; nextGold: number; nextFuelInv: FuelInventory; cost: number; reason?: string } {
  const safeQty = Math.max(1, Math.floor(qty));
  const def = getFuelTierDef(tier);
  const cost = def.price * safeQty;
  if (gold < cost) {
    return {
      ok: false,
      nextGold: gold,
      nextFuelInv: fuelInv,
      cost,
      reason: `Need ${cost}G (have ${gold}G).`,
    };
  }
  return {
    ok: true,
    nextGold: gold - cost,
    nextFuelInv: {
      ...fuelInv,
      [tier]: (fuelInv[tier] ?? 0) + safeQty,
    },
    cost,
  };
}

// ============================================================================
// 3. SKINS SYSTEM (Head, Body, Armor, Sword, Katana, Dagger, Greataxe, Pickaxe)
// ============================================================================

export type SkinSlot =
  | 'head'
  | 'body'
  | 'armor'
  | 'weapon_sword'
  | 'weapon_katana'
  | 'weapon_dagger'
  | 'weapon_greataxe'
  | 'pickaxe';

export type SkinRarity = 'minor' | 'major';

export type SkinVfx = 'none' | 'snow' | 'aurora' | 'candy' | 'starlight' | 'frost';

export interface SkinDef {
  id: string;
  name: string;
  slot: SkinSlot;
  rarity: SkinRarity;
  seasonId?: SeasonId;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  vfx: SkinVfx;
  description: string;
}

export const SKIN_SLOT_LABELS: Record<SkinSlot, string> = {
  head: 'Head',
  body: 'Body',
  armor: 'Armor',
  weapon_sword: 'Sword',
  weapon_katana: 'Katana',
  weapon_dagger: 'Dagger',
  weapon_greataxe: 'Greataxe',
  pickaxe: 'Pickaxe',
};

export const SKIN_SLOT_ORDER: readonly SkinSlot[] = [
  'head',
  'body',
  'armor',
  'weapon_sword',
  'weapon_katana',
  'weapon_dagger',
  'weapon_greataxe',
  'pickaxe',
];

export function weaponTypeToSkinSlot(wt: WeaponType): SkinSlot | null {
  if (wt === 'sword') return 'weapon_sword';
  if (wt === 'katana') return 'weapon_katana';
  if (wt === 'dagger') return 'weapon_dagger';
  if (wt === 'greataxe') return 'weapon_greataxe';
  return null;
}

export const SKINS_CATALOG: readonly SkinDef[] = [
  // ---- MINOR SKINS (flat cosmetics, 10% gacha pool) ----
  { id: 'head_slate_beanie', name: 'Slate Beanie', slot: 'head', rarity: 'minor', primaryColor: '#475569', secondaryColor: '#334155', accentColor: '#94a3b8', vfx: 'none', description: 'Warm knitted smithing beanie.' },
  { id: 'head_pine_hood', name: 'Pinewood Hood', slot: 'head', rarity: 'minor', primaryColor: '#166534', secondaryColor: '#14532d', accentColor: '#86efac', vfx: 'none', description: 'Simple ranger cloth hood.' },
  { id: 'head_brass_goggles', name: 'Brass Goggles', slot: 'head', rarity: 'minor', primaryColor: '#92400e', secondaryColor: '#78350f', accentColor: '#fde047', vfx: 'none', description: 'Polished forge goggles.' },
  { id: 'body_coal_scarf', name: 'Charcoal Scarf', slot: 'body', rarity: 'minor', primaryColor: '#3f3f46', secondaryColor: '#27272a', accentColor: '#d4d4d8', vfx: 'none', description: 'Flat knit winter scarf.' },
  { id: 'body_berry_cloak', name: 'Cranberry Cloak', slot: 'body', rarity: 'minor', primaryColor: '#9f1239', secondaryColor: '#881337', accentColor: '#fda4af', vfx: 'none', description: 'Rich winter wool cape.' },
  { id: 'armor_cobalt_tunic', name: 'Cobalt Tunic', slot: 'armor', rarity: 'minor', primaryColor: '#1d4ed8', secondaryColor: '#1e3a8a', accentColor: '#bfdbfe', vfx: 'none', description: 'Flat royal-blue armor coat.' },
  { id: 'armor_spruce_coat', name: 'Spruce Coat', slot: 'armor', rarity: 'minor', primaryColor: '#15803d', secondaryColor: '#14532d', accentColor: '#fde68a', vfx: 'none', description: 'Classic pine-green smith armor.' },
  { id: 'armor_crimson_vest', name: 'Crimson Vest', slot: 'armor', rarity: 'minor', primaryColor: '#b91c1c', secondaryColor: '#7f1d1d', accentColor: '#fef3c7', vfx: 'none', description: 'Bold red quilted armor.' },
  { id: 'sword_frost_iron', name: 'Frost-Iron Sword', slot: 'weapon_sword', rarity: 'minor', primaryColor: '#94a3b8', secondaryColor: '#475569', accentColor: '#bae6fd', vfx: 'none', description: 'Cool-toned steel finish.' },
  { id: 'sword_ember_edge', name: 'Ember-Tinted Sword', slot: 'weapon_sword', rarity: 'minor', primaryColor: '#ea580c', secondaryColor: '#9a3412', accentColor: '#fde68a', vfx: 'none', description: 'Warm furnace-red blade.' },
  { id: 'katana_midnight', name: 'Midnight Katana', slot: 'weapon_katana', rarity: 'minor', primaryColor: '#312e81', secondaryColor: '#1e1b4b', accentColor: '#a5b4fc', vfx: 'none', description: 'Matte indigo lacquer blade.' },
  { id: 'katana_silver_pine', name: 'Silver Pine Katana', slot: 'weapon_katana', rarity: 'minor', primaryColor: '#cbd5e1', secondaryColor: '#475569', accentColor: '#86efac', vfx: 'none', description: 'Clean evergreen hilt wrap.' },
  { id: 'dagger_holly_shiv', name: 'Holly Shiv Dagger', slot: 'weapon_dagger', rarity: 'minor', primaryColor: '#16a34a', secondaryColor: '#7f1d1d', accentColor: '#bbf7d0', vfx: 'none', description: 'Festive green & red handle.' },
  { id: 'dagger_ice_tooth', name: 'Ice-Tooth Dagger', slot: 'weapon_dagger', rarity: 'minor', primaryColor: '#38bdf8', secondaryColor: '#0c4a6e', accentColor: '#e0f2fe', vfx: 'none', description: 'Pale crystalline blade.' },
  { id: 'axe_timber_cleaver', name: 'Timber Cleaver', slot: 'weapon_greataxe', rarity: 'minor', primaryColor: '#78350f', secondaryColor: '#451a03', accentColor: '#e2e8f0', vfx: 'none', description: 'Lumberjack flat steel finish.' },
  { id: 'pick_brass_miner', name: 'Brass Holiday Pick', slot: 'pickaxe', rarity: 'minor', primaryColor: '#ca8a04', secondaryColor: '#713f12', accentColor: '#fef08a', vfx: 'none', description: 'Golden brass mining head.' },

  // ---- MAJOR SEASONAL SKINS (Season 1: Winter & Christmas, special VFX!) ----
  { id: 'head_santa_major', name: "Santa's Velvet Hat", slot: 'head', rarity: 'major', seasonId: 'winter_christmas_s1', primaryColor: '#dc2626', secondaryColor: '#fef2f2', accentColor: '#fde047', vfx: 'snow', description: 'Plush crimson hat with drifting snow particles.' },
  { id: 'head_antler_major', name: 'Starlight Antler Crown', slot: 'head', rarity: 'major', seasonId: 'winter_christmas_s1', primaryColor: '#b45309', secondaryColor: '#facc15', accentColor: '#fef08a', vfx: 'starlight', description: 'Glowing golden antlers sparkling with starlight.' },
  { id: 'head_aurora_major', name: 'Northern Lights Halo', slot: 'head', rarity: 'major', seasonId: 'winter_christmas_s1', primaryColor: '#22d3ee', secondaryColor: '#a855f7', accentColor: '#67e8f9', vfx: 'aurora', description: 'Shimmering aurora ring floating overhead.' },
  { id: 'body_glacial_cloak', name: 'Glacial Star Cloak', slot: 'body', rarity: 'major', seasonId: 'winter_christmas_s1', primaryColor: '#0ea5e9', secondaryColor: '#e0f2fe', accentColor: '#67e8f9', vfx: 'frost', description: 'Billowing frost cape shedding icy mist.' },
  { id: 'body_holiday_coat', name: 'Hearth Holiday Mantle', slot: 'body', rarity: 'major', seasonId: 'winter_christmas_s1', primaryColor: '#dc2626', secondaryColor: '#16a34a', accentColor: '#fef08a', vfx: 'candy', description: 'Festive candy-ribbon mantle with glowing sparks.' },
  { id: 'armor_yule_plate', name: 'Yulewarden Plate', slot: 'armor', rarity: 'major', seasonId: 'winter_christmas_s1', primaryColor: '#b91c1c', secondaryColor: '#f8fafc', accentColor: '#facc15', vfx: 'snow', description: 'Fur-trimmed Santa knight armor with falling snow.' },
  { id: 'armor_northstar_aurora', name: 'Northstar Aurora Armor', slot: 'armor', rarity: 'major', seasonId: 'winter_christmas_s1', primaryColor: '#0284c7', secondaryColor: '#6d28d9', accentColor: '#67e8f9', vfx: 'aurora', description: 'Prismatic winter mail pulsing with aurora ribbons.' },
  { id: 'sword_candycane_major', name: 'Candy Cane Greatsword', slot: 'weapon_sword', rarity: 'major', seasonId: 'winter_christmas_s1', primaryColor: '#ef4444', secondaryColor: '#f8fafc', accentColor: '#fda4af', vfx: 'candy', description: 'Striped peppermint greatsword with sweet sparkles.' },
  { id: 'katana_icicle_major', name: 'Glacial Icicle Katana', slot: 'weapon_katana', rarity: 'major', seasonId: 'winter_christmas_s1', primaryColor: '#38bdf8', secondaryColor: '#e0f2fe', accentColor: '#67e8f9', vfx: 'frost', description: 'Frozen prism katana trailing crisp frost flakes.' },
  { id: 'dagger_holly_major', name: 'Frostbite Holly Dagger', slot: 'weapon_dagger', rarity: 'major', seasonId: 'winter_christmas_s1', primaryColor: '#16a34a', secondaryColor: '#ef4444', accentColor: '#fef08a', vfx: 'snow', description: 'Twin-berried holiday blade dusted with live snow.' },
  { id: 'axe_yule_major', name: 'Krampus Yule Cleaver', slot: 'weapon_greataxe', rarity: 'major', seasonId: 'winter_christmas_s1', primaryColor: '#991b1b', secondaryColor: '#facc15', accentColor: '#fca5a5', vfx: 'starlight', description: 'Gilded festive greataxe bursting with golden sparks.' },
  { id: 'pick_northstar_major', name: 'Northstar Ice Pick', slot: 'pickaxe', rarity: 'major', seasonId: 'winter_christmas_s1', primaryColor: '#06b6d4', secondaryColor: '#f0f9ff', accentColor: '#a855f7', vfx: 'aurora', description: 'Aurora-forged winter pickaxe gleaming in the dark.' },
];

export function getSkinDef(skinId: string): SkinDef | undefined {
  return SKINS_CATALOG.find((s) => s.id === skinId);
}

export interface SkinsState {
  ownedSkinIds: string[];
  equippedSkins: Partial<Record<SkinSlot, string>>;
  gachaCoins: number;
  totalPulls: number;
}

export function createInitialSkinsState(): SkinsState {
  return {
    ownedSkinIds: [],
    equippedSkins: {},
    gachaCoins: 0,
    totalPulls: 0,
  };
}

export function normalizeSkinsState(raw: unknown): SkinsState {
  if (!raw || typeof raw !== 'object') return createInitialSkinsState();
  const obj = raw as Partial<SkinsState>;
  const validIds = new Set(SKINS_CATALOG.map((s) => s.id));
  const ownedSkinIds = Array.isArray(obj.ownedSkinIds)
    ? Array.from(new Set(obj.ownedSkinIds.filter((id): id is string => typeof id === 'string' && validIds.has(id))))
    : [];
  const ownedSet = new Set(ownedSkinIds);
  const equippedSkins: Partial<Record<SkinSlot, string>> = {};
  if (obj.equippedSkins && typeof obj.equippedSkins === 'object') {
    for (const slot of SKIN_SLOT_ORDER) {
      const id = (obj.equippedSkins as Record<string, unknown>)[slot];
      if (typeof id === 'string' && ownedSet.has(id)) {
        const def = getSkinDef(id);
        if (def && def.slot === slot) {
          equippedSkins[slot] = id;
        }
      }
    }
  }
  return {
    ownedSkinIds,
    equippedSkins,
    gachaCoins: typeof obj.gachaCoins === 'number' && Number.isFinite(obj.gachaCoins) && obj.gachaCoins >= 0 ? Math.floor(obj.gachaCoins) : 0,
    totalPulls: typeof obj.totalPulls === 'number' && Number.isFinite(obj.totalPulls) && obj.totalPulls >= 0 ? Math.floor(obj.totalPulls) : 0,
  };
}

export function equipSkinOnState(state: SkinsState, skinId: string): SkinsState {
  const def = getSkinDef(skinId);
  if (!def || !state.ownedSkinIds.includes(skinId)) return state;
  return {
    ...state,
    equippedSkins: {
      ...state.equippedSkins,
      [def.slot]: skinId,
    },
  };
}

export function unequipSkinSlotOnState(state: SkinsState, slot: SkinSlot): SkinsState {
  if (!state.equippedSkins[slot]) return state;
  const next = { ...state.equippedSkins };
  delete next[slot];
  return { ...state, equippedSkins: next };
}

export function addOwnedSkin(state: SkinsState, skinId: string): SkinsState {
  if (!getSkinDef(skinId) || state.ownedSkinIds.includes(skinId)) return state;
  return { ...state, ownedSkinIds: [...state.ownedSkinIds, skinId] };
}

// ============================================================================
// 4. GACHA MACHINE & COIN EXCHANGE
// ============================================================================

export const GACHA_MINOR_CHANCE = 0.10; // 10%
export const GACHA_MAJOR_CHANCE = 0.03; // 3% seasonal major skin
export const GACHA_CURRENCY_CHANCE = 0.87; // 87% gold / essences / gem fragments

export const GACHA_COIN_EXCHANGE = {
  gold: 1000,
  essences: 100,
  gemFragments: 10,
} as const;

export type GachaExchangeMethod = keyof typeof GACHA_COIN_EXCHANGE;

export interface GachaPullResult {
  kind: 'minor_skin' | 'major_skin' | 'gold' | 'essences' | 'gem_fragments';
  skin?: SkinDef;
  isDuplicate?: boolean;
  goldAmount?: number;
  essenceAmount?: number;
  fragmentAmount?: number;
  label: string;
}

export function redeemGachaCoins(
  method: GachaExchangeMethod,
  qty: number,
  wallet: { gold: number; essences: number; gemFragments: number; gachaCoins: number },
): {
  ok: boolean;
  gold: number;
  essences: number;
  gemFragments: number;
  gachaCoins: number;
  reason?: string;
} {
  const safeQty = Math.max(1, Math.floor(qty));
  const unitCost = GACHA_COIN_EXCHANGE[method];
  const totalCost = unitCost * safeQty;
  if (wallet[method] < totalCost) {
    return {
      ...wallet,
      ok: false,
      reason: `Need ${totalCost} ${method === 'gold' ? 'Gold' : method === 'essences' ? 'Essences' : 'Gem Fragments'}.`,
    };
  }
  return {
    ok: true,
    gold: method === 'gold' ? wallet.gold - totalCost : wallet.gold,
    essences: method === 'essences' ? wallet.essences - totalCost : wallet.essences,
    gemFragments: method === 'gemFragments' ? wallet.gemFragments - totalCost : wallet.gemFragments,
    gachaCoins: wallet.gachaCoins + safeQty,
  };
}

export function rollSkinGachaOnce(
  state: SkinsState,
  seasonId: SeasonId,
  rng: () => number = Math.random,
): { ok: boolean; nextState: SkinsState; result?: GachaPullResult; reason?: string } {
  if (state.gachaCoins < 1) {
    return { ok: false, nextState: state, reason: 'Need 1 Gacha Coin to pull!' };
  }

  const minorPool = SKINS_CATALOG.filter((s) => s.rarity === 'minor');
  const majorPool = SKINS_CATALOG.filter(
    (s) => s.rarity === 'major' && (!s.seasonId || s.seasonId === seasonId),
  );
  const effectiveMajorPool = majorPool.length > 0 ? majorPool : SKINS_CATALOG.filter((s) => s.rarity === 'major');

  const roll = rng();
  let nextState: SkinsState = {
    ...state,
    gachaCoins: state.gachaCoins - 1,
    totalPulls: state.totalPulls + 1,
  };

  if (roll < GACHA_MAJOR_CHANCE) {
    const skin = effectiveMajorPool[Math.floor(rng() * effectiveMajorPool.length)];
    const isDuplicate = nextState.ownedSkinIds.includes(skin.id);
    if (isDuplicate) {
      return {
        ok: true,
        nextState,
        result: {
          kind: 'major_skin',
          skin,
          isDuplicate: true,
          fragmentAmount: 15,
          goldAmount: 300,
          label: `Duplicate ${skin.name} → +15 Shards & +300G`,
        },
      };
    }
    nextState = addOwnedSkin(nextState, skin.id);
    return {
      ok: true,
      nextState,
      result: {
        kind: 'major_skin',
        skin,
        isDuplicate: false,
        label: `MAJOR! ${skin.name}`,
      },
    };
  }

  if (roll < GACHA_MAJOR_CHANCE + GACHA_MINOR_CHANCE) {
    const skin = minorPool[Math.floor(rng() * minorPool.length)];
    const isDuplicate = nextState.ownedSkinIds.includes(skin.id);
    if (isDuplicate) {
      return {
        ok: true,
        nextState,
        result: {
          kind: 'minor_skin',
          skin,
          isDuplicate: true,
          fragmentAmount: 5,
          goldAmount: 120,
          label: `Duplicate ${skin.name} → +5 Shards & +120G`,
        },
      };
    }
    nextState = addOwnedSkin(nextState, skin.id);
    return {
      ok: true,
      nextState,
      result: {
        kind: 'minor_skin',
        skin,
        isDuplicate: false,
        label: `Minor Skin: ${skin.name}`,
      },
    };
  }

  // Remaining 87%: Gold, Essences, or Gem Fragments
  const sub = rng();
  if (sub < 0.42) {
    const goldAmount = 140 + Math.floor(rng() * 340);
    return {
      ok: true,
      nextState,
      result: {
        kind: 'gold',
        goldAmount,
        label: `+${goldAmount}G`,
      },
    };
  }
  if (sub < 0.74) {
    const essenceAmount = 18 + Math.floor(rng() * 35);
    return {
      ok: true,
      nextState,
      result: {
        kind: 'essences',
        essenceAmount,
        label: `+${essenceAmount} Essences`,
      },
    };
  }
  const fragmentAmount = 3 + Math.floor(rng() * 6);
  return {
    ok: true,
    nextState,
    result: {
      kind: 'gem_fragments',
      fragmentAmount,
      label: `+${fragmentAmount} Gem Fragments`,
    },
  };
}

// ============================================================================
// 5. LIVE CANVAS RENDERING FOR EQUIPPED SKINS & MAJOR SEASONAL VFX
// ============================================================================

export function getActiveVfxList(
  equippedSkins: Partial<Record<SkinSlot, string>>,
  activeToolSlot: SkinSlot | null,
): SkinVfx[] {
  const out = new Set<SkinVfx>();
  for (const [slot, id] of Object.entries(equippedSkins)) {
    if (!id) continue;
    if (
      slot !== 'head' &&
      slot !== 'body' &&
      slot !== 'armor' &&
      slot !== activeToolSlot
    ) {
      continue;
    }
    const def = getSkinDef(id);
    if (def && def.vfx !== 'none') out.add(def.vfx);
  }
  return Array.from(out);
}

export function drawPlayerSkinOverlays(
  ctx: CanvasRenderingContext2D,
  equippedSkins: Partial<Record<SkinSlot, string>>,
  elapsed: number,
  facing: number,
  poolSubmerged: boolean,
): void {
  const bodySkin = equippedSkins.body ? getSkinDef(equippedSkins.body) : undefined;
  const headSkin = equippedSkins.head ? getSkinDef(equippedSkins.head) : undefined;

  const yShift = poolSubmerged ? 4 : 0;

  // Body cloak / scarf / mantle
  if (bodySkin) {
    ctx.save();
    ctx.scale(facing, 1);
    if (bodySkin.id.includes('scarf')) {
      ctx.fillStyle = bodySkin.primaryColor;
      ctx.fillRect(-7, -3 + yShift, 14, 4);
      ctx.fillRect(-8, -1 + yShift, 4, 8);
      ctx.fillStyle = bodySkin.accentColor;
      ctx.fillRect(-8, 5 + yShift, 4, 2);
    } else {
      // Cloak / Mantle behind shoulders + festive trim
      ctx.fillStyle = bodySkin.primaryColor;
      ctx.fillRect(-10, -2 + yShift, 20, 12);
      ctx.fillStyle = bodySkin.secondaryColor;
      ctx.fillRect(-10, 7 + yShift, 20, 3);
      ctx.fillStyle = bodySkin.accentColor;
      ctx.fillRect(-2, -2 + yShift, 4, 11);
    }
    ctx.restore();
  }

  // Head hat / crown / goggles / halo
  if (headSkin) {
    ctx.save();
    ctx.scale(facing, 1);
    const headY = -12 + yShift;
    if (headSkin.id === 'head_santa_major') {
      ctx.fillStyle = '#fef2f2';
      ctx.fillRect(-8, headY - 1, 16, 4);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-7, headY - 1);
      ctx.lineTo(1, headY - 11);
      ctx.lineTo(8, headY - 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef2f2';
      ctx.beginPath();
      ctx.arc(3, headY - 10, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (headSkin.id === 'head_antler_major') {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-5, headY - 2);
      ctx.lineTo(-9, headY - 10);
      ctx.moveTo(-7, headY - 6);
      ctx.lineTo(-4, headY - 9);
      ctx.moveTo(5, headY - 2);
      ctx.lineTo(9, headY - 10);
      ctx.moveTo(7, headY - 6);
      ctx.lineTo(4, headY - 9);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-2, headY - 5, 4, 4);
    } else if (headSkin.id === 'head_aurora_major') {
      const bob = Math.sin(elapsed * 4) * 1.5;
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, headY - 8 + bob, 9, 3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, headY - 9 + bob, 11, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (headSkin.id === 'head_brass_goggles') {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-7, headY + 1, 14, 3);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-5, headY, 4, 4);
      ctx.fillRect(1, headY, 4, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-4, headY + 1, 2, 2);
      ctx.fillRect(2, headY + 1, 2, 2);
    } else {
      // Beanie / Hood
      ctx.fillStyle = headSkin.primaryColor;
      ctx.fillRect(-7, headY - 4, 14, 6);
      ctx.fillStyle = headSkin.accentColor;
      ctx.fillRect(-7, headY + 1, 14, 2);
    }
    ctx.restore();
  }
}

export function drawMajorSkinVfx(
  ctx: CanvasRenderingContext2D,
  vfxList: readonly SkinVfx[],
  elapsed: number,
): void {
  if (vfxList.length === 0) return;
  ctx.save();
  for (const vfx of vfxList) {
    if (vfx === 'snow') {
      ctx.fillStyle = 'rgba(240, 249, 255, 0.9)';
      for (let i = 0; i < 6; i++) {
        const x = Math.sin(elapsed * 1.9 + i * 1.4) * 18;
        const y = -24 + ((elapsed * 22 + i * 9) % 38);
        ctx.fillRect(x, y, 2.5, 2.5);
      }
    } else if (vfx === 'aurora') {
      const a = 0.25 + Math.sin(elapsed * 3) * 0.1;
      ctx.strokeStyle = `rgba(103, 232, 249, ${a.toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -2, 22, elapsed * 1.5, elapsed * 1.5 + Math.PI * 0.9);
      ctx.stroke();
      ctx.strokeStyle = `rgba(192, 132, 252, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(0, -2, 25, elapsed * 1.5 + Math.PI, elapsed * 1.5 + Math.PI * 1.85);
      ctx.stroke();
    } else if (vfx === 'candy') {
      for (let i = 0; i < 4; i++) {
        const ang = elapsed * 2.6 + (i * Math.PI) / 2;
        const x = Math.cos(ang) * 19;
        const y = -2 + Math.sin(ang) * 13;
        ctx.fillStyle = i % 2 === 0 ? '#f87171' : '#fef2f2';
        ctx.fillRect(x - 2, y - 2, 4, 4);
      }
    } else if (vfx === 'starlight') {
      for (let i = 0; i < 4; i++) {
        const ang = elapsed * 1.8 + (i * Math.PI) / 2;
        const r = 20 + Math.sin(elapsed * 5 + i) * 3;
        const x = Math.cos(ang) * r;
        const y = -4 + Math.sin(ang) * (r * 0.55);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(x - 1, y - 3, 2, 6);
        ctx.fillRect(x - 3, y - 1, 6, 2);
      }
    } else if (vfx === 'frost') {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) {
        const ang = elapsed * 2.1 + (i * Math.PI * 2) / 5;
        const x = Math.cos(ang) * 18;
        const y = Math.sin(ang) * 10;
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      }
    }
  }
  ctx.restore();
}

// Convenience re-export for type completeness in UI
export type { GemType, OreId };
