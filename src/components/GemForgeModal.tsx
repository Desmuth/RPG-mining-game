import React, { useEffect, useState } from 'react';
import { Hammer, Lock, Sparkles, X, ArrowUpCircle } from 'lucide-react';
import { GEMS, GEM_ORDER, MAX_GEM_LEVEL } from '../game/data';
import {
  GEM_EVOLVE_COST,
  GEM_SYSTEM_UNLOCK_DEPTH,
  canEvolveGem,
  canUpgradeGem,
  canUpgradeWeaponInfusedGem,
  countMatchingGemsInBag,
  getGemDisplayName,
  getGemElementalDamage,
  getGemUpgradeCost,
  isGemSystemUnlocked,
} from '../game/logic';
import {
  CHAR_UPGRADES,
  CHAR_UPGRADE_ORDER,
  createDefaultCharUpgrades,
  getCharUpgradeCost,
  getGemSellReward,
  type CharUpgradeStat,
} from '../game/upgrades';
import type { HudSnapshot } from '../game/types';
import { ElementGemIcon, EssenceOrbIcon, SwordIcon } from './PixelIcons';

interface GemForgeModalProps {
  hud: HudSnapshot;
  onUpgradeBagGem: (gemId: string) => void;
  onEvolveBagGem: (gemId: string) => void;
  onUpgradeWeaponGem: () => void;
  onEvolveWeaponGem: () => void;
  onFuseGem: (gemId: string) => void;
  onSellGem: (gemId: string) => void;
  onUpgradeCharStat: (stat: CharUpgradeStat) => void;
  onSwitchToAnvil: () => void;
  onClose: () => void;
}

