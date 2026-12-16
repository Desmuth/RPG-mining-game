import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Sparkles, X } from 'lucide-react';
import { FORGEABLE_ORE_ORDER, ORES, RARITY_META, RARITY_ORDER } from '../game/data';
import { sound } from '../game/audio';
import {
  FORGE_NEEDLE_BASE_SPEED,
  FORGE_NEEDLE_STEP_SPEED,
  FORGE_STRIKE_COUNT,
  MAX_FORGE_ORES,
  canForgeWithCrucible,
  computeForgedItem,
  evaluateForgeStrike,
  getQualityLabel,
  getStrikeFxConfig,
} from '../game/logic';
import type {
  CrucibleIngredient,
  ForgeStrikeResult,
  ForgedGearItem,
  GearCategory,
  HudSnapshot,
  OreId,
} from '../game/types';
import { AnvilForgeStage } from './AnvilForgeStage';
import { AlloyIngotIcon, ArmorIcon, OreGemIcon, PickaxeIcon, SwordIcon } from './PixelIcons';

interface ForgeModalProps {
  hud: HudSnapshot;
  onStartForge: (ingredients: CrucibleIngredient[]) => boolean;
  onCompleteForge: (item: ForgedGearItem) => void;
  onEquipItem: (item: ForgedGearItem) => void;
  onSwitchToFurnace: () => void;
  onSwitchToGems?: () => void;
  onClose: () => void;
}

type ForgeStage = 'setup' | 'minigame' | 'result';

const TEMPLATE_META: Array<{
  category: GearCategory;
  label: string;
  subtitle: string;
}> = [
  { category: 'weapon', label: 'Sword', subtitle: 'Slash damage & reach' },
  { category: 'pickaxe', label: 'Pickaxe', subtitle: 'Mining power & ore tier' },
  { category: 'armor', label: 'Armor', subtitle: 'Max HP & lantern glow' },
];

