import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Copy,
  Check,
  Hammer,
  LogOut,
  Pickaxe,
  ShieldAlert,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  MAX_COOP_PLAYERS,
  getCoopLootMult,
  getCoopMonsterHpMult,
  type CoopMemberSummary,
} from '../game/coopLogic';
import type { CoopConnectionStatus } from '../game/coopNet';
import { normalizeRoomCode } from '../game/pvpLogic';

interface CoopModalProps {
  open: boolean;
  playerName: string;
  nameError?: string | null;
  onChangePlayerName: (name: string) => void;
  status: CoopConnectionStatus;
  statusDetail: string;
  roomCode: string;
  role: 'host' | 'guest' | null;
  selfId: string;
  members: CoopMemberSummary[];
  onHost: () => void;
  onJoin: (code: string) => void;
  onLeave: () => void;
  onEnterMinesTogether: () => void;
  onStartTrade: (targetMember: CoopMemberSummary) => void;
  onClose: () => void;
}

export const CoopModal: React.FC<CoopModalProps> = ({
  open,
  playerName,
  nameError,
  onChangePlayerName,
  status,
  statusDetail,
  roomCode,
  role,
  selfId,
  members,
  onHost,
  onJoin,
  onLeave,
  onEnterMinesTogether,
  onStartTrade,
  onClose,
}) => {
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const inRoom = role !== null && status !== 'idle' && status !== 'disconnected';
  const teamSize = Math.max(1, members.length);
  const hpMult = getCoopMonsterHpMult(teamSize);
  const lootMult = getCoopLootMult(teamSize);

  const handleCopy = () => {
    if (!roomCode) return;
    try {
      navigator.clipboard.writeText(roomCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore clipboard errors inside restricted iframe
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-xs"
      data-testid="coop-modal"
    >
      <div className="w-full max-w-lg rounded-xl border-2 border-amber-500/70 bg-[#17121b] p-4 text-amber-50 shadow-2xl">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between border-b border-amber-500/25 pb-2.5">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-sky-400" />
            <div>
              <h2 className="font-mono text-base font-bold tracking-wide text-amber-200">
                TEAM CO-OP ({teamSize}/{MAX_COOP_PLAYERS})
              </h2>
              <p className="text-[11px] text-amber-200/70">
                Mine together, watch friends forge, share &amp; trade loot
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-amber-400/30 bg-black/30 p-1.5 text-amber-200 hover:bg-amber-500/20"
            aria-label="Close Team Co-op"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Display Name */}
        <div className="mb-3 space-y-1">
          <div className="flex items-center gap-2">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-amber-300/80">
              Name
            </label>
            <input
              type="text"
              value={playerName}
              maxLength={18}
              onChange={(e) => onChangePlayerName(e.target.value)}
              placeholder="Blacksmith"
              className="flex-1 rounded-md border border-amber-500/35 bg-black/45 px-2.5 py-1.5 font-mono text-xs text-amber-50 outline-none focus:border-sky-400"
            />
          </div>
          {nameError && (
            <div className="text-[11px] font-medium text-red-400" role="alert">
              {nameError}
            </div>
          )}
        </div>

        {/* Host / Join or Active Room */}
        {!inRoom ? (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                data-testid="coop-host-btn"
                onClick={onHost}
                className="flex flex-col items-center justify-center rounded-lg border-2 border-emerald-400/60 bg-emerald-950/50 px-3 py-3 text-emerald-100 transition hover:bg-emerald-900/60"
              >
                <span className="font-mono text-sm font-bold">HOST TEAM</span>
                <span className="mt-0.5 text-[11px] text-emerald-200/75">
                  Create a room (max {MAX_COOP_PLAYERS})
                </span>
              </button>
              <div className="flex flex-col gap-1.5 rounded-lg border border-sky-400/45 bg-sky-950/35 p-2.5">
                <span className="font-mono text-[11px] font-bold uppercase text-sky-200">
                  Join by 4-Letter Code
                </span>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    data-testid="coop-join-input"
                    value={joinCode}
                    maxLength={4}
                    onChange={(e) => setJoinCode(normalizeRoomCode(e.target.value))}
                    placeholder="MINE"
                    className="w-full rounded border border-sky-400/40 bg-black/50 px-2 py-1 text-center font-mono text-sm font-bold tracking-widest text-sky-100 uppercase outline-none focus:border-sky-300"
                  />
                  <button
                    type="button"
                    data-testid="coop-join-btn"
                    onClick={() => onJoin(joinCode)}
                    className="rounded border border-sky-300/70 bg-sky-600/80 px-3 py-1 font-mono text-xs font-bold text-white hover:bg-sky-500"
                  >
                    JOIN
                  </button>
                </div>
              </div>
            </div>

            {statusDetail && (
              <div
                className={`rounded-lg border px-2.5 py-2 text-xs ${
                  status === 'error'
                    ? 'border-red-400/50 bg-red-950/50 text-red-200'
                    : 'border-amber-400/35 bg-black/40 text-amber-200'
                }`}
              >
                {statusDetail}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {/* Room code + status */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-400/45 bg-black/40 px-3 py-2">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300/80">
                  Team Code
                </div>
                <div
                  className="font-mono text-xl font-black tracking-[0.22em] text-amber-200"
                  data-testid="coop-room-code"
                >
                  {roomCode || '----'}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1 rounded-md border border-amber-400/40 bg-amber-900/30 px-2.5 py-1.5 font-mono text-[11px] font-bold text-amber-100 hover:bg-amber-800/40"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'COPIED' : 'COPY'}
                </button>
                <button
                  type="button"
                  onClick={onLeave}
                  className="flex items-center gap-1 rounded-md border border-red-400/45 bg-red-950/50 px-2.5 py-1.5 font-mono text-[11px] font-bold text-red-200 hover:bg-red-900/60"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  LEAVE
                </button>
              </div>
            </div>

            {/* Live connection status */}
            <div
              data-testid="coop-status-msg"
              className={`rounded-md border px-2.5 py-1.5 text-[11px] ${
                status === 'error'
                  ? 'border-red-400/50 bg-red-950/50 text-red-200'
                  : status === 'connected'
                    ? 'border-emerald-400/45 bg-emerald-950/40 text-emerald-200'
                    : 'border-amber-400/35 bg-black/35 text-amber-200'
              }`}
            >
              {statusDetail || (status === 'connected' ? 'Connected!' : 'Ready...')}
            </div>

            {/* Scaling summary */}
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-md border border-rose-400/30 bg-rose-950/30 px-2.5 py-1.5 text-rose-200">
                Enemy HP: <span className="font-mono font-bold">{hpMult.toFixed(2)}x</span>
              </div>
              <div className="rounded-md border border-amber-400/30 bg-amber-950/30 px-2.5 py-1.5 text-amber-200">
                Loot Mult (Auto-Split): <span className="font-mono font-bold">{lootMult.toFixed(1)}x</span>
              </div>
            </div>

            {/* Roster */}
            <div className="max-h-52 space-y-1.5 overflow-y-auto pr-0.5">
              {members.map((m) => {
                const isMe = m.id === selfId;
                const zoneLabel =
                  m.zone === 'surface'
                    ? 'Garden'
                    : m.zone === 'cave'
                      ? `Mine D${m.depth}`
                      : m.zone === 'dungeon'
                        ? `Sanctum D${m.depth}`
                        : m.zone;
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-amber-400/25 bg-black/40 px-2.5 py-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-xs border border-white/40"
                          style={{ backgroundColor: m.armorColor }}
                        />
                        <span className="truncate font-mono text-xs font-bold text-amber-100">
                          {m.name} {isMe ? '(You)' : ''}
                        </span>
                        {m.isHost && (
                          <span className="rounded bg-amber-500/25 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
                            HOST
                          </span>
                        )}
                        {m.isForging && (
                          <span className="flex items-center gap-0.5 rounded bg-orange-500/25 px-1.5 py-0.5 text-[9px] font-bold text-orange-200">
                            <Hammer className="h-2.5 w-2.5" />
                            FORGING
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[10px] text-amber-200/70">
                        <span>{zoneLabel}</span>
                        <span>·</span>
                        <span>
                          HP {m.hp}/{m.maxHp}
                        </span>
                        {(m.isCelestial || m.isCosmic) && (
                          <span className="flex items-center gap-0.5 text-cyan-300">
                            <Sparkles className="h-2.5 w-2.5" />
                            {m.isCelestial ? 'Celestial' : 'Cosmic'}
                          </span>
                        )}
                      </div>
                    </div>

                    {!isMe && (
                      <button
                        type="button"
                        onClick={() => onStartTrade(m)}
                        className="flex shrink-0 items-center gap-1 rounded-md border border-cyan-400/55 bg-cyan-950/60 px-2 py-1 font-mono text-[10px] font-bold text-cyan-200 hover:bg-cyan-900/70"
                      >
                        <ArrowLeftRight className="h-3 w-3" />
                        TRADE
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Enter Mines Action */}
            <button
              type="button"
              data-testid="coop-enter-mines-btn"
              onClick={onEnterMinesTogether}
              className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-amber-400/80 bg-amber-600/85 px-3 py-2 font-mono text-xs font-black tracking-wide text-stone-950 transition hover:bg-amber-500"
            >
              <Pickaxe className="h-4 w-4" />
              {role === 'host' && members.length > 1
                ? 'VOTE: ENTER MINES TOGETHER'
                : 'ENTER MINES'}
            </button>
          </div>
        )}

        {/* Space Restriction Notice */}
        <div className="mt-3 flex items-start gap-2 rounded-md border border-purple-400/30 bg-purple-950/25 px-2.5 py-1.5 text-[10px] text-purple-200/85">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-purple-300" />
          <span>
            You cannot enter Space while in a team. Watch teammates forge in the Garden for live
            popups &amp; golden God Hit! beams of light.
          </span>
        </div>
      </div>
    </div>
  );
};
