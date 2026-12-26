import { generateRoomCode, normalizeRoomCode } from './pvpLogic';
import type { ForgedGearItem, OreId, OreInventory, SocketGem, WeaponType, ZoneKind } from './types';

export const MAX_COOP_PLAYERS = 4;
export const COOP_VOTE_TIMEOUT_SEC = 25;

export function coopRoomCodeToPeerId(code: string): string {
  return `hh-coop-v1-${normalizeRoomCode(code)}`;
}

export function generateCoopRoomCode(rng: () => number = Math.random): string {
  return generateRoomCode(rng);
}

/**
 * Monster and boss HP multiplier based on active team size (1..4).
 * Higher team size meaningfully increases enemy toughness for co-op balance.
 */
export function getCoopMonsterHpMult(teamSize: number): number {
  const n = Math.max(1, Math.min(MAX_COOP_PLAYERS, Math.floor(teamSize)));
  if (n === 1) return 1.0;
  if (n === 2) return 1.75;
  if (n === 3) return 2.45;
  return 3.1;
}

/**
 * Multiplayer ore/monster/boss loot multiplier based on active team size (1..4).
 * Multiplies total drops before splitting fairly across teammates.
 */
export function getCoopLootMult(teamSize: number): number {
  const n = Math.max(1, Math.min(MAX_COOP_PLAYERS, Math.floor(teamSize)));
  if (n === 1) return 1.0;
  if (n === 2) return 1.5;
  if (n === 3) return 2.0;
  return 2.5;
}

/** Average luck bonus across all active team members for sparkling ore generation. */
export function getAverageTeamLuck(memberLucks: readonly number[], fallbackLuck = 0): number {
  if (!memberLucks || memberLucks.length === 0) return fallbackLuck;
  let sum = 0;
  let count = 0;
  for (const val of memberLucks) {
    if (Number.isFinite(val)) {
      sum += val;
      count += 1;
    }
  }
  return count > 0 ? sum / count : fallbackLuck;
}

/** Space is open to teams up to MAX_COOP_PLAYERS players. */
export function canEnterSpaceInCoop(teamSize: number): { ok: boolean; reason: string | null } {
  if (teamSize > MAX_COOP_PLAYERS) {
    return {
      ok: false,
      reason: `Max team size in Space is ${MAX_COOP_PLAYERS} players.`,
    };
  }
  return { ok: true, reason: null };
}

/** Verifies every team member has unlocked the Space Portal (Cosmic weapon + Depth 30 Duck Boss). */
export function canTeamEnterSpace(
  members: readonly CoopMemberSummary[],
): { ok: boolean; reason: string | null } {
  if (members.length > MAX_COOP_PLAYERS) {
    return {
      ok: false,
      reason: `Max team size in Space is ${MAX_COOP_PLAYERS} players.`,
    };
  }
  for (const m of members) {
    if (!m.spacePortalUnlocked) {
      return {
        ok: false,
        reason: `Cannot enter Space: ${m.name} has not unlocked the Space Portal yet (Cosmic weapon + Depth 30 Duck Boss required).`,
      };
    }
  }
  return { ok: true, reason: null };
}

/** Verifies every team member has unlocked the target cave depth before entering/descending. */
export function canTeamEnterDepth(
  members: readonly CoopMemberSummary[],
  targetDepth: number,
): { ok: boolean; reason: string | null } {
  const safeTarget = Math.max(1, Math.round(targetDepth));
  for (const m of members) {
    const unlocked = Math.max(1, m.maxDepthReached ?? 1);
    if (unlocked < safeTarget) {
      return {
        ok: false,
        reason: `Cannot enter Depth ${safeTarget}: ${m.name} has only unlocked up to Depth ${unlocked}.`,
      };
    }
  }
  return { ok: true, reason: null };
}

export interface CoopLootPool {
  ores: Array<{ oreId: OreId; amount: number }>;
  gems: SocketGem[];
  essences: number;
  gold: number;
  gemFragments: number;
}

export interface CoopLootShare {
  memberId: string;
  ores: Array<{ oreId: OreId; amount: number }>;
  gems: SocketGem[];
  essences: number;
  gold: number;
  gemFragments: number;
}

function emptyShare(memberId: string): CoopLootShare {
  return {
    memberId,
    ores: [],
    gems: [],
    essences: 0,
    gold: 0,
    gemFragments: 0,
  };
}

function splitIntegerEvenly(total: number, count: number, offset: number): number[] {
  const safeTotal = Math.max(0, Math.round(total));
  const shares = new Array<number>(count).fill(Math.floor(safeTotal / count));
  const rem = safeTotal % count;
  for (let i = 0; i < rem; i++) {
    shares[(offset + i) % count] += 1;
  }
  return shares;
}

