import { GEMS, ORES } from './data';
import {
  getActiveSeason,
  getSkinDef,
  shouldResetForNewSeason,
  type SeasonId,
} from './seasonsAndSkins';
import type {
  ForgedGearItem,
  GemType,
  OreId,
  OreInventory,
  SocketGem,
} from './types';

export type TribeId = 'red' | 'blue';

export const PASS_MAX_LEVEL = 100;
export const QP_PER_LEVEL = 100;
export const PASS_MAX_QP = PASS_MAX_LEVEL * QP_PER_LEVEL;

export const WAR_VICTORY_BASE_QP = 120;
export const WAR_DEFEAT_BASE_QP_PENALTY = 50;

export interface TribeDef {
  id: TribeId;
  name: string;
  shortName: string;
  motto: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  borderColor: string;
  bgTint: string;
  specialty: string;
  allyLabel: string;
  enemyId: TribeId;
}

export const TRIBE_DEFS: Record<TribeId, TribeDef> = {
  red: {
    id: 'red',
    name: 'Crimson Ember Clan',
    shortName: 'Red Tribe',
    motto: 'Forged in flame, unbroken in battle.',
    primaryColor: '#dc2626',
    secondaryColor: '#991b1b',
    accentColor: '#fbbf24',
    borderColor: '#f87171',
    bgTint: 'rgba(127, 29, 29, 0.28)',
    specialty: 'Ruby & Ember gear, heavy gold bounties, fierce frontliners',
    allyLabel: 'Ember Guard',
    enemyId: 'blue',
  },
  blue: {
    id: 'blue',
    name: 'Sapphire Tide Clan',
    shortName: 'Blue Tribe',
    motto: 'Swift as frost, steady as the sea.',
    primaryColor: '#2563eb',
    secondaryColor: '#1e3a8a',
    accentColor: '#67e8f9',
    borderColor: '#60a5fa',
    bgTint: 'rgba(30, 58, 138, 0.28)',
    specialty: 'Sapphire & Celestial relics, extra essences & gem fragments',
    allyLabel: 'Tide Sentinel',
    enemyId: 'red',
  },
};

export type TribalPassReward =
  | { kind: 'gold'; amount: number; label: string }
  | { kind: 'ore'; oreId: OreId; amount: number; label: string }
  | { kind: 'essence'; amount: number; label: string }
  | { kind: 'gem_fragment'; amount: number; label: string }
  | { kind: 'gacha_coin'; amount: number; label: string }
  | { kind: 'skin'; skinId: string; label: string }
  | { kind: 'gem'; gemType: GemType; level: number; evolved?: boolean; label: string }
  | { kind: 'gear'; item: ForgedGearItem; label: string };

export interface TribalPassLevel {
  level: number;
  requiredQp: number;
  milestone: boolean;
  reward: TribalPassReward;
}

export type TribeMissionPeriod = 'daily' | 'weekly';

export type TribeMissionKind =
  | 'kill_monsters'
  | 'mine_ores'
  | 'forge_items'
  | 'smelt_alloys'
  | 'win_war'
  | 'handover_ore'
  | 'handover_essence'
  | 'handover_gold'
  | 'handover_weapon';

export interface TribeMission {
  id: string;
  period: TribeMissionPeriod;
  kind: TribeMissionKind;
  title: string;
  description: string;
  target: number;
  progress: number;
  qpReward: number;
  goldReward: number;
  claimed: boolean;
  oreId?: OreId;
  minWeaponTier?: number;
}

export interface TribeState {
  seasonId?: SeasonId;
  tribeId: TribeId | null;
  questPoints: number;
  claimedPassLevels: number[];
  dailyKey: string;
  weeklyKey: string;
  dailyMissions: TribeMission[];
  weeklyMissions: TribeMission[];
  warWins: number;
  warLosses: number;
}

export interface WarResultSummary {
  victory: boolean;
  tribeId: TribeId;
  qpDelta: number;
  goldReward: number;
  essenceReward: number;
  gemFragmentReward: number;
  oreReward?: { oreId: OreId; amount: number };
  enemiesDefeated: number;
  alliesSurvived: number;
  newLevel: number;
  leveledUp: boolean;
}

