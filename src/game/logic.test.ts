import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EMPTY_INVENTORY,
  FORGEABLE_ORE_ORDER,
  GEMS,
  GEM_ORDER,
  LEVELS_PER_REGION,
  MAX_CAVE_DEPTH,
  MAX_GEM_LEVEL,
  ORES,
  ORE_ORDER,
  RARITY_ORDER,
  STARTER_PICKAXE,
  STARTER_WEAPON,
  getBiomeForDepth,
  getBossKindForDepth,
  getLevelInRegion,
  isBossDepth,
} from './data';
import {
  applyCaveDefeat,
  applyCaveTreasureDefeat,
  bankSatchelToStash,
  canEvolveGem,
  canForgeWithCrucible,
  canForgeWithOres,
  canSmeltAlloy,
  canUpgradeGem,
  computeForgedItem,
  computeMiningHit,
  computeWeaponHit,
  deductCrucibleIngredients,
  deductSelectedOres,
  evaluateForgeStrike,
  evolveGem,
  evolveWeaponInfusedGem,
  fuseGemToWeapon,
  generateCaveFloor,
  getGemDisplayName,
  getGemElementalDamage,
  getGemUpgradeCost,
  getMonsterEssenceDrop,
  getStrikeFxConfig,
  redeemSecretCode,
  smeltAlloy,
  upgradeGem,
  upgradeWeaponInfusedGem,
  FORGE_NEEDLE_BASE_SPEED,
  FORGE_NEEDLE_STEP_SPEED,
  GEM_EVOLVE_COST,
  GEM_EVOLVED_ELEMENTAL_DAMAGE,
  TOPAZ_CHAIN_MAX_TARGETS,
  selectLightningChainTargets,
} from './logic';
import type { SocketGem } from './types';

test('every region spans 5 levels and caves spawn 3-5 rare mixed-ore rocks', () => {
  assert.equal(LEVELS_PER_REGION, 5);
  assert.equal(MAX_CAVE_DEPTH, 30);

  // Region 1 is levels 1..5; Region 2 starts at level 6
  assert.equal(getBiomeForDepth(1).region, 1);
  assert.equal(getBiomeForDepth(5).region, 1);
  assert.equal(getLevelInRegion(5), 5);
  assert.equal(getBiomeForDepth(6).region, 2);
  assert.equal(getLevelInRegion(6), 1);

  for (const depth of [1, 5, 6, 15, 25, 30]) {
    const cave = generateCaveFloor(depth, 42);
    const { width, tiles, spawnX, spawnY, ladderDownX, ladderDownY } = cave.grid;

    assert.equal(tiles[spawnY * width + spawnX], 0);
    assert.equal(tiles[spawnY * width + (spawnX + 1)], 0);
    assert.equal(tiles[spawnY * width + (spawnX - 1)], 0);
    assert.equal(tiles[(spawnY + 1) * width + spawnX], 0);
    assert.equal(tiles[(spawnY - 1) * width + spawnX], 2);
    if (depth < MAX_CAVE_DEPTH) {
      assert.equal(tiles[ladderDownY * width + ladderDownX], 3);
    }
    assert.ok(cave.ores.length >= 3 && cave.ores.length <= 5);
    for (const rock of cave.ores) {
      assert.ok(rock.drops.length >= 2, 'each rock should drop a mixture of ores');
    }
    assert.ok(cave.enemies.length >= 4);
  }
});

test('deeper regions unlock higher-tier ore mixtures and stronger monsters', () => {
  const region1 = generateCaveFloor(1, 101);
  const region5 = generateCaveFloor(22, 101);

  const r1OreIds = new Set(region1.ores.flatMap((o) => o.drops.map((d) => d.oreId)));
  const r5OreIds = new Set(region5.ores.flatMap((o) => o.drops.map((d) => d.oreId)));

  assert.ok(r1OreIds.has('copper') && r1OreIds.has('coal'));
  assert.ok(!r1OreIds.has('mythril'));
  assert.ok(r5OreIds.has('mythril') || r5OreIds.has('emberite'));

  const avgR1Hp = region1.enemies.reduce((s, e) => s + e.maxHp, 0) / region1.enemies.length;
  const avgR5Hp = region5.enemies.reduce((s, e) => s + e.maxHp, 0) / region5.enemies.length;
  assert.ok(avgR5Hp > avgR1Hp * 2.5);
});

