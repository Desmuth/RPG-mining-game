import assert from 'node:assert/strict';
import test from 'node:test';
import { EMPTY_INVENTORY, ENEMY_CONFIGS } from './data';
import { canSmeltAlloy, generateCaveFloor, getAlloyRequiredFuelTier, smeltAlloy } from './logic';
import {
  FUEL_TIERS,
  GACHA_COIN_EXCHANGE,
  SEASON_1_WINTER,
  SKINS_CATALOG,
  buyFuelFromShop,
  createDefaultFuelInventory,
  createInitialSkinsState,
  equipSkinOnState,
  findAvailableFuelTier,
  formatSeasonCountdown,
  getActiveSeason,
  redeemGachaCoins,
  rollSkinGachaOnce,
  shouldResetForNewSeason,
  unequipSkinSlotOnState,
  weaponTypeToSkinSlot,
} from './seasonsAndSkins';
import {
  createInitialTribeState,
  generateDailyMissions,
  getTribalPassLevels,
  joinTribe,
  normalizeTribeState,
  resetTribeStateForNewSeason,
} from './tribeLogic';

function makeSeededRng(values: number[]): () => number {
  let i = 0;
  return () => {
    const v = values[i % values.length];
    i += 1;
    return v;
  };
}

test('Season 1 is Winter & Christmas ending March 1, 2027 and rotates every 2 months', () => {
  const dec2026 = Date.parse('2026-12-29T00:00:00.000Z');
  const active = getActiveSeason(dec2026);
  assert.equal(active.id, SEASON_1_WINTER.id);
  assert.equal(active.name, 'Winter & Christmas');
  assert.equal(SEASON_1_WINTER.endsAtIso, '2027-03-01T00:00:00.000Z');
  assert.match(formatSeasonCountdown(active, dec2026), /Ends Mar 1/);

  const mar2027 = Date.parse('2027-03-02T00:00:00.000Z');
  const season2 = getActiveSeason(mar2027);
  assert.equal(season2.number, 2);
  assert.notEqual(season2.id, SEASON_1_WINTER.id);

  const may2027 = Date.parse('2027-05-05T00:00:00.000Z');
  const season3 = getActiveSeason(may2027);
  assert.equal(season3.number, 3);
  assert.notEqual(season3.id, season2.id);

  assert.equal(shouldResetForNewSeason('winter_christmas_s1', dec2026), false);
  assert.equal(shouldResetForNewSeason('winter_christmas_s1', mar2027), true);
  assert.equal(shouldResetForNewSeason(null, dec2026), false);
});

test('new season resets tribe pass and allows re-choosing tribe', () => {
  let state = createInitialTribeState(Date.parse('2026-12-29T00:00:00.000Z'));
  state = joinTribe(state, 'red', Date.parse('2026-12-29T00:00:00.000Z'));
  state = { ...state, questPoints: 1500, claimedPassLevels: [1, 2, 3], seasonId: 'winter_christmas_s1' };

  const mar2027 = Date.parse('2027-03-05T00:00:00.000Z');
  const reset = resetTribeStateForNewSeason(state, mar2027);
  assert.equal(reset.tribeId, null);
  assert.equal(reset.questPoints, 0);
  assert.deepEqual(reset.claimedPassLevels, []);
  assert.equal(reset.seasonId, getActiveSeason(mar2027).id);

  // normalizeTribeState auto-resets when active season changes
  const normalized = normalizeTribeState(state, mar2027);
  assert.equal(normalized.tribeId, null);
  assert.equal(normalized.questPoints, 0);
});

test('coal/fuel never drops in caves or from enemies, and daily missions exclude coal', () => {
  for (let d = 1; d <= 20; d += 3) {
    const cave = generateCaveFloor(d, 500 + d);
    for (const rock of cave.ores) {
      for (const drop of rock.drops) {
        assert.notEqual(drop.oreId, 'coal', `unexpected coal drop on depth ${d}`);
      }
    }
  }
  for (const [key, cfg] of Object.entries(ENEMY_CONFIGS)) {
    const drops = (cfg as { drops?: string[] }).drops ?? [];
    assert.ok(!drops.includes('coal'), `enemy ${key} should not drop coal`);
  }
  const dailies = generateDailyMissions('red', '2026-12-29');
  for (const m of dailies) {
    assert.notEqual(m.oreId, 'coal', 'daily handover mission should not request coal');
  }
});

