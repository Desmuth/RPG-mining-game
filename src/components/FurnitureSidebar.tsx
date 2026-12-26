import React from 'react';
import {
  Armchair,
  ChevronLeft,
  ChevronRight,
  Hammer,
  Move,
  Package,
  RotateCw,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  FURNITURE_CATALOG,
  getFurnitureDef,
  type FurnitureId,
  type PlacedFurniture,
  type StationKind,
} from '../game/houseLogic';

interface FurnitureSidebarProps {
  open: boolean;
  editMode: boolean;
  currentZone: 'surface' | 'house';
  ownedFurniture: Record<string, number>;
  placedFurniture: PlacedFurniture[];
  readOnly?: boolean;
  onToggleOpen: (open: boolean) => void;
  onToggleEditMode: (enabled: boolean) => void;
  onOpenBlueprints: () => void;
  onPlaceNew: (id: FurnitureId) => void;
  onMovePlaced: (instanceId: string) => void;
  onRotatePlaced: (instanceId: string) => void;
  onPickUpPlaced: (instanceId: string) => void;
  onMoveStation: (kind: StationKind) => void;
}

const STATIONS: Array<{ kind: StationKind; label: string; color: string }> = [
  { kind: 'anvil', label: 'Anvil', color: 'text-amber-300' },
  { kind: 'furnace', label: 'Furnace', color: 'text-orange-300' },
  { kind: 'raceAltar', label: 'Race Table', color: 'text-rose-300' },
];

