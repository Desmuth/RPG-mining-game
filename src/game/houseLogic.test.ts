import assert from 'node:assert/strict';
import test from 'node:test';
import { EMPTY_INVENTORY } from './data';
import {
  DEFAULT_STATION_POSITIONS,
  FURNITURE_CATALOG,
  HOUSE_HEIGHT,
  HOUSE_WIDTH,
  MARSHMALLOW_TIERS,
  buildFurniture,
  canPlaceFurnitureAt,
  canUnlockBlueprint,
  computeBossStatueBonuses,
  createSwingState,
  findNearestValidFurnitureTile,
  getEffectiveFurnitureSize,
  getMarshmallowDoneness,
  getMarshmallowHeatRate,
  getPoolConnections,
  getPoolContainingPoint,
  getPoolWaterRect,
  normalizeHouseState,
  placeFurniture,
  pumpSwing,
  removePlacedFurniture,
  stepSwingPhysics,
  unlockBlueprint,
} from './houseLogic';

test('blueprint catalog contains both decor and functional garden furniture items', () => {
  assert.ok(FURNITURE_CATALOG.length >= 8);
  assert.ok(FURNITURE_CATALOG.some((f) => !f.functional), 'must include decor items');
  assert.ok(FURNITURE_CATALOG.some((f) => f.id === 'garden_swing' && f.functional));
  assert.ok(FURNITURE_CATALOG.some((f) => f.id === 'garden_pool' && f.functional));
  assert.ok(FURNITURE_CATALOG.some((f) => f.id === 'potted_fern' && !f.functional));
});

test('unlocking blueprints requires gold and ores and building requires unlocked blueprint and gold', () => {
  const poorStash = { ...EMPTY_INVENTORY(), copper: 1 };
  const richStash = { ...EMPTY_INVENTORY(), copper: 10, iron: 10, nickel: 10 };

  // Cannot unlock without enough ore
  const failOre = unlockBlueprint('potted_fern', [], 500, poorStash);
  assert.equal(failOre.ok, false);
  assert.equal(failOre.nextUnlocked.length, 0);

  // Cannot build before unlocking
  const failLocked = buildFurniture('potted_fern', [], {}, 500);
  assert.equal(failLocked.ok, false);

  // Unlocking deducts gold & ores
  const unlockOk = unlockBlueprint('potted_fern', [], 500, richStash);
  assert.equal(unlockOk.ok, true);
  assert.deepEqual(unlockOk.nextUnlocked, ['potted_fern']);
  assert.equal(unlockOk.nextGold, 400);
  assert.equal(unlockOk.nextStash.copper, 7);

  // Building deducts only gold and increases owned count
  const buildOk = buildFurniture('potted_fern', unlockOk.nextUnlocked, {}, unlockOk.nextGold);
  assert.equal(buildOk.ok, true);
  assert.equal(buildOk.nextOwned.potted_fern, 1);
  assert.equal(buildOk.nextGold, 340);
});

test('placing and picking up garden furniture respects blocked tiles, doorways, and overlaps', () => {
  const openGrass = (x: number, y: number) => x < 2 || y < 3 || x > 28 || y > 18;

  // Doorway walkway (8..9, 9..10) must stay clear
  assert.equal(canPlaceFurnitureAt('potted_fern', 8, 9, [], openGrass), false);
  // Cave mouth (26..28, 11..13) must stay clear
  assert.equal(canPlaceFurnitureAt('potted_fern', 27, 12, [], openGrass), false);
  // Open garden tile works
  assert.equal(canPlaceFurnitureAt('garden_pool', 16, 10, [], openGrass), true);

  const p1 = placeFurniture('garden_pool', 16, 10, { garden_pool: 1 }, [], openGrass, 'inst-1');
  assert.equal(p1.ok, true);
  assert.equal(p1.nextOwned.garden_pool, 0);
  assert.equal(p1.nextPlaced.length, 1);

  // Overlapping tile blocked
  const overlap = placeFurniture('potted_fern', 17, 10, { potted_fern: 1 }, p1.nextPlaced, openGrass, 'inst-2');
  assert.equal(overlap.ok, false);

  // Pick up restores owned count
  const removed = removePlacedFurniture(p1.nextPlaced, p1.nextOwned, 'inst-1');
  assert.equal(removed.ok, true);
  assert.equal(removed.nextPlaced.length, 0);
  assert.equal(removed.nextOwned.garden_pool, 1);
});

