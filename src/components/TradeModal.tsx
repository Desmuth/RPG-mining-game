import React from 'react';
import { ArrowLeftRight, Check, Lock, X } from 'lucide-react';
import { GEMS, ORES } from '../game/data';
import {
  isTradeOfferEmpty,
  type CoopTradeSession,
  type TradeInventorySnapshot,
  type TradeOffer,
} from '../game/coopLogic';
import type { OreId } from '../game/types';

interface TradeModalProps {
  open: boolean;
  session: CoopTradeSession | null;
  selfId: string;
  partnerName: string;
  inventory: TradeInventorySnapshot;
  onUpdateMyOffer: (next: TradeOffer) => void;
  onToggleReady: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}

function summarizeOffer(offer: TradeOffer): string[] {
  const parts: string[] = [];
  if (offer.gold > 0) parts.push(`${offer.gold} Gold`);
  if (offer.essences > 0) parts.push(`${offer.essences} Essences`);
  if (offer.gemFragments > 0) parts.push(`${offer.gemFragments} Gem Frags`);
  for (const [id, amt] of Object.entries(offer.ores)) {
    if ((amt ?? 0) > 0) parts.push(`${amt}x ${ORES[id as OreId]?.shortName ?? id}`);
  }
  for (const g of offer.gears) parts.push(g.name);
  for (const gm of offer.gems) {
    parts.push(`Lv.${gm.level} ${GEMS[gm.type]?.name ?? gm.type}`);
  }
  return parts;
}

