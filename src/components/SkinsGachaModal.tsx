import React, { useEffect, useMemo, useState } from 'react';
import { Check, Coins, Gift, Snowflake, Sparkles, X } from 'lucide-react';
import {
  GACHA_COIN_EXCHANGE,
  GACHA_CURRENCY_CHANCE,
  GACHA_MAJOR_CHANCE,
  GACHA_MINOR_CHANCE,
  SKINS_CATALOG,
  SKIN_SLOT_LABELS,
  SKIN_SLOT_ORDER,
  type GachaExchangeMethod,
  type GachaPullResult,
  type SkinSlot,
} from '../game/seasonsAndSkins';
import type { HudSnapshot } from '../game/types';

interface SkinsGachaModalProps {
  hud: HudSnapshot;
  onEquipSkin: (skinId: string) => void;
  onUnequipSlot: (slot: SkinSlot) => void;
  onRedeemCoin: (method: GachaExchangeMethod, qty: number) => boolean;
  onRollGacha: (count: number) => GachaPullResult[];
  onClose: () => void;
}

type ModalTab = 'wardrobe' | 'gacha';

const VFX_BADGE_LABELS: Record<string, string> = {
  snow: 'Snowfall VFX',
  aurora: 'Aurora VFX',
  candy: 'Candy Sparks',
  starlight: 'Starlight VFX',
  frost: 'Frost Mist VFX',
};