test('forge strike timing grades return exact quality point tiers', () => {
  assert.deepEqual(
    { grade: evaluateForgeStrike(0).grade, pts: evaluateForgeStrike(0).points },
    { grade: 'god', pts: 10 },
  );
  assert.deepEqual(
    { grade: evaluateForgeStrike(0.08).grade, pts: evaluateForgeStrike(0.08).points },
    { grade: 'perfect', pts: 5 },
  );
  assert.deepEqual(
    { grade: evaluateForgeStrike(-0.18).grade, pts: evaluateForgeStrike(-0.18).points },
    { grade: 'great', pts: 3 },
  );
  assert.deepEqual(
    { grade: evaluateForgeStrike(0.34).grade, pts: evaluateForgeStrike(0.34).points },
    { grade: 'good', pts: 1 },
  );
  assert.deepEqual(
    { grade: evaluateForgeStrike(-0.55).grade, pts: evaluateForgeStrike(-0.55).points },
    { grade: 'ok', pts: 0 },
  );
  assert.deepEqual(
    { grade: evaluateForgeStrike(0.88).grade, pts: evaluateForgeStrike(0.88).points },
    { grade: 'bad', pts: -1 },
  );
});

test('forge hit FX config maps smoke, sparks, slow motion, and holy light to each grade', () => {
  const bad = getStrikeFxConfig('bad');
  const ok = getStrikeFxConfig('ok');
  const good = getStrikeFxConfig('good');
  const great = getStrikeFxConfig('great');
  const perfect = getStrikeFxConfig('perfect');
  const god = getStrikeFxConfig('god');

  assert.ok(bad.smokeCount > 0);
  assert.equal(bad.sparkCount, 0);
  assert.equal(bad.slowMotionMs, 0);

  assert.equal(ok.smokeCount, 0);
  assert.equal(ok.sparkCount, 0);
  assert.equal(ok.slowMotionMs, 0);
  assert.equal(ok.holyLight, false);

  assert.ok(good.sparkCount > 0);
  assert.ok(great.sparkCount > good.sparkCount);
  assert.ok(perfect.sparkCount > great.sparkCount);
  assert.ok(perfect.slowMotionMs > 0 && perfect.slowMotionScale < 0.5);
  assert.equal(perfect.holyLight, false);

  assert.ok(god.slowMotionMs >= perfect.slowMotionMs);
  assert.ok(god.slowMotionScale < 0.5);
  assert.equal(god.holyLight, true);
});

test('all 6 rarities have at least 3 ores and Coal is marked as furnace fuel', () => {
  assert.deepEqual(RARITY_ORDER, [
    'common',
    'uncommon',
    'rare',
    'epic',
    'legendary',
    'mythical',
  ]);

  assert.equal(ORES.coal.isFuel, true);
  assert.equal(ORES.coal.rarity, 'fuel');
  assert.equal(ORES.copper.rarity, 'common');
  assert.equal(ORES.iron.rarity, 'uncommon');
  assert.equal(ORES.silver.rarity, 'rare');
  assert.equal(ORES.gold.rarity, 'epic');
  assert.equal(ORES.emberite.rarity, 'legendary');
  assert.equal(ORES.mythril.rarity, 'legendary');
  assert.equal(ORES.starcore.rarity, 'mythical');

  for (const rarity of RARITY_ORDER) {
    const oresInRarity = FORGEABLE_ORE_ORDER.filter((id) => ORES[id].rarity === rarity);
    assert.ok(
      oresInRarity.length >= 3,
      `rarity ${rarity} should have at least 3 forgeable ores (got ${oresInRarity.length})`,
    );
  }
});

