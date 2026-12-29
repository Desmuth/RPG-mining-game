import assert from 'node:assert/strict';
import test from 'node:test';
import { EMPTY_INVENTORY } from './data';
import {
  PASS_MAX_LEVEL,
  QP_PER_LEVEL,
  advanceMissionProgress,
  applyWarOutcome,
  canHandoverMission,
  claimMissionReward,
  claimPassLevel,
  createInitialTribeState,
  ensureTribeMissionsFresh,
  getDailyKey,
  getMatchingWeaponsForMission,
  getPassLevelFromQp,
  getQpWithinCurrentLevel,
  getTribalPassLevels,
  getUnclaimedPassLevels,
  getWeeklyKey,
  joinTribe,
  normalizeTribeState,
} from './tribeLogic';
import { getSpaceDifficultyMult } from './spaceLogic';
import { getWarExitPortal, getWarSpawnPoint, isWarPointBlocked, spawnWarBattle } from './tribeWar';
import type { ForgedGearItem } from './types';

test('red and blue tribal passes both define 100 distinct escalating levels', () => {
  const red = getTribalPassLevels('red');
  const blue = getTribalPassLevels('blue');
  assert.equal(red.length, PASS_MAX_LEVEL);
  assert.equal(blue.length, PASS_MAX_LEVEL);
  assert.equal(red[0].level, 1);
  assert.equal(red[99].level, 100);
  assert.equal(red[99].requiredQp, 100 * QP_PER_LEVEL);
  assert.equal(blue[99].reward.kind, 'gear');
  assert.equal(red[99].reward.kind, 'gear');
  assert.notEqual(red[99].reward.label, blue[99].reward.label);
});

test('100 quest points equals exactly 1 tribal pass level capped at 100', () => {
  assert.equal(getPassLevelFromQp(0), 0);
  assert.equal(getPassLevelFromQp(99), 0);
  assert.equal(getPassLevelFromQp(100), 1);
  assert.equal(getPassLevelFromQp(250), 2);
  assert.equal(getQpWithinCurrentLevel(250), 50);
  assert.equal(getPassLevelFromQp(15000), 100);
});

test('joining a tribe populates daily and weekly missions and refreshes on new day/week', () => {
  const day1 = new Date('2026-05-01T12:00:00Z').getTime();
  const day2 = new Date('2026-05-02T12:00:00Z').getTime();
  let state = joinTribe(createInitialTribeState(day1), 'red', day1);
  assert.equal(state.tribeId, 'red');
  assert.equal(state.dailyMissions.length, 4);
  assert.equal(state.weeklyMissions.length, 4);
  assert.equal(state.dailyKey, getDailyKey(day1));

  // Progress one daily mission and advance to next day — daily refreshes, QP & weekly stay
  state = { ...state, questPoints: 300 };
  const progressed = advanceMissionProgress(state, 'kill_monsters', 2);
  const afterDay2 = ensureTribeMissionsFresh(progressed.nextState, day2);
  assert.equal(afterDay2.dailyKey, getDailyKey(day2));
  assert.equal(afterDay2.questPoints, 300);
  assert.equal(afterDay2.dailyMissions.find((m) => m.kind === 'kill_monsters')?.progress, 0);
  if (getWeeklyKey(day1) === getWeeklyKey(day2)) {
    assert.equal(afterDay2.weeklyMissions.find((m) => m.kind === 'kill_monsters')?.progress, 2);
  }
});

