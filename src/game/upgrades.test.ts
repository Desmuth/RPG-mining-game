import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getSparklingOreChance } from './logic';
import {
  buildPvpLoadout,
  createInitialPvpState,
  lerpPvpValue,
  predictPvpLocalFighter,
} from './pvpLogic';
import { PVP_ICE_SERVERS, buildPeerOptions } from './pvpNet';
import { RACE_DUPLICATE_REFUNDS, getDuplicateRaceRefund, getRaceTierWeights } from './races';
import { STARTER_ARMOR, STARTER_WEAPON } from './data';
import {
  CHAR_UPGRADES,
  CHAR_UPGRADE_ORDER,
  computeCharUpgradeBonuses,
  createDefaultCharUpgrades,
  getCharUpgradeCost,
  getGemSellReward,
  normalizeCharUpgrades,
} from './upgrades';

describe('Gem selling & fragment character upgrades', () => {
  it('scales gem sell rewards upward with level, evolution, and space rarity', () => {
    const lv1 = getGemSellReward({ type: 'ruby', level: 1, evolved: false });
    const lv3 = getGemSellReward({ type: 'ruby', level: 3, evolved: false });
    const lv5 = getGemSellReward({ type: 'ruby', level: 5, evolved: false });
    const evo = getGemSellReward({ type: 'ruby', level: 5, evolved: true });
    const spaceLv1 = getGemSellReward({ type: 'amethyst', level: 1, evolved: false });

    assert.ok(lv3.essences > lv1.essences && lv3.fragments > lv1.fragments);
    assert.ok(lv5.essences > lv3.essences && lv5.fragments > lv3.fragments);
    assert.ok(evo.essences > lv5.essences && evo.fragments > lv5.fragments);
    assert.ok(spaceLv1.essences > lv1.essences && spaceLv1.fragments > lv1.fragments);
  });

  it('supports all 7 character upgrade stats with escalating costs and caps', () => {
    assert.deepEqual(
      [...CHAR_UPGRADE_ORDER].sort(),
      ['cooldown', 'damage', 'defense', 'gemDamage', 'hp', 'luck', 'speed'],
    );

    const defaults = createDefaultCharUpgrades();
    const zeroBonuses = computeCharUpgradeBonuses(defaults);
    assert.equal(zeroBonuses.damagePct, 0);
    assert.equal(zeroBonuses.luckBonus, 0);

    const normalized = normalizeCharUpgrades({ damage: 99, luck: 5, speed: -3, hp: 4 });
    assert.equal(normalized.damage, CHAR_UPGRADES.damage.maxLevel);
    assert.equal(normalized.luck, 5);
    assert.equal(normalized.speed, 0);
    assert.equal(normalized.hp, 4);

    assert.ok(getCharUpgradeCost('luck', 3) > getCharUpgradeCost('luck', 0));

    const maxed = computeCharUpgradeBonuses({
      damage: 10,
      gemDamage: 10,
      speed: 10,
      cooldown: 10,
      defense: 10,
      hp: 10,
      luck: 10,
    });
    assert.equal(maxed.damagePct.toFixed(2), '0.40');
    assert.equal(maxed.gemDamagePct.toFixed(2), '0.50');
    assert.equal(maxed.moveSpeedPct.toFixed(2), '0.30');
    assert.equal(maxed.cooldownReducePct.toFixed(2), '0.25');
    assert.equal(maxed.defenseBonus.toFixed(2), '0.15');
    assert.equal(maxed.maxHpPct.toFixed(2), '0.50');
    assert.equal(maxed.luckBonus.toFixed(2), '1.00');
    assert.equal(maxed.oreDropPct.toFixed(2), '0.50');
  });

  it('Luck boosts sparkling ore chance and higher-tier race roll weights', () => {
    assert.ok(getSparklingOreChance(1.0) > getSparklingOreChance(0));
    assert.ok(getSparklingOreChance(99) <= 0.35);

    const baseWeights = getRaceTierWeights(0);
    const luckyWeights = getRaceTierWeights(1.5);
    const baseTotal = Object.values(baseWeights).reduce((a, b) => a + b, 0);
    const luckyTotal = Object.values(luckyWeights).reduce((a, b) => a + b, 0);

    assert.ok(luckyWeights.mythic / luckyTotal > baseWeights.mythic / baseTotal);
    assert.ok(luckyWeights.legendary / luckyTotal > baseWeights.legendary / baseTotal);
    assert.ok(luckyWeights.common / luckyTotal < baseWeights.common / baseTotal);
  });
});

describe('Duplicate race roll refunds', () => {
  it('refunds exact Monster Essence amounts for each rarity', () => {
    assert.deepEqual(RACE_DUPLICATE_REFUNDS, {
      common: 10,
      uncommon: 20,
      rare: 50,
      epic: 75,
      legendary: 200,
      mythic: 500,
    });
    assert.equal(getDuplicateRaceRefund('common'), 10);
    assert.equal(getDuplicateRaceRefund('uncommon'), 20);
    assert.equal(getDuplicateRaceRefund('rare'), 50);
    assert.equal(getDuplicateRaceRefund('epic'), 75);
    assert.equal(getDuplicateRaceRefund('legendary'), 200);
    assert.equal(getDuplicateRaceRefund('mythic'), 500);
  });
});

describe('PeerJS networking config, prediction, and lerping', () => {
  it('configures multiple valid Google STUN iceServers without https:// typos', () => {
    assert.ok(PVP_ICE_SERVERS.length >= 2);
    for (const srv of PVP_ICE_SERVERS) {
      const url = String(srv.urls);
      assert.ok(url.startsWith('stun:stun'));
      assert.ok(!url.includes('https://'));
      assert.ok(url.includes('google.com:19302'));
    }
    const opts = buildPeerOptions();
    assert.equal(opts.config.iceServers, PVP_ICE_SERVERS);
  });

  it('predicts guest movement and melee swing immediately at 60 FPS and smoothly lerps coords', () => {
    const settings = {
      screenShake: true,
      soundEnabled: true,
      autoGodHit: false,
      autoWhiteHot: false,
      autoBullseyeQuench: false,
      unbreakableGear: false,
      guaranteedOrbitReturn: false,
      santaTheme: false,
    };
    const hostLo = buildPvpLoadout('Host', STARTER_WEAPON, STARTER_ARMOR, settings);
    const guestLo = buildPvpLoadout('Guest', STARTER_WEAPON, STARTER_ARMOR, settings);
    const state = createInitialPvpState(hostLo, guestLo);
    state.phase = 'fighting';
    const startX = state.guest.x;

    predictPvpLocalFighter(
      state.guest,
      guestLo,
      { moveX: -1, moveY: 0, aimX: startX - 50, aimY: state.guest.y, attackHeld: true },
      1 / 60,
      'fighting',
    );

    assert.ok(state.guest.x < startX);
    assert.ok(state.guest.swingTimer > 0);
    assert.equal(state.host.hp, state.host.maxHp); // prediction never applies authoritative damage

    const lerped = lerpPvpValue(0, 100, 1 / 60, 16);
    assert.ok(lerped > 0 && lerped < 100);
  });
});