export const TradeModal: React.FC<TradeModalProps> = ({
  open,
  session,
  selfId,
  partnerName,
  inventory,
  onUpdateMyOffer,
  onToggleReady,
  onConfirm,
  onCancel,
}) => {
  if (!open || !session) return null;

  const isA = session.peerAId === selfId;
  const myOffer = isA ? session.offerA : session.offerB;
  const theirOffer = isA ? session.offerB : session.offerA;
  const myReady = isA ? session.readyA : session.readyB;
  const theirReady = isA ? session.readyB : session.readyA;
  const myConfirmed = isA ? session.confirmedA : session.confirmedB;
  const bothReady = myReady && theirReady;

  const ownedOres = (Object.entries(inventory.ores) as Array<[OreId, number]>).filter(
    ([, amt]) => amt > 0,
  );
  const myGearIds = new Set(myOffer.gears.map((g) => g.id));
  const myGemIds = new Set(myOffer.gems.map((g) => g.id));

  const setCurrency = (key: 'gold' | 'essences' | 'gemFragments', raw: string) => {
    const max =
      key === 'gold'
        ? inventory.gold
        : key === 'essences'
          ? inventory.essences
          : inventory.gemFragments;
    const val = Math.max(0, Math.min(max, Math.floor(Number(raw) || 0)));
    onUpdateMyOffer({ ...myOffer, [key]: val });
  };

  const setOre = (oreId: OreId, raw: string) => {
    const max = inventory.ores[oreId] ?? 0;
    const val = Math.max(0, Math.min(max, Math.floor(Number(raw) || 0)));
    const nextOres = { ...myOffer.ores };
    if (val <= 0) delete nextOres[oreId];
    else nextOres[oreId] = val;
    onUpdateMyOffer({ ...myOffer, ores: nextOres });
  };

  const toggleGear = (id?: string) => {
    if (!id) return;
    const exists = myGearIds.has(id);
    if (exists) {
      onUpdateMyOffer({ ...myOffer, gears: myOffer.gears.filter((g) => g.id !== id) });
    } else {
      const found = inventory.backpackGear.find((g) => g.id === id);
      if (found) onUpdateMyOffer({ ...myOffer, gears: [...myOffer.gears, found] });
    }
  };

  const toggleGem = (id: string) => {
    const exists = myGemIds.has(id);
    if (exists) {
      onUpdateMyOffer({ ...myOffer, gems: myOffer.gems.filter((g) => g.id !== id) });
    } else {
      const found = inventory.gems.find((g) => g.id === id);
      if (found) onUpdateMyOffer({ ...myOffer, gems: [...myOffer.gems, found] });
    }
  };

  const theirItems = summarizeOffer(theirOffer);
  const myItems = summarizeOffer(myOffer);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2.5 backdrop-blur-xs"
      data-testid="trade-modal"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl border-2 border-cyan-400/70 bg-[#141722] p-3.5 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="mb-2.5 flex items-center justify-between border-b border-cyan-400/25 pb-2">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-cyan-300" />
            <h2 className="font-mono text-sm font-bold text-cyan-200">
              TRADE WITH {partnerName.toUpperCase()}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-slate-500/40 bg-black/30 p-1 text-slate-300 hover:bg-red-900/40"
            aria-label="Cancel trade"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Two columns */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-2.5 overflow-y-auto md:grid-cols-2">
          {/* Your Offer Builder */}
          <div className="flex flex-col gap-2 rounded-lg border border-amber-400/35 bg-black/35 p-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold text-amber-200">YOUR OFFER</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                  myReady ? 'bg-emerald-500/25 text-emerald-200' : 'bg-slate-700/70 text-slate-300'
                }`}
              >
                {myConfirmed ? 'CONFIRMED' : myReady ? 'READY' : 'EDITING'}
              </span>
            </div>

            {/* Currencies */}
            <div className="grid grid-cols-3 gap-1.5 text-[10px]">
              <label className="rounded border border-amber-400/25 bg-black/40 p-1.5">
                <div className="text-amber-300">Gold ({inventory.gold})</div>
                <input
                  type="number"
                  min={0}
                  max={inventory.gold}
                  value={myOffer.gold}
                  onChange={(e) => setCurrency('gold', e.target.value)}
                  className="mt-0.5 w-full rounded bg-slate-900 px-1 py-0.5 font-mono text-xs text-amber-100 outline-none"
                />
              </label>
              <label className="rounded border border-purple-400/25 bg-black/40 p-1.5">
                <div className="text-purple-300">Ess ({inventory.essences})</div>
                <input
                  type="number"
                  min={0}
                  max={inventory.essences}
                  value={myOffer.essences}
                  onChange={(e) => setCurrency('essences', e.target.value)}
                  className="mt-0.5 w-full rounded bg-slate-900 px-1 py-0.5 font-mono text-xs text-purple-100 outline-none"
                />
              </label>
              <label className="rounded border border-cyan-400/25 bg-black/40 p-1.5">
                <div className="text-cyan-300">Frag ({inventory.gemFragments})</div>
                <input
                  type="number"
                  min={0}
                  max={inventory.gemFragments}
                  value={myOffer.gemFragments}
                  onChange={(e) => setCurrency('gemFragments', e.target.value)}
                  className="mt-0.5 w-full rounded bg-slate-900 px-1 py-0.5 font-mono text-xs text-cyan-100 outline-none"
                />
              </label>
            </div>

            {/* Ores */}
            {ownedOres.length > 0 && (
              <div>
                <div className="mb-1 text-[10px] font-semibold uppercase text-slate-300">
                  Stash Ores
                </div>
                <div className="grid max-h-24 grid-cols-2 gap-1 overflow-y-auto pr-0.5">
                  {ownedOres.map(([oreId, count]) => (
                    <div
                      key={oreId}
                      className="flex items-center justify-between gap-1 rounded border border-slate-600/40 bg-black/35 px-1.5 py-1 text-[10px]"
                    >
                      <span className="truncate text-slate-200">
                        {ORES[oreId]?.shortName ?? oreId} ({count})
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={count}
                        value={myOffer.ores[oreId] ?? 0}
                        onChange={(e) => setOre(oreId, e.target.value)}
                        className="w-11 rounded bg-slate-900 px-1 py-0.5 text-right font-mono text-[10px] text-amber-100 outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Backpack Gears */}
            {inventory.backpackGear.length > 0 && (
              <div>
                <div className="mb-1 text-[10px] font-semibold uppercase text-slate-300">
                  Backpack Gear
                </div>
                <div className="max-h-24 space-y-1 overflow-y-auto pr-0.5">
                  {inventory.backpackGear.map((gear) => {
                    const selected = Boolean(gear.id && myGearIds.has(gear.id));
                    return (
                      <button
                        key={gear.id ?? gear.name}
                        type="button"
                        onClick={() => toggleGear(gear.id)}
                        className={`flex w-full items-center justify-between rounded border px-2 py-1 text-left text-[10px] transition ${
                          selected
                            ? 'border-emerald-400 bg-emerald-950/60 text-emerald-100'
                            : 'border-slate-600/40 bg-black/35 text-slate-200 hover:border-amber-400/50'
                        }`}
                      >
                        <span className="truncate">{gear.name}</span>
                        {selected && <Check className="h-3 w-3 shrink-0 text-emerald-300" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Gems */}
            {inventory.gems.length > 0 && (
              <div>
                <div className="mb-1 text-[10px] font-semibold uppercase text-slate-300">Gems</div>
                <div className="flex max-h-20 flex-wrap gap-1 overflow-y-auto">
                  {inventory.gems.map((gem) => {
                    const selected = myGemIds.has(gem.id);
                    const def = GEMS[gem.type];
                    return (
                      <button
                        key={gem.id}
                        type="button"
                        onClick={() => toggleGem(gem.id)}
                        className={`rounded border px-1.5 py-0.5 text-[10px] ${
                          selected
                            ? 'border-emerald-400 bg-emerald-950/70 text-emerald-100'
                            : 'border-slate-600/40 bg-black/35 text-slate-200'
                        }`}
                      >
                        Lv.{gem.level} {def?.name ?? gem.type}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-auto border-t border-slate-600/30 pt-1.5 text-[10px] text-amber-200/80">
              {myItems.length > 0 ? myItems.join(', ') : 'Nothing offered yet'}
            </div>
          </div>

          {/* Partner Offer */}
          <div className="flex flex-col gap-2 rounded-lg border border-cyan-400/35 bg-black/35 p-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold text-cyan-200">
                {partnerName.toUpperCase()}&apos;S OFFER
              </span>
              <span
                className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                  theirReady ? 'bg-emerald-500/25 text-emerald-200' : 'bg-slate-700/70 text-slate-300'
                }`}
              >
                {theirReady ? 'READY' : 'EDITING'}
              </span>
            </div>

            {theirItems.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded border border-dashed border-slate-600/50 p-4 text-center text-xs text-slate-400">
                Waiting for {partnerName} to add items or currency...
              </div>
            ) : (
              <ul className="space-y-1 text-xs text-cyan-100">
                {theirItems.map((line, i) => (
                  <li
                    key={`${line}-${i}`}
                    className="rounded border border-cyan-400/25 bg-cyan-950/35 px-2 py-1"
                  >
                    {line}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-auto flex items-center gap-1.5 rounded border border-slate-600/40 bg-slate-900/50 px-2 py-1.5 text-[10px] text-slate-300">
              <Lock className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              Changing any offer automatically resets both players&apos; Ready locks.
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-cyan-400/20 pt-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-500/50 bg-slate-800/70 px-3 py-1.5 font-mono text-xs font-bold text-slate-200 hover:bg-slate-700"
          >
            CANCEL
          </button>
          <button
            type="button"
            onClick={onToggleReady}
            className={`rounded-lg border-2 px-3 py-1.5 font-mono text-xs font-bold transition ${
              myReady
                ? 'border-amber-400 bg-amber-900/50 text-amber-100 hover:bg-amber-800/50'
                : 'border-cyan-400 bg-cyan-700/80 text-white hover:bg-cyan-600'
            }`}
          >
            {myReady ? 'UNLOCK OFFER' : 'READY'}
          </button>
          <button
            type="button"
            disabled={!bothReady || myConfirmed || (isTradeOfferEmpty(myOffer) && isTradeOfferEmpty(theirOffer))}
            onClick={onConfirm}
            className="rounded-lg border-2 border-emerald-400 bg-emerald-600 px-3.5 py-1.5 font-mono text-xs font-black text-stone-950 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {myConfirmed ? 'WAITING...' : 'CONFIRM TRADE'}
          </button>
        </div>
      </div>
    </div>
  );
};
