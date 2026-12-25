import React from 'react';
import { Check, X } from 'lucide-react';
import { countAgreedVotes, type CoopVoteState } from '../game/coopLogic';

interface CoopVoteBarProps {
  vote: CoopVoteState | null;
  selfId: string;
  nowMs: number;
  onVote: (decision: 'agree' | 'decline') => void;
}

export const CoopVoteBar: React.FC<CoopVoteBarProps> = ({ vote, selfId, nowMs, onVote }) => {
  if (!vote) return null;

  const agreed = countAgreedVotes(vote);
  const total = vote.memberIds.length;
  const myDecision = vote.votes[selfId];
  const secsLeft = Math.max(0, Math.ceil((vote.expiresAt - nowMs) / 1000));
  const actionLabel =
    vote.kind === 'enter_cave'
      ? `enter the Cave (Depth ${vote.targetDepth})`
      : vote.kind === 'enter_space'
        ? 'enter Space together'
        : vote.kind === 'enter_dungeon'
          ? `enter Secret Sanctum (Depth ${vote.targetDepth})`
          : `descend to Depth ${vote.targetDepth}`;

  return (
    <div
      className="fixed bottom-16 left-1/2 z-40 flex w-[92vw] max-w-md -translate-x-1/2 flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-amber-400/80 bg-[#17121b]/95 px-3 py-2 text-amber-50 shadow-2xl backdrop-blur-xs"
      data-testid="coop-vote-bar"
    >
      <div className="min-w-0 flex-1">
        <div className="truncate font-mono text-[11px] font-bold text-amber-200">
          {vote.proposerName} wants to {actionLabel}
        </div>
        <div className="text-[10px] text-amber-200/75">
          {agreed}/{total} agreed · {secsLeft}s left (unanimous required)
        </div>
      </div>

      {myDecision ? (
        <span className="rounded-md bg-emerald-500/25 px-2 py-1 font-mono text-[10px] font-bold text-emerald-200">
          {myDecision === 'agree' ? 'AGREED' : 'DECLINED'}
        </span>
      ) : (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onVote('agree')}
            className="flex items-center gap-1 rounded-md border border-emerald-300 bg-emerald-600 px-2.5 py-1 font-mono text-[10px] font-bold text-stone-950 hover:bg-emerald-500"
          >
            <Check className="h-3 w-3" />
            AGREE
          </button>
          <button
            type="button"
            onClick={() => onVote('decline')}
            className="flex items-center gap-1 rounded-md border border-red-400 bg-red-900/70 px-2.5 py-1 font-mono text-[10px] font-bold text-red-100 hover:bg-red-800"
          >
            <X className="h-3 w-3" />
            NO
          </button>
        </div>
      )}
    </div>
  );
};
