import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import type { GachaPullResult } from '../game/seasonsAndSkins';

export type GachaAnimPhase = 'idle' | 'pulling_1' | 'rumbling_10' | 'dispensing_10' | 'done';

interface GachaMachineViewProps {
  phase: GachaAnimPhase;
  results: GachaPullResult[];
  pullSeq: number;
  gachaCoins: number;
  onPull1: () => void;
  onPull10: () => void;
  onSkip?: () => void;
}

const DOME_CAPSULES = [
  { x: 58, y: 112, c1: '#ef4444', c2: '#fef2f2', cx: '7px', cy: '-18px' },
  { x: 78, y: 120, c1: '#facc15', c2: '#fef08a', cx: '-9px', cy: '-24px' },
  { x: 98, y: 114, c1: '#38bdf8', c2: '#e0f2fe', cx: '8px', cy: '-22px' },
  { x: 118, y: 122, c1: '#a855f7', c2: '#f3e8ff', cx: '-7px', cy: '-19px' },
  { x: 138, y: 112, c1: '#22c55e', c2: '#dcfce7', cx: '6px', cy: '-25px' },
  { x: 66, y: 96, c1: '#38bdf8', c2: '#e0f2fe', cx: '11px', cy: '-16px' },
  { x: 88, y: 102, c1: '#f97316', c2: '#ffedd5', cx: '-10px', cy: '-21px' },
  { x: 110, y: 96, c1: '#ef4444', c2: '#fef2f2', cx: '9px', cy: '-20px' },
  { x: 130, y: 102, c1: '#facc15', c2: '#fef08a', cx: '-8px', cy: '-17px' },
  { x: 76, y: 80, c1: '#a855f7', c2: '#f3e8ff', cx: '10px', cy: '-14px' },
  { x: 98, y: 84, c1: '#ef4444', c2: '#fef2f2', cx: '-6px', cy: '-18px' },
  { x: 120, y: 82, c1: '#22d3ee', c2: '#e0f2fe', cx: '7px', cy: '-15px' },
  { x: 86, y: 66, c1: '#22c55e', c2: '#dcfce7', cx: '-11px', cy: '-12px' },
  { x: 110, y: 68, c1: '#fbbf24', c2: '#fef9c3', cx: '9px', cy: '-12px' },
  { x: 98, y: 54, c1: '#f472b6', c2: '#fce7f3', cx: '-5px', cy: '-8px' },
];

function getCapsulePalette(res: GachaPullResult): { top: string; bottom: string; glow: string } {
  if (res.kind === 'major_skin') {
    return { top: '#facc15', bottom: '#fef9c3', glow: '0 0 14px rgba(250, 204, 21, 0.95)' };
  }
  if (res.kind === 'minor_skin') {
    return { top: '#0284c7', bottom: '#bae6fd', glow: '0 0 10px rgba(56, 189, 248, 0.85)' };
  }
  if (res.kind === 'gold') {
    return { top: '#d97706', bottom: '#fde68a', glow: '0 0 6px rgba(251, 191, 36, 0.45)' };
  }
  if (res.kind === 'essences') {
    return { top: '#9333ea', bottom: '#f3e8ff', glow: '0 0 6px rgba(192, 132, 252, 0.5)' };
  }
  return { top: '#4f46e5', bottom: '#c7d2fe', glow: '0 0 6px rgba(129, 140, 248, 0.45)' };
}

/**
 * Interactive illustrated Winter & Christmas Capsule Gacha Machine!
 * - Single pull: crank turns, 1 gacha ball drops and bounces out of the hatch.
 * - 10 pull: machine rumbles & shudders violently while capsules go wild in the dome,
 *   then the hatch pops open and spits out 10 gacha balls in staggered parabolic arcs!
 */
