import React from 'react';
import { Sparkles, X, ArrowDownToLine, Swords, Pickaxe, Shield } from 'lucide-react';
import type { ForgedGearItem } from '../game/types';

interface PedestalModalProps {
  instanceId: string;
  displayedGear?: ForgedGearItem;
  backpackGear: ForgedGearItem[];
  readOnly?: boolean;
  onSelectGear: (instanceId: string, gearId: string | null) => void;
  onClose: () => void;
}

function getTierBadge(gear: ForgedGearItem): { label: string; cls: string } | null {
  if (gear.isCelestial) {
    return { label: 'CELESTIAL', cls: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50' };
  }
  if (gear.isCosmic) {
    return { label: 'COSMIC', cls: 'bg-purple-500/20 text-purple-200 border-purple-400/50' };
  }
  if (gear.isMaster) {
    return { label: 'MASTER', cls: 'bg-amber-500/20 text-amber-200 border-amber-400/50' };
  }
  return null;
}

function GearIcon({ category }: { category: ForgedGearItem['category'] }) {
  if (category === 'pickaxe') return <Pickaxe className="w-4 h-4 text-sky-300 shrink-0" />;
  if (category === 'armor') return <Shield className="w-4 h-4 text-emerald-300 shrink-0" />;
  return <Swords className="w-4 h-4 text-amber-300 shrink-0" />;
}

export function PedestalModal({
  instanceId,
  displayedGear,
  backpackGear,
  readOnly = false,
  onSelectGear,
  onClose,
}: PedestalModalProps) {
  const displayedBadge = displayedGear ? getTierBadge(displayedGear) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      data-testid="pedestal-modal"
    >
      <div className="w-full max-w-md rounded-xl border-2 border-purple-400/60 bg-slate-950/95 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-purple-500/30 bg-purple-950/40 px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-300" />
            <div>
              <h2 className="font-['Silkscreen'] text-sm text-purple-100">Display Pedestal</h2>
              <p className="text-[11px] text-purple-200/75">
                Showcase any gear with its glowing Cosmic or Celestial aura
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
            aria-label="Close pedestal modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Currently displayed item */}
          <div className="rounded-lg border border-purple-400/40 bg-slate-900/90 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300/80 mb-2">
              On Pedestal
            </div>
            {displayedGear ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center shrink-0"
                    style={{
                      background: `radial-gradient(circle, ${displayedGear.accentColor}44, #0f172a)`,
                    }}
                  >
                    <GearIcon category={displayedGear.category} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-sm text-white truncate">
                        {displayedGear.name}
                      </span>
                      {displayedBadge && (
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[9px] font-bold tracking-wider ${displayedBadge.cls}`}
                        >
                          {displayedBadge.label}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-300/80">
                      {displayedGear.qualityLabel} · {displayedGear.materialName}
                    </div>
                  </div>
                </div>
                {!readOnly && (
                  <button
                    type="button"
                    data-testid="pedestal-retrieve-btn"
                    onClick={() => onSelectGear(instanceId, null)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-600 bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-100 hover:bg-slate-700 cursor-pointer shrink-0"
                  >
                    <ArrowDownToLine className="w-3.5 h-3.5" />
                    Take
                  </button>
                )}
              </div>
            ) : (
              <div className="text-xs text-slate-400 italic">
                Empty pedestal — pick an item from your backpack below to showcase it.
              </div>
            )}
          </div>

          {/* Backpack gear picker */}
          {readOnly ? (
            <p className="text-xs text-slate-400 text-center">
              Visiting the host&apos;s pedestal — only the host can swap displayed gear.
            </p>
          ) : (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Backpack Gear ({backpackGear.length})
              </div>
              {backpackGear.length === 0 ? (
                <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 text-center text-xs text-slate-400">
                  No spare gear in your backpack right now.
                </div>
              ) : (
                <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                  {backpackGear.map((item, idx) => {
                    const badge = getTierBadge(item);
                    const id = item.id ?? `bag-${idx}`;
                    return (
                      <div
                        key={id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 hover:border-purple-400/50"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <GearIcon category={item.category} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-semibold text-slate-100 truncate">
                                {item.name}
                              </span>
                              {badge && (
                                <span
                                  className={`rounded border px-1 py-0.5 text-[8px] font-bold ${badge.cls}`}
                                >
                                  {badge.label}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {item.category.toUpperCase()} · {item.qualityLabel}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!item.id}
                          onClick={() => item.id && onSelectGear(instanceId, item.id)}
                          className="rounded-md bg-purple-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-purple-500 disabled:opacity-40 cursor-pointer shrink-0"
                        >
                          {displayedGear ? 'Swap' : 'Display'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
