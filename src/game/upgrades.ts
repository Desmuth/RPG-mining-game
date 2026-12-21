import type { SocketGem } from './types';

export type CharUpgradeStat =
  | 'damage'
  | 'gemDamage'
  | 'speed'
  | 'cooldown'
  | 'defense'
  | 'hp'
  | 'luck';

export type CharUpgradeLevels = Record<CharUpgradeStat, number>;

export interface CharUpgradeDef {
  id: CharUpgradeStat;
  label: string;
  description: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
  perLevelLabel: string;
  color: string;
  accent: string;
}

export const CHAR_UPGRADE_ORDER: CharUpgradeStat[] = [
  'damage',
  'gemDamage',
  'speed',
  'cooldown',
  'defense',
  'hp',
  'luck',
];

export const CHAR_UPGRADES: Record<CharUpgradeStat, CharUpgradeDef> = {
  damage: {
    id: 'damage',
    label: 'Damage',
    description: 'Increases weapon melee & ability damage.',
    maxLevel: 20,
    baseCost: 5,
    costStep: 4,
    perLevelLabel: '+4% DMG / Lv',
    color: '#fca5a5',
    accent: '#ef4444',
  },
  gemDamage: {
    id: 'gemDamage',
    label: 'Gem Damage',
    description: 'Increases elemental damage from infused gems.',
    maxLevel: 20,
    baseCost: 5,
    costStep: 4,
    perLevelLabel: '+5% Gem DMG / Lv',
    color: '#e879f9',
    accent: '#a855f7',
  },
  speed: {
    id: 'speed',
    label: 'Speed',
    description: 'Increases movement speed across all zones.',
    maxLevel: 15,
    baseCost: 6,
    costStep: 5,
    perLevelLabel: '+3% Speed / Lv',
    color: '#7dd3fc',
    accent: '#0ea5e9',
  },
  cooldown: {
    id: 'cooldown',
    label: 'Cooldown',
    description: 'Reduces roll, weapon ability, and Fortune cooldowns.',
    maxLevel: 15,
    baseCost: 7,
    costStep: 6,
    perLevelLabel: '-2.5% CD / Lv',
    color: '#67e8f9',
    accent: '#06b6d4',
  },
  defense: {
    id: 'defense',
    label: 'Defense',
    description: 'Adds flat damage reduction on incoming hits.',
    maxLevel: 15,
    baseCost: 6,
    costStep: 5,
    perLevelLabel: '+1.5% DR / Lv',
    color: '#cbd5e1',
    accent: '#64748b',
  },
  hp: {
    id: 'hp',
    label: 'Max HP',
    description: 'Increases maximum health pool.',
    maxLevel: 20,
    baseCost: 5,
    costStep: 4,
    perLevelLabel: '+5% HP / Lv',
    color: '#86efac',
    accent: '#22c55e',
  },
  luck: {
    id: 'luck',
    label: 'Luck',
    description: 'Boosts sparkling ores, ore drops, and rare race rolls.',
    maxLevel: 20,
    baseCost: 8,
    costStep: 6,
    perLevelLabel: '+10% Luck / Lv',
    color: '#fde047',
    accent: '#eab308',
  },
};

export function createDefaultCharUpgrades(): CharUpgradeLevels {
  return {
    damage: 0,
    gemDamage: 0,
    speed: 0,
    cooldown: 0,
    defense: 0,
    hp: 0,
    luck: 0,
  };
}

export function normalizeCharUpgrades(raw: unknown): CharUpgradeLevels {
  const out = createDefaultCharUpgrades();
  if (!raw || typeof raw !== 'object') return out;
  const src = raw as Partial<Record<CharUpgradeStat, unknown>>;
  for (const id of CHAR_UPGRADE_ORDER) {
    const val = Number(src[id]);
    if (Number.isFinite(val) && val > 0) {
      out[id] = Math.min(CHAR_UPGRADES[id].maxLevel, Math.floor(val));
    }
  }
  return out;
}

export function getCharUpgradeCost(stat: CharUpgradeStat, currentLevel: number): number {
  const def = CHAR_UPGRADES[stat];
  const lv = Math.max(0, Math.floor(currentLevel));
  return def.baseCost + lv * def.costStep;
}

export interface AggregatedCharUpgradeBonuses {
  damagePct: number;
  gemDamagePct: number;
  moveSpeedPct: number;
  cooldownReducePct: number;
  defenseBonus: number;
  maxHpPct: number;
  /** Luck bonus fraction: e.g. 0.50 = +50% luck (sparkling ores, ore drops, rare race rolls). */
  luckBonus: number;
  oreDropPct: number;
}

export function computeCharUpgradeBonuses(levels: CharUpgradeLevels): AggregatedCharUpgradeBonuses {
  const luckLv = Math.max(0, levels.luck ?? 0);
  const luckBonus = luckLv * 0.1; // +10% luck per level (up to +200% at Lv.20)
  return {
    damagePct: Math.max(0, levels.damage ?? 0) * 0.04,
    gemDamagePct: Math.max(0, levels.gemDamage ?? 0) * 0.05,
    moveSpeedPct: Math.max(0, levels.speed ?? 0) * 0.03,
    cooldownReducePct: Math.max(0, levels.cooldown ?? 0) * 0.025,
    defenseBonus: Math.max(0, levels.defense ?? 0) * 0.015,
    maxHpPct: Math.max(0, levels.hp ?? 0) * 0.05,
    luckBonus,
    // Luck also boosts ore drop yield (+5% per level -> +100% at Lv.20)
    oreDropPct: luckLv * 0.05,
  };
}

export interface GemSellReward {
  essences: number;
  fragments: number;
}

/**
 * Returns the Monster Essence and Gem Fragment reward for selling a bag gem.
 * Higher levels scale sharply, and evolved gems yield a large bonus.
 */
export function getGemSellReward(gem: Pick<SocketGem, 'type' | 'level' | 'evolved'>): GemSellReward {
  const level = Math.max(1, Math.floor(gem.level));
  const isSpaceGem = gem.type === 'onyx' || gem.type === 'amethyst';
  const baseEss = isSpaceGem ? 14 : 8;
  const baseFrag = isSpaceGem ? 6 : 4;
  // Geometric scaling so merging & finding high-level gems sells for substantially more
  const levelMult = Math.pow(2.15, level - 1);
  const evolvedMult = gem.evolved ? 2.4 : 1;
  return {
    essences: Math.max(1, Math.round(baseEss * levelMult * evolvedMult)),
    fragments: Math.max(1, Math.round(baseFrag * levelMult * evolvedMult)),
  };
}