test('crucible validates 1 to 5 non-fuel ores, rejects coal fuel, and deducts duplicates cleanly', () => {
  const inv = EMPTY_INVENTORY();
  inv.copper = 3;
  inv.tin = 2;
  inv.coal = 5;

  assert.equal(canForgeWithOres(inv, []), false);
  assert.equal(canForgeWithOres(inv, ['coal']), false);
  assert.equal(canForgeWithOres(inv, ['copper', 'coal']), false);
  assert.equal(canForgeWithOres(inv, ['copper', 'copper', 'copper', 'copper']), false);
  assert.equal(
    canForgeWithOres(inv, ['copper', 'copper', 'copper', 'tin', 'tin', 'tin']),
    false,
  );
  assert.equal(canForgeWithOres(inv, ['copper', 'copper', 'copper', 'tin']), true);

  const after = deductSelectedOres(inv, ['copper', 'copper', 'tin']);
  assert.ok(after !== null);
  assert.equal(after.copper, 1);
  assert.equal(after.tin, 1);
  assert.equal(after.coal, 5);
});

test('furnace smelts 3 non-fuel ores + 1 coal into boosted alloys usable at the anvil', () => {
  const inv = EMPTY_INVENTORY();
  inv.copper = 2;
  inv.tin = 1;
  inv.emberite = 1;
  inv.mythril = 2;
  inv.coal = 0;

  // Needs coal fuel
  assert.equal(canSmeltAlloy(inv, ['copper', 'copper', 'tin']), false);
  assert.equal(smeltAlloy(inv, ['copper', 'copper', 'tin']), null);

  inv.coal = 2;
  // Cannot put coal into the 3 ore slots or use fewer/more than 3 ores
  assert.equal(canSmeltAlloy(inv, ['copper', 'tin']), false);
  assert.equal(canSmeltAlloy(inv, ['copper', 'tin', 'coal']), false);
  assert.equal(canSmeltAlloy(inv, ['copper', 'copper', 'tin']), true);

  const bronzeRes = smeltAlloy(inv, ['copper', 'copper', 'tin'], 'alloy_bronze_1');
  assert.ok(bronzeRes !== null);
  assert.equal(bronzeRes.alloy.name, 'Bronze Alloy');
  assert.equal(bronzeRes.alloy.rarity, 'common');
  assert.equal(bronzeRes.nextStash.coal, 1);
  assert.equal(bronzeRes.nextStash.copper, 0);
  assert.equal(bronzeRes.nextStash.tin, 0);

  const dragonRes = smeltAlloy(
    bronzeRes.nextStash,
    ['emberite', 'mythril', 'mythril'],
    'alloy_dragon_1',
  );
  assert.ok(dragonRes !== null);
  assert.equal(dragonRes.alloy.name, 'Dragonsteel Alloy');
  assert.equal(dragonRes.alloy.rarity, 'legendary');
  assert.equal(dragonRes.nextStash.coal, 0);

  const alloys = [bronzeRes.alloy, dragonRes.alloy];
  // Can forge at anvil with a smelted alloy + raw ores, and deducts cleanly
  assert.equal(
    canForgeWithCrucible(dragonRes.nextStash, alloys, [
      { kind: 'alloy', alloyId: dragonRes.alloy.id },
      { kind: 'alloy', alloyId: dragonRes.alloy.id },
    ]),
    false,
  );
  assert.equal(
    canForgeWithCrucible(dragonRes.nextStash, alloys, [
      { kind: 'alloy', alloyId: dragonRes.alloy.id },
    ]),
    true,
  );

  const alloyBlade = computeForgedItem(
    'weapon',
    [{ kind: 'alloy', alloyId: dragonRes.alloy.id }],
    10,
    alloys,
  );
  const rawBlade = computeForgedItem('weapon', ['emberite', 'mythril', 'mythril'], 10);
  assert.ok(alloyBlade.damage > rawBlade.damage);

  const deducted = deductCrucibleIngredients(dragonRes.nextStash, alloys, [
    { kind: 'alloy', alloyId: dragonRes.alloy.id },
  ]);
  assert.ok(deducted !== null);
  assert.equal(deducted.nextAlloys.length, 1);
  assert.equal(deducted.nextAlloys[0].id, bronzeRes.alloy.id);
});

