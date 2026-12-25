import assert from 'node:assert/strict';
import test from 'node:test';
import { EMPTY_INVENTORY } from './data';
import {
  FURNITURE_CATALOG,
  buildFurniture,
  canPlaceFurnitureAt,
  findNearestValidFurnitureTile,
  normalizeHouseState,
  placeFurniture,
  removePlacedFurniture,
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

  // Origin already occupied by a 2x1 swing at (14, 11)
  const placed = [{ instanceId: 's1', id: 'garden_swing' as const, tx: 14, ty: 11 }];
  const next = findNearestValidFurnitureTile('potted_fern', 14, 11, placed, openGrass);
  assert.ok(next);
  assert.equal(canPlaceFurnitureAt('potted_fern', next.tx, next.ty, placed, openGrass), true);
});

