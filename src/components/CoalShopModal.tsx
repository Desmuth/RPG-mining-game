import React, { useEffect } from 'react';
import { Flame, ShoppingBag, X } from 'lucide-react';
import {
  FUEL_TIERS,
  type FuelTier,
} from '../game/seasonsAndSkins';
import type { HudSnapshot } from '../game/types';
import { OreGemIcon } from './PixelIcons';

interface CoalShopModalProps {
  hud: HudSnapshot;
  onBuyFuel: (tier: FuelTier, qty: number) => void;
  onOpenFurnace: () => void;
  onClose: () => void;
}

export const CoalShopModal: React.FC<CoalShopModalProps> = ({
  hud,
  onBuyFuel,
  onOpenFurnace,
  onClose,
}) => {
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

  const fuelInv = hud.fuelInventory ?? {};

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-[#0b080d]/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coal-shop-title"
    >
      <div
        data-testid="coal-shop-modal"
        className="hearth-panel w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#4d3f39]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 bg-[#271b16] border border-[#f59e0b] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5 text-[#fbbf24]" />
            </div>
            <div className="min-w-0">
              <h2 id="coal-shop-title" className="font-pixel text-lg sm:text-xl text-[#fde68a]">
                Coal Shop
              </h2>
              <p className="text-xs text-[#b9afa5] mt-0.5">
                Fuel no longer drops in caves. Buy higher-tier fuel here to smelt stronger alloys.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              data-testid="coal-shop-gold"
              className="hearth-slot px-3 py-1.5 font-mono-num text-xs font-bold text-[#fde047]"
            >
              {hud.gold.toLocaleString()}G
            </div>
            <button
              type="button"
              data-testid="coal-shop-open-furnace-btn"
              onClick={onOpenFurnace}
              className="hearth-slot px-3 py-1.5 flex items-center gap-1.5 text-xs text-[#fdba74] hover:border-[#fb923c] cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Furnace</span>
            </button>
            <button
              type="button"
              data-testid="close-coal-shop-btn"
              onClick={onClose}
              aria-label="Close coal shop"
              className="hearth-slot p-2 text-[#e7ded3] hover:border-[#f59e0b] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Fuel Tier Grid */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-2.5">
          {FUEL_TIERS.map((fuel) => {
            const owned = fuelInv[fuel.tier] ?? 0;
            const cost1 = fuel.price;
            const cost5 = fuel.price * 5;
            const canBuy1 = hud.gold >= cost1;
            const canBuy5 = hud.gold >= cost5;

            return (
              <div
                key={fuel.tier}
                data-testid={`fuel-row-${fuel.tier}`}
                className="hearth-slot p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-[#4d3f39] bg-[#1b141a]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-11 h-11 flex flex-col items-center justify-center border-2 shrink-0"
                    style={{
                      backgroundColor: fuel.color,
                      borderColor: fuel.highlight,
                    }}
                  >
                    <OreGemIcon
                      color={fuel.color}
                      highlight={fuel.highlight}
                      className="w-5 h-5"
                    />
                    <span className="font-pixel text-[8px] text-[#fef3c7] leading-none mt-0.5">
                      LV.{fuel.tier}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-pixel text-sm text-[#fef3c7]">{fuel.name}</span>
                      <span
                        className="px-1.5 py-0.5 text-[10px] font-mono-num font-bold border"
                        style={{
                          borderColor: `${fuel.highlight}80`,
                          color: fuel.highlight,
                          backgroundColor: `${fuel.color}66`,
                        }}
                      >
                        {fuel.maxOreTier >= 99 ? 'Any Ore Tier' : `Up to Ore T${fuel.maxOreTier}`}
                      </span>
                    </div>
                    <p className="text-xs text-[#c7bdb2] mt-0.5">{fuel.description}</p>
                    <div className="text-[11px] font-mono-num text-[#94a3b8] mt-1">
                      Owned:{' '}
                      <span
                        data-testid={`fuel-owned-${fuel.tier}`}
                        className="text-[#fef3c7] font-bold"
                      >
                        {owned}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-testid={`buy-fuel-${fuel.tier}-1`}
                    disabled={!canBuy1}
                    onClick={() => onBuyFuel(fuel.tier, 1)}
                    className={`px-3 py-2 border font-pixel text-[11px] transition-colors whitespace-nowrap ${
                      canBuy1
                        ? 'bg-[#d97706] hover:bg-[#f59e0b] text-[#140e0a] border-[#fef3c7] font-bold cursor-pointer'
                        : 'bg-[#171216] text-[#6c625b] border-[#3a302c] cursor-not-allowed'
                    }`}
                  >
                    Buy ×1 · {cost1}G
                  </button>
                  <button
                    type="button"
                    data-testid={`buy-fuel-${fuel.tier}-5`}
                    disabled={!canBuy5}
                    onClick={() => onBuyFuel(fuel.tier, 5)}
                    className={`px-3 py-2 border font-pixel text-[11px] transition-colors whitespace-nowrap ${
                      canBuy5
                        ? 'bg-[#15803d] hover:bg-[#16a34a] text-[#fefce8] border-[#bbf7d0] font-bold cursor-pointer'
                        : 'bg-[#171216] text-[#6c625b] border-[#3a302c] cursor-not-allowed'
                    }`}
                  >
                    Buy ×5 · {cost5}G
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