test('forged items scale from ore choice, ore count (up to 5), and quality points', () => {
  const oneCopper = computeForgedItem('weapon', ['copper'], 0);
  const fiveCopper = computeForgedItem('weapon', ['copper', 'copper', 'copper', 'copper', 'copper'], 0);
  const fiveCopperPerfect = computeForgedItem(
    'weapon',
    ['copper', 'copper', 'copper', 'copper', 'copper'],
    15,
  );
  const fiveMythrilGod = computeForgedItem(
    'weapon',
    ['mythril', 'mythril', 'mythril', 'mythril', 'mythril'],
    30,
  );

  assert.ok(fiveCopper.damage > oneCopper.damage);
  assert.ok(fiveCopperPerfect.damage > fiveCopper.damage);
  assert.ok(fiveMythrilGod.damage > fiveCopperPerfect.damage);
  assert.equal(fiveMythrilGod.qualityLabel, 'Godforged');

  const ironPick = computeForgedItem('pickaxe', ['copper', 'copper', 'iron'], 5);
  assert.equal(ironPick.unlockTier, 3);
  assert.ok(ironPick.minePower > STARTER_PICKAXE.minePower);
});

test('mining hit scales with forged pickaxe unlock tier and power', () => {
  const starterCopper = computeMiningHit(STARTER_PICKAXE, 'copper');
  assert.equal(starterCopper.effective, true);

  const starterMythril = computeMiningHit(STARTER_PICKAXE, 'mythril');
  assert.equal(starterMythril.effective, false);
  assert.equal(starterMythril.requiredTier, ORES.mythril.tierRequired);

  const forgedMythrilPick = computeForgedItem('pickaxe', ['mythril', 'mythril', 'mythril'], 9);
  const mythrilHit = computeMiningHit(forgedMythrilPick, 'mythril');
  assert.equal(mythrilHit.effective, true);
  assert.ok(mythrilHit.damage > 60);
});

test('weapon hit calculates damage, directional knockback, and kill state', () => {
  const forgedBlade = computeForgedItem('weapon', ['copper', 'copper', 'copper'], 3);
  const hit = computeWeaponHit(forgedBlade, 20, 1, 0, false);
  assert.equal(hit.damage, forgedBlade.damage);
  assert.ok(hit.knockbackVx > 0);
  assert.equal(hit.isKill, true);
  assert.ok(forgedBlade.damage > STARTER_WEAPON.damage);
});

test('banking satchel transfers ores to stash and cave defeat drops partial unbanked haul', () => {
  const stash = EMPTY_INVENTORY();
  stash.copper = 4;
  const satchel = EMPTY_INVENTORY();
  satchel.copper = 6;
  satchel.iron = 3;

  const defeat = applyCaveDefeat(satchel);
  assert.equal(defeat.lostCount, 3);
  assert.equal(defeat.keptSatchel.copper, 4);
  assert.equal(defeat.keptSatchel.iron, 2);

  const banked = bankSatchelToStash(stash, defeat.keptSatchel);
  assert.equal(banked.nextStash.copper, 8);
  assert.equal(banked.nextStash.iron, 2);
});