export const SkinsGachaModal: React.FC<SkinsGachaModalProps> = ({
  hud,
  onEquipSkin,
  onUnequipSlot,
  onRedeemCoin,
  onRollGacha,
  onClose,
}) => {
  const [tab, setTab] = useState<ModalTab>('wardrobe');
  const [selectedSlot, setSelectedSlot] = useState<'all' | SkinSlot>('all');
  const [pullResults, setPullResults] = useState<GachaPullResult[]>([]);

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

  const ownedSet = useMemo(() => new Set(hud.ownedSkinIds ?? []), [hud.ownedSkinIds]);
  const equipped = hud.equippedSkins ?? {};
  const gachaCoins = hud.gachaCoins ?? 0;
  const gemFragments = hud.gemFragments ?? 0;

  const filteredSkins = useMemo(() => {
    const list =
      selectedSlot === 'all'
        ? [...SKINS_CATALOG]
        : SKINS_CATALOG.filter((s) => s.slot === selectedSlot);
    return list.sort((a, b) => {
      const aOwned = ownedSet.has(a.id) ? 0 : 1;
      const bOwned = ownedSet.has(b.id) ? 0 : 1;
      if (aOwned !== bOwned) return aOwned - bOwned;
      if (a.rarity !== b.rarity) return a.rarity === 'major' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [selectedSlot, ownedSet]);

  const handlePull = (count: number) => {
    const res = onRollGacha(count);
    if (res.length > 0) {
      setPullResults(res);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-[#0b080d]/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="skins-gacha-title"
    >
      <div
        data-testid="skins-gacha-modal"
        className="hearth-panel w-full max-w-5xl h-[88vh] max-h-[780px] flex flex-col overflow-hidden"
      >
        {/* Header + Season Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#4d3f39] bg-[#161a24]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 bg-[#083344] border-2 border-[#67e8f9] flex items-center justify-center shrink-0">
              <Snowflake className="w-5 h-5 text-[#67e8f9]" />
            </div>
            <div className="min-w-0">
              <h2 id="skins-gacha-title" className="font-pixel text-lg sm:text-xl text-[#fef3c7] truncate">
                Skins &amp; Gacha Machine
              </h2>
              <p
                data-testid="skins-season-banner"
                className="text-xs text-[#67e8f9] font-pixel mt-0.5 truncate"
              >
                {hud.activeSeasonName ?? 'Winter & Christmas'} ·{' '}
                {hud.activeSeasonCountdown ?? 'Ends Mar 1'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              data-testid="gacha-coins-badge"
              className="hearth-slot px-3 py-1.5 flex items-center gap-1.5 font-pixel text-xs text-[#fde047] border-[#facc15]/80 bg-[#2a1f0a]"
            >
              <Coins className="w-3.5 h-3.5" />
              <span>{gachaCoins} Coins</span>
            </div>
            <button
              type="button"
              data-testid="close-skins-modal-btn"
              onClick={onClose}
              aria-label="Close skins and gacha"
              className="hearth-slot p-2 text-[#e7ded3] hover:border-[#67e8f9] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between gap-2 px-5 py-2.5 border-b border-[#3a302c] bg-[#141016]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="skins-tab-wardrobe"
              onClick={() => setTab('wardrobe')}
              className={`px-3.5 py-1.5 font-pixel text-xs border cursor-pointer ${
                tab === 'wardrobe'
                  ? 'bg-[#0c4a6e] border-[#67e8f9] text-[#e0f2fe]'
                  : 'bg-[#1a151c] border-[#4d3f39] text-[#c7bdb2] hover:border-[#67e8f9]/60'
              }`}
            >
              Wardrobe ({ownedSet.size}/{SKINS_CATALOG.length})
            </button>
            <button
              type="button"
              data-testid="skins-tab-gacha"
              onClick={() => setTab('gacha')}
              className={`px-3.5 py-1.5 font-pixel text-xs border cursor-pointer flex items-center gap-1.5 ${
                tab === 'gacha'
                  ? 'bg-[#581c87] border-[#fde047] text-[#fef08a]'
                  : 'bg-[#1a151c] border-[#4d3f39] text-[#c7bdb2] hover:border-[#facc15]/60'
              }`}
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Gacha Machine</span>
            </button>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-[11px] font-mono-num text-[#cbd5e1]">
            <span className="text-[#fde047]">{hud.gold.toLocaleString()}G</span>
            <span className="text-[#e9d5ff]">{hud.essences} Essences</span>
            <span className="text-[#c4b5fd]">{gemFragments} Shards</span>
          </div>
        </div>

        {/* Wardrobe Tab */}
        {tab === 'wardrobe' && (
          <div className="flex-1 min-h-0 flex flex-col p-4 sm:p-5 gap-3 overflow-hidden">
            {/* Slot filter buttons */}
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedSlot('all')}
                className={`px-2.5 py-1 font-pixel text-[10px] border cursor-pointer ${
                  selectedSlot === 'all'
                    ? 'bg-[#3b291a] border-[#fde047] text-[#fde047]'
                    : 'bg-[#1a1310] border-[#4d3f39] text-[#d6c7b8]'
                }`}
              >
                All Slots
              </button>
              {SKIN_SLOT_ORDER.map((slot) => {
                const isEquipped = Boolean(equipped[slot]);
                return (
                  <button
                    key={slot}
                    type="button"
                    data-testid={`skin-slot-filter-${slot}`}
                    onClick={() => setSelectedSlot(slot)}
                    className={`px-2.5 py-1 font-pixel text-[10px] border cursor-pointer flex items-center gap-1 ${
                      selectedSlot === slot
                        ? 'bg-[#0c4a6e] border-[#67e8f9] text-[#e0f2fe]'
                        : 'bg-[#1a1310] border-[#4d3f39] text-[#d6c7b8] hover:border-[#67e8f9]/60'
                    }`}
                  >
                    <span>{SKIN_SLOT_LABELS[slot]}</span>
                    {isEquipped && <span className="w-1.5 h-1.5 bg-[#4ade80] inline-block" />}
                  </button>
                );
              })}
            </div>

            {/* Skins Grid */}
            <div className="flex-1 min-h-0 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {filteredSkins.map((skin) => {
                const owned = ownedSet.has(skin.id);
                const isEquipped = equipped[skin.slot] === skin.id;
                const isMajor = skin.rarity === 'major';

                return (
                  <div
                    key={skin.id}
                    data-testid={`skin-card-${skin.id}`}
                    className={`p-3 border flex flex-col justify-between gap-2.5 ${
                      isEquipped
                        ? 'border-[#4ade80] bg-[#0e2217]'
                        : isMajor
                          ? 'border-[#facc15]/80 bg-[#1f1829]'
                          : 'border-[#4d3f39] bg-[#1a141c]'
                    } ${owned ? '' : 'opacity-70'}`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Swatch preview */}
                      <div
                        className="w-12 h-12 shrink-0 border-2 relative overflow-hidden"
                        style={{
                          backgroundColor: skin.primaryColor,
                          borderColor: isMajor ? '#facc15' : skin.accentColor,
                        }}
                      >
                        <div
                          className="absolute inset-x-0 bottom-0 h-4"
                          style={{ backgroundColor: skin.secondaryColor }}
                        />
                        <div
                          className="absolute top-1.5 right-1.5 w-3 h-3"
                          style={{ backgroundColor: skin.accentColor }}
                        />
                        {isMajor && (
                          <Sparkles className="w-3.5 h-3.5 text-[#fef08a] absolute top-1 left-1" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[9px] font-pixel uppercase px-1.5 py-0.5 border ${
                              isMajor
                                ? 'border-[#facc15] bg-[#422006] text-[#fde047]'
                                : 'border-[#64748b] bg-[#1e293b] text-[#cbd5e1]'
                            }`}
                          >
                            {isMajor ? '★ Major' : 'Minor'}
                          </span>
                          <span className="text-[9px] font-pixel text-[#94a3b8]">
                            {SKIN_SLOT_LABELS[skin.slot]}
                          </span>
                        </div>
                        <div className="font-pixel text-xs text-[#fef3c7] mt-1 truncate">
                          {skin.name}
                        </div>
                        <p className="text-[11px] text-[#b9afa5] leading-snug mt-0.5">
                          {skin.description}
                        </p>
                        {skin.vfx !== 'none' && (
                          <div className="inline-block mt-1 px-1.5 py-0.5 text-[9px] font-pixel border border-[#67e8f9]/60 bg-[#083344]/80 text-[#67e8f9]">
                            {VFX_BADGE_LABELS[skin.vfx] ?? skin.vfx}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1.5 border-t border-white/10">
                      {!owned ? (
                        <span className="text-[10px] font-pixel text-[#94a3b8]">
                          Tribal Pass / Gacha
                        </span>
                      ) : isEquipped ? (
                        <button
                          type="button"
                          data-testid={`unequip-skin-${skin.id}`}
                          onClick={() => onUnequipSlot(skin.slot)}
                          className="px-3 py-1 font-pixel text-[10px] bg-[#166534] hover:bg-[#15803d] border border-[#86efac] text-[#dcfce7] flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3 h-3" /> Equipped (Remove)
                        </button>
                      ) : (
                        <button
                          type="button"
                          data-testid={`equip-skin-${skin.id}`}
                          onClick={() => onEquipSkin(skin.id)}
                          className="px-3 py-1 font-pixel text-[10px] bg-[#0284c7] hover:bg-[#0ea5e9] border border-[#bae6fd] text-white cursor-pointer"
                        >
                          Equip
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Gacha Machine Tab */}
        {tab === 'gacha' && (
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* Machine Banner + Odds */}
            <div className="hearth-slot p-4 border-[#facc15]/60 bg-[#1a1324] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#fde047]" />
                  <h3 className="font-pixel text-base text-[#fef08a]">
                    Winter &amp; Christmas Gacha
                  </h3>
                </div>
                <p className="text-xs text-[#e2e8f0]">
                  Spend Gacha Coins for cosmetic skins &amp; bonus crafting materials. Duplicates automatically refund Gem Fragments + Gold!
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] font-pixel">
                  <span className="px-2 py-0.5 border border-[#facc15] bg-[#422006] text-[#fde047]">
                    {Math.round(GACHA_MAJOR_CHANCE * 100)}% Major Seasonal Skin (VFX)
                  </span>
                  <span className="px-2 py-0.5 border border-[#38bdf8] bg-[#082f49] text-[#7dd3fc]">
                    {Math.round(GACHA_MINOR_CHANCE * 100)}% Minor Skin
                  </span>
                  <span className="px-2 py-0.5 border border-[#94a3b8] bg-[#1e293b] text-[#cbd5e1]">
                    {Math.round(GACHA_CURRENCY_CHANCE * 100)}% Gold / Essences / Shards
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-testid="gacha-pull-1"
                  disabled={gachaCoins < 1}
                  onClick={() => handlePull(1)}
                  className={`px-4 py-3 font-pixel text-xs border-2 transition-colors whitespace-nowrap ${
                    gachaCoins >= 1
                      ? 'bg-[#7e22ce] hover:bg-[#9333ea] border-[#fef08a] text-white font-bold cursor-pointer'
                      : 'bg-[#1a151c] border-[#3a302c] text-[#6c625b] cursor-not-allowed'
                  }`}
                >
                  Pull ×1 (1 Coin)
                </button>
                <button
                  type="button"
                  data-testid="gacha-pull-10"
                  disabled={gachaCoins < 10}
                  onClick={() => handlePull(10)}
                  className={`px-4 py-3 font-pixel text-xs border-2 transition-colors whitespace-nowrap ${
                    gachaCoins >= 10
                      ? 'bg-[#d97706] hover:bg-[#f59e0b] border-[#fef08a] text-[#140e0a] font-bold cursor-pointer'
                      : 'bg-[#1a151c] border-[#3a302c] text-[#6c625b] cursor-not-allowed'
                  }`}
                >
                  Pull ×10 (10 Coins)
                </button>
              </div>
            </div>

            {/* Latest Pull Results */}
            {pullResults.length > 0 && (
              <div
                data-testid="gacha-results"
                className="hearth-slot p-4 border-[#67e8f9]/60 bg-[#101824] space-y-2.5"
              >
                <div className="font-pixel text-xs text-[#67e8f9] uppercase tracking-wider">
                  Latest Pull Results ({pullResults.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {pullResults.map((res, idx) => {
                    const isMajor = res.kind === 'major_skin';
                    const isMinor = res.kind === 'minor_skin';
                    return (
                      <div
                        key={idx}
                        className={`p-2.5 border flex items-center gap-2.5 ${
                          isMajor
                            ? 'border-[#facc15] bg-[#422006]/90 text-[#fef08a]'
                            : isMinor
                              ? 'border-[#38bdf8] bg-[#082f49]/85 text-[#e0f2fe]'
                              : 'border-[#475569] bg-[#1e293b]/80 text-[#e2e8f0]'
                        }`}
                      >
                        {res.skin ? (
                          <div
                            className="w-8 h-8 border shrink-0"
                            style={{
                              backgroundColor: res.skin.primaryColor,
                              borderColor: res.skin.accentColor,
                            }}
                          />
                        ) : (
                          <Gift className="w-5 h-5 shrink-0 text-[#fde047]" />
                        )}
                        <div className="min-w-0">
                          <div className="font-pixel text-[11px] truncate">{res.label}</div>
                          {res.skin && (
                            <div className="text-[10px] opacity-80">
                              {SKIN_SLOT_LABELS[res.skin.slot]} · {isMajor ? 'Major VFX' : 'Minor'}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Redeem Gacha Coins */}
            <div className="hearth-slot p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="font-pixel text-xs text-[#fde68a] uppercase tracking-wider">
                  Redeem 1 Gacha Coin
                </div>
                <span className="text-[11px] text-[#94a3b8]">
                  Also earned inside the Tribal Pass!
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  data-testid="redeem-coin-gold"
                  disabled={hud.gold < GACHA_COIN_EXCHANGE.gold}
                  onClick={() => onRedeemCoin('gold', 1)}
                  className={`p-3 border text-left transition-colors ${
                    hud.gold >= GACHA_COIN_EXCHANGE.gold
                      ? 'bg-[#2a1f0a] hover:bg-[#3b2c0d] border-[#facc15] text-[#fef3c7] cursor-pointer'
                      : 'bg-[#171216] border-[#3a302c] text-[#6c625b] cursor-not-allowed'
                  }`}
                >
                  <div className="font-pixel text-xs text-[#fde047]">
                    {GACHA_COIN_EXCHANGE.gold.toLocaleString()} Gold
                  </div>
                  <div className="text-[11px] text-[#b9afa5] mt-0.5">
                    Have: {hud.gold.toLocaleString()}G
                  </div>
                </button>

                <button
                  type="button"
                  data-testid="redeem-coin-essences"
                  disabled={hud.essences < GACHA_COIN_EXCHANGE.essences}
                  onClick={() => onRedeemCoin('essences', 1)}
                  className={`p-3 border text-left transition-colors ${
                    hud.essences >= GACHA_COIN_EXCHANGE.essences
                      ? 'bg-[#231036] hover:bg-[#32174d] border-[#c084fc] text-[#f5d0fe] cursor-pointer'
                      : 'bg-[#171216] border-[#3a302c] text-[#6c625b] cursor-not-allowed'
                  }`}
                >
                  <div className="font-pixel text-xs text-[#e9d5ff]">
                    {GACHA_COIN_EXCHANGE.essences} Essences
                  </div>
                  <div className="text-[11px] text-[#b9afa5] mt-0.5">
                    Have: {hud.essences} Essences
                  </div>
                </button>

                <button
                  type="button"
                  data-testid="redeem-coin-fragments"
                  disabled={gemFragments < GACHA_COIN_EXCHANGE.gemFragments}
                  onClick={() => onRedeemCoin('gemFragments', 1)}
                  className={`p-3 border text-left transition-colors ${
                    gemFragments >= GACHA_COIN_EXCHANGE.gemFragments
                      ? 'bg-[#172136] hover:bg-[#1e2c4a] border-[#818cf8] text-[#e0e7ff] cursor-pointer'
                      : 'bg-[#171216] border-[#3a302c] text-[#6c625b] cursor-not-allowed'
                  }`}
                >
                  <div className="font-pixel text-xs text-[#c4b5fd]">
                    {GACHA_COIN_EXCHANGE.gemFragments} Gem Fragments
                  </div>
                  <div className="text-[11px] text-[#b9afa5] mt-0.5">
                    Have: {gemFragments} Shards
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