test('normalizeHouseState strips unknown IDs and preserves valid saved blueprints/placements', () => {
  const clean = normalizeHouseState({
    unlockedBlueprints: ['potted_fern', 'fake_id', 'potted_fern', 'garden_swing'],
    ownedFurniture: { potted_fern: 2, nope: 99, garden_pool: -3 },
    placedFurniture: [
      { instanceId: 'a', id: 'garden_swing', tx: 14, ty: 11 },
      { instanceId: 'b', id: 'bad_item', tx: 5, ty: 5 },
    ],
  });
  assert.deepEqual(clean.unlockedBlueprints, ['potted_fern', 'garden_swing']);
  assert.deepEqual(clean.ownedFurniture, { potted_fern: 2 });
  assert.equal(clean.placedFurniture.length, 1);
  assert.equal(clean.placedFurniture[0].id, 'garden_swing');
});

test('findNearestValidFurnitureTile skips blocked doorway and occupied tiles to find an open garden spot', () => {
  const openGrass = (x: number, y: number) => x < 2 || y < 3 || x > 28 || y > 18;
  // Origin at blocked doorway (8, 9)
  const found = findNearestValidFurnitureTile('potted_fern', 8, 9, [], openGrass);
  assert.ok(found);
  assert.equal(canPlaceFurnitureAt('potted_fern', found.tx, found.ty, [], openGrass), true);

  // Origin already occupied by a 3x2 swing at (14, 11)
  const placed = [{ instanceId: 's1', id: 'garden_swing' as const, tx: 14, ty: 11 }];
  const next = findNearestValidFurnitureTile('potted_fern', 14, 11, placed, openGrass);
  assert.ok(next);
  assert.equal(canPlaceFurnitureAt('potted_fern', next.tx, next.ty, placed, openGrass), true);
});

test('pool water rect contains player inside pool and excludes stone deck border', () => {
  const placed = [{ instanceId: 'p1', id: 'garden_pool' as const, tx: 15, ty: 10 }];
  const rect = getPoolWaterRect(15, 10, 32);
  assert.equal(rect.w, 80);
  assert.equal(rect.h, 48);
  assert.ok(getPoolContainingPoint(rect.x + 20, rect.y + 20, placed, 32));
  // Outer stone rim pixel should not count as submerged water
  assert.equal(getPoolContainingPoint(15 * 32 + 2, 10 * 32 + 2, placed, 32), null);
});

test('garden swing is 3x2 and fast spam completes a full 360-degree loop', () => {
  const swingDef = FURNITURE_CATALOG.find((f) => f.id === 'garden_swing');
  assert.equal(swingDef?.tileW, 3);
  assert.equal(swingDef?.tileH, 2);

  let s = createSwingState('sw-1');
  let looped = false;
  for (let i = 0; i < 160; i++) {
    if (i % 6 === 0) s = pumpSwing(s);
    const res = stepSwingPhysics(s, 0.016);
    s = res.next;
    if (res.completedLoop) looped = true;
  }
  assert.equal(looped, true);
  assert.ok(s.fullLoops >= 1);
});

test('marshmallow roasting supports all 9 tiers and proximity-based heating rate', () => {
  assert.deepEqual(
    MARSHMALLOW_TIERS.map((t) => t.label),
    [
      'Ice Cold',
      'Cold',
      'Lukewarm',
      'Warm',
      'Hot',
      'Golden',
      'Golden Brown',
      'Brown',
      'Burnt',
    ],
  );
  // Closer to fire heats much faster than far away
  assert.ok(getMarshmallowHeatRate(0.05) > getMarshmallowHeatRate(0.5) * 2);
  assert.ok(getMarshmallowHeatRate(0.5) > getMarshmallowHeatRate(0.95) * 5);

  assert.equal(getMarshmallowDoneness(0.01).id, 'ice_cold');
  assert.equal(getMarshmallowDoneness(0.75).id, 'golden_brown');
  assert.equal(getMarshmallowDoneness(0.75).perfect, true);
  assert.equal(getMarshmallowDoneness(0.99).id, 'burnt');
});

test('expanded cottage is 18x14 and furniture rotation swaps footprint dimensions', () => {
  assert.equal(HOUSE_WIDTH, 18);
  assert.equal(HOUSE_HEIGHT, 14);
  assert.deepEqual(getEffectiveFurnitureSize('garden_swing', 0), { tileW: 3, tileH: 2 });
  assert.deepEqual(getEffectiveFurnitureSize('garden_swing', 1), { tileW: 2, tileH: 3 });
  assert.deepEqual(getEffectiveFurnitureSize('garden_swing', 2), { tileW: 3, tileH: 2 });
  assert.deepEqual(getEffectiveFurnitureSize('garden_swing', 3), { tileW: 2, tileH: 3 });
  assert.deepEqual(getEffectiveFurnitureSize('stone_bench', 1), { tileW: 1, tileH: 2 });
});