test('secret codes ALLMINE and SMACK apply expected rewards and auto God Hit', () => {
  const baseSettings = { screenShake: true, soundEnabled: true, autoGodHit: false };
  const baseStash = EMPTY_INVENTORY();

  const emptyRes = redeemSecretCode('   ', baseStash, baseSettings);
  assert.equal(emptyRes.ok, false);

  const badRes = redeemSecretCode('NOPE', baseStash, baseSettings);
  assert.equal(badRes.ok, false);

  const allMineRes = redeemSecretCode(' allmine ', baseStash, baseSettings);
  assert.equal(allMineRes.ok, true);
  for (const id of ORE_ORDER) {
    assert.equal(allMineRes.nextStash[id], 99);
  }

  const smackRes = redeemSecretCode('smack', allMineRes.nextStash, allMineRes.nextSettings);
  assert.equal(smackRes.ok, true);
  assert.equal(smackRes.nextSettings.autoGodHit, true);

  // Even an extreme edge position (-0.98) evaluates as God Hit (+10) when autoGodHit is active
  const forcedGod = evaluateForgeStrike(-0.98, smackRes.nextSettings.autoGodHit);
  assert.equal(forcedGod.grade, 'god');
  assert.equal(forcedGod.points, 10);
});

test('4 elemental gems map to fire/ice/poison/lightning, level up to Lv 5 with Essences, and fuse onto weapons', () => {
  assert.deepEqual(GEM_ORDER, ['ruby', 'sapphire', 'emerald', 'topaz']);
  assert.equal(GEMS.ruby.element, 'fire');
  assert.equal(GEMS.sapphire.element, 'ice');
  assert.equal(GEMS.emerald.element, 'poison');
  assert.equal(GEMS.topaz.element, 'lightning');
  assert.equal(MAX_GEM_LEVEL, 5);

  let bag: SocketGem[] = [
    { id: 'g_ruby', type: 'ruby', level: 1 },
    { id: 'g_sapphire', type: 'sapphire', level: 1 },
  ];
  // Total Essences needed from Lv 1 -> 5 is 3 + 6 + 10 + 15 = 34
  let essences = 40;
  assert.equal(canUpgradeGem(bag[0], essences), true);

  for (let expectedLv = 2; expectedLv <= MAX_GEM_LEVEL; expectedLv++) {
    const cost = getGemUpgradeCost(expectedLv - 1);
    assert.ok(cost > 0);
    const res = upgradeGem(bag, 'g_ruby', essences);
    assert.ok(res !== null);
    bag = res.nextGems;
    essences = res.nextEssences;
    assert.equal(res.upgradedGem.level, expectedLv);
  }

  assert.equal(essences, 6);
  // Cannot level past Lv 5
  assert.equal(canUpgradeGem(bag[0], 999), false);
  assert.equal(upgradeGem(bag, 'g_ruby', 999), null);

  // Fuse Lv 5 Ruby onto a forged sword
  const sword = computeForgedItem('weapon', ['copper', 'copper', 'copper'], 5);
  const fused = fuseGemToWeapon(sword, bag, 'g_ruby');
  assert.ok(fused !== null);
  assert.deepEqual(fused.nextWeapon.infusedGem, { type: 'ruby', level: 5 });
  assert.equal(fused.nextGems.length, 1);

  // Elemental damage scales by gem level and adds onto weapon hit (but not pickaxe fallback)
  const lv1Dmg = getGemElementalDamage({ type: 'sapphire', level: 1 });
  const lv5Dmg = getGemElementalDamage(fused.nextWeapon.infusedGem);
  assert.ok(lv5Dmg > lv1Dmg * 3);

  const fireHit = computeWeaponHit(fused.nextWeapon, 200, 1, 0, false);
  assert.equal(fireHit.damage, sword.damage);
  assert.equal(fireHit.elementalDamage, lv5Dmg);
  assert.equal(fireHit.totalDamage, sword.damage + lv5Dmg);
  assert.equal(fireHit.element, 'fire');

  const pickFallback = computeWeaponHit(fused.nextWeapon, 200, 1, 0, true);
  assert.equal(pickFallback.elementalDamage, 0);
  assert.equal(pickFallback.element, null);

  // Swapping Sapphire onto the weapon returns the Lv 5 Ruby back to the bag
  const swapped = fuseGemToWeapon(fused.nextWeapon, fused.nextGems, 'g_sapphire');
  assert.ok(swapped !== null);
  assert.deepEqual(swapped.nextWeapon.infusedGem, { type: 'sapphire', level: 1 });
  assert.equal(swapped.previousGemReturned?.type, 'ruby');
  assert.equal(swapped.previousGemReturned?.level, 5);
  assert.ok(swapped.nextGems.some((g) => g.type === 'ruby' && g.level === 5));

  // Upgrading the currently fused Lv 1 Sapphire on the sword directly using Essences
  const directUp = upgradeWeaponInfusedGem(swapped.nextWeapon, essences);
  assert.ok(directUp !== null);
  assert.equal(directUp.nextWeapon.infusedGem?.level, 2);
});

