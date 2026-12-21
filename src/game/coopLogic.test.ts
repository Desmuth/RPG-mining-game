import assert from 'node:assert/strict';
import test from 'node:test';
import { EMPTY_INVENTORY } from './data';
import {
  MAX_COOP_PLAYERS,
  applyTradeDelta,
  canEnterSpaceInCoop,
  castCoopVote,
  coopRoomCodeToPeerId,
  countAgreedVotes,
  createCoopVote,
  createEmptyTradeOffer,
  evaluateCoopVote,
  getCoopLootMult,
  getCoopMonsterHpMult,
  splitLootAcrossTeam,
  updateTradeOfferInSession,
  validateTradeOffer,
  type TradeInventorySnapshot,
} from './coopLogic';

test('coopRoomCodeToPeerId normalizes codes and isolates namespace from PvP', () => {
  assert.equal(coopRoomCodeToPeerId('mine!'), 'hh-coop-v1-MINE');
  assert.equal(MAX_COOP_PLAYERS, 4);
});

test('monster HP scaling increases monotonically up to 4 players', () => {
  assert.equal(getCoopMonsterHpMult(1), 1.0);
  assert.ok(getCoopMonsterHpMult(2) > getCoopMonsterHpMult(1));
  assert.ok(getCoopMonsterHpMult(3) > getCoopMonsterHpMult(2));
  assert.ok(getCoopMonsterHpMult(4) > getCoopMonsterHpMult(3));
  assert.equal(getCoopMonsterHpMult(9), getCoopMonsterHpMult(4));
});

test('loot multiplier increases with team size and splits total fairly without losing items', () => {
  assert.equal(getCoopLootMult(1), 1.0);
  assert.equal(getCoopLootMult(2), 1.5);
  assert.equal(getCoopLootMult(3), 2.0);
  assert.equal(getCoopLootMult(4), 2.5);

  const shares = splitLootAcrossTeam(
    {
      ores: [{ oreId: 'iron', amount: 4 }],
      gems: [
        { id: 'g1', type: 'ruby', level: 2 },
        { id: 'g2', type: 'sapphire', level: 1 },
      ],
      essences: 10,
      gold: 100,
      gemFragments: 5,
    },
    ['p1', 'p2', 'p3'],
    () => 0,
  );

  assert.equal(shares.length, 3);
  const totalIron = shares.reduce(
    (sum, s) => sum + (s.ores.find((o) => o.oreId === 'iron')?.amount ?? 0),
    0,
  );
  assert.equal(totalIron, Math.round(4 * 2.0));
  assert.equal(
    shares.reduce((sum, s) => sum + s.essences, 0),
    Math.round(10 * 2.0),
  );
  assert.equal(
    shares.reduce((sum, s) => sum + s.gold, 0),
    Math.round(100 * 2.0),
  );
  assert.equal(
    shares.reduce((sum, s) => sum + s.gemFragments, 0),
    Math.round(5 * 2.0),
  );
  assert.equal(
    shares.reduce((sum, s) => sum + s.gems.length, 0),
    2,
  );
});

test('space entry is allowed solo and blocked when in a team', () => {
  assert.equal(canEnterSpaceInCoop(1).ok, true);
  const blocked = canEnterSpaceInCoop(2);
  assert.equal(blocked.ok, false);
  assert.match(blocked.reason ?? '', /Space/i);
});