test('Coal Shop sells tiered fuel and better alloys require better fuel levels', () => {
  assert.equal(FUEL_TIERS.length, 5);
  let inv = createDefaultFuelInventory();
  const buy1 = buyFuelFromShop(100, inv, 1, 2);
  assert.equal(buy1.ok, true);
  assert.equal(buy1.nextGold, 50);
  assert.equal(buy1.nextFuelInv[1], 2);
  inv = buy1.nextFuelInv;

  const fail = buyFuelFromShop(50, inv, 5, 1);
  assert.equal(fail.ok, false);

  const stash = EMPTY_INVENTORY();
  stash.copper = 3;
  stash.mythril = 3;
  stash.starcore = 3;

  // Copper (T1) requires Lv 1 fuel
  assert.equal(getAlloyRequiredFuelTier(['copper', 'copper', 'copper']), 1);
  assert.equal(canSmeltAlloy(stash, ['copper', 'copper', 'copper'], inv), true);

  // Mythril (T4) requires Lv 3 fuel — Lv 1 fuel is not enough!
  const mythrilReq = getAlloyRequiredFuelTier(['mythril', 'mythril', 'mythril']);
  assert.ok(mythrilReq >= 3);
  assert.equal(findAvailableFuelTier(inv, mythrilReq), null);
  assert.equal(canSmeltAlloy(stash, ['mythril', 'mythril', 'mythril'], inv), false);

  // Buying Lv 5 Starcore Ember smelts any ore tier
  const buy5 = buyFuelFromShop(5000, inv, 5, 1);
  assert.equal(buy5.ok, true);
  assert.equal(canSmeltAlloy(stash, ['starcore', 'starcore', 'starcore'], buy5.nextFuelInv), true);
  const smelted = smeltAlloy(stash, ['starcore', 'starcore', 'starcore'], 'test_alloy', buy5.nextFuelInv);
  assert.ok(smelted);
  assert.equal(smelted.usedFuelTier, 5);
  assert.equal(smelted.nextFuelInv?.[5], 0);
});

test('Tribal Pass includes seasonal skins and gacha coins for both Red and Blue tribes', () => {
  for (const tid of ['red', 'blue'] as const) {
    const pass = getTribalPassLevels(tid);
    assert.equal(pass.length, 100);
    const skins = pass.filter((p) => p.reward.kind === 'skin');
    const coins = pass.filter((p) => p.reward.kind === 'gacha_coin');
    assert.ok(skins.length >= 5, `${tid} pass should include seasonal skins`);
    assert.ok(coins.length >= 5, `${tid} pass should include gacha coins`);
    for (const s of skins) {
      if (s.reward.kind === 'skin') {
        const sid = s.reward.skinId;
        assert.ok(
          SKINS_CATALOG.some((def) => def.id === sid),
          `pass skin ${sid} must exist in SKINS_CATALOG`,
        );
      }
    }
  }
});

test('Gacha coins redeem with 1000G, 100 essences, or 10 gem fragments', () => {
  const wallet = { gold: 1000, essences: 100, gemFragments: 10, gachaCoins: 0 };
  assert.equal(GACHA_COIN_EXCHANGE.gold, 1000);
  assert.equal(GACHA_COIN_EXCHANGE.essences, 100);
  assert.equal(GACHA_COIN_EXCHANGE.gemFragments, 10);

  const r1 = redeemGachaCoins('gold', 1, wallet);
  assert.equal(r1.ok, true);
  assert.equal(r1.gold, 0);
  assert.equal(r1.gachaCoins, 1);

  const r2 = redeemGachaCoins('essences', 1, r1);
  assert.equal(r2.ok, true);
  assert.equal(r2.essences, 0);
  assert.equal(r2.gachaCoins, 2);

  const r3 = redeemGachaCoins('gemFragments', 1, r2);
  assert.equal(r3.ok, true);
  assert.equal(r3.gemFragments, 0);
  assert.equal(r3.gachaCoins, 3);

  const fail = redeemGachaCoins('gold', 1, r3);
  assert.equal(fail.ok, false);
});