test('monsters drop Essences, cave ore nodes occasionally carry gems, and defeat retains partial treasures', () => {
  assert.ok(getMonsterEssenceDrop('slime', 1) >= 1);
  assert.ok(getMonsterEssenceDrop('obsidian_golem', 22) > getMonsterEssenceDrop('slime', 1));

  // Across several floors, ore rocks occasionally contain gemDrop of one of the 4 gem types
  let foundGems = 0;
  for (let d = 1; d <= 12; d++) {
    const cave = generateCaveFloor(d, 777 + d);
    for (const rock of cave.ores) {
      if (rock.gemDrop) {
        assert.ok(GEM_ORDER.includes(rock.gemDrop));
        foundGems += 1;
      }
    }
  }
  assert.ok(foundGems > 0, 'cave rocks should occasionally contain elemental gems');

  const defeat = applyCaveTreasureDefeat(10, [
    { id: 'a', type: 'ruby', level: 1 },
    { id: 'b', type: 'topaz', level: 1 },
    { id: 'c', type: 'emerald', level: 1 },
  ]);
  assert.equal(defeat.lostEssences, 3);
  assert.equal(defeat.keptEssences, 7);
  assert.equal(defeat.lostGems, 1);
  assert.equal(defeat.keptGems.length, 2);
});

test('Lv 5 gems evolve into Omega Ruby, Alpha Sapphire, Delta Emerald, and Gamma Topaz with boosted damage', () => {
  assert.equal(GEMS.ruby.evolvedName, 'Omega Ruby');
  assert.equal(GEMS.sapphire.evolvedName, 'Alpha Sapphire');
  assert.equal(GEMS.emerald.evolvedName, 'Delta Emerald');
  assert.equal(GEMS.topaz.evolvedName, 'Gamma Topaz');

  const lv4Ruby: SocketGem = { id: 'r4', type: 'ruby', level: 4 };
  const lv5Gems: SocketGem[] = [
    { id: 'r5', type: 'ruby', level: 5 },
    { id: 's5', type: 'sapphire', level: 5 },
    { id: 'e5', type: 'emerald', level: 5 },
    { id: 't5', type: 'topaz', level: 5 },
  ];

  // Cannot evolve below Lv 5 or without enough Essences
  assert.equal(canEvolveGem(lv4Ruby, 99), false);
  assert.equal(evolveGem([lv4Ruby], 'r4', 99), null);
  assert.equal(canEvolveGem(lv5Gems[0], GEM_EVOLVE_COST - 1), false);
  assert.equal(evolveGem(lv5Gems, 'r5', GEM_EVOLVE_COST - 1), null);

  // Evolve Omega Ruby in bag
  const evoRuby = evolveGem(lv5Gems, 'r5', GEM_EVOLVE_COST);
  assert.ok(evoRuby !== null);
  assert.equal(evoRuby.nextEssences, 0);
  assert.equal(evoRuby.evolvedGem.evolved, true);
  assert.equal(getGemDisplayName(evoRuby.evolvedGem), 'Omega Ruby');
  assert.equal(getGemElementalDamage(evoRuby.evolvedGem), GEM_EVOLVED_ELEMENTAL_DAMAGE);
  // Cannot evolve twice
  assert.equal(canEvolveGem(evoRuby.evolvedGem, 99), false);
  assert.equal(evolveGem(evoRuby.nextGems, 'r5', 99), null);

  // Fuse Omega Ruby onto weapon, check computeWeaponHit evolved flag & damage
  const sword = computeForgedItem('weapon', ['mythril', 'mythril', 'mythril'], 5);
  const fusedOmega = fuseGemToWeapon(sword, evoRuby.nextGems, 'r5');
  assert.ok(fusedOmega !== null);
  assert.equal(fusedOmega.nextWeapon.infusedGem?.evolved, true);

  const hit = computeWeaponHit(fusedOmega.nextWeapon, 200, 1, 0, false);
  assert.equal(hit.evolved, true);
  assert.equal(hit.element, 'fire');
  assert.equal(hit.elementalDamage, GEM_EVOLVED_ELEMENTAL_DAMAGE);

  // Swapping Lv 5 Sapphire onto the sword preserves Omega Ruby's evolved state in the bag
  const swapped = fuseGemToWeapon(fusedOmega.nextWeapon, fusedOmega.nextGems, 's5');
  assert.ok(swapped !== null);
  assert.equal(swapped.previousGemReturned?.evolved, true);
  assert.ok(swapped.nextGems.some((g) => g.type === 'ruby' && g.evolved === true));
  assert.equal(swapped.nextWeapon.infusedGem?.type, 'sapphire');
  assert.equal(Boolean(swapped.nextWeapon.infusedGem?.evolved), false);

  // Evolve the fused Lv 5 Sapphire directly on the sword into Alpha Sapphire
  const directEvo = evolveWeaponInfusedGem(swapped.nextWeapon, GEM_EVOLVE_COST);
  assert.ok(directEvo !== null);
  assert.equal(directEvo.nextWeapon.infusedGem?.evolved, true);
  assert.equal(getGemDisplayName(directEvo.nextWeapon.infusedGem), 'Alpha Sapphire');
});