test('unanimous vote requires every teammate to agree, cancels on decline or timeout', () => {
  let vote = createCoopVote({
    id: 'v1',
    kind: 'descend',
    targetDepth: 3,
    seed: 1234,
    proposerId: 'p1',
    proposerName: 'Host',
    memberIds: ['p1', 'p2', 'p3'],
    nowMs: 1000,
    timeoutSec: 20,
  });
  assert.equal(countAgreedVotes(vote), 1);
  assert.equal(evaluateCoopVote(vote, 2000), 'pending');

  vote = castCoopVote(vote, 'p2', 'agree');
  assert.equal(countAgreedVotes(vote), 2);
  assert.equal(evaluateCoopVote(vote, 2000), 'pending');

  // Timeout before p3 votes
  assert.equal(evaluateCoopVote(vote, 22000), 'expired');

  // All agreed -> approved
  const approved = castCoopVote(vote, 'p3', 'agree');
  assert.equal(evaluateCoopVote(approved, 3000), 'approved');

  // Single decline cancels
  const declined = castCoopVote(vote, 'p3', 'decline');
  assert.equal(evaluateCoopVote(declined, 3000), 'declined');
});

test('trading validates ownership, resets ready on offer changes, and swaps atomically', () => {
  const gearA = {
    id: 'gear-a',
    category: 'weapon' as const,
    name: 'Iron Sword',
    materialName: 'Iron',
    qualityLabel: 'Fine',
    qualityPoints: 60,
    oreCount: 2,
    unlockTier: 2,
    color: '#94a3b8',
    accentColor: '#e2e8f0',
    damage: 18,
    range: 46,
    knockback: 180,
    cooldown: 0.34,
    minePower: 0,
    mineCooldown: 0.4,
    maxHp: 0,
    lightRadius: 0,
  };

  const invA: TradeInventorySnapshot = {
    backpackGear: [gearA],
    ores: { ...EMPTY_INVENTORY(), iron: 10 },
    gems: [{ id: 'gem-1', type: 'ruby', level: 2 }],
    gold: 200,
    essences: 50,
    gemFragments: 20,
  };
  const invB: TradeInventorySnapshot = {
    backpackGear: [],
    ores: { ...EMPTY_INVENTORY(), copper: 12 },
    gems: [],
    gold: 50,
    essences: 10,
    gemFragments: 15,
  };

  const offerA = {
    ...createEmptyTradeOffer(),
    gears: [gearA],
    ores: { iron: 4 },
    gems: [{ id: 'gem-1', type: 'ruby' as const, level: 2 }],
    gold: 25,
  };
  const offerB = {
    ...createEmptyTradeOffer(),
    ores: { copper: 6 },
    essences: 10,
    gemFragments: 5,
  };

  assert.equal(validateTradeOffer(invA, offerA).ok, true);
  assert.equal(validateTradeOffer(invA, { ...offerA, gold: 999 }).ok, false);
  assert.equal(validateTradeOffer(invB, offerB).ok, true);

  // Ready resets when either offer changes
  const session = {
    tradeId: 't1',
    peerAId: 'A',
    peerBId: 'B',
    offerA,
    offerB,
    readyA: true,
    readyB: true,
    confirmedA: true,
    confirmedB: false,
  };
  const updated = updateTradeOfferInSession(session, 'A', { ...offerA, gold: 10 });
  assert.equal(updated.readyA, false);
  assert.equal(updated.readyB, false);
  assert.equal(updated.confirmedA, false);
  assert.equal(updated.confirmedB, false);

  // Atomic swap
  const nextA = applyTradeDelta(invA, offerA, offerB);
  const nextB = applyTradeDelta(invB, offerB, offerA);
  assert.equal(nextA.backpackGear.length, 0);
  assert.equal(nextB.backpackGear.length, 1);
  assert.equal(nextB.backpackGear[0].name, 'Iron Sword');
  assert.equal(nextA.ores.iron, 6);
  assert.equal(nextB.ores.iron, 4);
  assert.equal(nextA.ores.copper, 6);
  assert.equal(nextB.ores.copper, 6);
  assert.equal(nextA.gold, 175);
  assert.equal(nextB.gold, 75);
  assert.equal(nextA.essences, 60);
  assert.equal(nextB.essences, 0);
  assert.equal(nextA.gemFragments, 25);
  assert.equal(nextB.gemFragments, 10);
  assert.equal(nextA.gems.length, 0);
  assert.equal(nextB.gems.length, 1);
});