export const ForgeModal: React.FC<ForgeModalProps> = ({
  hud,
  onStartForge,
  onCompleteForge,
  onEquipItem,
  onSwitchToFurnace,
  onSwitchToGems,
  onClose,
}) => {
  const [stage, setStage] = useState<ForgeStage>('setup');
  const [template, setTemplate] = useState<GearCategory>('weapon');
  const [selectedIngredients, setSelectedIngredients] = useState<CrucibleIngredient[]>([]);
  const [strikes, setStrikes] = useState<ForgeStrikeResult[]>([]);
  const [forgedItem, setForgedItem] = useState<ForgedGearItem | null>(null);
  const [equippedResult, setEquippedResult] = useState(false);
  const [slowMoActive, setSlowMoActive] = useState(false);

  // Oscillating timing needle state (-1 .. +1)
  const [needlePos, setNeedlePos] = useState(0);
  const needlePosRef = useRef(0);
  const needleDirRef = useRef(1);
  const finishTimerRef = useRef<number | null>(null);
  const strikesRef = useRef<ForgeStrikeResult[]>([]);
  const forgingAlloysRef = useRef(hud.alloys);
  const slowMoRef = useRef<{ remainingMs: number; scale: number }>({ remainingMs: 0, scale: 1 });

  const alloyById = useMemo(() => {
    const map = new Map(hud.alloys.map((a) => [a.id, a]));
    if (stage !== 'setup') {
      for (const a of forgingAlloysRef.current) {
        if (!map.has(a.id)) map.set(a.id, a);
      }
    }
    return map;
  }, [hud.alloys, stage]);

  // Count how many of each ore / alloy are currently allocated in the crucible
  const selectedOreCounts = useMemo(() => {
    const counts: Partial<Record<OreId, number>> = {};
    for (const ing of selectedIngredients) {
      if (ing.kind === 'ore') {
        counts[ing.oreId] = (counts[ing.oreId] ?? 0) + 1;
      }
    }
    return counts;
  }, [selectedIngredients]);

  const selectedAlloyIds = useMemo(() => {
    const ids = new Set<string>();
    for (const ing of selectedIngredients) {
      if (ing.kind === 'alloy') {
        ids.add(ing.alloyId);
      }
    }
    return ids;
  }, [selectedIngredients]);

  const oresByRarity = useMemo(() => {
    return RARITY_ORDER.map((rarity) => ({
      rarity,
      meta: RARITY_META[rarity],
      ores: FORGEABLE_ORE_ORDER.filter((id) => ORES[id].rarity === rarity),
    }));
  }, []);

  const equippedForTemplate =
    template === 'weapon'
      ? hud.weapon
      : template === 'pickaxe'
        ? hud.pickaxe
        : hud.armor;

  const basePreview = useMemo(() => {
    if (selectedIngredients.length === 0) return null;
    return computeForgedItem(template, selectedIngredients, 0, hud.alloys);
  }, [template, selectedIngredients, hud.alloys]);

  const runningQuality = useMemo(
    () => strikes.reduce((acc, s) => acc + s.points, 0),
    [strikes],
  );

  // Clean up pending finish timer on unmount
  useEffect(() => {
    return () => {
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
      }
    };
  }, []);

  // Animate oscillating needle during active minigame strikes
  useEffect(() => {
    if (stage !== 'minigame') return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const realDt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      let timeScale = 1;
      if (slowMoRef.current.remainingMs > 0) {
        slowMoRef.current.remainingMs = Math.max(0, slowMoRef.current.remainingMs - realDt * 1000);
        timeScale = slowMoRef.current.scale;
        if (slowMoRef.current.remainingMs <= 0) {
          slowMoRef.current.scale = 1;
          setSlowMoActive(false);
        }
      }
      const dt = realDt * timeScale;

      if (strikesRef.current.length < FORGE_STRIKE_COUNT) {
        // Half-cycles per second (slightly slower for readable timing, gentle ramp per strike)
        const speed =
          FORGE_NEEDLE_BASE_SPEED + strikesRef.current.length * FORGE_NEEDLE_STEP_SPEED;
        let next = needlePosRef.current + needleDirRef.current * speed * dt;
        if (next >= 1) {
          next = 2 - next;
          needleDirRef.current = -1;
        } else if (next <= -1) {
          next = -2 - next;
          needleDirRef.current = 1;
        }
        needlePosRef.current = Math.max(-1, Math.min(1, next));
        setNeedlePos(needlePosRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [stage]);

  const handleStrike = useCallback(() => {
    if (stage !== 'minigame') return;
    if (strikesRef.current.length >= FORGE_STRIKE_COUNT) return;

    const result = evaluateForgeStrike(needlePosRef.current, hud.settings.autoGodHit);
    const fxCfg = getStrikeFxConfig(result.grade);
    sound.playForgeStrike(result.grade);

    if (fxCfg.slowMotionMs > 0) {
      slowMoRef.current = { remainingMs: fxCfg.slowMotionMs, scale: fxCfg.slowMotionScale };
      setSlowMoActive(true);
    }

    const nextStrikes = [...strikesRef.current, result];
    strikesRef.current = nextStrikes;
    setStrikes(nextStrikes);

    if (nextStrikes.length >= FORGE_STRIKE_COUNT) {
      const totalPts = nextStrikes.reduce((sum, s) => sum + s.points, 0);
      const created = computeForgedItem(
        template,
        selectedIngredients,
        totalPts,
        forgingAlloysRef.current,
      );
      onCompleteForge(created);

      finishTimerRef.current = window.setTimeout(() => {
        slowMoRef.current = { remainingMs: 0, scale: 1 };
        setSlowMoActive(false);
        setForgedItem(created);
        setEquippedResult(false);
        setStage('result');
      }, fxCfg.finishDelayMs);
    }
  }, [stage, template, selectedIngredients, hud.settings.autoGodHit, onCompleteForge]);

  // Allow Space/Enter to strike during minigame, and Esc to close when not mid-strike
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stage === 'minigame') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          handleStrike();
        }
        return;
      }
      if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [stage, handleStrike, onClose]);

  const handleAddOre = (oreId: OreId) => {
    if (selectedIngredients.length >= MAX_FORGE_ORES) return;
    const have = hud.stash[oreId] ?? 0;
    const used = selectedOreCounts[oreId] ?? 0;
    if (have - used <= 0) return;
    setSelectedIngredients((prev) => [...prev, { kind: 'ore', oreId }]);
  };

  const handleAddAlloy = (alloyId: string) => {
    if (selectedIngredients.length >= MAX_FORGE_ORES) return;
    if (selectedAlloyIds.has(alloyId)) return;
    setSelectedIngredients((prev) => [...prev, { kind: 'alloy', alloyId }]);
  };

  const handleRemoveIngredientAt = (idx: number) => {
    setSelectedIngredients((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleStartForging = () => {
    if (!canForgeWithCrucible(hud.stash, hud.alloys, selectedIngredients)) return;
    forgingAlloysRef.current = [...hud.alloys];
    const started = onStartForge(selectedIngredients);
    if (!started) return;

    strikesRef.current = [];
    slowMoRef.current = { remainingMs: 0, scale: 1 };
    setSlowMoActive(false);
    setStrikes([]);
    setForgedItem(null);
    setEquippedResult(false);
    needlePosRef.current = -0.88;
    needleDirRef.current = 1;
    setNeedlePos(-0.88);
    setStage('minigame');
  };

  const handleEquip = () => {
    if (!forgedItem || equippedResult) return;
    onEquipItem(forgedItem);
    setEquippedResult(true);
  };

  const handleResetToSetup = () => {
    setSelectedIngredients([]);
    strikesRef.current = [];
    slowMoRef.current = { remainingMs: 0, scale: 1 };
    setSlowMoActive(false);
    setStrikes([]);
    setForgedItem(null);
    setEquippedResult(false);
    setStage('setup');
  };

  const renderGearIcon = (item: ForgedGearItem, sizeClass = 'w-7 h-7') => {
    if (item.category === 'weapon') {
      return <SwordIcon color={item.color} accent={item.accentColor} className={`${sizeClass} shrink-0`} />;
    }
    if (item.category === 'pickaxe') {
      return <PickaxeIcon color={item.color} accent={item.accentColor} className={`${sizeClass} shrink-0`} />;
    }
    return <ArmorIcon color={item.color} accent={item.accentColor} className={`${sizeClass} shrink-0`} />;
  };

  const formatStatLine = (item: ForgedGearItem) => {
    if (item.category === 'weapon') {
      return `${item.damage} DMG · ${item.range} Reach`;
    }
    if (item.category === 'pickaxe') {
      return `${item.minePower} Mine Power · Tier ${item.unlockTier} Ores`;
    }
    return `${item.maxHp} Max HP · ${item.lightRadius} Light`;
  };

  const canStart =
    selectedIngredients.length >= 1 &&
    canForgeWithCrucible(hud.stash, hud.alloys, selectedIngredients);
  const needleLeftPct = ((needlePos + 1) / 2) * 100;

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-4 bg-[#0b080d]/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="forge-title"
    >
      <div className="hearth-panel w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#4d3f39]">
          <div>
            <h2 id="forge-title" className="font-pixel text-lg sm:text-xl text-[#fde68a]">
              Blacksmith&apos;s Anvil
            </h2>
            <p className="text-xs text-[#b9afa5] mt-0.5">
              {stage === 'setup' &&
                'Load 1 to 5 ores or smelted alloys, pick a template, and hammer out custom gear.'}
              {stage === 'minigame' &&
                'Strike 3 times as the spark crosses the center sweet spot to raise gear quality.'}
              {stage === 'result' &&
                'Inspect your freshly quenched gear and equip it for your next descent.'}
            </p>
          </div>
          {stage !== 'minigame' && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="switch-to-furnace-btn"
                onClick={onSwitchToFurnace}
                className="hearth-slot px-3 py-1.5 flex items-center gap-1.5 text-xs text-[#fdba74] hover:border-[#fb923c] cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Furnace</span>
              </button>
              {onSwitchToGems && (
                <button
                  type="button"
                  data-testid="switch-to-gems-btn"
                  onClick={onSwitchToGems}
                  className="hearth-slot px-3 py-1.5 flex items-center gap-1.5 text-xs text-[#e9d5ff] hover:border-[#c084fc] cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Gems</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close forge"
                className="hearth-slot px-3 py-1.5 flex items-center gap-1.5 text-xs text-[#e7ded3] hover:border-[#f59e0b] cursor-pointer"
              >
                <span>Close</span>
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* STAGE 1: SETUP */}
        {stage === 'setup' && (
          <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
            {/* Template Selector */}
            <div>
              <div className="font-pixel text-[11px] uppercase tracking-wider text-[#f59e0b] mb-2">
                1. Choose Template
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {TEMPLATE_META.map((t) => {
                  const active = template === t.category;
                  const eq =
                    t.category === 'weapon'
                      ? hud.weapon
                      : t.category === 'pickaxe'
                        ? hud.pickaxe
                        : hud.armor;
                  return (
                    <button
                      key={t.category}
                      type="button"
                      data-testid={`forge-template-${t.category}`}
                      onClick={() => setTemplate(t.category)}
                      className={`text-left p-3 border-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#2a2029] border-[#f59e0b]'
                          : 'hearth-slot hover:border-[#8c735f]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-pixel text-sm text-[#fef3c7]">{t.label}</span>
                        <span className="text-[11px] text-[#b9afa5]">{t.subtitle}</span>
                      </div>
                      <div className="flex items-center gap-2.5 mt-2.5 pt-2 border-t border-[#3a302c]">
                        {renderGearIcon(eq, 'w-5 h-5')}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#e7ded3] truncate">
                            {eq.name}
                          </div>
                          <div className="text-[11px] font-mono-num text-[#9c9188]">
                            {formatStatLine(eq)}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Smithy Chest & 5-Slot Crucible */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left: Available Ores & Smelted Alloys */}
              <div className="lg:col-span-7 hearth-slot p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-pixel text-[11px] uppercase tracking-wider text-[#f59e0b]">
                    2. Load Up to 5 Metals
                  </span>
                  <span
                    data-testid="forge-coal-fuel-note"
                    className="text-[11px] text-[#94a3b8]"
                  >
                    Coal ({hud.stash.coal ?? 0}) is Fuel for Furnace Alloys
                  </span>
                </div>

                <div className="space-y-3 max-h-[42vh] overflow-y-auto pr-1">
                  {hud.alloys.length > 0 && (
                    <div>
                      <div className="text-[10px] font-pixel uppercase tracking-wider text-[#fdba74] mb-1.5">
                        Smelted Alloys
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {hud.alloys.map((alloy) => {
                          const used = selectedAlloyIds.has(alloy.id);
                          const disabled = used || selectedIngredients.length >= MAX_FORGE_ORES;
                          const meta = RARITY_META[alloy.rarity];
                          return (
                            <button
                              key={alloy.id}
                              type="button"
                              data-testid={`forge-alloy-${alloy.id}`}
                              disabled={disabled}
                              onClick={() => handleAddAlloy(alloy.id)}
                              className={`p-2 border text-left transition-colors flex items-center justify-between gap-2 ${
                                disabled
                                  ? 'bg-[#141016] border-[#2e2624] opacity-55 cursor-not-allowed'
                                  : 'bg-[#22181d] border-[#ea580c]/60 hover:border-[#f59e0b] cursor-pointer'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <AlloyIngotIcon
                                  color={alloy.color}
                                  highlight={alloy.highlight}
                                  className="w-4 h-4 shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-[#fef3c7] truncate">
                                    {alloy.name}
                                  </div>
                                  <div className="text-[10px] font-mono-num" style={{ color: meta.color }}>
                                    {meta.label} · T{alloy.forgeTier} · +{alloy.forgePower} Pwr
                                  </div>
                                </div>
                              </div>
                              <span className="text-[10px] font-mono-num text-[#d6cec4] shrink-0">
                                {used ? 'Added' : '1x'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {oresByRarity.map(({ rarity, meta, ores }) => (
                    <div key={rarity}>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span
                          className="text-[10px] font-pixel uppercase tracking-wider px-1.5 py-0.5 border"
                          style={{
                            color: meta.color,
                            borderColor: `${meta.color}55`,
                            backgroundColor: meta.bg,
                          }}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        {ores.map((id) => {
                          const def = ORES[id];
                          const total = hud.stash[id] ?? 0;
                          const used = selectedOreCounts[id] ?? 0;
                          const remaining = total - used;
                          const disabled =
                            remaining <= 0 || selectedIngredients.length >= MAX_FORGE_ORES;

                          return (
                            <button
                              key={id}
                              type="button"
                              data-testid={`forge-ore-${id}`}
                              disabled={disabled}
                              onClick={() => handleAddOre(id)}
                              className={`p-2 border text-left transition-colors flex flex-col gap-0.5 ${
                                disabled
                                  ? 'bg-[#141016] border-[#2e2624] opacity-55 cursor-not-allowed'
                                  : 'bg-[#1d1720] border-[#4d3f39] hover:border-[#f59e0b] cursor-pointer'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <OreGemIcon
                                  color={def.color}
                                  highlight={def.highlight}
                                  className="w-4 h-4 shrink-0"
                                />
                                <span className="font-mono-num text-xs font-bold text-[#fef3c7]">
                                  {remaining}
                                </span>
                              </div>
                              <div className="text-xs font-semibold text-[#e7ded3] truncate">
                                {def.shortName}
                              </div>
                              <div className="text-[10px] font-mono-num text-[#9c9188]">
                                T{def.forgeTier} · +{def.forgePower} Pwr
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Crucible Tray & Base Forecast */}
              <div className="lg:col-span-5 hearth-slot p-3.5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="font-pixel text-[11px] uppercase tracking-wider text-[#f59e0b]">
                      Crucible ({selectedIngredients.length}/{MAX_FORGE_ORES})
                    </span>
                    {selectedIngredients.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedIngredients([])}
                        className="text-xs text-[#b9afa5] hover:text-[#fde68a] underline cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {/* 5 Metal Slots */}
                  <div className="grid grid-cols-5 gap-2" data-testid="forge-crucible">
                    {Array.from({ length: MAX_FORGE_ORES }).map((_, idx) => {
                      const ing = selectedIngredients[idx];
                      if (!ing) {
                        return (
                          <div
                            key={idx}
                            className="h-14 border border-dashed border-[#4d3f39] bg-[#141016] flex items-center justify-center text-[10px] font-mono-num text-[#6c625b]"
                          >
                            {idx + 1}
                          </div>
                        );
                      }
                      if (ing.kind === 'ore') {
                        const def = ORES[ing.oreId];
                        return (
                          <button
                            key={idx}
                            type="button"
                            title={`Remove ${def.shortName}`}
                            onClick={() => handleRemoveIngredientAt(idx)}
                            className="h-14 border-2 border-[#f59e0b]/70 bg-[#231b22] hover:border-[#f87171] flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                          >
                            <OreGemIcon
                              color={def.color}
                              highlight={def.highlight}
                              className="w-5 h-5"
                            />
                            <span className="text-[10px] text-[#fef3c7] truncate max-w-full px-1">
                              {def.shortName}
                            </span>
                          </button>
                        );
                      }
                      const alloy = alloyById.get(ing.alloyId);
                      return (
                        <button
                          key={idx}
                          type="button"
                          title={`Remove ${alloy?.name ?? 'Alloy'}`}
                          onClick={() => handleRemoveIngredientAt(idx)}
                          className="h-14 border-2 border-[#fb923c]/80 bg-[#27191a] hover:border-[#f87171] flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                        >
                          <AlloyIngotIcon
                            color={alloy?.color ?? '#f59e0b'}
                            highlight={alloy?.highlight ?? '#fef08a'}
                            className="w-5 h-5"
                          />
                          <span className="text-[10px] text-[#fef3c7] truncate max-w-full px-1">
                            {alloy ? alloy.name.split(' ')[0] : 'Alloy'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Anvil & Hammer Preview */}
                  <div className="mt-3">
                    <AnvilForgeStage
                      mode="setup"
                      template={template}
                      workpieceColor={basePreview?.color ?? '#ea580c'}
                      workpieceHighlight={basePreview?.accentColor ?? '#fdba74'}
                      strikeCount={0}
                      lastStrike={null}
                      slowMoActive={false}
                      goldenHammer={hud.settings.autoGodHit}
                    />
                  </div>

                  {/* Base Forecast */}
                  <div className="mt-3 pt-3 border-t border-[#3a302c]">
                    {basePreview ? (
                      <div className="flex items-center gap-3">
                        {renderGearIcon(basePreview, 'w-7 h-7')}
                        <div className="min-w-0">
                          <div className="text-[11px] uppercase tracking-wider text-[#9c9188]">
                            Base Blueprint (0 Quality Pts)
                          </div>
                          <div className="text-sm font-semibold text-[#fef3c7] truncate">
                            {basePreview.materialName}{' '}
                            {template === 'weapon'
                              ? 'Blade'
                              : template === 'pickaxe'
                                ? 'Pickaxe'
                                : 'Mail'}
                          </div>
                          <div className="text-xs font-mono-num text-[#4ade80]">
                            {formatStatLine(basePreview)}
                          </div>
                          <div className="text-[11px] text-[#b9afa5] mt-0.5">
                            Equipped now: {formatStatLine(equippedForTemplate)}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[#8f857c] leading-relaxed">
                        Select 1 to 5 ores or smelted alloys on the left to preview your base item.
                        Smelted alloys give massive forging power!
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="start-forging-btn"
                  disabled={!canStart}
                  onClick={handleStartForging}
                  className={`w-full py-2.5 px-4 font-pixel text-xs font-bold border-2 transition-colors ${
                    canStart
                      ? 'bg-[#d97706] hover:bg-[#f59e0b] text-[#140e0a] border-[#fef3c7] cursor-pointer'
                      : 'bg-[#1c161d] text-[#6c625b] border-[#3a302c] cursor-not-allowed'
                  }`}
                >
                  {canStart ? 'Start Forging (3 Strikes)' : 'Add At Least 1 Metal'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 2: 3-STRIKE TIMING MINIGAME */}
        {stage === 'minigame' && (
          <div className="p-4 sm:p-5 space-y-4 overflow-y-auto" data-testid="forge-minigame">
            {/* Crucible summary + Running Quality Score */}
            <div className="flex flex-wrap items-center justify-between gap-4 hearth-slot px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  {selectedIngredients.map((ing, i) => {
                    if (ing.kind === 'ore') {
                      const def = ORES[ing.oreId];
                      return (
                        <OreGemIcon
                          key={i}
                          color={def.color}
                          highlight={def.highlight}
                          className="w-5 h-5"
                        />
                      );
                    }
                    const alloy = alloyById.get(ing.alloyId);
                    return (
                      <AlloyIngotIcon
                        key={i}
                        color={alloy?.color ?? '#f59e0b'}
                        highlight={alloy?.highlight ?? '#fef08a'}
                        className="w-5 h-5"
                      />
                    );
                  })}
                </div>
                <div className="text-xs text-[#d6cec4]">
                  Forging{' '}
                  <span className="font-semibold text-[#fef3c7]">
                    {template === 'weapon'
                      ? 'Sword'
                      : template === 'pickaxe'
                        ? 'Pickaxe'
                        : 'Armor'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-5">
                {hud.settings.autoGodHit && (
                  <div
                    data-testid="smack-active-badge"
                    className="px-2.5 py-1 border border-[#fef08a]/70 bg-[#422006] text-[10px] font-pixel text-[#fef08a]"
                  >
                    SMACK: AUTO GOD HIT
                  </div>
                )}
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#9c9188]">
                    Quality Points
                  </div>
                  <div
                    data-testid="forge-quality-points"
                    className={`font-mono-num text-lg font-bold ${
                      runningQuality >= 0 ? 'text-[#fde68a]' : 'text-[#f87171]'
                    }`}
                  >
                    {runningQuality >= 0 ? `+${runningQuality}` : runningQuality}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#9c9188]">
                    Rank
                  </div>
                  <div className="font-pixel text-sm text-[#4ade80]">
                    {getQualityLabel(runningQuality)}
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Anvil & Swinging Hammer Stage */}
            <AnvilForgeStage
              mode="minigame"
              template={template}
              workpieceColor={
                selectedIngredients[0]?.kind === 'alloy'
                  ? (alloyById.get(selectedIngredients[0].alloyId)?.color ?? '#f59e0b')
                  : selectedIngredients[0]?.kind === 'ore'
                    ? ORES[selectedIngredients[0].oreId].color
                    : '#ea580c'
              }
              workpieceHighlight={
                selectedIngredients[0]?.kind === 'alloy'
                  ? (alloyById.get(selectedIngredients[0].alloyId)?.highlight ?? '#fef08a')
                  : selectedIngredients[0]?.kind === 'ore'
                    ? ORES[selectedIngredients[0].oreId].highlight
                    : '#fdba74'
              }
              strikeCount={strikes.length}
              lastStrike={strikes.length > 0 ? strikes[strikes.length - 1] : null}
              slowMoActive={slowMoActive}
              goldenHammer={hud.settings.autoGodHit}
              onStrike={handleStrike}
            />

            {/* 3 Strike Result Slots */}
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: FORGE_STRIKE_COUNT }).map((_, i) => {
                const s = strikes[i];
                const isCurrent = i === strikes.length;
                return (
                  <div
                    key={i}
                    data-testid={`forge-strike-slot-${i}`}
                    className={`p-3 border-2 text-center ${
                      s
                        ? 'bg-[#201922] border-[#594a42]'
                        : isCurrent
                          ? 'bg-[#281e24] border-[#f59e0b]'
                          : 'bg-[#141016] border-[#322928]'
                    }`}
                  >
                    <div className="text-[10px] font-pixel uppercase tracking-wider text-[#9c9188]">
                      Strike {i + 1}
                    </div>
                    {s ? (
                      <div className="mt-1">
                        <div className="font-pixel text-sm" style={{ color: s.color }}>
                          {s.label}
                        </div>
                        <div className="font-mono-num text-xs text-[#e7ded3] mt-0.5">
                          {s.points > 0 ? `+${s.points}` : s.points === 0 ? '0' : s.points} pts
                        </div>
                      </div>
                    ) : (
                      <div className="mt-1 text-xs text-[#8f857c]">
                        {isCurrent ? 'Ready...' : 'Waiting'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Symmetrical Timing Bar */}
            <div>
              <div
                role="button"
                tabIndex={0}
                data-testid="forge-bar"
                aria-label="Anvil timing bar — click when the marker crosses the center"
                onClick={handleStrike}
                onKeyDown={(e) => {
                  if (e.code === 'Space' || e.code === 'Enter') {
                    e.preventDefault();
                    handleStrike();
                  }
                }}
                className="relative h-14 w-full border-2 border-[#f5efe6] bg-[#140e12] overflow-hidden cursor-pointer select-none"
              >
                {/* Background Zones matching evaluateForgeStrike thresholds exactly */}
                {/* Bad: 0..16% and 84..100% */}
                <div className="absolute inset-y-0 left-0 w-[16%] bg-[#7f1d1d]" />
                <div className="absolute inset-y-0 right-0 w-[16%] bg-[#7f1d1d]" />
                {/* Ok: 16..28% and 72..84% */}
                <div className="absolute inset-y-0 left-[16%] w-[12%] bg-[#334155]" />
                <div className="absolute inset-y-0 right-[16%] w-[12%] bg-[#334155]" />
                {/* Good: 28..37.5% and 62.5..72% */}
                <div className="absolute inset-y-0 left-[28%] w-[9.5%] bg-[#0369a1]" />
                <div className="absolute inset-y-0 right-[28%] w-[9.5%] bg-[#0369a1]" />
                {/* Great: 37.5..44% and 56..62.5% */}
                <div className="absolute inset-y-0 left-[37.5%] w-[6.5%] bg-[#15803d]" />
                <div className="absolute inset-y-0 right-[37.5%] w-[6.5%] bg-[#15803d]" />
                {/* Perfect: 44..48% and 52..56% */}
                <div className="absolute inset-y-0 left-[44%] w-[4%] bg-[#d97706]" />
                <div className="absolute inset-y-0 right-[44%] w-[4%] bg-[#d97706]" />
                {/* God Hit: 48..52% */}
                <div className="absolute inset-y-0 left-[48%] w-[4%] bg-[#fef08a]" />

                {/* Center Hairline */}
                <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-[#ffffff]/80 pointer-events-none" />

                {/* Previous strike markers */}
                {strikes.map((s, idx) => {
                  const pct = ((s.position + 1) / 2) * 100;
                  return (
                    <div
                      key={idx}
                      className="absolute top-0 bottom-0 w-1 -translate-x-1/2 bg-[#0f0a0c]/70 border-x border-white/60 pointer-events-none"
                      style={{ left: `${pct}%` }}
                    />
                  );
                })}

                {/* Oscillating Marker Line */}
                <div
                  data-testid="forge-needle"
                  className="absolute top-0 bottom-0 w-1.5 -translate-x-1/2 bg-[#ffffff] shadow-[0_0_10px_#ffffff] border-x border-[#120e14] pointer-events-none"
                  style={{ left: `${needleLeftPct}%` }}
                />
              </div>

              {/* Zone Scoring Legend */}
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] font-mono-num">
                <span className="text-[#f87171]">Bad -1</span>
                <span className="text-[#cbd5e1]">Ok 0</span>
                <span className="text-[#38bdf8]">Good +1</span>
                <span className="text-[#4ade80]">Great +3</span>
                <span className="text-[#fbbf24]">Perfect +5</span>
                <span className="text-[#fef08a] font-bold">God Hit +10</span>
              </div>
            </div>

            {/* Primary Strike Button */}
            <div className="flex justify-center">
              <button
                type="button"
                data-testid="forge-strike-btn"
                disabled={strikes.length >= FORGE_STRIKE_COUNT}
                onClick={handleStrike}
                className="px-8 py-3 bg-[#d97706] hover:bg-[#f59e0b] active:translate-y-0.5 text-[#140e0a] font-pixel text-sm font-bold border-2 border-[#fef3c7] cursor-pointer disabled:opacity-50"
              >
                {strikes.length >= FORGE_STRIKE_COUNT
                  ? 'Quenching Blade...'
                  : `Hammer Strike! (${FORGE_STRIKE_COUNT - strikes.length} left · Space)`}
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: FORGED RESULT */}
        {stage === 'result' && forgedItem && (
          <div className="p-5 sm:p-6 space-y-5 overflow-y-auto" data-testid="forge-result">
            <div className="hearth-slot p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-[#140e12] border-2 border-[#f59e0b] flex items-center justify-center shrink-0">
                  {renderGearIcon(forgedItem, 'w-9 h-9')}
                </div>
                <div>
                  <div className="font-pixel text-xs uppercase tracking-wider text-[#fbbf24]">
                    {forgedItem.qualityLabel} Craft ·{' '}
                    <span className="font-mono-num">
                      {forgedItem.qualityPoints >= 0
                        ? `+${forgedItem.qualityPoints}`
                        : forgedItem.qualityPoints}{' '}
                      Quality Pts
                    </span>
                  </div>
                  <h3
                    data-testid="forged-item-name"
                    className="font-pixel text-lg sm:text-xl text-[#fef3c7] mt-0.5"
                  >
                    {forgedItem.name}
                  </h3>
                  <div
                    data-testid="forged-item-stats"
                    className="text-sm font-mono-num text-[#4ade80] mt-1"
                  >
                    {formatStatLine(forgedItem)}
                  </div>
                </div>
              </div>

              <div className="text-left sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-[#3a302c] w-full sm:w-auto">
                <div className="text-[11px] uppercase tracking-wider text-[#9c9188]">
                  Currently Equipped
                </div>
                <div className="text-xs font-semibold text-[#e7ded3] mt-0.5">
                  {equippedForTemplate.name}
                </div>
                <div className="text-xs font-mono-num text-[#b9afa5]">
                  {formatStatLine(equippedForTemplate)}
                </div>
              </div>
            </div>

            {/* 3-Strike Summary */}
            <div className="grid grid-cols-3 gap-2.5">
              {strikes.map((s, idx) => (
                <div key={idx} className="hearth-slot px-3 py-2 text-center">
                  <div className="text-[10px] uppercase tracking-wider text-[#9c9188]">
                    Strike {idx + 1}
                  </div>
                  <div className="font-pixel text-xs mt-0.5" style={{ color: s.color }}>
                    {s.label} ({s.points > 0 ? `+${s.points}` : s.points})
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              <button
                type="button"
                data-testid="forge-another-btn"
                onClick={handleResetToSetup}
                className="hearth-slot px-4 py-2.5 font-pixel text-xs text-[#e7ded3] hover:border-[#f59e0b] cursor-pointer"
              >
                Forge Another
              </button>
              <button
                type="button"
                data-testid="equip-forged-btn"
                disabled={equippedResult}
                onClick={handleEquip}
                className={`px-5 py-2.5 font-pixel text-xs font-bold border-2 transition-colors ${
                  equippedResult
                    ? 'bg-[#15803d] text-[#fef3c7] border-[#4ade80] cursor-default'
                    : 'bg-[#d97706] hover:bg-[#f59e0b] text-[#140e0a] border-[#fef3c7] cursor-pointer'
                }`}
              >
                {equippedResult ? 'Equipped!' : 'Equip Forged Item'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="hearth-slot px-4 py-2.5 font-pixel text-xs text-[#fde68a] hover:border-[#f59e0b] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