test('normal Topaz chains lightning up to 4 enemies and Gamma Topaz summons a thunder cloud', () => {
  assert.equal(TOPAZ_CHAIN_MAX_TARGETS, 4);
  assert.match(GEMS.topaz.effectText, /4 enemies/i);
  assert.match(GEMS.topaz.evolvedEffectText, /thunder cloud/i);

  const nearbyEnemies = [
    { id: 2, x: 50, y: 0 },
    { id: 3, x: 110, y: 0 },
    { id: 4, x: 170, y: 0 },
    { id: 5, x: 230, y: 0 },
    { id: 6, x: 280, y: 0 }, // 5th enemy should not be chained beyond 4 hops
    { id: 7, x: 600, y: 600 }, // out of range
  ];

  const chained = selectLightningChainTargets(1, 0, 0, nearbyEnemies);
  assert.deepEqual(
    chained.map((e) => e.id),
    [2, 3, 4, 5],
  );
});

test('forging line speed is tuned slower and every 5th cave level spawns a boss', () => {
  assert.ok(FORGE_NEEDLE_BASE_SPEED < 2.1);
  assert.ok(FORGE_NEEDLE_STEP_SPEED <= 0.35);

  for (const d of [1, 4, 6, 9, 11, 29]) {
    assert.equal(isBossDepth(d), false);
    const floor = generateCaveFloor(d, 555 + d);
    assert.equal(floor.enemies.some((e) => e.isBoss), false);
  }

  const expectedBosses: Record<number, string> = {
    5: 'mole_king',
    10: 'haywire_lawnmower',
    15: 'toaster_overlord',
    20: 'disco_skeleton',
    25: 'knit_mech',
    30: 'cosmic_duck',
  };

  for (const [depthStr, expectedKind] of Object.entries(expectedBosses)) {
    const depth = Number(depthStr);
    assert.equal(isBossDepth(depth), true);
    assert.equal(getBossKindForDepth(depth), expectedKind);
    const floor = generateCaveFloor(depth, 900 + depth);
    const bosses = floor.enemies.filter((e) => e.isBoss);
    assert.equal(bosses.length, 1);
    assert.equal(bosses[0].kind, expectedKind);
    assert.ok(getMonsterEssenceDrop(bosses[0].kind, depth) >= 9);
  }
});



