import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Crown,
  Flame,
  Gift,
  Lock,
  Shield,
  Sparkles,
  Swords,
  Waves,
  X,
} from 'lucide-react';
import { ORES } from '../game/data';
import {
  PASS_MAX_LEVEL,
  QP_PER_LEVEL,
  TRIBE_DEFS,
  canHandoverMission,
  getMatchingWeaponsForMission,
  getPassLevelFromQp,
  getQpWithinCurrentLevel,
  getTribalPassLevels,
  isHandoverMission,
  type TribeId,
  type TribeMission,
  type TribalPassLevel,
} from '../game/tribeLogic';
import type { HudSnapshot } from '../game/types';

interface TribeModalProps {
  hud: HudSnapshot;
  onJoinTribe: (tribeId: TribeId) => void;
  onClaimMission: (missionId: string) => void;
  onHandoverMission: (missionId: string, weaponIndex?: number) => void;
  onClaimPassLevel: (level: number) => void;
  onClaimAllPassLevels: () => void;
  onEnterWar: () => void;
  onClose: () => void;
}

type TribeTab = 'pass' | 'daily' | 'weekly';

function getRewardBadgeColor(kind: TribalPassLevel['reward']['kind']): string {
  switch (kind) {
    case 'gear':
      return 'text-[#fde047] border-[#facc15]/60 bg-[#422006]/70';
    case 'gem':
      return 'text-[#e879f9] border-[#c084fc]/60 bg-[#3b0764]/70';
    case 'essence':
      return 'text-[#67e8f9] border-[#22d3ee]/60 bg-[#083344]/70';
    case 'gem_fragment':
      return 'text-[#c4b5fd] border-[#8b5cf6]/60 bg-[#2e1065]/70';
    case 'skin':
      return 'text-[#67e8f9] border-[#22d3ee]/70 bg-[#083344]/80';
    case 'gacha_coin':
      return 'text-[#fde047] border-[#facc15]/70 bg-[#422006]/80';
    case 'ore':
      return 'text-[#fdba74] border-[#fb923c]/60 bg-[#431407]/70';
    case 'gold':
    default:
      return 'text-[#fde68a] border-[#eab308]/60 bg-[#3f2c05]/70';
  }
}