export const GemForgeModal: React.FC<GemForgeModalProps> = ({
  hud,
  onUpgradeBagGem,
  onEvolveBagGem,
  onUpgradeWeaponGem,
  onEvolveWeaponGem,
  onFuseGem,
  onSellGem,
  onUpgradeCharStat,
  onSwitchToAnvil,
  onClose,
}) => {
  const [rightTab, setRightTab] = useState<'bag' | 'upgrades'>('bag');
  const gemFragments = hud.gemFragments ?? 0;
  const charUpgrades = hud.charUpgrades ?? createDefaultCharUpgrades();
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const gemsUnlocked = isGemSystemUnlocked(hud.stats.maxDepthReached);
  const weapon = hud.weapon;
  const infused = weapon.infusedGem;
  const infusedDef = infused ? GEMS[infused.type] : null;
  const infusedEvolved = Boolean(infused?.evolved);
  const infusedName = infused ? getGemDisplayName(infused) : '';
  const infusedDmg = infused ? getGemElementalDamage(infused) : 0;
  const infusedUpgradeCost = infused ? getGemUpgradeCost(infused.level) : 0;
  const infusedBagMatchCount =
    infused && !infusedEvolved ? countMatchingGemsInBag(hud.gems, infused.type, infused.level) : 0;
  const canUpgradeInfused =
    gemsUnlocked && canUpgradeWeaponInfusedGem(weapon, hud.gems, hud.essences);
  const canEvolveInfused =
    gemsUnlocked && infused ? canEvolveGem(infused, hud.essences) : false;

  return (
    <div
      data-testid="gem-forge-modal"
      className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-4 bg-[#0b080d]/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gem-forge-title"
    >
      <div className="hearth-panel w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#4d3f39]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 bg-[#23152e] border border-[#c084fc] flex items-center justify-center shrink-0">
              {gemsUnlocked ? (
                <Sparkles className="w-5 h-5 text-[#e9d5ff]" />
              ) : (
                <Lock className="w-5 h-5 text-[#c084fc]" />
              )}
            </div>
            <div className="min-w-0">
              <h2 id="gem-forge-title" className="font-pixel text-lg sm:text-xl text-[#e9d5ff]">
                Gem Infusion Pedestal
              </h2>
              <p className="text-xs text-[#b9afa5] mt-0.5 truncate">
                Merge 2 identical gems + Essences to level up, evolve Lv.5 gems, and fuse onto your Sword.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="gems-switch-to-anvil-btn"
              onClick={onSwitchToAnvil}
              className="hearth-slot px-3 py-1.5 flex items-center gap-1.5 text-xs text-[#fde68a] hover:border-[#f59e0b] cursor-pointer"
            >
              <Hammer className="w-3.5 h-3.5" />
              <span>Anvil</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close gem pedestal"
              className="hearth-slot px-3 py-1.5 flex items-center gap-1.5 text-xs text-[#e7ded3] hover:border-[#f59e0b] cursor-pointer"
            >
              <span>Close</span>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Depth 15 Progression Lock Banner */}
        {!gemsUnlocked && (
          <div
            data-testid="gem-depth-lock-banner"
            className="mx-4 sm:mx-5 mt-4 p-3 border border-[#c084fc]/70 bg-[#22152c] flex items-center gap-3 text-xs text-[#f3e8ff]"
          >
            <Lock className="w-4 h-4 text-[#e9d5ff] shrink-0" />
            <div>
              <span className="font-pixel text-[11px] uppercase tracking-wider text-[#fde047] mr-2">
                Locked Until Depth {GEM_SYSTEM_UNLOCK_DEPTH}
              </span>
              <span className="text-[#e9d5ff]">
                Reach Depth {GEM_SYSTEM_UNLOCK_DEPTH} (Deepest reached: D{hud.stats.maxDepthReached})
                to unlock Gem Merging, Evolution, and Sword Infusion. Gems you find stay safely in your chest.
              </span>
            </div>
          </div>
        )}

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Column: Equipped Weapon + Elemental Reference */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {/* Essence & Gem Fragment Counters */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="hearth-slot p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <EssenceOrbIcon className="w-5 h-5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-[#c084fc] font-pixel truncate">
                      Essences
                    </div>
                    <div className="text-[10px] text-[#b9afa5] truncate">
                      Drops &amp; gem sales
                    </div>
                  </div>
                </div>
                <div
                  data-testid="gem-essence-count"
                  className="font-mono-num text-lg font-bold text-[#f5d0fe] shrink-0"
                >
                  {hud.essences}
                </div>
              </div>

              <div className="hearth-slot p-3 flex items-center justify-between gap-2 border-[#38bdf8]/50">
                <div className="flex items-center gap-2 min-w-0">
                  <ElementGemIcon color="#38bdf8" highlight="#e0f2fe" className="w-5 h-5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-[#7dd3fc] font-pixel truncate">
                      Fragments
                    </div>
                    <div className="text-[10px] text-[#b9afa5] truncate">
                      Stat upgrades
                    </div>
                  </div>
                </div>
                <div
                  data-testid="gem-fragment-count"
                  className="font-mono-num text-lg font-bold text-[#bae6fd] shrink-0"
                >
                  {gemFragments}
                </div>
              </div>
            </div>

            {/* Equipped Weapon & Fused Gem */}
            <div className="hearth-slot p-3.5 space-y-3">
              <div className="font-pixel text-[11px] uppercase tracking-wider text-[#fde68a]">
                Equipped Sword
              </div>
              <div className="flex items-center gap-3 p-2.5 border border-[#4d3f39] bg-[#161118]">
                <SwordIcon
                  color={weapon.color}
                  accent={weapon.accentColor}
                  className="w-8 h-8 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#fef3c7] truncate">
                    {weapon.name}
                  </div>
                  <div className="text-xs font-mono-num text-[#b9afa5]">
                    {weapon.damage} Base DMG
                    {infusedDmg > 0 && infusedDef ? (
                      <span
                        style={{
                          color: infusedEvolved ? infusedDef.evolvedColor : infusedDef.color,
                        }}
                      >
                        {' '}
                        + {infusedDmg} {infusedDef.elementLabel}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              {infused && infusedDef ? (
                <div
                  data-testid="weapon-infused-gem"
                  className={`p-3 border space-y-2.5 ${
                    infusedEvolved
                      ? 'border-[#fde047]/80 bg-[#221728]'
                      : 'border-[#4d3f39] bg-[#1b1420]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ElementGemIcon
                        color={infusedEvolved ? infusedDef.evolvedColor : infusedDef.color}
                        highlight={
                          infusedEvolved ? infusedDef.evolvedHighlight : infusedDef.highlight
                        }
                        evolved={infusedEvolved}
                        className="w-6 h-6 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#fef3c7] truncate">
                          {infusedName} ·{' '}
                          {infusedEvolved ? 'Evolved' : `Lv.${infused.level}/${MAX_GEM_LEVEL}`}
                        </div>
                        <div
                          className="text-[11px] font-mono-num"
                          style={{
                            color: infusedEvolved ? infusedDef.evolvedColor : infusedDef.color,
                          }}
                        >
                          +{infusedDmg} {infusedDef.elementLabel} DMG ·{' '}
                          {infusedEvolved ? infusedDef.evolvedEffectText : infusedDef.effectText}
                        </div>
                      </div>
                    </div>
                  </div>

                  {infusedEvolved ? (
                    <div
                      data-testid="weapon-gem-evolved-badge"
                      className="text-center font-pixel text-[11px] text-[#fef08a] py-1.5 border border-[#facc15]/60 bg-[#2d220a]"
                    >
                      EVOLVED · {infusedDef.evolvedName.toUpperCase()}
                    </div>
                  ) : infused.level >= MAX_GEM_LEVEL ? (
                    <button
                      type="button"
                      data-testid="evolve-weapon-gem-btn"
                      disabled={!canEvolveInfused}
                      onClick={onEvolveWeaponGem}
                      className={`w-full py-2 px-3 font-pixel text-[11px] font-bold border transition-colors ${
                        canEvolveInfused
                          ? 'bg-[#b45309] hover:bg-[#d97706] text-[#fef9c3] border-[#fef08a] cursor-pointer'
                          : 'bg-[#19141d] text-[#6c625b] border-[#3a302c] cursor-not-allowed'
                      }`}
                    >
                      {!gemsUnlocked
                        ? `Evolve Locked (Depth ${GEM_SYSTEM_UNLOCK_DEPTH})`
                        : `Evolve to ${infusedDef.evolvedName} (${GEM_EVOLVE_COST} Ess)`}
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-testid="upgrade-weapon-gem-btn"
                      disabled={!canUpgradeInfused}
                      onClick={onUpgradeWeaponGem}
                      className={`w-full py-2 px-3 font-pixel text-[11px] border transition-colors ${
                        canUpgradeInfused
                          ? 'bg-[#7e22ce] hover:bg-[#9333ea] text-[#faf5ff] border-[#e9d5ff] cursor-pointer'
                          : 'bg-[#19141d] text-[#6c625b] border-[#3a302c] cursor-not-allowed'
                      }`}
                    >
                      {!gemsUnlocked
                        ? `Merge Locked (Depth ${GEM_SYSTEM_UNLOCK_DEPTH})`
                        : infusedBagMatchCount < 1
                          ? `Need 1× Lv.${infused.level} ${infusedDef.name} in Bag + ${infusedUpgradeCost} Ess`
                          : `Merge Bag Lv.${infused.level} → Lv.${infused.level + 1} (${infusedUpgradeCost} Ess)`}
                    </button>
                  )}
                </div>
              ) : (
                <div
                  data-testid="weapon-no-gem"
                  className="p-3 border border-dashed border-[#4d3f39] bg-[#141016] text-xs text-[#8f857c]"
                >
                  {gemsUnlocked
                    ? 'No elemental gem fused yet. Pick a gem from your Gem Bag on the right to fuse it onto this sword.'
                    : `No elemental gem fused yet. Reach Depth ${GEM_SYSTEM_UNLOCK_DEPTH} to fuse gems onto your sword.`}
                </div>
              )}
            </div>

            {/* 5 Element & Evolution Guide */}
            <div className="hearth-slot p-3.5 space-y-2">
              <div className="font-pixel text-[10px] uppercase tracking-wider text-[#9c9188]">
                Lv.5 Gem Evolutions
              </div>
              <div className="grid grid-cols-2 gap-2">
                {GEM_ORDER.map((type) => {
                  const def = GEMS[type];
                  return (
                    <div
                      key={type}
                      className="flex items-center gap-2 p-2 border border-[#3a302c] bg-[#151018]"
                    >
                      <ElementGemIcon
                        color={def.evolvedColor}
                        highlight={def.evolvedHighlight}
                        evolved
                        className="w-4 h-4 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-[#fef3c7] truncate">
                          {def.evolvedName}
                        </div>
                        <div className="text-[10px]" style={{ color: def.color }}>
                          {def.elementLabel}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Gem Bag & Character Stat Upgrades */}
          <div className="lg:col-span-7 hearth-slot p-3.5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="gem-tab-bag"
                  onClick={() => setRightTab('bag')}
                  className={`px-3 py-1.5 font-pixel text-[11px] border cursor-pointer ${
                    rightTab === 'bag'
                      ? 'border-[#e9d5ff] bg-[#3b1b54] text-[#faf5ff]'
                      : 'border-[#4d3f39] bg-[#18121b] text-[#b9afa5] hover:border-[#78716c]'
                  }`}
                >
                  Gem Bag ({hud.gems.length})
                </button>
                <button
                  type="button"
                  data-testid="gem-tab-upgrades"
                  onClick={() => setRightTab('upgrades')}
                  className={`px-3 py-1.5 font-pixel text-[11px] border cursor-pointer flex items-center gap-1.5 ${
                    rightTab === 'upgrades'
                      ? 'border-[#7dd3fc] bg-[#0c2d48] text-[#e0f2fe]'
                      : 'border-[#4d3f39] bg-[#18121b] text-[#b9afa5] hover:border-[#78716c]'
                  }`}
                >
                  <ArrowUpCircle className="w-3.5 h-3.5" />
                  <span>Char Upgrades</span>
                </button>
              </div>
              <span className="text-[11px] text-[#9c9188]">
                {rightTab === 'bag'
                  ? 'Sell spare gems for Essences & Gem Fragments'
                  : `Spend Gem Fragments (${gemFragments} available)`}
              </span>
            </div>

            {rightTab === 'upgrades' ? (
              <div
                data-testid="char-upgrades-panel"
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[54vh] overflow-y-auto pr-1"
              >
                {CHAR_UPGRADE_ORDER.map((statId) => {
                  const def = CHAR_UPGRADES[statId];
                  const lv = charUpgrades[statId] ?? 0;
                  const maxed = lv >= def.maxLevel;
                  const cost = getCharUpgradeCost(statId, lv);
                  const canBuy = !maxed && gemFragments >= cost;
                  const pct = Math.min(100, (lv / def.maxLevel) * 100);
                  return (
                    <div
                      key={statId}
                      data-testid={`char-upgrade-${statId}`}
                      className="p-3 border border-[#4d3f39] bg-[#17121b] flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-pixel text-xs font-bold"
                            style={{ color: def.color }}
                          >
                            {def.label}
                          </span>
                          <span className="font-mono-num text-[11px] text-[#fde68a]">
                            Lv.{lv}/{def.maxLevel}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-[#0f0b12] border border-[#3a302c] mt-1.5 overflow-hidden">
                          <div
                            className="h-full transition-all duration-200"
                            style={{ width: `${pct}%`, backgroundColor: def.accent }}
                          />
                        </div>
                        <p className="text-[11px] text-[#d6cec4] mt-1.5 leading-snug">
                          {def.description}
                        </p>
                        <div
                          className="font-mono-num text-[10px] mt-1"
                          style={{ color: def.color }}
                        >
                          {def.perLevelLabel}
                        </div>
                      </div>
                      <button
                        type="button"
                        data-testid={`char-upgrade-btn-${statId}`}
                        disabled={!canBuy}
                        onClick={() => onUpgradeCharStat(statId)}
                        className={`w-full py-1.5 font-pixel text-[10px] border transition-colors ${
                          maxed
                            ? 'border-[#facc15]/50 bg-[#2d220a] text-[#fde047] cursor-default'
                            : canBuy
                              ? 'border-[#7dd3fc] bg-[#0369a1] hover:bg-[#0284c7] text-[#f0f9ff] cursor-pointer'
                              : 'border-[#3a302c] bg-[#140f17] text-[#78716c] cursor-not-allowed'
                        }`}
                      >
                        {maxed ? 'MAXED' : `Upgrade · ${cost} Frags`}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : hud.gems.length === 0 ? (
              <div
                data-testid="gem-bag-empty"
                className="flex-1 min-h-[220px] flex flex-col items-center justify-center text-center p-6 border border-dashed border-[#3a302c] bg-[#141016]"
              >
                <p className="font-pixel text-xs text-[#d6cec4]">No Loose Gems in Chest</p>
                <p className="text-xs text-[#8f857c] mt-2 max-w-sm leading-relaxed">
                  Defeat Cave Bosses (guaranteed gem on your first clear of each boss floor!) and
                  crack deep ore rocks to collect gems to fuse or sell for Essences &amp; Fragments.
                </p>
              </div>
            ) : (
              <div
                data-testid="gem-bag-list"
                className="space-y-2 max-h-[54vh] overflow-y-auto pr-1"
              >
                {hud.gems.map((gem) => {
                  const def = GEMS[gem.type];
                  const isEvolved = Boolean(gem.evolved);
                  const displayName = getGemDisplayName(gem);
                  const dmg = getGemElementalDamage(gem);
                  const cost = getGemUpgradeCost(gem.level);
                  const sellReward = getGemSellReward(gem);
                  const sameTierCount = !isEvolved
                    ? countMatchingGemsInBag(hud.gems, gem.type, gem.level)
                    : 1;
                  const canLevel = gemsUnlocked && canUpgradeGem(hud.gems, gem.id, hud.essences);
                  const canEvolve = gemsUnlocked && canEvolveGem(gem, hud.essences);
                  const isMax = gem.level >= MAX_GEM_LEVEL;
                  return (
                    <div
                      key={gem.id}
                      data-testid={`gem-card-${gem.id}`}
                      className={`p-3 border flex flex-col gap-2.5 ${
                        isEvolved
                          ? 'border-[#fde047]/70 bg-[#221728]'
                          : 'border-[#4d3f39] bg-[#1b151e]'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 border border-[#3a302c] bg-[#120e15] flex items-center justify-center shrink-0">
                          <ElementGemIcon
                            color={isEvolved ? def.evolvedColor : def.color}
                            highlight={isEvolved ? def.evolvedHighlight : def.highlight}
                            evolved={isEvolved}
                            className="w-6 h-6"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#fef3c7] truncate">
                              {displayName}
                            </span>
                            <span className="px-1.5 py-0.5 text-[10px] font-mono-num border border-[#4d3f39] bg-[#141016] text-[#fde68a] shrink-0">
                              {isEvolved ? 'Evolved' : `Lv.${gem.level}/${MAX_GEM_LEVEL}`}
                            </span>
                          </div>
                          <div
                            className="text-xs font-mono-num mt-0.5 leading-snug"
                            style={{ color: isEvolved ? def.evolvedColor : def.color }}
                          >
                            +{dmg} {def.elementLabel} DMG ·{' '}
                            {isEvolved ? def.evolvedEffectText : def.effectText}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <button
                          type="button"
                          data-testid={`sell-gem-${gem.id}`}
                          onClick={() => onSellGem(gem.id)}
                          title={`Sell ${displayName} for ${sellReward.essences} Essences and ${sellReward.fragments} Gem Fragments`}
                          className="px-2.5 py-1.5 font-pixel text-[10px] border border-[#38bdf8]/70 bg-[#0c2233] hover:bg-[#0e324d] text-[#bae6fd] cursor-pointer"
                        >
                          Sell (+{sellReward.essences} Ess · +{sellReward.fragments} Frag)
                        </button>

                        <div className="flex items-center gap-2 flex-wrap">
                          {isEvolved ? (
                            <span
                              data-testid={`gem-evolved-badge-${gem.id}`}
                              className="px-2.5 py-1.5 text-[10px] font-pixel text-[#fef08a] border border-[#facc15]/60 bg-[#2d220a]"
                            >
                              EVOLVED
                            </span>
                          ) : isMax ? (
                            <button
                              type="button"
                              data-testid={`evolve-gem-${gem.id}`}
                              disabled={!canEvolve}
                              onClick={() => onEvolveBagGem(gem.id)}
                              className={`px-3 py-1.5 font-pixel text-[10px] font-bold border transition-colors ${
                                canEvolve
                                  ? 'bg-[#b45309] hover:bg-[#d97706] text-[#fef9c3] border-[#fef08a] cursor-pointer'
                                  : 'bg-[#151018] text-[#6c625b] border-[#322928] cursor-not-allowed'
                              }`}
                            >
                              {!gemsUnlocked
                                ? `Locked · D${GEM_SYSTEM_UNLOCK_DEPTH}`
                                : `Evolve (${GEM_EVOLVE_COST} Ess)`}
                            </button>
                          ) : (
                            <button
                              type="button"
                              data-testid={`upgrade-gem-${gem.id}`}
                              disabled={!canLevel}
                              onClick={() => onUpgradeBagGem(gem.id)}
                              className={`px-3 py-1.5 font-pixel text-[10px] border transition-colors ${
                                canLevel
                                  ? 'bg-[#7e22ce] hover:bg-[#9333ea] text-[#faf5ff] border-[#e9d5ff] cursor-pointer'
                                  : 'bg-[#151018] text-[#6c625b] border-[#322928] cursor-not-allowed'
                              }`}
                            >
                              {!gemsUnlocked
                                ? `Locked · D${GEM_SYSTEM_UNLOCK_DEPTH}`
                                : sameTierCount < 2
                                  ? `Need 2× Lv.${gem.level} (${sameTierCount}/2) + ${cost} Ess`
                                  : `Merge 2 → Lv.${gem.level + 1} (${cost} Ess)`}
                            </button>
                          )}
                          <button
                            type="button"
                            data-testid={`fuse-gem-${gem.id}`}
                            disabled={!gemsUnlocked}
                            onClick={() => onFuseGem(gem.id)}
                            className={`px-3 py-1.5 font-pixel text-[10px] font-bold border ${
                              gemsUnlocked
                                ? 'bg-[#d97706] hover:bg-[#f59e0b] text-[#140e0a] border-[#fef3c7] cursor-pointer'
                                : 'bg-[#151018] text-[#6c625b] border-[#322928] cursor-not-allowed'
                            }`}
                          >
                            {!gemsUnlocked
                              ? `Locked · D${GEM_SYSTEM_UNLOCK_DEPTH}`
                              : infused
                                ? 'Swap onto Sword'
                                : 'Fuse onto Sword'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