/**
 * Multiplies a loot bundle by the co-op loot multiplier and splits every ore,
 * currency, and gem fairly across all team members without losing remainders.
 */
export function splitLootAcrossTeam(
  pool: CoopLootPool,
  memberIds: readonly string[],
  rng: () => number = Math.random,
): CoopLootShare[] {
  const uniqueIds = memberIds.length > 0 ? Array.from(new Set(memberIds)).slice(0, MAX_COOP_PLAYERS) : [];
  if (uniqueIds.length === 0) return [];
  const count = uniqueIds.length;
  const mult = getCoopLootMult(count);
  const shares = uniqueIds.map((id) => emptyShare(id));

  let startIdx = Math.floor(rng() * count) % count;

  // Consolidate ores by oreId first so splitting is fair across identical drops.
  const oreTotals = new Map<OreId, number>();
  for (const entry of pool.ores) {
    if (entry.amount <= 0) continue;
    oreTotals.set(entry.oreId, (oreTotals.get(entry.oreId) ?? 0) + entry.amount);
  }
  for (const [oreId, rawAmt] of oreTotals.entries()) {
    const boosted = Math.max(1, Math.round(rawAmt * mult));
    const parts = splitIntegerEvenly(boosted, count, startIdx);
    startIdx = (startIdx + (boosted % count)) % count;
    for (let i = 0; i < count; i++) {
      if (parts[i] > 0) {
        shares[i].ores.push({ oreId, amount: parts[i] });
      }
    }
  }

  // Split currencies with the same multiplier.
  const boostedEssences = pool.essences > 0 ? Math.max(1, Math.round(pool.essences * mult)) : 0;
  if (boostedEssences > 0) {
    const parts = splitIntegerEvenly(boostedEssences, count, startIdx);
    startIdx = (startIdx + (boostedEssences % count)) % count;
    for (let i = 0; i < count; i++) shares[i].essences += parts[i];
  }

  const boostedGold = pool.gold > 0 ? Math.max(1, Math.round(pool.gold * mult)) : 0;
  if (boostedGold > 0) {
    const parts = splitIntegerEvenly(boostedGold, count, startIdx);
    startIdx = (startIdx + (boostedGold % count)) % count;
    for (let i = 0; i < count; i++) shares[i].gold += parts[i];
  }

  const boostedFragments = pool.gemFragments > 0 ? Math.max(1, Math.round(pool.gemFragments * mult)) : 0;
  if (boostedFragments > 0) {
    const parts = splitIntegerEvenly(boostedFragments, count, startIdx);
    startIdx = (startIdx + (boostedFragments % count)) % count;
    for (let i = 0; i < count; i++) shares[i].gemFragments += parts[i];
  }

  // Distribute gems round-robin starting at rotated offset so nobody always loses gems.
  for (let i = 0; i < pool.gems.length; i++) {
    const gem = pool.gems[i];
    const targetIdx = (startIdx + i) % count;
    shares[targetIdx].gems.push({
      ...gem,
      id: `${gem.id}-s${targetIdx}`,
    });
  }

  return shares;
}

// ---------------------------------------------------------------------------
// Unanimous Vote (Descend Depth / Enter Secret Dungeon)
// ---------------------------------------------------------------------------

export type CoopVoteKind = 'enter_cave' | 'descend' | 'enter_dungeon' | 'enter_space';
export type CoopVoteDecision = 'agree' | 'decline';
export type CoopVoteOutcome = 'pending' | 'approved' | 'declined' | 'expired';

export interface CoopVoteState {
  id: string;
  kind: CoopVoteKind;
  targetDepth: number;
  seed: number;
  proposerId: string;
  proposerName: string;
  memberIds: string[];
  votes: Record<string, CoopVoteDecision>;
  expiresAt: number;
}

export function createCoopVote(
  params: {
    id: string;
    kind: CoopVoteKind;
    targetDepth: number;
    seed: number;
    proposerId: string;
    proposerName: string;
    memberIds: readonly string[];
    nowMs: number;
    timeoutSec?: number;
  },
): CoopVoteState {
  const uniqueMembers = Array.from(new Set(params.memberIds)).slice(0, MAX_COOP_PLAYERS);
  const votes: Record<string, CoopVoteDecision> = {};
  if (uniqueMembers.includes(params.proposerId)) {
    votes[params.proposerId] = 'agree';
  }
  return {
    id: params.id,
    kind: params.kind,
    targetDepth: params.targetDepth,
    seed: params.seed,
    proposerId: params.proposerId,
    proposerName: params.proposerName,
    memberIds: uniqueMembers,
    votes,
    expiresAt: params.nowMs + (params.timeoutSec ?? COOP_VOTE_TIMEOUT_SEC) * 1000,
  };
}