export const TribeModal: React.FC<TribeModalProps> = ({
  hud,
  onJoinTribe,
  onClaimMission,
  onHandoverMission,
  onClaimPassLevel,
  onClaimAllPassLevels,
  onEnterWar,
  onClose,
}) => {
  const joinedTribe = hud.tribeId ?? null;
  const qp = hud.tribeQp ?? 0;
  const currentLevel = getPassLevelFromQp(qp);
  const qpInLevel = getQpWithinCurrentLevel(qp);
  const claimedSet = useMemo(
    () => new Set(hud.tribeClaimedPassLevels ?? []),
    [hud.tribeClaimedPassLevels],
  );

  // Before joining, allow previewing either tribe's full 100-level pass!
  const [previewTribe, setPreviewTribe] = useState<TribeId | null>(null);
  const [tab, setTab] = useState<TribeTab>('pass');
  const [selectedWeapons, setSelectedWeapons] = useState<Record<string, number>>({});
  const levelRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const activePassTribe: TribeId = joinedTribe ?? previewTribe ?? 'red';
  const passLevels = useMemo(() => getTribalPassLevels(activePassTribe), [activePassTribe]);

  const unclaimedCount = useMemo(() => {
    if (!joinedTribe) return 0;
    let c = 0;
    for (let lv = 1; lv <= currentLevel; lv++) {
      if (!claimedSet.has(lv)) c++;
    }
    return c;
  }, [joinedTribe, currentLevel, claimedSet]);

  const claimableDaily = useMemo(
    () => (hud.tribeDailyMissions ?? []).filter((m) => !m.claimed && m.progress >= m.target).length,
    [hud.tribeDailyMissions],
  );
  const claimableWeekly = useMemo(
    () => (hud.tribeWeeklyMissions ?? []).filter((m) => !m.claimed && m.progress >= m.target).length,
    [hud.tribeWeeklyMissions],
  );

  const jumpToLevel = (lv: number) => {
    levelRefs.current[lv]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const renderPassList = (tribeId: TribeId, isPreview: boolean) => {
    const def = TRIBE_DEFS[tribeId];
    return (
      <div className="flex flex-col gap-2 min-h-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#4a3525]">
          <div className="flex items-center gap-1.5">
            <span className="font-pixel text-[10px] text-[#e7ded3]/75">Jump:</span>
            {[1, 25, 50, 75, 100].map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => jumpToLevel(lv)}
                className="hearth-slot px-2 py-1 text-[10px] font-pixel text-[#fef3c7] hover:border-[#fde047] cursor-pointer"
              >
                Lv {lv}
              </button>
            ))}
          </div>
          {!isPreview && unclaimedCount > 0 && (
            <button
              type="button"
              data-testid="claim-all-pass-btn"
              onClick={onClaimAllPassLevels}
              className="px-3 py-1 font-pixel text-[10px] bg-[#16a34a] hover:bg-[#22c55e] border border-[#bbf7d0] text-white cursor-pointer"
            >
              Claim All ({unclaimedCount})
            </button>
          )}
          {isPreview && (
            <button
              type="button"
              data-testid={`join-from-preview-${tribeId}`}
              onClick={() => onJoinTribe(tribeId)}
              style={{
                backgroundColor: def.primaryColor,
                borderColor: def.borderColor,
              }}
              className="px-3 py-1 font-pixel text-[10px] border text-white hover:brightness-110 cursor-pointer"
            >
              Join {def.shortName}
            </button>
          )}
        </div>

        <div
          data-testid={`tribal-pass-list-${tribeId}`}
          className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-1.5"
        >
          {passLevels.map((entry) => {
            const unlocked = !isPreview && entry.level <= currentLevel;
            const claimed = !isPreview && claimedSet.has(entry.level);
            const canClaim = unlocked && !claimed;

            return (
              <div
                key={entry.level}
                ref={(el) => {
                  levelRefs.current[entry.level] = el;
                }}
                data-testid={`pass-level-${entry.level}`}
                className={`flex items-center justify-between gap-2 px-2.5 py-2 border ${
                  entry.milestone
                    ? 'border-[#facc15]/80 bg-[#2a1f12]/90'
                    : canClaim
                      ? 'border-[#4ade80]/80 bg-[#0d2818]/85'
                      : claimed
                        ? 'border-[#334155] bg-[#12161f]/65 opacity-75'
                        : 'border-[#3b2c22] bg-[#1a1310]/85'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-11 h-9 flex flex-col items-center justify-center border shrink-0 font-pixel"
                    style={{
                      borderColor: entry.milestone ? '#facc15' : def.borderColor,
                      backgroundColor: entry.milestone ? 'rgba(113,63,18,0.65)' : def.bgTint,
                    }}
                  >
                    <span className="text-[8px] text-[#fef3c7]/70">LV</span>
                    <span className="text-xs font-bold text-[#fef3c7] leading-none">
                      {entry.level}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {entry.milestone && (
                        <Crown className="w-3.5 h-3.5 text-[#facc15] shrink-0" />
                      )}
                      <span className="font-pixel text-[11px] text-[#fef3c7] truncate">
                        {entry.reward.label}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 text-[8px] font-pixel border uppercase ${getRewardBadgeColor(entry.reward.kind)}`}
                      >
                        {entry.reward.kind.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#d6c7b8]/70 font-pixel">
                      {entry.requiredQp.toLocaleString()} QP
                      {entry.milestone ? ' · Milestone' : ''}
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {isPreview ? (
                    <span className="px-2 py-1 text-[9px] font-pixel text-[#e7ded3]/60 border border-[#4a3525]">
                      Preview
                    </span>
                  ) : claimed ? (
                    <span className="px-2 py-1 text-[9px] font-pixel text-[#86efac] border border-[#22c55e]/50 bg-[#052e16]/70 flex items-center gap-1">
                      <Check className="w-3 h-3" /> Claimed
                    </span>
                  ) : canClaim ? (
                    <button
                      type="button"
                      data-testid={`claim-pass-${entry.level}`}
                      onClick={() => onClaimPassLevel(entry.level)}
                      className="px-2.5 py-1 text-[10px] font-pixel bg-[#16a34a] hover:bg-[#22c55e] border border-[#bbf7d0] text-white cursor-pointer flex items-center gap-1"
                    >
                      <Gift className="w-3 h-3" /> Claim
                    </button>
                  ) : (
                    <span className="px-2 py-1 text-[9px] font-pixel text-[#94a3b8] border border-[#334155] flex items-center gap-1">
                      <Lock className="w-3 h-3" /> {entry.requiredQp - qp} QP
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderMissionCard = (m: TribeMission) => {
    const handover = isHandoverMission(m);
    const done = m.progress >= m.target;
    const pct = Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100));
    const matches =
      m.kind === 'handover_weapon' ? getMatchingWeaponsForMission(m, hud.backpackGear) : [];
    const handoverCheck = handover
      ? canHandoverMission(m, hud.stash, hud.essences, hud.gold, hud.backpackGear)
      : null;

    return (
      <div
        key={m.id}
        data-testid={`tribe-mission-${m.id}`}
        className={`p-3 border flex flex-col gap-2 ${
          m.claimed
            ? 'border-[#334155] bg-[#12161f]/65 opacity-70'
            : done
              ? 'border-[#4ade80]/80 bg-[#0d2818]/80'
              : 'border-[#4a3525] bg-[#1c1411]/90'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-pixel text-xs text-[#fef3c7]">{m.title}</span>
              <span className="px-1.5 py-0.5 text-[8px] font-pixel border border-[#facc15]/60 bg-[#422006]/70 text-[#fde047]">
                +{m.qpReward} QP
              </span>
              {m.goldReward > 0 && (
                <span className="px-1.5 py-0.5 text-[8px] font-pixel border border-[#eab308]/50 text-[#fde68a]">
                  +{m.goldReward}G
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#d6c7b8]/85 mt-0.5">{m.description}</p>
            {m.kind === 'handover_ore' && m.oreId && (
              <div className="text-[10px] font-pixel text-[#fdba74] mt-1">
                In stash: {hud.stash[m.oreId] ?? 0} / {m.target} {ORES[m.oreId]?.name ?? m.oreId}
              </div>
            )}
          </div>

          <div className="shrink-0 flex flex-col items-end gap-1">
            {m.claimed ? (
              <span className="px-2.5 py-1 text-[10px] font-pixel text-[#86efac] border border-[#22c55e]/50 flex items-center gap-1">
                <Check className="w-3 h-3" /> Done
              </span>
            ) : handover ? (
              <button
                type="button"
                disabled={!handoverCheck?.ok}
                onClick={() => onHandoverMission(m.id, selectedWeapons[m.id])}
                className={`px-3 py-1.5 text-[10px] font-pixel border ${
                  handoverCheck?.ok
                    ? 'bg-[#d97706] hover:bg-[#f59e0b] border-[#fde68a] text-[#140e0a] cursor-pointer'
                    : 'bg-[#292524] border-[#57534e] text-[#a8a29e] cursor-not-allowed'
                }`}
              >
                Hand Over
              </button>
            ) : done ? (
              <button
                type="button"
                onClick={() => onClaimMission(m.id)}
                className="px-3 py-1.5 text-[10px] font-pixel bg-[#16a34a] hover:bg-[#22c55e] border border-[#bbf7d0] text-white cursor-pointer"
              >
                Claim +{m.qpReward} QP
              </button>
            ) : (
              <span className="font-pixel text-[10px] text-[#e7ded3]/70">
                {m.progress} / {m.target}
              </span>
            )}
          </div>
        </div>

        {m.kind === 'handover_weapon' && !m.claimed && matches.length > 0 && (
          <select
            value={selectedWeapons[m.id] ?? matches[0].index}
            onChange={(e) =>
              setSelectedWeapons((prev) => ({
                ...prev,
                [m.id]: Number(e.target.value),
              }))
            }
            className="w-full px-2 py-1 text-[11px] bg-[#0e090a] border border-[#5c3a21] text-[#fef3c7] font-pixel"
          >
            {matches.map(({ index, item }) => (
              <option key={item.id} value={index}>
                {item.name} (T{item.unlockTier ?? 1} · {item.damage} DMG)
              </option>
            ))}
          </select>
        )}

        {handover && !m.claimed && handoverCheck && !handoverCheck.ok && (
          <div className="text-[10px] font-pixel text-[#fca5a5]">{handoverCheck.reason}</div>
        )}

        {!handover && !m.claimed && (
          <div className="h-2 w-full bg-[#0e090a] border border-[#4a3525] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#f59e0b] to-[#fde047] transition-all duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 sm:p-5">
      <div
        data-testid="tribe-modal"
        className="hearth-panel w-full max-w-4xl h-[86vh] max-h-[760px] flex flex-col p-4 sm:p-5 gap-3 bg-[#16100d] border-2 border-[#7c5335]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#4a3525]">
          <div className="flex items-center gap-2.5 min-w-0">
            {joinedTribe === 'red' ? (
              <Flame className="w-5 h-5 text-[#f87171] shrink-0" />
            ) : joinedTribe === 'blue' ? (
              <Waves className="w-5 h-5 text-[#60a5fa] shrink-0" />
            ) : (
              <Shield className="w-5 h-5 text-[#fde047] shrink-0" />
            )}
            <div className="min-w-0">
              <h2 className="font-pixel text-base sm:text-lg text-[#fef3c7] truncate">
                {joinedTribe
                  ? TRIBE_DEFS[joinedTribe].name
                  : previewTribe
                    ? `${TRIBE_DEFS[previewTribe].name} — Pass Preview`
                    : 'Choose Your Tribe'}
              </h2>
              <p
                data-testid="tribe-season-subtitle"
                className="text-[11px] text-[#d6c7b8]/85 truncate"
              >
                <span className="text-[#67e8f9] font-pixel text-[10px]">
                  {hud.activeSeasonName ?? 'Winter & Christmas'} ({hud.activeSeasonCountdown ?? 'Ends Mar 1'})
                </span>
                {' · '}
                {joinedTribe
                  ? `War Record ${hud.tribeWarWins ?? 0}W / ${hud.tribeWarLosses ?? 0}L`
                  : previewTribe
                    ? 'Preview all 100 Tribal Pass levels before pledging allegiance.'
                    : 'Choose your tribe for this season!'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!joinedTribe && previewTribe && (
              <button
                type="button"
                onClick={() => setPreviewTribe(null)}
                className="hearth-slot px-2.5 py-1.5 font-pixel text-[10px] text-[#fef3c7] hover:border-[#fde047] cursor-pointer"
              >
                Back to Tribes
              </button>
            )}
            {joinedTribe && (
              <button
                type="button"
                data-testid="enter-war-btn"
                onClick={onEnterWar}
                className="px-3.5 py-2 font-pixel text-xs bg-[#b91c1c] hover:bg-[#dc2626] border-2 border-[#fca5a5] text-white cursor-pointer flex items-center gap-1.5"
              >
                <Swords className="w-3.5 h-3.5" />
                Enter Tribe War
              </button>
            )}
            <button
              type="button"
              data-testid="close-tribe-modal"
              onClick={onClose}
              className="hearth-slot p-2 text-[#e7ded3] hover:border-[#f87171] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Unjoined Tribe Picker */}
        {!joinedTribe && !previewTribe && (
          <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto py-1">
            {(['red', 'blue'] as TribeId[]).map((tid) => {
              const def = TRIBE_DEFS[tid];
              const isRed = tid === 'red';
              return (
                <div
                  key={tid}
                  data-testid={`tribe-card-${tid}`}
                  style={{
                    borderColor: def.borderColor,
                    backgroundColor: def.bgTint,
                  }}
                  className="border-2 p-4 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-11 h-11 flex items-center justify-center border-2"
                        style={{
                          backgroundColor: def.primaryColor,
                          borderColor: def.accentColor,
                        }}
                      >
                        {isRed ? (
                          <Flame className="w-6 h-6 text-[#fef3c7]" />
                        ) : (
                          <Waves className="w-6 h-6 text-[#fef3c7]" />
                        )}
                      </div>
                      <div>
                        <div className="font-pixel text-base text-[#fef3c7]">{def.name}</div>
                        <div className="font-pixel text-[10px]" style={{ color: def.accentColor }}>
                          {def.shortName} · Ally: {def.allyLabel}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs italic text-[#fef3c7]/90">&ldquo;{def.motto}&rdquo;</p>
                    <div className="p-2.5 bg-black/35 border border-white/15 space-y-1.5 text-[11px] text-[#e7ded3]">
                      <div className="flex items-center gap-1.5 font-pixel text-[10px] text-[#fde047]">
                        <Sparkles className="w-3.5 h-3.5" /> 100-Level Tribal Pass Highlights
                      </div>
                      <div>{def.specialty}</div>
                      <div className="text-[#cbd5e1]">
                        Earn Quest Points (QP) from Daily &amp; Weekly missions and Tribe Wars (100 QP = 1 Pass Level).
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      data-testid={`preview-pass-${tid}`}
                      onClick={() => setPreviewTribe(tid)}
                      className="w-full py-2 font-pixel text-xs bg-[#1e1815] hover:bg-[#2a211c] border border-[#fde68a]/70 text-[#fde68a] cursor-pointer"
                    >
                      Preview 100-Lv Pass
                    </button>
                    <button
                      type="button"
                      data-testid={`join-tribe-${tid}`}
                      onClick={() => onJoinTribe(tid)}
                      style={{
                        backgroundColor: def.primaryColor,
                        borderColor: def.borderColor,
                      }}
                      className="w-full py-2.5 font-pixel text-xs border-2 text-white hover:brightness-110 cursor-pointer"
                    >
                      Join {def.shortName}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pre-Join Pass Preview */}
        {!joinedTribe && previewTribe && renderPassList(previewTribe, true)}

        {/* Active Tribe View */}
        {joinedTribe && (
          <>
            {/* Pass Level Progress Bar */}
            <div
              className="p-3 border flex flex-col gap-1.5"
              style={{
                borderColor: TRIBE_DEFS[joinedTribe].borderColor,
                backgroundColor: TRIBE_DEFS[joinedTribe].bgTint,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-pixel text-xs">
                <span className="text-[#fef3c7] flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5 text-[#facc15]" />
                  Tribal Pass Lv {currentLevel} / {PASS_MAX_LEVEL}
                </span>
                <span className="text-[#fde047]">
                  {qpInLevel} / {QP_PER_LEVEL} QP ({qp.toLocaleString()} total QP)
                </span>
              </div>
              <div className="h-3 w-full bg-[#0e090a] border border-white/20 overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (qpInLevel / QP_PER_LEVEL) * 100)}%`,
                    backgroundColor: TRIBE_DEFS[joinedTribe].accentColor,
                  }}
                />
              </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="tribe-tab-pass"
                onClick={() => setTab('pass')}
                className={`px-3 py-1.5 font-pixel text-[11px] border cursor-pointer ${
                  tab === 'pass'
                    ? 'bg-[#3b291a] border-[#fde047] text-[#fde047]'
                    : 'bg-[#1a1310] border-[#4a3525] text-[#d6c7b8] hover:border-[#7c5335]'
                }`}
              >
                Tribal Pass {unclaimedCount > 0 ? `(${unclaimedCount})` : ''}
              </button>
              <button
                type="button"
                data-testid="tribe-tab-daily"
                onClick={() => setTab('daily')}
                className={`px-3 py-1.5 font-pixel text-[11px] border cursor-pointer ${
                  tab === 'daily'
                    ? 'bg-[#3b291a] border-[#fde047] text-[#fde047]'
                    : 'bg-[#1a1310] border-[#4a3525] text-[#d6c7b8] hover:border-[#7c5335]'
                }`}
              >
                Daily Missions {claimableDaily > 0 ? `(${claimableDaily})` : ''}
              </button>
              <button
                type="button"
                data-testid="tribe-tab-weekly"
                onClick={() => setTab('weekly')}
                className={`px-3 py-1.5 font-pixel text-[11px] border cursor-pointer ${
                  tab === 'weekly'
                    ? 'bg-[#3b291a] border-[#fde047] text-[#fde047]'
                    : 'bg-[#1a1310] border-[#4a3525] text-[#d6c7b8] hover:border-[#7c5335]'
                }`}
              >
                Weekly Missions {claimableWeekly > 0 ? `(${claimableWeekly})` : ''}
              </button>
            </div>

            {tab === 'pass' && renderPassList(joinedTribe, false)}

            {tab === 'daily' && (
              <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2">
                {(hud.tribeDailyMissions ?? []).map(renderMissionCard)}
              </div>
            )}

            {tab === 'weekly' && (
              <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2">
                {(hud.tribeWeeklyMissions ?? []).map(renderMissionCard)}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