test('adjacent garden pools dynamically connect and remove shared borders', () => {
  const placed = [
    { instanceId: 'p1', id: 'garden_pool' as const, tx: 14, ty: 10, zone: 'surface' as const, rotation: 0 as const },
    { instanceId: 'p2', id: 'garden_pool' as const, tx: 17, ty: 10, zone: 'surface' as const, rotation: 0 as const },
  ];
  const c1 = getPoolConnections(placed[0], placed);
  const c2 = getPoolConnections(placed[1], placed);
  assert.equal(c1.e, true);
  assert.equal(c1.w, false);
  assert.equal(c2.w, true);
  assert.equal(c2.e, false);

  const r1 = getPoolWaterRect(14, 10, 32, 0, c1);
  const r2 = getPoolWaterRect(17, 10, 32, 0, c2);
  // Water edges should meet seamlessly with zero gap
  assert.equal(r1.x + r1.w, r2.x);
});

test('boss statues require boss defeat, enforce max 1 built, and grant stat boosts', () => {
  const stash = { ...EMPTY_INVENTORY(), copper: 50, iron: 50, silver: 50, gold: 50, titanium: 50 };
  // Cannot unlock without defeating boss
  const locked = canUnlockBlueprint('statue_mole_king', [], 50000, stash, []);
  assert.equal(locked.ok, false);

  // Can unlock once defeated
  const unlocked = unlockBlueprint('statue_mole_king', [], 50000, stash, ['mole_king']);
  assert.equal(unlocked.ok, true);

  // Build 1 succeeds
  const b1 = buildFurniture('statue_mole_king', unlocked.nextUnlocked, {}, unlocked.nextGold, []);
  assert.equal(b1.ok, true);
  assert.equal(b1.nextOwned.statue_mole_king, 1);

  // Cannot build a second while 1 is owned
  const b2 = buildFurniture('statue_mole_king', unlocked.nextUnlocked, b1.nextOwned, b1.nextGold, []);
  assert.equal(b2.ok, false);

  // Cannot build a second while 1 is placed
  const placed = [
    { instanceId: 'st1', id: 'statue_mole_king' as const, tx: 12, ty: 10, zone: 'surface' as const },
    { instanceId: 'st2', id: 'statue_duck' as const, tx: 14, ty: 10, zone: 'surface' as const },
  ];
  const b3 = buildFurniture('statue_mole_king', unlocked.nextUnlocked, {}, b1.nextGold, placed);
  assert.equal(b3.ok, false);

  // Placed boss statues grant nonzero bonuses
  const bonuses = computeBossStatueBonuses(placed);
  assert.ok(
    bonuses.damagePct > 0 ||
      bonuses.defensePct > 0 ||
      bonuses.hpPct > 0 ||
      bonuses.luckPct > 0 ||
      bonuses.speedPct > 0 ||
      bonuses.cooldownPct > 0 ||
      bonuses.gemDamagePct > 0,
  );
});

test('normalizeHouseState preserves zone, rotation, displayGear, stationPositions, and defeatedBossKinds', () => {
  const clean = normalizeHouseState({
    unlockedBlueprints: ['gear_pedestal'],
    ownedFurniture: { gear_pedestal: 1 },
    placedFurniture: [
      {
        instanceId: 'ped-1',
        id: 'gear_pedestal',
        tx: 5,
        ty: 4,
        zone: 'house',
        rotation: 2,
        displayGear: {
          id: 'g-1',
          name: 'Starblade',
          category: 'weapon',
          weaponType: 'sword',
          tier: 5,
          isCosmic: true,
        },
      },
    ],
    stationPositions: {
      anvil: { tx: 12, ty: 12 },
      furnace: { tx: 7, ty: 12 },
      raceAltar: { tx: 4, ty: 10 },
    },
    defeatedBossKinds: ['mole_king', 'mole_king', 'duck'],
  });

  assert.equal(clean.placedFurniture[0].zone, 'house');
  assert.equal(clean.placedFurniture[0].rotation, 2);
  assert.equal(clean.placedFurniture[0].displayGear?.name, 'Starblade');
  assert.deepEqual(clean.stationPositions.anvil, { tx: 12, ty: 12 });
  assert.deepEqual(clean.stationPositions.furnace, { tx: 7, ty: 12 });
  assert.deepEqual(clean.stationPositions.raceAltar, { tx: 4, ty: 10 });
  assert.deepEqual(clean.defeatedBossKinds, ['mole_king', 'duck']);

  // Missing stationPositions fall back cleanly to defaults
  const fallback = normalizeHouseState({});
  assert.deepEqual(fallback.stationPositions, DEFAULT_STATION_POSITIONS);
});