export function castCoopVote(
  vote: CoopVoteState,
  memberId: string,
  decision: CoopVoteDecision,
): CoopVoteState {
  if (!vote.memberIds.includes(memberId)) return vote;
  return {
    ...vote,
    votes: {
      ...vote.votes,
      [memberId]: decision,
    },
  };
}

export function evaluateCoopVote(vote: CoopVoteState, nowMs: number): CoopVoteOutcome {
  for (const id of vote.memberIds) {
    if (vote.votes[id] === 'decline') return 'declined';
  }
  const allAgreed =
    vote.memberIds.length > 0 && vote.memberIds.every((id) => vote.votes[id] === 'agree');
  if (allAgreed) return 'approved';
  if (nowMs >= vote.expiresAt) return 'expired';
  return 'pending';
}

export function countAgreedVotes(vote: CoopVoteState): number {
  let count = 0;
  for (const id of vote.memberIds) {
    if (vote.votes[id] === 'agree') count += 1;
  }
  return count;
}

// ---------------------------------------------------------------------------
// Peer-to-Peer Player Trading (Gears, Ores, Gems, Currencies)
// ---------------------------------------------------------------------------

export interface TradeInventorySnapshot {
  backpackGear: ForgedGearItem[];
  ores: OreInventory;
  gems: SocketGem[];
  gold: number;
  essences: number;
  gemFragments: number;
}

export interface TradeOffer {
  gears: ForgedGearItem[];
  ores: Partial<Record<OreId, number>>;
  gems: SocketGem[];
  gold: number;
  essences: number;
  gemFragments: number;
}

export interface CoopTradeSession {
  tradeId: string;
  peerAId: string;
  peerBId: string;
  offerA: TradeOffer;
  offerB: TradeOffer;
  readyA: boolean;
  readyB: boolean;
  confirmedA: boolean;
  confirmedB: boolean;
}

export function createEmptyTradeOffer(): TradeOffer {
  return {
    gears: [],
    ores: {},
    gems: [],
    gold: 0,
    essences: 0,
    gemFragments: 0,
  };
}

export function isTradeOfferEmpty(offer: TradeOffer): boolean {
  const hasOre = Object.values(offer.ores).some((v) => (v ?? 0) > 0);
  return (
    offer.gears.length === 0 &&
    offer.gems.length === 0 &&
    !hasOre &&
    offer.gold <= 0 &&
    offer.essences <= 0 &&
    offer.gemFragments <= 0
  );
}

/** Changing any offer resets both Ready and Confirm flags to prevent bait-and-switch scams. */
export function updateTradeOfferInSession(
  session: CoopTradeSession,
  side: 'A' | 'B',
  nextOffer: TradeOffer,
): CoopTradeSession {
  return {
    ...session,
    offerA: side === 'A' ? nextOffer : session.offerA,
    offerB: side === 'B' ? nextOffer : session.offerB,
    readyA: false,
    readyB: false,
    confirmedA: false,
    confirmedB: false,
  };
}

export function validateTradeOffer(
  inv: TradeInventorySnapshot,
  offer: TradeOffer,
): { ok: boolean; reason: string | null } {
  if (offer.gold < 0 || !Number.isFinite(offer.gold) || Math.floor(offer.gold) > inv.gold) {
    return { ok: false, reason: 'Not enough Gold for this trade offer.' };
  }
  if (
    offer.essences < 0 ||
    !Number.isFinite(offer.essences) ||
    Math.floor(offer.essences) > inv.essences
  ) {
    return { ok: false, reason: 'Not enough Monster Essences for this trade offer.' };
  }
  if (
    offer.gemFragments < 0 ||
    !Number.isFinite(offer.gemFragments) ||
    Math.floor(offer.gemFragments) > inv.gemFragments
  ) {
    return { ok: false, reason: 'Not enough Gem Fragments for this trade offer.' };
  }
  for (const [rawId, rawAmt] of Object.entries(offer.ores)) {
    const amt = Math.floor(rawAmt ?? 0);
    if (amt < 0) return { ok: false, reason: 'Invalid ore amount in trade offer.' };
    if (amt > 0) {
      const oreId = rawId as OreId;
      if ((inv.ores[oreId] ?? 0) < amt) {
        return { ok: false, reason: `Not enough ${oreId} ore for this trade offer.` };
      }
    }
  }
  const availableGearIds = new Set(inv.backpackGear.map((g) => g.id).filter(Boolean));
  const seenGearIds = new Set<string>();
  for (const gear of offer.gears) {
    if (!gear.id || !availableGearIds.has(gear.id) || seenGearIds.has(gear.id)) {
      return { ok: false, reason: `Offered gear "${gear.name}" is no longer in your backpack.` };
    }
    seenGearIds.add(gear.id);
  }
  const availableGemIds = new Set(inv.gems.map((g) => g.id));
  const seenGemIds = new Set<string>();
  for (const gem of offer.gems) {
    if (!availableGemIds.has(gem.id) || seenGemIds.has(gem.id)) {
      return { ok: false, reason: 'Offered gem is no longer in your bag.' };
    }
    seenGemIds.add(gem.id);
  }
  return { ok: true, reason: null };
}

