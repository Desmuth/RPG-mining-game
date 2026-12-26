import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, RotateCcw, Sparkles, X } from 'lucide-react';
import {
  MARSHMALLOW_ROAST_DURATION,
  MARSHMALLOW_TIERS,
  getMarshmallowColor,
  getMarshmallowDoneness,
  getMarshmallowHeatRate,
} from '../game/houseLogic';

export interface MarshmallowPeerState {
  peerId: string;
  peerName: string;
  distance: number;
  roast: number;
  finished: boolean;
}

interface MarshmallowModalProps {
  roastingPeers?: MarshmallowPeerState[];
  onRoastStateChange?: (state: { distance: number; roast: number; finished: boolean } | null) => void;
  onComplete: (tierLabel: string, perfect: boolean) => void;
  onClose: () => void;
}

export const MarshmallowModal: React.FC<MarshmallowModalProps> = ({
  roastingPeers = [],
  onRoastStateChange,
  onComplete,
  onClose,
}) => {
  // Distance from flame: 0 = inside flame (heats super fast), 1 = far away (barely heats)
  const [distance, setDistance] = useState(0.52);
  const [roast, setRoast] = useState(0);
  const [timeLeft, setTimeLeft] = useState(MARSHMALLOW_ROAST_DURATION);
  const [finished, setFinished] = useState(false);

  const distanceRef = useRef(0.52);
  const roastRef = useRef(0);
  const timeLeftRef = useRef(MARSHMALLOW_ROAST_DURATION);
  const finishedRef = useRef(false);
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const completedReportedRef = useRef(false);
  const pitRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const onRoastStateChangeRef = useRef(onRoastStateChange);
  const lastEmitRef = useRef(0);
  const [tick, setTick] = useState(0);

  onRoastStateChangeRef.current = onRoastStateChange;

  const emitRoastState = useCallback((force = false) => {
    const fn = onRoastStateChangeRef.current;
    if (!fn) return;
    const now = performance.now();
    if (!force && now - lastEmitRef.current < 100) return;
    lastEmitRef.current = now;
    fn({
      distance: distanceRef.current,
      roast: roastRef.current,
      finished: finishedRef.current,
    });
  }, []);

  useEffect(() => {
    emitRoastState(true);
    return () => {
      onRoastStateChangeRef.current?.(null);
    };
  }, [emitRoastState]);

  const finishRoast = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setFinished(true);
    emitRoastState(true);
    if (!completedReportedRef.current) {
      completedReportedRef.current = true;
      const tier = getMarshmallowDoneness(roastRef.current);
      onComplete(tier.label, Boolean(tier.perfect));
    }
  }, [emitRoastState, onComplete]);

  const restartRoast = useCallback(() => {
    distanceRef.current = 0.52;
    roastRef.current = 0;
    timeLeftRef.current = MARSHMALLOW_ROAST_DURATION;
    finishedRef.current = false;
    completedReportedRef.current = false;
    setDistance(0.52);
    setRoast(0);
    setTimeLeft(MARSHMALLOW_ROAST_DURATION);
    setFinished(false);
    emitRoastState(true);
  }, [emitRoastState]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        keysRef.current.left = true;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        keysRef.current.right = true;
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.code === 'Space' && finishedRef.current) {
        e.preventDefault();
        restartRoast();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowDown' || e.code === 'KeyS') {
        keysRef.current.left = false;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        keysRef.current.right = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [onClose, restartRoast]);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      setTick(now * 0.001);

      if (!finishedRef.current) {
        // Keyboard control moves stick closer (left/down) or farther (right/up)
        let d = distanceRef.current;
        if (keysRef.current.left) d -= dt * 1.15;
        if (keysRef.current.right) d += dt * 1.15;
        d = Math.max(0, Math.min(1, d));
        distanceRef.current = d;

        const rate = getMarshmallowHeatRate(d);
        roastRef.current = Math.min(1, roastRef.current + rate * dt);
        timeLeftRef.current = Math.max(0, timeLeftRef.current - dt);

        setDistance(d);
        setRoast(roastRef.current);
        setTimeLeft(timeLeftRef.current);
        emitRoastState(false);

        if (timeLeftRef.current <= 0) {
          finishRoast();
        }
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [emitRoastState, finishRoast]);

  const updateDistanceFromClientX = (clientX: number) => {
    if (finishedRef.current || !pitRef.current) return;
    const rect = pitRef.current.getBoundingClientRect();
    // Flame is on the left (~18% of width), cool edge is on the right (~90% of width)
    const minX = rect.left + rect.width * 0.18;
    const maxX = rect.left + rect.width * 0.88;
    const d = Math.max(0, Math.min(1, (clientX - minX) / Math.max(1, maxX - minX)));
    distanceRef.current = d;
    setDistance(d);
  };

  const tier = getMarshmallowDoneness(roast);
  const mallowColor = getMarshmallowColor(roast);
  const heatPct = Math.round((1 - distance) * 100);
  const flameFlicker = Math.sin(tick * 18) * 5;
  const stickX = 20 + distance * 66; // % across roasting stage

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Marshmallow Roasting Minigame"
      data-testid="marshmallow-modal"
    >
      <div className="hearth-panel w-full max-w-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b-2 border-[#4d3f39] bg-[#211410]">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#fb923c]" />
            <div>
              <h2 className="font-pixel text-sm sm:text-base text-[#fed7aa]">
                Marshmallow Roast
              </h2>
              <p className="text-[11px] text-[#c7b8aa]">
                Move stick closer to heat faster — aim for <span className="text-[#fbbf24] font-semibold">Golden Brown</span>!
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div
              data-testid="roast-timer"
              className={`hearth-slot px-3 py-1 font-mono-num text-sm font-bold ${
                timeLeft <= 1.2 && !finished ? 'text-[#fca5a5] border-[#ef4444]' : 'text-[#fde047]'
              }`}
            >
              {timeLeft.toFixed(1)}s
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close marshmallow roast"
              className="hearth-slot p-1.5 text-[#e7ded3] hover:border-[#fb923c] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive Roasting Stage */}
        <div className="p-5 space-y-4">
          <div
            ref={pitRef}
            data-testid="roast-stage"
            onPointerDown={(e) => {
              draggingRef.current = true;
              updateDistanceFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current || e.pointerType === 'mouse') {
                updateDistanceFromClientX(e.clientX);
              }
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            onPointerLeave={() => {
              draggingRef.current = false;
            }}
            className="relative h-52 w-full border-2 border-[#4d3f39] bg-gradient-to-t from-[#1a1012] via-[#13111c] to-[#0b0d17] overflow-hidden select-none touch-none cursor-ew-resize"
          >
            {/* Subtle starry night sky */}
            <div className="absolute top-4 left-[42%] w-1 h-1 bg-white/70" />
            <div className="absolute top-9 left-[65%] w-1 h-1 bg-sky-200/60" />
            <div className="absolute top-5 left-[82%] w-1 h-1 bg-amber-100/70" />

            {/* Heat glow from campfire */}
            <div
              className="absolute bottom-0 left-[12%] -translate-x-1/2 rounded-full pointer-events-none"
              style={{
                width: `${210 + flameFlicker * 3}px`,
                height: `${170 + flameFlicker * 3}px`,
                background:
                  'radial-gradient(circle, rgba(249,115,22,0.52) 0%, rgba(234,88,12,0.18) 48%, rgba(234,88,12,0) 75%)',
              }}
            />

            {/* Grass/ground strip */}
            <div className="absolute bottom-0 inset-x-0 h-8 bg-[#1f291e] border-t border-[#365314]" />

            {/* Campfire logs & dancing flames (left side) */}
            <div className="absolute bottom-5 left-[12%] -translate-x-1/2 flex flex-col items-center pointer-events-none">
              <div
                className="relative"
                style={{ width: 64, height: 74 + Math.max(-8, Math.min(10, flameFlicker)) }}
              >
                <div
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 bg-[#ea580c] rounded-t-full"
                  style={{ height: `${56 + flameFlicker}px` }}
                />
                <div
                  className="absolute bottom-1 left-1/2 -translate-x-1/2 w-8 bg-[#facc15] rounded-t-full"
                  style={{ height: `${40 - flameFlicker * 0.7}px` }}
                />
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-4 h-6 bg-[#fef9c3] rounded-t-full" />
              </div>
              <div className="flex gap-1 -mt-2">
                <div className="w-7 h-3 bg-[#475569] border border-[#1e293b]" />
                <div className="w-9 h-3.5 bg-[#64748b] border border-[#1e293b]" />
                <div className="w-7 h-3 bg-[#475569] border border-[#1e293b]" />
              </div>
            </div>

            {/* Heat zone guide ticks */}
            <div className="absolute bottom-1.5 inset-x-0 flex justify-between px-4 text-[9px] font-pixel uppercase text-[#94a3b8] pointer-events-none">
              <span className="text-[#fb923c]">Blazing Fast</span>
              <span className="text-[#fde047]">Sweet Spot</span>
              <span className="text-[#93c5fd]">Cool / Slow</span>
            </div>

            {/* Remote co-op friends roasting alongside you */}
            {roastingPeers.map((peer, idx) => {
              const pStickX = 20 + Math.max(0, Math.min(1, peer.distance)) * 66;
              const pColor = getMarshmallowColor(peer.roast);
              const pTier = getMarshmallowDoneness(peer.roast);
              const topPct = 30 + (idx % 3) * 18;
              return (
                <div
                  key={peer.peerId}
                  data-testid={`peer-roast-${peer.peerId}`}
                  className="absolute -translate-y-1/2 pointer-events-none opacity-85"
                  style={{ left: `${pStickX}%`, top: `${topPct}%` }}
                >
                  <div className="absolute -top-5 left-0 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 text-[8px] font-pixel bg-black/70 border border-sky-400/50 text-sky-200">
                    {peer.peerName}
                  </div>
                  <div
                    className="relative w-7 h-8 rounded border border-[#292524] -translate-x-1/2"
                    style={{
                      backgroundColor: pColor,
                      boxShadow: pTier.perfect ? '0 0 10px rgba(251, 191, 36, 0.7)' : 'none',
                    }}
                  />
                  <div
                    className="absolute top-1/2 left-2 h-1.5 w-52 bg-[#5c2d0c] border-y border-[#361703] origin-left"
                    style={{ transform: 'translateY(-3px) rotate(10deg)' }}
                  />
                </div>
              );
            })}

            {/* Player-controlled roasting stick + live marshmallow */}
            <div
              className="absolute top-1/2 -translate-y-1/2 pointer-events-none transition-none"
              style={{ left: `${stickX}%` }}
            >
              {/* Subtle smoke curls when brown / burnt */}
              {roast >= 0.8 && (
                <div
                  className="absolute -top-8 left-0 w-3 h-3 rounded-full bg-stone-400/60"
                  style={{ transform: `translateY(${-((tick * 28) % 18)}px)` }}
                />
              )}
              {roast >= 0.93 && (
                <div
                  className="absolute -top-10 left-3 w-4 h-4 rounded-full bg-stone-700/75"
                  style={{ transform: `translateY(${-((tick * 34 + 6) % 24)}px)` }}
                />
              )}

              {/* Pixel marshmallow */}
              <div
                data-testid="roast-marshmallow"
                className="relative w-10 h-11 rounded-md border-2 border-[#292524] shadow-lg -translate-x-1/2 -translate-y-1"
                style={{
                  backgroundColor: mallowColor,
                  boxShadow:
                    tier.perfect
                      ? '0 0 18px rgba(251, 191, 36, 0.85)'
                      : heatPct > 65
                        ? '0 0 12px rgba(249, 115, 22, 0.55)'
                        : 'none',
                }}
              >
                <div className="absolute top-1.5 left-1.5 w-2 h-6 bg-white/25 rounded-sm" />
              </div>

              {/* Wooden stick stretching right */}
              <div
                className="absolute top-1/2 left-3 h-2 w-64 bg-[#78350f] border-y border-[#451a03] origin-left"
                style={{ transform: 'translateY(-4px) rotate(12deg)' }}
              />
            </div>

            {/* Live tier badge inside stage */}
            <div
              data-testid="roast-tier-badge"
              className="absolute top-3 right-3 hearth-slot px-2.5 py-1 text-[10px] font-pixel flex items-center gap-1.5"
              style={{ borderColor: tier.badgeColor, color: tier.badgeColor }}
            >
              {tier.perfect && <Sparkles className="w-3 h-3" />}
              <span>{tier.label}</span>
            </div>
          </div>

          {/* 9-tier Doneness Meter with live needle */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-pixel text-[#c7b8aa]">
              <span>Roast Meter</span>
              <span style={{ color: tier.badgeColor }}>
                {tier.label} ({Math.round(roast * 100)}%) · Heat {heatPct}%
              </span>
            </div>
            <div className="relative h-5 border-2 border-[#4d3f39] overflow-hidden flex">
              {MARSHMALLOW_TIERS.map((t, i) => {
                const nextMin = i < MARSHMALLOW_TIERS.length - 1 ? MARSHMALLOW_TIERS[i + 1].minRoast : 1;
                const widthPct = (nextMin - t.minRoast) * 100;
                return (
                  <div
                    key={t.id}
                    title={t.label}
                    className={`h-full relative ${t.perfect ? 'ring-1 ring-inset ring-white/80' : ''}`}
                    style={{ width: `${widthPct}%`, backgroundColor: t.color }}
                  />
                );
              })}
              {/* Needle */}
              <div
                className="absolute top-0 bottom-0 w-1 bg-white border-x border-black shadow"
                style={{ left: `calc(${Math.min(99, roast * 100)}% - 2px)` }}
              />
            </div>
            <div className="flex items-center justify-between text-[9px] text-[#94a3b8]">
              <span>Ice Cold</span>
              <span>Warm</span>
              <span className="text-[#fbbf24] font-semibold">Golden Brown</span>
              <span className="text-[#fca5a5]">Burnt</span>
            </div>
          </div>

          {/* Accessible slider control for mobile/keyboard users */}
          {!finished ? (
            <div className="flex items-center gap-3">
              <label htmlFor="stick-dist" className="text-[10px] font-pixel text-[#fb923c] shrink-0">
                Close
              </label>
              <input
                id="stick-dist"
                data-testid="roast-distance-slider"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={distance}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  distanceRef.current = val;
                  setDistance(val);
                }}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <span className="text-[10px] font-pixel text-[#93c5fd] shrink-0">Far</span>
              <button
                type="button"
                data-testid="roast-finish-early-btn"
                onClick={finishRoast}
                className="hearth-slot px-2.5 py-1 text-[10px] font-pixel text-[#fde68a] hover:border-[#fbbf24] cursor-pointer shrink-0"
              >
                Pull Out
              </button>
            </div>
          ) : (
            <div
              data-testid="roast-result"
              className="hearth-slot p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3"
              style={{ borderColor: tier.badgeColor }}
            >
              <div>
                <div className="font-pixel text-sm" style={{ color: tier.badgeColor }}>
                  {tier.perfect ? `PERFECT! ${tier.label}!` : tier.label}
                </div>
                <p className="text-xs text-[#c7b8aa] mt-0.5">{tier.blurb}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-testid="roast-again-btn"
                  onClick={restartRoast}
                  className="px-3 py-1.5 font-pixel text-xs bg-[#d97706] hover:bg-[#f59e0b] border-2 border-[#fef3c7] text-[#140e0a] font-bold cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Roast Again</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="hearth-slot px-3 py-1.5 font-pixel text-xs text-[#e7ded3] hover:border-[#fb923c] cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