export function createInitialTribeState(nowMs = Date.now()): TribeState {
  const dailyKey = getDailyKey(nowMs);
  const weeklyKey = getWeeklyKey(nowMs);
  const activeSeason = getActiveSeason(nowMs);
  return {
    seasonId: activeSeason.id,
    tribeId: null,
    questPoints: 0,
    claimedPassLevels: [],
    dailyKey,
    weeklyKey,
    dailyMissions: [],
    weeklyMissions: [],
    warWins: 0,
    warLosses: 0,
  };
}

export function resetTribeStateForNewSeason(
  state: TribeState,
  nowMs = Date.now(),
): TribeState {
  const active = getActiveSeason(nowMs);
  return {
    ...createInitialTribeState(nowMs),
    seasonId: active.id,
    warWins: state.warWins,
    warLosses: state.warLosses,
  };
}

export function getPassLevelFromQp(qp: number): number {
  const clamped = Math.max(0, Math.floor(qp));
  return Math.min(PASS_MAX_LEVEL, Math.floor(clamped / QP_PER_LEVEL));
}

export function getQpWithinCurrentLevel(qp: number): number {
  const level = getPassLevelFromQp(qp);
  if (level >= PASS_MAX_LEVEL) return QP_PER_LEVEL;
  return Math.max(0, Math.floor(qp) % QP_PER_LEVEL);
}