test('mission progress, handover validation, claiming, and pass level rewards work end to end', () => {
  let state = joinTribe(createInitialTribeState(1700000000000), 'blue');
  const killMission = state.dailyMissions.find((m) => m.kind === 'kill_monsters')!;
  const res = advanceMissionProgress(state, 'kill_monsters', killMission.target);
  state = res.nextState;
  assert.ok(res.completedTitles.includes(killMission.title));

  // Claiming mission grants QP & gold
  const claimed = claimMissionReward(state, killMission.id);
  assert.equal(claimed.ok, true);
  assert.equal(claimed.qpGained, killMission.qpReward);
  state = claimed.nextState;

  // Handover ore validation
  const oreMission = state.dailyMissions.find((m) => m.kind === 'handover_ore')!;
  assert.equal(canHandoverMission(oreMission, EMPTY_INVENTORY(), 0, 0, []).ok, false);
  const richStash = { ...EMPTY_INVENTORY(), [oreMission.oreId!]: oreMission.target };
  assert.equal(canHandoverMission(oreMission, richStash, 0, 0, []).ok, true);

  // Handover weapon matching excludes starter weapons
  const weaponMission = {
    id: 'test-wpn',
    period: 'daily' as const,
    kind: 'handover_weapon' as const,
    title: 'Arm',
    description: 'Give weapon',
    target: 1,
    progress: 0,
    qpReward: 100,
    goldReward: 200,
    claimed: false,
    minWeaponTier: 2,
  };
  const starter: ForgedGearItem = {
    category: 'weapon', name: 'Rusty', materialName: 'Iron', qualityLabel: 'Worn',
    qualityPoints: 10, oreCount: 1, unlockTier: 3, color: '#888', accentColor: '#aaa',
    isStarter: true, damage: 10, range: 40, knockback: 50, cooldown: 0.4,
    minePower: 0, mineCooldown: 0.4, maxHp: 0, lightRadius: 0,
  };
  const forged: ForgedGearItem = { ...starter, name: 'Blue Blade', isStarter: false, unlockTier: 2 };
  assert.equal(getMatchingWeaponsForMission(weaponMission, [starter, forged]).length, 1);

  // Unlock and claim pass level 1
  state = { ...state, questPoints: 150 };
  assert.deepEqual(getUnclaimedPassLevels(state), [1]);
  const pClaim = claimPassLevel(state, 1);
  assert.equal(pClaim.ok, true);
  assert.ok(pClaim.reward);
  assert.deepEqual(getUnclaimedPassLevels(pClaim.nextState), []);
});

test('tribe war win awards QP and advances win_war mission while defeat subtracts QP safely', () => {
  let state = joinTribe(createInitialTribeState(1700000000000), 'red');
  const win = applyWarOutcome(state, true, 140, 50);
  assert.equal(win.qpDelta, 140);
  assert.equal(win.newLevel, 1);
  assert.equal(win.leveledUp, true);
  assert.equal(win.nextState.warWins, 1);
  assert.equal(win.nextState.weeklyMissions.find((m) => m.kind === 'win_war')?.progress, 1);

  const loss = applyWarOutcome(win.nextState, false, 140, 60);
  assert.equal(loss.qpDelta, -60);
  assert.equal(loss.nextState.questPoints, 80);
  assert.equal(loss.nextState.warLosses, 1);

  // Defeat penalty never drives QP below 0
  const floor = applyWarOutcome(loss.nextState, false, 140, 500);
  assert.equal(floor.nextState.questPoints, 0);
  assert.equal(floor.qpDelta, -80);
});

test('normalizeTribeState cleans invalid values safely and war map spawns both tribes', () => {
  const clean = normalizeTribeState({
    tribeId: 'blue',
    questPoints: 999999,
    claimedPassLevels: [1, 1, 200, -5, 2],
    warWins: 3,
  });
  assert.equal(clean.tribeId, 'blue');
  assert.equal(clean.questPoints, 10000);
  assert.deepEqual(clean.claimedPassLevels, [1, 2]);
  assert.equal(clean.warWins, 3);

  const npcs = spawnWarBattle('red', 50, 1);
  assert.ok(npcs.some((n) => n.tribe === 'red'));
  assert.ok(npcs.some((n) => n.tribe === 'blue'));
  assert.ok(npcs.some((n) => n.tribe === 'blue' && n.role === 'captain'));
  assert.equal(isWarPointBlocked(getWarSpawnPoint('red').x, getWarSpawnPoint('red').y), false);
  assert.equal(isWarPointBlocked(getWarExitPortal('blue').x, getWarExitPortal('blue').y), false);

  // Exact same gear-power scaling formula as Space
  const lowCap = spawnWarBattle('red', 40, 1).find((n) => n.tribe === 'blue' && n.role === 'captain')!;
  const highCap = spawnWarBattle('red', 250, 1).find((n) => n.tribe === 'blue' && n.role === 'captain')!;
  const lowMult = getSpaceDifficultyMult(40, 0);
  const highMult = getSpaceDifficultyMult(250, 0);
  assert.equal(lowCap.maxHp, Math.round(200 * lowMult.hpMult));
  assert.equal(lowCap.damage, Math.round(22 * lowMult.dmgMult));
  assert.equal(highCap.maxHp, Math.round(200 * highMult.hpMult));
  assert.equal(highCap.damage, Math.round(22 * highMult.dmgMult));
  assert.ok(highCap.maxHp > lowCap.maxHp * 2.5);
  assert.ok(highCap.damage > lowCap.damage * 1.5);
});
