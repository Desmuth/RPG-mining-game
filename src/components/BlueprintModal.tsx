import React from 'react';
import { Check, Coins, Lock, Move, Sparkles, Trash2, Trophy, X } from 'lucide-react';
import { ORES } from '../game/data';
import {
  FURNITURE_CATALOG,
  canBuildFurniture,
  canUnlockBlueprint,
  countTotalFurnitureOwnedAndPlaced,
  getFurnitureDef,
  type FurnitureId,
} from '../game/houseLogic';
import type { HudSnapshot, OreId } from '../game/types';

interface BlueprintModalProps {
  hud: HudSnapshot;
  onUnlock: (id: FurnitureId) => void;
  onBuild: (id: FurnitureId) => void;
  onStartPlace: (id: FurnitureId) => void;
  onPickUpPlaced: (instanceId: string) => void;
  onEditFurniture: () => void;
  onClose: () => void;
}

export const BlueprintModal: React.FC<BlueprintModalProps> = ({
  hud,
  onUnlock,
  onBuild,
  onStartPlace,
  onPickUpPlaced,
  onEditFurniture,
  onClose,
}) => {
  const unlockedIds = (hud.unlockedBlueprints ?? []) as FurnitureId[];
  const ownedCounts = (hud.ownedFurniture ?? {}) as Partial<Record<FurnitureId, number>>;
  const placedList = (hud.placedFurniture ?? []) as Array<
    Omit<NonNullable<HudSnapshot['placedFurniture']>[number], 'id'> & { id: FurnitureId }
  >;
  const defeatedBossKinds = hud.defeatedBossKinds ?? [];

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Blueprint Table"
      data-testid="blueprint-modal"
    >
      <div className="hearth-panel w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b-2 border-[#4d3f39] bg-[#161a24]">
          <div>
            <h2 className="font-pixel text-base sm:text-lg text-[#7dd3fc]">
              Blueprint Drafting Table
            </h2>
            <p className="text-xs text-[#b9afa5] mt-0.5">
              Unlock blueprints with gold &amp; ores, build them with gold, and decorate your cottage or garden!
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="hearth-slot px-3 py-1.5 flex items-center gap-1.5 text-xs font-mono-num text-[#fde047]">
              <Coins className="w-4 h-4" />
              <span>{hud.gold.toLocaleString()}G</span>
            </div>
            <button
              type="button"
              data-testid="edit-furniture-btn"
              onClick={onEditFurniture}
              className="px-3 py-2 text-xs font-pixel bg-[#14532d]/80 hover:bg-[#166534] border-2 border-[#4ade80] text-[#bbf7d0] cursor-pointer flex items-center gap-1.5"
            >
              <Move className="w-3.5 h-3.5" />
              <span>Edit Furniture</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close blueprint table"
              className="hearth-slot px-3 py-2 text-xs font-pixel text-[#e7ded3] hover:border-[#38bdf8] cursor-pointer flex items-center gap-1"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {FURNITURE_CATALOG.map((def) => {
              const unlocked = unlockedIds.includes(def.id);
              const owned = ownedCounts[def.id] ?? 0;
              const totalBuilt = countTotalFurnitureOwnedAndPlaced(def.id, ownedCounts, placedList);
              const atCap = Boolean(def.maxOwned && totalBuilt >= def.maxOwned);
              const bossDefeated =
                !def.requiresBossKind || defeatedBossKinds.includes(def.requiresBossKind);
              const unlockCheck = canUnlockBlueprint(
                def.id,
                unlockedIds,
                hud.gold,
                hud.stash,
                defeatedBossKinds,
              );
              const buildCheck = canBuildFurniture(
                def.id,
                unlockedIds,
                hud.gold,
                ownedCounts,
                placedList,
              );
              const oreEntries = Object.entries(def.unlockOres) as Array<[OreId, number]>;
              const scopeLabel =
                def.scope === 'garden'
                  ? 'Garden'
                  : def.scope === 'house'
                    ? 'Cottage'
                    : 'Indoor/Outdoor';

              return (
                <div
                  key={def.id}
                  data-testid={`blueprint-card-${def.id}`}
                  className={`hearth-slot p-3.5 flex flex-col justify-between gap-3 ${
                    unlocked ? 'border-[#38bdf8]/60 bg-[#151c28]' : 'bg-[#1a161c]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Crisp miniature furniture swatch */}
                    <div
                      className="w-12 h-12 shrink-0 border-2 border-[#120d10] flex flex-col items-center justify-center relative"
                      style={{ backgroundColor: def.primaryColor }}
                    >
                      <div
                        className="w-6 h-4 border border-[#0f172a]"
                        style={{ backgroundColor: def.accentColor }}
                      />
                      <span className="font-mono-num text-[9px] text-white/90 mt-0.5 drop-shadow">
                        {def.tileW}×{def.tileH}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-pixel text-xs text-[#fef3c7]">{def.name}</span>
                        {def.functional ? (
                          <span className="text-[9px] font-pixel uppercase px-1.5 py-0.5 border border-[#4ade80]/70 bg-[#14532d]/60 text-[#86efac] flex items-center gap-0.5">
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>{def.functionalLabel ?? 'Interactive'}</span>
                          </span>
                        ) : (
                          <span className="text-[9px] font-pixel uppercase px-1.5 py-0.5 border border-[#64748b]/60 bg-[#1e293b]/70 text-[#cbd5e1]">
                            Decor
                          </span>
                        )}
                        <span
                          className={`text-[9px] font-pixel uppercase px-1.5 py-0.5 border ${
                            def.scope === 'garden'
                              ? 'border-[#34d399]/60 bg-[#064e3b]/50 text-[#a7f3d0]'
                              : def.scope === 'house'
                                ? 'border-[#fbbf24]/60 bg-[#78350f]/50 text-[#fde68a]'
                                : 'border-[#38bdf8]/50 bg-[#0c4a6e]/40 text-[#bae6fd]'
                          }`}
                        >
                          {scopeLabel}
                        </span>
                        {def.statueBonusLabel && (
                          <span className="text-[9px] font-pixel uppercase px-1.5 py-0.5 border border-[#fde047]/70 bg-[#713f12]/60 text-[#fef08a] flex items-center gap-0.5">
                            <Trophy className="w-2.5 h-2.5" />
                            <span>{def.statueBonusLabel}</span>
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#b9afa5] mt-1 leading-snug">
                        {def.description}
                      </p>

                      {!unlocked && (
                        <div className="flex flex-wrap gap-1.5 mt-2 text-[10px] font-mono-num">
                          {def.requiresBossKind && (
                            <span
                              className={`px-1.5 py-0.5 border flex items-center gap-1 ${
                                bossDefeated
                                  ? 'border-[#4ade80]/70 bg-[#14532d]/40 text-[#86efac]'
                                  : 'border-[#f59e0b]/70 bg-[#451a03]/60 text-[#fcd34d]'
                              }`}
                            >
                              <Trophy className="w-2.5 h-2.5" />
                              <span>
                                {bossDefeated
                                  ? `Defeated ${def.bossLabel ?? def.requiresBossKind}`
                                  : `Beat ${def.bossLabel ?? def.requiresBossKind}`}
                              </span>
                            </span>
                          )}
                          <span
                            className={`px-1.5 py-0.5 border ${
                              hud.gold >= def.unlockGold
                                ? 'border-[#fde047]/60 text-[#fde047]'
                                : 'border-[#ef4444]/60 text-[#fca5a5]'
                            }`}
                          >
                            {def.unlockGold}G
                          </span>
                          {oreEntries.map(([oreId, amt]) => {
                            const have = hud.stash[oreId] ?? 0;
                            const ok = have >= amt;
                            return (
                              <span
                                key={oreId}
                                className={`px-1.5 py-0.5 border ${
                                  ok
                                    ? 'border-[#38bdf8]/60 text-[#bae6fd]'
                                    : 'border-[#ef4444]/60 text-[#fca5a5]'
                                }`}
                              >
                                {ORES[oreId]?.shortName ?? oreId} {have}/{amt}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#3a302c]/70">
                    {!unlocked ? (
                      <>
                        <span className="text-[10px] text-[#94a3b8] flex items-center gap-1">
                          <Lock className="w-3 h-3" />{' '}
                          {!bossDefeated ? 'Boss Locked' : 'Locked Blueprint'}
                        </span>
                        <button
                          type="button"
                          data-testid={`unlock-bp-${def.id}`}
                          disabled={!unlockCheck.ok}
                          onClick={() => onUnlock(def.id)}
                          className={`px-3 py-1.5 font-pixel text-[11px] border-2 ${
                            unlockCheck.ok
                              ? 'bg-[#0284c7] hover:bg-[#0ea5e9] border-[#bae6fd] text-white cursor-pointer'
                              : 'bg-[#1a151c] border-[#3a302c] text-[#6c625b] cursor-not-allowed'
                          }`}
                        >
                          Unlock Blueprint
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="text-[11px] font-mono-num text-[#7dd3fc] flex items-center gap-1">
                          <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                          {def.maxOwned === 1 && atCap
                            ? `Built (1/${def.maxOwned})`
                            : `Owned: ${owned}`}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            data-testid={`build-bp-${def.id}`}
                            disabled={!buildCheck.ok}
                            onClick={() => onBuild(def.id)}
                            className={`px-3 py-1.5 font-pixel text-[11px] border-2 ${
                              buildCheck.ok
                                ? 'bg-[#d97706] hover:bg-[#f59e0b] border-[#fef3c7] text-[#140e0a] font-bold cursor-pointer'
                                : 'bg-[#1a151c] border-[#3a302c] text-[#6c625b] cursor-not-allowed'
                            }`}
                          >
                            {atCap && def.maxOwned === 1
                              ? 'Built (1/1)'
                              : `Build (${def.buildGold}G)`}
                          </button>
                          <button
                            type="button"
                            data-testid={`place-bp-${def.id}`}
                            disabled={owned <= 0}
                            onClick={() => onStartPlace(def.id)}
                            className={`px-3 py-1.5 font-pixel text-[11px] border-2 ${
                              owned > 0
                                ? 'bg-[#15803d] hover:bg-[#16a34a] border-[#86efac] text-white cursor-pointer'
                                : 'bg-[#1a151c] border-[#3a302c] text-[#6c625b] cursor-not-allowed'
                            }`}
                          >
                            Place
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Placed Furniture Management */}
          {placedList.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#4d3f39]">
              <div className="font-pixel text-xs uppercase tracking-wider text-[#fde68a]">
                Placed Furniture ({placedList.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {placedList.map((entry) => {
                  const def = getFurnitureDef(entry.id as FurnitureId);
                  const zoneLabel = entry.zone === 'house' ? 'Cottage' : 'Garden';
                  return (
                    <div
                      key={entry.instanceId}
                      className="hearth-slot px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#fef3c7] truncate">
                          {def?.name ?? entry.id}
                        </div>
                        <div className="text-[10px] font-mono-num text-[#94a3b8]">
                          {zoneLabel} · ({entry.tx}, {entry.ty})
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onPickUpPlaced(entry.instanceId)}
                        className="hearth-slot px-2 py-1 text-[10px] font-pixel text-[#fca5a5] hover:border-[#ef4444] cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Pick Up</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