/**
 * Applies a single participant's delta (subtracting what they give, adding what they receive).
 * Returns a fresh snapshot without mutating the input.
 */
export function applyTradeDelta(
  inv: TradeInventorySnapshot,
  give: TradeOffer,
  receive: TradeOffer,
): TradeInventorySnapshot {
  const giveGearIds = new Set(give.gears.map((g) => g.id).filter(Boolean));
  const nextGear = [
    ...inv.backpackGear.filter((g) => !g.id || !giveGearIds.has(g.id)),
    ...receive.gears.map((g) => ({
      ...g,
      id: g.id ?? `tr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    })),
  ];

  const giveGemIds = new Set(give.gems.map((g) => g.id));
  const nextGems = [
    ...inv.gems.filter((g) => !giveGemIds.has(g.id)),
    ...receive.gems.map((g) => ({
      ...g,
      id: `gem-tr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    })),
  ];

  const nextOres: OreInventory = { ...inv.ores };
  for (const [rawId, rawAmt] of Object.entries(give.ores)) {
    const oreId = rawId as OreId;
    const amt = Math.max(0, Math.floor(rawAmt ?? 0));
    if (amt > 0) nextOres[oreId] = Math.max(0, (nextOres[oreId] ?? 0) - amt);
  }
  for (const [rawId, rawAmt] of Object.entries(receive.ores)) {
    const oreId = rawId as OreId;
    const amt = Math.max(0, Math.floor(rawAmt ?? 0));
    if (amt > 0) nextOres[oreId] = (nextOres[oreId] ?? 0) + amt;
  }

  return {
    backpackGear: nextGear,
    ores: nextOres,
    gems: nextGems,
    gold: Math.max(0, inv.gold - Math.floor(give.gold) + Math.floor(receive.gold)),
    essences: Math.max(0, inv.essences - Math.floor(give.essences) + Math.floor(receive.essences)),
    gemFragments: Math.max(
      0,
      inv.gemFragments - Math.floor(give.gemFragments) + Math.floor(receive.gemFragments),
    ),
  };
}

// ---------------------------------------------------------------------------
// Shared Types for Presence & Live Forging Events
// ---------------------------------------------------------------------------

export interface CoopMemberSummary {
  id: string;
  name: string;
  zone: ZoneKind;
  depth: number;
  hp: number;
  maxHp: number;
  isHost: boolean;
  isForging: boolean;
  luckBonus?: number;
  maxDepthReached?: number;
  spacePortalUnlocked?: boolean;
  activeTool?: 'weapon' | 'pickaxe';
  armorColor: string;
  armorAccent: string;
  weaponColor: string;
  weaponAccent: string;
  weaponName: string;
  weaponType?: WeaponType;
  pickaxeColor?: string;
  pickaxeAccent?: string;
  isCosmic: boolean;
  isCelestial: boolean;
}

export interface CoopPoseSnapshot {
  id: string;
  zone: ZoneKind;
  depth: number;
  caveSeed?: number;
  spaceSeed?: number;
  x: number;
  y: number;
  facing: 1 | -1;
  walkDist: number;
  hp: number;
  maxHp: number;
  isForging: boolean;
  luckBonus?: number;
  maxDepthReached?: number;
  spacePortalUnlocked?: boolean;
  activeTool?: 'weapon' | 'pickaxe';
  weaponType?: WeaponType;
  pickaxeColor?: string;
  pickaxeAccent?: string;
  isPickaxeCosmic?: boolean;
  isPickaxeCelestial?: boolean;
  swingActive: boolean;
  swingAngle: number;
  rollActive: boolean;
  armorColor: string;
  armorAccent: string;
  weaponColor: string;
  weaponAccent: string;
  isCosmic: boolean;
  isCelestial: boolean;
}

export type CoopForgeEventKind = 'heat' | 'strike' | 'quench' | 'complete' | 'orbit_lost';

export interface CoopForgeEvent {
  eventId: string;
  peerId: string;
  peerName: string;
  x: number;
  y: number;
  kind: CoopForgeEventKind;
  label: string;
  color: string;
}

export interface CoopSwingRiderState {
  instanceId: string;
  peerId: string;
  peerName: string;
  angle: number;
  omega: number;
  fullLoops: number;
}

export interface CoopRoastingPeer {
  peerId: string;
  peerName: string;
  instanceId: string | null;
  distance: number;
  roast: number;
  finished: boolean;
}