export function FurnitureSidebar({
  open,
  editMode,
  currentZone,
  ownedFurniture,
  placedFurniture,
  readOnly = false,
  onToggleOpen,
  onToggleEditMode,
  onOpenBlueprints,
  onPlaceNew,
  onMovePlaced,
  onRotatePlaced,
  onPickUpPlaced,
  onMoveStation,
}: FurnitureSidebarProps) {
  const ownedEntries = FURNITURE_CATALOG.filter((def) => (ownedFurniture[def.id] ?? 0) > 0);
  const herePlaced = placedFurniture.filter((pf) => (pf.zone ?? 'surface') === currentZone);
  const otherPlaced = placedFurniture.filter((pf) => (pf.zone ?? 'surface') !== currentZone);

  if (!open) {
    return (
      <div className="fixed right-0 top-1/2 -translate-y-1/2 z-30">
        <button
          type="button"
          data-testid="furniture-sidebar-toggle"
          onClick={() => onToggleOpen(true)}
          className={`flex items-center gap-1.5 rounded-l-xl border-2 border-r-0 px-2.5 py-3 shadow-xl cursor-pointer transition-colors ${
            editMode
              ? 'border-amber-400 bg-amber-950/90 text-amber-100'
              : 'border-sky-500/60 bg-slate-950/90 text-sky-100 hover:bg-slate-900'
          }`}
          title="Open Furniture Manager"
        >
          <ChevronLeft className="w-4 h-4" />
          <Armchair className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <aside
      data-testid="furniture-sidebar"
      className="fixed right-0 top-16 bottom-16 z-30 w-72 max-w-[85vw] flex flex-col rounded-l-xl border-2 border-r-0 border-sky-500/60 bg-slate-950/95 shadow-2xl backdrop-blur-sm"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2.5 bg-slate-900/90 rounded-tl-xl">
        <div className="flex items-center gap-2">
          <Armchair className="w-4 h-4 text-sky-300" />
          <span className="font-['Silkscreen'] text-xs text-sky-100">Furniture</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleOpen(false)}
            className="rounded border border-slate-700 bg-slate-800 p-1 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Collapse furniture sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-1.5 p-2.5 border-b border-slate-800">
        <button
          type="button"
          data-testid="sidebar-edit-toggle"
          disabled={readOnly}
          onClick={() => onToggleEditMode(!editMode)}
          className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-bold cursor-pointer disabled:opacity-40 ${
            editMode
              ? 'border-amber-400 bg-amber-500/25 text-amber-100'
              : 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Wrench className="w-3.5 h-3.5" />
          {editMode ? 'Edit: ON' : 'Edit Mode'}
        </button>
        <button
          type="button"
          onClick={onOpenBlueprints}
          className="inline-flex items-center justify-center gap-1 rounded-lg border border-sky-500/50 bg-sky-900/40 px-2 py-1.5 text-[11px] font-bold text-sky-100 hover:bg-sky-800/50 cursor-pointer"
        >
          <Hammer className="w-3.5 h-3.5" />
          Blueprints
        </button>
      </div>

      {readOnly && (
        <div className="mx-2.5 mt-2 rounded-md border border-amber-500/40 bg-amber-950/50 px-2.5 py-1.5 text-[10px] text-amber-200">
          Visiting host&apos;s garden — only the host can rearrange furniture.
        </div>
      )}

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-3 text-xs">
        {/* Moveable Stations */}
        <section>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Core Stations
          </div>
          <div className="space-y-1">
            {STATIONS.map((st) => (
              <div
                key={st.kind}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5"
              >
                <span className={`font-semibold text-[11px] ${st.color}`}>{st.label}</span>
                <button
                  type="button"
                  data-testid={`move-station-${st.kind}`}
                  disabled={readOnly}
                  onClick={() => onMoveStation(st.kind)}
                  className="inline-flex items-center gap-1 rounded bg-sky-700/80 px-2 py-1 text-[10px] font-bold text-white hover:bg-sky-600 disabled:opacity-40 cursor-pointer"
                >
                  <Move className="w-3 h-3" />
                  Move
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Owned (Ready to Place) */}
        <section>
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            <Package className="w-3 h-3" />
            Ready to Place ({ownedEntries.reduce((acc, d) => acc + (ownedFurniture[d.id] ?? 0), 0)})
          </div>
          {ownedEntries.length === 0 ? (
            <p className="text-[11px] text-slate-500 italic px-1">
              Build furniture at the Blueprint Table to place it here.
            </p>
          ) : (
            <div className="space-y-1">
              {ownedEntries.map((def) => (
                <div
                  key={def.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-950/20 px-2.5 py-1.5"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[11px] text-emerald-100 truncate">
                      {def.name} <span className="text-emerald-300">×{ownedFurniture[def.id]}</span>
                    </div>
                    <div className="text-[9px] text-slate-400">
                      {def.scope === 'garden' ? 'Garden only' : 'Garden or Cottage'}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => onPlaceNew(def.id)}
                    className="rounded bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-emerald-500 disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    Place
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Placed in Current Zone */}
        <section>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Placed in {currentZone === 'house' ? 'Cottage' : 'Garden'} ({herePlaced.length})
          </div>
          {herePlaced.length === 0 ? (
            <p className="text-[11px] text-slate-500 italic px-1">Nothing placed here yet.</p>
          ) : (
            <div className="space-y-1">
              {herePlaced.map((pf) => {
                const def = getFurnitureDef(pf.id);
                return (
                  <div
                    key={pf.instanceId}
                    className="rounded-lg border border-slate-800 bg-slate-900/80 px-2 py-1.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-[11px] text-slate-100 truncate">
                        {def.name}
                      </span>
                      <span className="text-[9px] text-slate-500">
                        ({pf.tx},{pf.ty})
                      </span>
                    </div>
                    {pf.displayGear && (
                      <div className="text-[9px] text-purple-300 truncate">
                        Displaying: {pf.displayGear.name}
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={readOnly}
                        onClick={() => onMovePlaced(pf.instanceId)}
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded bg-slate-800 border border-slate-700 py-1 text-[10px] font-bold text-slate-100 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        <Move className="w-3 h-3" />
                        Move
                      </button>
                      <button
                        type="button"
                        disabled={readOnly}
                        onClick={() => onRotatePlaced(pf.instanceId)}
                        className="inline-flex items-center justify-center rounded bg-slate-800 border border-slate-700 px-2 py-1 text-[10px] font-bold text-amber-200 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                        title="Rotate 90°"
                      >
                        <RotateCw className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={readOnly}
                        onClick={() => onPickUpPlaced(pf.instanceId)}
                        className="inline-flex items-center justify-center rounded bg-rose-950/60 border border-rose-700/50 px-2 py-1 text-[10px] font-bold text-rose-200 hover:bg-rose-900/70 disabled:opacity-40 cursor-pointer"
                        title="Pick up to storage"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Placed in the Other Zone */}
        {otherPlaced.length > 0 && (
          <section>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              In {currentZone === 'house' ? 'Garden' : 'Cottage'} ({otherPlaced.length})
            </div>
            <div className="space-y-1">
              {otherPlaced.map((pf) => {
                const def = getFurnitureDef(pf.id);
                return (
                  <div
                    key={pf.instanceId}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-900/50 px-2 py-1.5"
                  >
                    <span className="text-[11px] text-slate-300 truncate">{def.name}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={readOnly}
                        onClick={() => onMovePlaced(pf.instanceId)}
                        className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-sky-200 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        Go & Move
                      </button>
                      <button
                        type="button"
                        disabled={readOnly}
                        onClick={() => onPickUpPlaced(pf.instanceId)}
                        className="rounded bg-rose-950/60 px-1.5 py-0.5 text-[10px] font-bold text-rose-200 hover:bg-rose-900/70 disabled:opacity-40 cursor-pointer"
                        title="Pick up"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </aside>
  );
}