test('Skin Gacha respects 3% major, 10% minor, 87% currency branches and refunds duplicates', () => {
  let state = { ...createInitialSkinsState(), gachaCoins: 5 };

  // Roll < 0.03 -> major seasonal skin
  const maj = rollSkinGachaOnce(state, SEASON_1_WINTER.id, makeSeededRng([0.01, 0.0]));
  assert.equal(maj.ok, true);
  assert.equal(maj.result?.kind, 'major_skin');
  assert.equal(maj.result?.isDuplicate, false);
  assert.equal(maj.result?.skin?.rarity, 'major');
  state = maj.nextState;

  // Duplicate major skin -> refunds shards + gold
  const dup = rollSkinGachaOnce(state, SEASON_1_WINTER.id, makeSeededRng([0.01, 0.0]));
  assert.equal(dup.ok, true);
  assert.equal(dup.result?.kind, 'major_skin');
  assert.equal(dup.result?.isDuplicate, true);
  assert.ok((dup.result?.fragmentAmount ?? 0) > 0);
  assert.ok((dup.result?.goldAmount ?? 0) > 0);
  state = dup.nextState;

  // 0.03 <= roll < 0.13 -> minor skin
  const min = rollSkinGachaOnce(state, SEASON_1_WINTER.id, makeSeededRng([0.08, 0.0]));
  assert.equal(min.ok, true);
  assert.equal(min.result?.kind, 'minor_skin');
  assert.equal(min.result?.skin?.rarity, 'minor');
  state = min.nextState;

  // Equip & unequip skin
  const minorId = min.result!.skin!.id;
  const minorSlot = min.result!.skin!.slot;
  state = equipSkinOnState(state, minorId);
  assert.equal(state.equippedSkins[minorSlot], minorId);
  state = unequipSkinSlotOnState(state, minorSlot);
  assert.equal(state.equippedSkins[minorSlot], undefined);

  // roll >= 0.13 -> currency (gold / essences / gem_fragments)
  const cur = rollSkinGachaOnce(state, SEASON_1_WINTER.id, makeSeededRng([0.5, 0.2, 0.5]));
  assert.equal(cur.ok, true);
  assert.equal(cur.result?.kind, 'gold');
  assert.ok((cur.result?.goldAmount ?? 0) > 0);
});

test('every catalog skin has a unique custom silhouette shape instead of color swaps', async () => {
  const { getSkinShapeKind } = await import('./skinArt');
  const seen = new Set<string>();
  for (const skin of SKINS_CATALOG) {
    const shape = getSkinShapeKind(skin.id);
    assert.ok(shape, `skin ${skin.id} must define a custom shape silhouette`);
    assert.ok(!seen.has(shape!), `duplicate silhouette shape ${shape} on ${skin.id}`);
    seen.add(shape!);
  }
  assert.equal(seen.size, SKINS_CATALOG.length);
});

test('Omni-Blade uses the equipped katana skin slot and gacha mass redeem works for bulk quantities', () => {
  assert.equal(weaponTypeToSkinSlot('katana'), 'weapon_katana');
  assert.equal(weaponTypeToSkinSlot('master'), 'weapon_katana');
  assert.equal(weaponTypeToSkinSlot('sword'), 'weapon_sword');
  assert.equal(weaponTypeToSkinSlot('dagger'), 'weapon_dagger');
  assert.equal(weaponTypeToSkinSlot('greataxe'), 'weapon_greataxe');

  const bulkWallet = { gold: 12500, essences: 350, gemFragments: 140, gachaCoins: 2 };
  const afterGold = redeemGachaCoins('gold', 12, bulkWallet);
  assert.equal(afterGold.ok, true);
  assert.equal(afterGold.gold, 500);
  assert.equal(afterGold.gachaCoins, 14);
  const afterEss = redeemGachaCoins('essences', 3, afterGold);
  assert.equal(afterEss.ok, true);
  assert.equal(afterEss.essences, 50);
  assert.equal(afterEss.gachaCoins, 17);
  const afterFrag = redeemGachaCoins('gemFragments', 14, afterEss);
  assert.equal(afterFrag.ok, true);
  assert.equal(afterFrag.gemFragments, 0);
  assert.equal(afterFrag.gachaCoins, 31);
});