export const GachaMachineView: React.FC<GachaMachineViewProps> = ({
  phase,
  results,
  pullSeq,
  gachaCoins,
  onPull1,
  onPull10,
  onSkip,
}) => {
  const isBusy = phase === 'pulling_1' || phase === 'rumbling_10' || phase === 'dispensing_10';
  const isRumbling = phase === 'rumbling_10';
  const isDispensing10 = phase === 'dispensing_10' || (phase === 'done' && results.length > 1);
  const isSingleDrop = phase === 'pulling_1' || (phase === 'done' && results.length === 1);
  const hatchOpen = phase === 'pulling_1' || phase === 'dispensing_10' || (phase === 'done' && results.length > 0);

  // Precompute deterministic spit scatter arcs for the 10-ball burst
  const ballTargets = useMemo(
    () =>
      results.map((_, i) => {
        if (results.length === 1) {
          return { midX: 0, arcY: -10, endX: 0, delayMs: 260 };
        }
        const spread = results.length > 1 ? i - (results.length - 1) / 2 : 0;
        const endX = spread * 24 + ((i % 2 === 0 ? -1 : 1) * 4);
        const midX = endX * 0.55;
        const arcY = -36 - (i % 3) * 14;
        return { midX, arcY, endX, delayMs: i * 95 };
      }),
    [results],
  );

  return (
    <div
      data-testid="gacha-machine-stage"
      className="hearth-slot p-4 sm:p-5 border-[#facc15]/60 bg-gradient-to-b from-[#161a2e] via-[#1b1429] to-[#12101a] flex flex-col lg:flex-row items-center justify-between gap-5 overflow-hidden relative"
    >
      {/* Decorative subtle winter snow backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-45" aria-hidden="true">
        <div className="w-1.5 h-1.5 bg-[#e0f2fe] rounded-full absolute top-5 left-[8%]" />
        <div className="w-1 h-1 bg-[#bae6fd] rounded-full absolute top-12 left-[22%]" />
        <div className="w-2 h-2 bg-[#f8fafc] rounded-full absolute top-7 right-[14%]" />
        <div className="w-1 h-1 bg-[#e0f2fe] rounded-full absolute bottom-8 right-[26%]" />
        <div className="w-1.5 h-1.5 bg-[#67e8f9] rounded-full absolute top-20 right-[42%]" />
      </div>

      {/* Left: THE GACHA MACHINE + DROP TRAY */}
      <div className="relative flex flex-col items-center shrink-0 w-full max-w-[300px] mx-auto lg:mx-0">
        {/* Status Pill above machine */}
        <div
          data-testid="gacha-machine-status"
          className={`mb-2 px-3 py-1 font-pixel text-[10px] border transition-colors ${
            isRumbling
              ? 'bg-[#7c2d12] border-[#fde047] text-[#fef08a] animate-pulse'
              : phase === 'dispensing_10'
                ? 'bg-[#422006] border-[#facc15] text-[#fef08a]'
                : phase === 'pulling_1'
                  ? 'bg-[#083344] border-[#67e8f9] text-[#e0f2fe]'
                  : 'bg-[#1a1524] border-[#4d3f39] text-[#cbd5e1]'
          }`}
        >
          {isRumbling
            ? 'RUMBLING!! ×10 BURST...'
            : phase === 'dispensing_10'
              ? 'DISPENSING 10 CAPSULES!'
              : phase === 'pulling_1'
                ? 'TURNING CRANK...'
                : 'Ready — Insert Coin'}
        </div>

        {/* Animated Machine Container */}
        <div
          key={`machine-${pullSeq}-${isRumbling ? 'r' : phase === 'pulling_1' ? 's' : 'i'}`}
          data-testid="gacha-machine-body"
          data-phase={phase}
          className={`relative select-none ${
            isRumbling ? 'gacha-rumble' : phase === 'pulling_1' ? 'gacha-nudge' : ''
          }`}
        >
          {/* Steam/Spark puffs flanking machine while rumbling */}
          {isRumbling && (
            <>
              <div className="w-3 h-3 rounded-full bg-[#e0f2fe]/80 absolute -left-3 top-28 animate-ping" />
              <div className="w-3 h-3 rounded-full bg-[#fde047]/80 absolute -right-3 top-24 animate-ping" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#67e8f9]/80 absolute -left-5 bottom-16 animate-ping" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#f87171]/80 absolute -right-5 bottom-14 animate-ping" />
            </>
          )}

          <svg
            viewBox="0 0 200 248"
            className="w-[196px] h-[242px] block drop-shadow-[0_10px_22px_rgba(0,0,0,0.65)]"
            aria-label="Winter and Christmas Capsule Gacha Machine"
          >
            {/* Machine floor shadow */}
            <ellipse cx="100" cy="236" rx="74" ry="9" fill="rgba(0,0,0,0.5)" />

            {/* Lower festive red & brass cabinet base */}
            <rect x="44" y="136" width="112" height="96" rx="8" fill="#7f1d1d" stroke="#18181b" strokeWidth="4" />
            <rect x="50" y="142" width="100" height="84" rx="4" fill="#b91c1c" />
            {/* Gold cabinet trim strips */}
            <rect x="42" y="134" width="116" height="10" rx="3" fill="#ca8a04" stroke="#18181b" strokeWidth="3" />
            <rect x="48" y="136" width="104" height="4" fill="#fde047" />
            <rect x="40" y="220" width="120" height="12" rx="4" fill="#92400e" stroke="#18181b" strokeWidth="3.5" />
            <rect x="48" y="222" width="104" height="4" fill="#fbbf24" />

            {/* Decorative side holiday pillars */}
            <rect x="48" y="146" width="8" height="72" fill="#991b1b" />
            <rect x="144" y="146" width="8" height="72" fill="#991b1b" />

            {/* Glass globe background */}
            <circle cx="100" cy="86" r="56" fill="#0f2940" stroke="#18181b" strokeWidth="4.5" />
            <circle cx="100" cy="86" r="52" fill="#163b59" />

            {/* Colorful Gacha Capsules inside the glass globe */}
            <g>
              {DOME_CAPSULES.map((cap, idx) => (
                <g
                  key={idx}
                  className={isRumbling || phase === 'pulling_1' ? 'gacha-dome-chaos' : ''}
                  style={
                    isRumbling || phase === 'pulling_1'
                      ? ({
                          ['--cx' as string]: cap.cx,
                          ['--cy' as string]: cap.cy,
                          animationDelay: `${(idx % 5) * 35}ms`,
                        } as React.CSSProperties)
                      : undefined
                  }
                >
                  <circle cx={cap.x} cy={cap.y} r="10.5" fill={cap.c1} stroke="#0f172a" strokeWidth="2" />
                  <path d={`M ${cap.x - 10} ${cap.y} A 10 10 0 0 0 ${cap.x + 10} ${cap.y} Z`} fill={cap.c2} />
                  <line x1={cap.x - 10} y1={cap.y} x2={cap.x + 10} y2={cap.y} stroke="#0f172a" strokeWidth="1.5" />
                  <circle cx={cap.x - 3.5} cy={cap.y - 4} r="2.2" fill="#ffffff" opacity="0.7" />
                </g>
              ))}
            </g>

            {/* Translucent glass dome highlight reflection */}
            <circle cx="100" cy="86" r="52" fill="rgba(186, 230, 253, 0.14)" />
            <path d="M 63 72 A 42 42 0 0 1 92 43" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="5" strokeLinecap="round" />
            <circle cx="62" cy="82" r="3" fill="rgba(255,255,255,0.6)" />

            {/* Festive Snow-Frosted Top Cap & Golden Star Finial */}
            <path
              d="M 62 40 Q 100 18 138 40 L 144 48 L 56 48 Z"
              fill="#dc2626"
              stroke="#18181b"
              strokeWidth="3.5"
            />
            {/* Fluffy snow frosting drape on cap */}
            <path
              d="M 55 46 Q 66 53 76 47 Q 88 55 100 48 Q 112 55 124 47 Q 134 53 145 46 L 143 41 L 57 41 Z"
              fill="#f8fafc"
              stroke="#cbd5e1"
              strokeWidth="1.5"
            />
            {/* Golden Star Finial */}
            <polygon
              points="100,8 104,18 115,19 106,25 109,35 100,29 91,35 94,25 85,19 96,18"
              fill="#fde047"
              stroke="#78350f"
              strokeWidth="2"
            />

            {/* Brass Coin Plate + Turn Crank Assembly */}
            <rect x="64" y="150" width="72" height="24" rx="4" fill="#ca8a04" stroke="#18181b" strokeWidth="2.5" />
            <rect x="70" y="154" width="22" height="16" rx="2" fill="#27272a" />
            <rect x="79" y="157" width="4" height="10" rx="1" fill="#fde047" />
            <text x="115" y="166" textAnchor="middle" fill="#18181b" fontSize="9" fontWeight="bold" fontFamily="Silkscreen, monospace">
              1C
            </text>

            {/* Dispensing Hatch (bottom center) */}
            <rect x="66" y="182" width="68" height="34" rx="5" fill="#18181b" stroke="#fbbf24" strokeWidth="2.5" />
            <rect x="71" y="187" width="58" height="24" rx="3" fill="#09090b" />
            {/* Hinged flap opens upward when dispensing! */}
            <rect
              x="71"
              y={hatchOpen ? '184' : '187'}
              width="58"
              height={hatchOpen ? '6' : '22'}
              rx="2"
              fill={hatchOpen ? '#475569' : '#334155'}
              stroke="#64748b"
              strokeWidth="1.5"
            />
            {hatchOpen && (
              <ellipse cx="100" cy="202" rx="18" ry="8" fill="rgba(250, 204, 21, 0.3)" />
            )}

            {/* Side Crank Handle */}
            <g
              className={
                isRumbling || phase === 'dispensing_10'
                  ? 'gacha-crank-fast'
                  : phase === 'pulling_1'
                    ? 'gacha-crank-once'
                    : ''
              }
              style={{ transformOrigin: '164px 168px' }}
            >
              <circle cx="164" cy="168" r="10" fill="#fbbf24" stroke="#18181b" strokeWidth="3" />
              <rect x="161" y="164" width="22" height="8" rx="4" fill="#e2e8f0" stroke="#18181b" strokeWidth="2.5" />
              <circle cx="182" cy="168" r="5" fill="#ef4444" stroke="#18181b" strokeWidth="2" />
            </g>
          </svg>

          {/* Hatch Ball Drop / 10-Ball Parabolic Spit Tray */}
          <div
            data-testid="gacha-drop-tray"
            className="relative h-14 w-full flex items-end justify-center -mt-9 pointer-events-none"
          >
            {isSingleDrop && results.length === 1 && (
              <div
                key={`single-${pullSeq}`}
                data-testid="gacha-dropped-ball"
                className="gacha-ball-drop w-10 h-10 rounded-full border-2 border-[#0f172a] overflow-hidden relative"
                style={{ boxShadow: getCapsulePalette(results[0]).glow }}
              >
                <div className="h-1/2 w-full" style={{ backgroundColor: getCapsulePalette(results[0]).top }} />
                <div className="h-1/2 w-full border-t-2 border-[#0f172a]" style={{ backgroundColor: getCapsulePalette(results[0]).bottom }} />
                <div className="w-2 h-2 bg-white/80 rounded-full absolute top-1 left-2" />
              </div>
            )}

            {isDispensing10 && results.length > 1 && (
              <div className="relative w-full h-full flex items-end justify-center">
                {results.map((res, idx) => {
                  const pal = getCapsulePalette(res);
                  const t = ballTargets[idx];
                  return (
                    <div
                      key={`burst-${pullSeq}-${idx}`}
                      data-testid="gacha-dropped-ball"
                      className="gacha-ball-spit w-7 h-7 rounded-full border-2 border-[#0f172a] overflow-hidden absolute bottom-1"
                      style={{
                        boxShadow: pal.glow,
                        animationDelay: `${t.delayMs}ms`,
                        ['--ball-mid-x' as string]: `${t.midX}px`,
                        ['--ball-arc-y' as string]: `${t.arcY}px`,
                        ['--ball-end-x' as string]: `${t.endX}px`,
                      } as React.CSSProperties}
                    >
                      <div className="h-1/2 w-full" style={{ backgroundColor: pal.top }} />
                      <div className="h-1/2 w-full border-t border-[#0f172a]" style={{ backgroundColor: pal.bottom }} />
                      <div className="w-1.5 h-1.5 bg-white/80 rounded-full absolute top-0.5 left-1" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right: Banner info, Odds & Pull Triggers */}
      <div className="flex-1 min-w-0 space-y-3 text-center lg:text-left">
        <div className="space-y-1.5">
          <div className="flex items-center justify-center lg:justify-start gap-2">
            <Sparkles className="w-5 h-5 text-[#fde047]" />
            <h3 className="font-pixel text-base sm:text-lg text-[#fef08a]">
              Winter &amp; Christmas Gacha
            </h3>
          </div>
          <p className="text-xs text-[#e2e8f0] max-w-xl">
            Turn the crank for cosmetic skins with unique shapes &amp; live VFX, or crafting supplies. Duplicates refund Gem Fragments + Gold!
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 text-[10px] font-pixel">
          <span className="px-2 py-0.5 border border-[#facc15] bg-[#422006] text-[#fde047]">
            3% Major Seasonal Skin (VFX)
          </span>
          <span className="px-2 py-0.5 border border-[#38bdf8] bg-[#082f49] text-[#7dd3fc]">
            10% Minor Skin
          </span>
          <span className="px-2 py-0.5 border border-[#94a3b8] bg-[#1e293b] text-[#cbd5e1]">
            87% Gold / Essences / Shards
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
          <button
            type="button"
            data-testid="gacha-pull-1"
            disabled={isBusy || gachaCoins < 1}
            onClick={onPull1}
            className={`px-5 py-3 font-pixel text-xs border-2 transition-colors whitespace-nowrap ${
              !isBusy && gachaCoins >= 1
                ? 'bg-[#7e22ce] hover:bg-[#9333ea] border-[#fef08a] text-white font-bold cursor-pointer'
                : 'bg-[#1a151c] border-[#3a302c] text-[#6c625b] cursor-not-allowed'
            }`}
          >
            Pull ×1 (1 Coin)
          </button>
          <button
            type="button"
            data-testid="gacha-pull-10"
            disabled={isBusy || gachaCoins < 10}
            onClick={onPull10}
            className={`px-5 py-3 font-pixel text-xs border-2 transition-colors whitespace-nowrap ${
              !isBusy && gachaCoins >= 10
                ? 'bg-[#d97706] hover:bg-[#f59e0b] border-[#fef08a] text-[#140e0a] font-bold cursor-pointer'
                : 'bg-[#1a151c] border-[#3a302c] text-[#6c625b] cursor-not-allowed'
            }`}
          >
            Pull ×10 (10 Coins)
          </button>
          {isBusy && onSkip && (
            <button
              type="button"
              data-testid="gacha-skip-anim"
              onClick={onSkip}
              className="px-3 py-2 font-pixel text-[10px] border border-[#67e8f9]/70 bg-[#082f49] text-[#bae6fd] hover:bg-[#0c4a6e] cursor-pointer"
            >
              Skip
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