export function getDailyKey(nowMs = Date.now()): string {
  const d = new Date(nowMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getWeeklyKey(nowMs = Date.now()): string {
  const d = new Date(nowMs);
  const target = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${target.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeTribeGear(
  tribe: TribeId,
  level: number,
  category: 'weapon' | 'armor' | 'pickaxe',
): ForgedGearItem {
  const isRed = tribe === 'red';
  const tier = Math.max(2, Math.min(10, Math.floor(level / 10) + 1));
  const scale = 1 + level * 0.08;
  const primary = isRed ? (level >= 80 ? '#f43f5e' : '#dc2626') : level >= 80 ? '#38bdf8' : '#2563eb';
  const accent = isRed ? '#fde047' : '#a5f3fc';
  const isCosmic = level >= 75;
  const isCelestial = level >= 90;
  const isMaster = level >= 100;
  const clanPrefix = isRed ? 'Crimson' : 'Sapphire';
  const qualityLabel = isMaster
    ? 'Masterwork'
    : isCelestial
      ? 'Celestial'
      : isCosmic
        ? 'Cosmic'
        : level >= 50
          ? 'Radiant'
          : 'Champion';

  if (category === 'weapon') {
    const wt = isRed ? (level >= 60 ? 'greataxe' : 'sword') : level >= 60 ? 'katana' : 'dagger';
    return {
      id: `tribe-${tribe}-wpn-${level}`,
      category: 'weapon',
      weaponType: wt,
      name: `${clanPrefix} ${level === 100 ? 'Warlord Blade' : level >= 60 ? 'Vanguard Edge' : 'Battleblade'}`,
      materialName: isRed ? 'Embersteel' : 'Tideglass',
      qualityLabel,
      qualityPoints: Math.min(100, 60 + Math.floor(level * 0.4)),
      oreCount: 4,
      unlockTier: tier,
      color: primary,
      accentColor: accent,
      durability: isCosmic ? 999 : 110 + level * 2,
      maxDurability: isCosmic ? 999 : 110 + level * 2,
      isCosmic,
      isCelestial,
      isMaster,
      damage: Math.round((isRed ? 38 : 34) * scale),
      range: wt === 'greataxe' ? 68 : wt === 'katana' ? 62 : wt === 'dagger' ? 44 : 56,
      knockback: isRed ? 190 : 145,
      cooldown: wt === 'dagger' ? 0.2 : wt === 'greataxe' ? 0.44 : 0.28,
      minePower: 0,
      mineCooldown: 0.4,
      maxHp: 0,
      lightRadius: 0,
      infusedGem:
        level >= 50
          ? { type: isRed ? 'ruby' : 'sapphire', level: Math.min(6, Math.floor(level / 18)), evolved: level >= 100 }
          : null,
    };
  }

  if (category === 'pickaxe') {
    return {
      id: `tribe-${tribe}-pick-${level}`,
      category: 'pickaxe',
      name: `${clanPrefix} Quarrybreaker`,
      materialName: isRed ? 'Embercore' : 'Glacierite',
      qualityLabel,
      qualityPoints: Math.min(100, 60 + Math.floor(level * 0.4)),
      oreCount: 4,
      unlockTier: tier,
      color: primary,
      accentColor: accent,
      durability: isCosmic ? 999 : 130 + level * 2,
      maxDurability: isCosmic ? 999 : 130 + level * 2,
      isCosmic,
      isCelestial,
      isMaster,
      damage: Math.round(14 * scale),
      range: 46,
      knockback: 110,
      cooldown: 0.34,
      minePower: Math.round(20 + level * 1.45),
      mineCooldown: Math.max(0.18, 0.38 - level * 0.0018),
      dropRateMult: level >= 80 ? 2 : 1.35,
      maxHp: 0,
      lightRadius: 0,
    };
  }

  return {
    id: `tribe-${tribe}-arm-${level}`,
    category: 'armor',
    name: `${clanPrefix} War Plate`,
    materialName: isRed ? 'Dragonbrass' : 'Starcoral',
    qualityLabel,
    qualityPoints: Math.min(100, 60 + Math.floor(level * 0.4)),
    oreCount: 5,
    unlockTier: tier,
    color: primary,
    accentColor: accent,
    durability: isCosmic ? 999 : 150 + level * 2,
    maxDurability: isCosmic ? 999 : 150 + level * 2,
    isCosmic,
    isCelestial,
    isMaster,
    isSpaceArmor: level >= 70,
    damage: 0,
    range: 0,
    knockback: 0,
    cooldown: 0,
    minePower: 0,
    mineCooldown: 0,
    maxHp: Math.round(120 + level * 4.5),
    lightRadius: Math.round(165 + level * 0.9),
    damageReduction: Math.min(0.68, 0.16 + level * 0.0045),
    maxOxygen: level >= 70 ? 60 + level : 0,
  };
}

const RED_PASS_ORES: OreId[] = [
  'copper', 'iron', 'gold', 'orichalcum', 'emberite', 'solarite', 'starcore', 'solar_gold', 'quasarite', 'eternium',
];
const BLUE_PASS_ORES: OreId[] = [
  'tin', 'cobalt', 'silver', 'titanium', 'mythril', 'adamantite', 'voidium', 'lunar_silver', 'celestium', 'eternium',
];
const RED_PASS_GEMS: GemType[] = ['ruby', 'topaz', 'onyx', 'amethyst', 'ruby', 'onyx'];
const BLUE_PASS_GEMS: GemType[] = ['sapphire', 'emerald', 'amethyst', 'topaz', 'sapphire', 'emerald'];

const PASS_CACHE: Partial<Record<TribeId, TribalPassLevel[]>> = {};

/** Generates the full deterministic 100-level Tribal Pass for either Red or Blue tribe. */
export function getTribalPassLevels(tribe: TribeId): TribalPassLevel[] {
  if (PASS_CACHE[tribe]) return PASS_CACHE[tribe]!;
  const isRed = tribe === 'red';
  const ores = isRed ? RED_PASS_ORES : BLUE_PASS_ORES;
  const gems = isRed ? RED_PASS_GEMS : BLUE_PASS_GEMS;
  const levels: TribalPassLevel[] = [];

  for (let lv = 1; lv <= PASS_MAX_LEVEL; lv++) {
    const requiredQp = lv * QP_PER_LEVEL;
    const milestone = lv % 10 === 0 || lv === 25 || lv === 75;
    let reward: TribalPassReward;

    const redPassSkins: Record<number, string> = {
      15: 'body_berry_cloak',
      25: 'head_santa_major',
      35: 'sword_ember_edge',
      45: 'body_holiday_coat',
      65: 'sword_candycane_major',
      85: 'armor_yule_plate',
      95: 'axe_yule_major',
    };
    const bluePassSkins: Record<number, string> = {
      15: 'armor_cobalt_tunic',
      25: 'head_aurora_major',
      35: 'dagger_ice_tooth',
      45: 'body_glacial_cloak',
      65: 'katana_icicle_major',
      85: 'armor_northstar_aurora',
      95: 'pick_northstar_major',
    };
    const passSkins = isRed ? redPassSkins : bluePassSkins;
    const coinLevels = new Set([6, 12, 18, 24, 34, 44, 54, 64, 74, 84, 94]);

    if (lv === 100) {
      const item = makeTribeGear(tribe, 100, 'weapon');
      reward = { kind: 'gear', item, label: `${item.name} (Masterwork!)` };
    } else if (lv === 90) {
      const item = makeTribeGear(tribe, 90, 'armor');
      reward = { kind: 'gear', item, label: `${item.name} (Celestial!)` };
    } else if (lv === 75) {
      const item = makeTribeGear(tribe, 75, 'pickaxe');
      reward = { kind: 'gear', item, label: `${item.name} (Cosmic!)` };
    } else if (passSkins[lv]) {
      const sid = passSkins[lv];
      const sdef = getSkinDef(sid);
      reward = {
        kind: 'skin',
        skinId: sid,
        label: sdef ? `${sdef.rarity === 'major' ? '★ ' : ''}${sdef.name} Skin` : 'Seasonal Skin',
      };
    } else if (coinLevels.has(lv)) {
      const amount = lv >= 70 ? 3 : lv >= 34 ? 2 : 1;
      reward = {
        kind: 'gacha_coin',
        amount,
        label: `${amount} Gacha Coin${amount > 1 ? 's' : ''}`,
      };
    } else if (lv === 60) {
      const gemType: GemType = isRed ? 'ruby' : 'sapphire';
      reward = {
        kind: 'gem',
        gemType,
        level: 5,
        evolved: true,
        label: `Evolved ${GEMS[gemType].evolvedName} Lv.5`,
      };
    } else if (lv === 50) {
      const item = makeTribeGear(tribe, 50, 'weapon');
      reward = { kind: 'gear', item, label: item.name };
    } else if (lv === 30) {
      const item = makeTribeGear(tribe, 30, 'armor');
      reward = { kind: 'gear', item, label: item.name };
    } else if (lv === 20) {
      const item = makeTribeGear(tribe, 20, 'pickaxe');
      reward = { kind: 'gear', item, label: item.name };
    } else if (lv === 10) {
      const gemType: GemType = isRed ? 'ruby' : 'sapphire';
      reward = { kind: 'gem', gemType, level: 2, label: `${GEMS[gemType].name} Lv.2` };
    } else if (lv === 40 || lv === 70 || lv === 80) {
      const gemType = gems[Math.floor(lv / 15) % gems.length];
      const gemLv = Math.min(5, Math.floor(lv / 18) + 1);
      reward = {
        kind: 'gem',
        gemType,
        level: gemLv,
        evolved: lv >= 80,
        label: `${lv >= 80 ? 'Evolved ' : ''}${lv >= 80 ? GEMS[gemType].evolvedName : GEMS[gemType].name} Lv.${gemLv}`,
      };
    } else if (lv % 5 === 0) {
      const gemType = gems[lv % gems.length];
      const gemLv = Math.max(1, Math.min(4, Math.floor(lv / 24) + 1));
      reward = { kind: 'gem', gemType, level: gemLv, label: `${GEMS[gemType].name} Lv.${gemLv}` };
    } else if (lv % 4 === 0) {
      const oreIdx = Math.min(ores.length - 1, Math.floor((lv - 1) / 10));
      const oreId = ores[oreIdx];
      const amount = Math.round(4 + lv * 0.14);
      reward = {
        kind: 'ore',
        oreId,
        amount,
        label: `${amount}× ${ORES[oreId]?.shortName ?? oreId}`,
      };
    } else if (lv % 3 === 0) {
      const amount = Math.round((isRed ? 35 : 48) + lv * (isRed ? 3.2 : 4.1));
      reward = { kind: 'essence', amount, label: `${amount} Essences` };
    } else if (lv % 2 === 0) {
      const amount = Math.round((isRed ? 12 : 18) + lv * (isRed ? 1.1 : 1.5));
      reward = { kind: 'gem_fragment', amount, label: `${amount} Gem Fragments` };
    } else {
      const amount = Math.round((isRed ? 190 : 160) + lv * (isRed ? 38 : 30));
      reward = { kind: 'gold', amount, label: `${amount.toLocaleString()}G` };
    }

    levels.push({ level: lv, requiredQp, milestone: milestone || Boolean(passSkins[lv]), reward });
  }

  PASS_CACHE[tribe] = levels;
  return levels;
}

export function generateDailyMissions(tribe: TribeId, dailyKey: string): TribeMission[] {
  const seed = hashSeed(`${tribe}:daily:${dailyKey}`);
  const isRed = tribe === 'red';
  const orePool: OreId[] = isRed
    ? ['copper', 'iron', 'gold', 'silver']
    : ['tin', 'zinc', 'cobalt', 'silver', 'iron'];
  const handoverOre = orePool[seed % orePool.length];
  const oreName = ORES[handoverOre]?.shortName ?? handoverOre;
  const killTarget = 6 + (seed % 5) * 2;
  const mineTarget = 5 + ((seed >> 3) % 4) * 2;
  const handoverAmt = handoverOre === 'gold' ? 4 : 6 + ((seed >> 5) % 4) * 2;
  const minTier = 1 + ((seed >> 7) % 2);

  return [
    {
      id: `d-${dailyKey}-hunt`,
      period: 'daily',
      kind: 'kill_monsters',
      title: isRed ? 'Slay the Deep Ones' : 'Clear the Caverns',
      description: `Defeat ${killTarget} monsters in caves or space.`,
      target: killTarget,
      progress: 0,
      qpReward: 65,
      goldReward: 220,
      claimed: false,
    },
    {
      id: `d-${dailyKey}-mine`,
      period: 'daily',
      kind: 'mine_ores',
      title: 'Supply the Smiths',
      description: `Mine ${mineTarget} ore rocks or asteroids.`,
      target: mineTarget,
      progress: 0,
      qpReward: 55,
      goldReward: 180,
      claimed: false,
    },
    {
      id: `d-${dailyKey}-ore`,
      period: 'daily',
      kind: 'handover_ore',
      title: `Deliver ${oreName}`,
      description: `Hand over ${handoverAmt}× ${oreName} to your tribe quartermaster.`,
      target: handoverAmt,
      progress: 0,
      qpReward: 75,
      goldReward: 260,
      claimed: false,
      oreId: handoverOre,
    },
    {
      id: `d-${dailyKey}-wpn`,
      period: 'daily',
      kind: (seed & 1) === 0 ? 'handover_weapon' : 'win_war',
      title: (seed & 1) === 0 ? 'Arm a Recruit' : 'Win a Tribal Skirmish',
      description:
        (seed & 1) === 0
          ? `Hand over 1 spare weapon (Tier ${minTier}+) from your backpack.`
          : 'Enter the Tribe War map and win 1 battle.',
      target: 1,
      progress: 0,
      qpReward: 95,
      goldReward: 320,
      claimed: false,
      minWeaponTier: (seed & 1) === 0 ? minTier : undefined,
    },
  ];
}

export function generateWeeklyMissions(tribe: TribeId, weeklyKey: string): TribeMission[] {
  const seed = hashSeed(`${tribe}:weekly:${weeklyKey}`);
  const isRed = tribe === 'red';
  const handoverOre: OreId = isRed ? 'iron' : 'silver';
  const oreName = ORES[handoverOre]?.shortName ?? handoverOre;

  return [
    {
      id: `w-${weeklyKey}-war`,
      period: 'weekly',
      kind: 'win_war',
      title: isRed ? 'Crimson Conquest' : 'Tidebreaker Campaign',
      description: `Win 3 battles against the ${isRed ? 'Blue' : 'Red'} Tribe in the War Map.`,
      target: 3,
      progress: 0,
      qpReward: 300,
      goldReward: 1200,
      claimed: false,
    },
    {
      id: `w-${weeklyKey}-slay`,
      period: 'weekly',
      kind: 'kill_monsters',
      title: 'Apex Hunter',
      description: 'Defeat 35 monsters across the mines or deep space.',
      target: 35,
      progress: 0,
      qpReward: 240,
      goldReward: 900,
      claimed: false,
    },
    {
      id: `w-${weeklyKey}-forge`,
      period: 'weekly',
      kind: (seed & 1) === 0 ? 'forge_items' : 'smelt_alloys',
      title: (seed & 1) === 0 ? 'Master War-Smith' : 'Alloy Quartermaster',
      description:
        (seed & 1) === 0
          ? 'Forge 5 pieces of gear at the anvil.'
          : 'Smelt 3 alloys at the furnace.',
      target: (seed & 1) === 0 ? 5 : 3,
      progress: 0,
      qpReward: 220,
      goldReward: 850,
      claimed: false,
    },
    {
      id: `w-${weeklyKey}-tribute`,
      period: 'weekly',
      kind: (seed & 2) === 0 ? 'handover_essence' : 'handover_ore',
      title: (seed & 2) === 0 ? 'Essence Tribute' : `${oreName} War Chest`,
      description:
        (seed & 2) === 0
          ? 'Hand over 60 Monster Essences to empower your tribe.'
          : `Hand over 20× ${oreName} to reinforce the tribe fortress.`,
      target: (seed & 2) === 0 ? 60 : 20,
      progress: 0,
      qpReward: 260,
      goldReward: 1100,
      claimed: false,
      oreId: (seed & 2) === 0 ? undefined : handoverOre,
    },
  ];
}

export function ensureTribeMissionsFresh(state: TribeState, nowMs = Date.now()): TribeState {
  if (!state.tribeId) return state;
  const dailyKey = getDailyKey(nowMs);
  const weeklyKey = getWeeklyKey(nowMs);
  let next = state;
  if (state.dailyKey !== dailyKey || state.dailyMissions.length === 0) {
    next = {
      ...next,
      dailyKey,
      dailyMissions: generateDailyMissions(state.tribeId, dailyKey),
    };
  }
  if (state.weeklyKey !== weeklyKey || state.weeklyMissions.length === 0) {
    next = {
      ...next,
      weeklyKey,
      weeklyMissions: generateWeeklyMissions(state.tribeId, weeklyKey),
    };
  }
  return next;
}

export function joinTribe(state: TribeState, tribeId: TribeId, nowMs = Date.now()): TribeState {
  const dailyKey = getDailyKey(nowMs);
  const weeklyKey = getWeeklyKey(nowMs);
  return {
    ...state,
    tribeId,
    dailyKey,
    weeklyKey,
    dailyMissions: generateDailyMissions(tribeId, dailyKey),
    weeklyMissions: generateWeeklyMissions(tribeId, weeklyKey),
  };
}

export function advanceMissionProgress(
  state: TribeState,
  kind: TribeMissionKind,
  amount = 1,
): { nextState: TribeState; completedTitles: string[] } {
  if (!state.tribeId || amount <= 0) return { nextState: state, completedTitles: [] };
  const completedTitles: string[] = [];
  const bump = (m: TribeMission): TribeMission => {
    if (m.claimed || m.kind !== kind || m.progress >= m.target) return m;
    const nextProgress = Math.min(m.target, m.progress + amount);
    if (nextProgress >= m.target && m.progress < m.target) {
      completedTitles.push(m.title);
    }
    return { ...m, progress: nextProgress };
  };
  const nextDaily = state.dailyMissions.map(bump);
  const nextWeekly = state.weeklyMissions.map(bump);
  if (completedTitles.length === 0 && nextDaily.every((m, i) => m === state.dailyMissions[i]) && nextWeekly.every((m, i) => m === state.weeklyMissions[i])) {
    return { nextState: state, completedTitles };
  }
  return {
    nextState: {
      ...state,
      dailyMissions: nextDaily,
      weeklyMissions: nextWeekly,
    },
    completedTitles,
  };
}

export function isHandoverMission(mission: TribeMission): boolean {
  return (
    mission.kind === 'handover_ore' ||
    mission.kind === 'handover_essence' ||
    mission.kind === 'handover_gold' ||
    mission.kind === 'handover_weapon'
  );
}

export function getMatchingWeaponsForMission(
  mission: TribeMission,
  backpackGear: readonly ForgedGearItem[],
): Array<{ index: number; item: ForgedGearItem }> {
  if (mission.kind !== 'handover_weapon') return [];
  const minTier = mission.minWeaponTier ?? 1;
  const out: Array<{ index: number; item: ForgedGearItem }> = [];
  for (let i = 0; i < backpackGear.length; i++) {
    const item = backpackGear[i];
    if (item.category === 'weapon' && !item.isStarter && (item.unlockTier ?? 1) >= minTier) {
      out.push({ index: i, item });
    }
  }
  return out;
}

export function canHandoverMission(
  mission: TribeMission,
  stash: OreInventory,
  essences: number,
  gold: number,
  backpackGear: readonly ForgedGearItem[],
): { ok: boolean; reason: string | null } {
  if (mission.claimed) return { ok: false, reason: 'Already claimed.' };
  if (mission.kind === 'handover_ore') {
    const oreId = mission.oreId;
    if (!oreId) return { ok: false, reason: 'Invalid ore requirement.' };
    const have = stash[oreId] ?? 0;
    if (have < mission.target) {
      return { ok: false, reason: `Need ${mission.target}× ${ORES[oreId]?.shortName ?? oreId} (have ${have}).` };
    }
    return { ok: true, reason: null };
  }
  if (mission.kind === 'handover_essence') {
    if (essences < mission.target) {
      return { ok: false, reason: `Need ${mission.target} Essences (have ${essences}).` };
    }
    return { ok: true, reason: null };
  }
  if (mission.kind === 'handover_gold') {
    if (gold < mission.target) {
      return { ok: false, reason: `Need ${mission.target}G (have ${gold}G).` };
    }
    return { ok: true, reason: null };
  }
  if (mission.kind === 'handover_weapon') {
    const matches = getMatchingWeaponsForMission(mission, backpackGear);
    if (matches.length === 0) {
      return {
        ok: false,
        reason: `Store a forged Tier ${mission.minWeaponTier ?? 1}+ weapon in your Backpack first.`,
      };
    }
    return { ok: true, reason: null };
  }
  return { ok: false, reason: 'Not a handover mission.' };
}

export function claimMissionReward(
  state: TribeState,
  missionId: string,
): {
  ok: boolean;
  nextState: TribeState;
  qpGained: number;
  goldGained: number;
  mission?: TribeMission;
} {
  if (!state.tribeId) return { ok: false, nextState: state, qpGained: 0, goldGained: 0 };
  const all = [...state.dailyMissions, ...state.weeklyMissions];
  const target = all.find((m) => m.id === missionId);
  if (!target || target.claimed || target.progress < target.target) {
    return { ok: false, nextState: state, qpGained: 0, goldGained: 0 };
  }
  const mark = (m: TribeMission): TribeMission => (m.id === missionId ? { ...m, claimed: true } : m);
  return {
    ok: true,
    nextState: {
      ...state,
      questPoints: Math.min(PASS_MAX_QP, state.questPoints + target.qpReward),
      dailyMissions: state.dailyMissions.map(mark),
      weeklyMissions: state.weeklyMissions.map(mark),
    },
    qpGained: target.qpReward,
    goldGained: target.goldReward,
    mission: target,
  };
}

export function claimPassLevel(
  state: TribeState,
  level: number,
): {
  ok: boolean;
  nextState: TribeState;
  reward?: TribalPassReward;
} {
  if (!state.tribeId) return { ok: false, nextState: state };
  if (level < 1 || level > PASS_MAX_LEVEL) return { ok: false, nextState: state };
  const currentLevel = getPassLevelFromQp(state.questPoints);
  if (level > currentLevel || state.claimedPassLevels.includes(level)) {
    return { ok: false, nextState: state };
  }
  const pass = getTribalPassLevels(state.tribeId);
  const entry = pass.find((p) => p.level === level);
  if (!entry) return { ok: false, nextState: state };
  return {
    ok: true,
    nextState: {
      ...state,
      claimedPassLevels: [...state.claimedPassLevels, level].sort((a, b) => a - b),
    },
    reward: entry.reward,
  };
}

export function getUnclaimedPassLevels(state: TribeState): number[] {
  if (!state.tribeId) return [];
  const current = getPassLevelFromQp(state.questPoints);
  const claimed = new Set(state.claimedPassLevels);
  const out: number[] = [];
  for (let lv = 1; lv <= current; lv++) {
    if (!claimed.has(lv)) out.push(lv);
  }
  return out;
}

export function applyWarOutcome(
  state: TribeState,
  victory: boolean,
  victoryQp = WAR_VICTORY_BASE_QP,
  penaltyQp = WAR_DEFEAT_BASE_QP_PENALTY,
): {
  nextState: TribeState;
  qpDelta: number;
  prevLevel: number;
  newLevel: number;
  leveledUp: boolean;
} {
  const prevLevel = getPassLevelFromQp(state.questPoints);
  let nextQp = state.questPoints;
  let qpDelta = 0;
  if (victory) {
    qpDelta = Math.max(0, Math.round(victoryQp));
    nextQp = Math.min(PASS_MAX_QP, nextQp + qpDelta);
  } else {
    const loss = Math.min(nextQp, Math.max(0, Math.round(penaltyQp)));
    qpDelta = -loss;
    nextQp = Math.max(0, nextQp - loss);
  }
  const updatedBase: TribeState = {
    ...state,
    questPoints: nextQp,
    warWins: state.warWins + (victory ? 1 : 0),
    warLosses: state.warLosses + (victory ? 0 : 1),
  };
  const nextState = victory
    ? advanceMissionProgress(updatedBase, 'win_war', 1).nextState
    : updatedBase;
  const newLevel = getPassLevelFromQp(nextQp);
  return {
    nextState,
    qpDelta,
    prevLevel,
    newLevel,
    leveledUp: newLevel > prevLevel,
  };
}

export function createGemFromPassReward(
  gemType: GemType,
  level: number,
  evolved?: boolean,
): SocketGem {
  return {
    id: `tgem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: gemType,
    level,
    evolved,
  };
}

export function normalizeTribeState(raw: unknown, nowMs = Date.now()): TribeState {
  const base = createInitialTribeState(nowMs);
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<TribeState>;
  const tribeId: TribeId | null =
    obj.tribeId === 'red' || obj.tribeId === 'blue' ? obj.tribeId : null;
  const questPoints =
    typeof obj.questPoints === 'number' && Number.isFinite(obj.questPoints)
      ? Math.max(0, Math.min(PASS_MAX_QP, Math.floor(obj.questPoints)))
      : 0;
  const claimedPassLevels = Array.isArray(obj.claimedPassLevels)
    ? Array.from(
        new Set(
          obj.claimedPassLevels.filter(
            (n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= PASS_MAX_LEVEL,
          ),
        ),
      ).sort((a, b) => a - b)
    : [];
  const normalizeMissions = (arr: unknown): TribeMission[] => {
    if (!Array.isArray(arr)) return [];
    return arr.filter(
      (m): m is TribeMission =>
        Boolean(
          m &&
            typeof m === 'object' &&
            typeof (m as TribeMission).id === 'string' &&
            typeof (m as TribeMission).kind === 'string' &&
            typeof (m as TribeMission).target === 'number',
        ),
    );
  };
  const activeSeason = getActiveSeason(nowMs);
  const rawSeasonId = typeof obj.seasonId === 'string' ? obj.seasonId : undefined;
  const state: TribeState = {
    seasonId: rawSeasonId ?? activeSeason.id,
    tribeId,
    questPoints,
    claimedPassLevels,
    dailyKey: typeof obj.dailyKey === 'string' ? obj.dailyKey : base.dailyKey,
    weeklyKey: typeof obj.weeklyKey === 'string' ? obj.weeklyKey : base.weeklyKey,
    dailyMissions: normalizeMissions(obj.dailyMissions),
    weeklyMissions: normalizeMissions(obj.weeklyMissions),
    warWins: typeof obj.warWins === 'number' && obj.warWins >= 0 ? Math.floor(obj.warWins) : 0,
    warLosses: typeof obj.warLosses === 'number' && obj.warLosses >= 0 ? Math.floor(obj.warLosses) : 0,
  };
  if (shouldResetForNewSeason(rawSeasonId, nowMs)) {
    return resetTribeStateForNewSeason(state, nowMs);
  }
  return ensureTribeMissionsFresh(state, nowMs);
}
