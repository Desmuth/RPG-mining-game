import React from 'react';
import { Crown, Skull, Swords, Trophy } from 'lucide-react';
import { ORES } from '../game/data';
import { TRIBE_DEFS, type WarResultSummary } from '../game/tribeLogic';

interface WarResultModalProps {
  result: WarResultSummary;
  onFightAgain: () => void;
  onReturnGarden: () => void;
}

export const WarResultModal: React.FC<WarResultModalProps> = ({
  result,
  onFightAgain,
  onReturnGarden,
}) => {
  const def = TRIBE_DEFS[result.tribeId];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div
        data-testid="war-result-modal"
        className={`hearth-panel w-full max-w-md p-5 flex flex-col gap-4 border-2 ${
          result.victory
            ? 'border-[#facc15] bg-[#1b160d]'
            : 'border-[#ef4444] bg-[#1e1010]'
        }`}
      >
        <div className="flex flex-col items-center text-center gap-1.5">
          {result.victory ? (
            <Trophy className="w-10 h-10 text-[#facc15]" />
          ) : (
            <Skull className="w-10 h-10 text-[#f87171]" />
          )}
          <h2 className="font-pixel text-xl text-[#fef3c7]">
            {result.victory ? 'VICTORY!' : 'DEFEATED'}
          </h2>
          <p className="text-xs text-[#e7ded3]/80">
            {result.victory
              ? `${def.name} held the battlefield!`
              : 'Your tribe retreated to regroup.'}
          </p>
        </div>

        <div className="space-y-2 border border-white/15 bg-black/35 p-3 font-pixel text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[#d6c7b8]">Quest Points</span>
            <span className={result.qpDelta >= 0 ? 'text-[#4ade80]' : 'text-[#f87171]'}>
              {result.qpDelta >= 0 ? `+${result.qpDelta}` : result.qpDelta} QP
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#d6c7b8]">Tribal Pass</span>
            <span className="text-[#fde047] flex items-center gap-1">
              {result.leveledUp && <Crown className="w-3.5 h-3.5 text-[#facc15]" />}
              Lv {result.newLevel}
              {result.leveledUp ? ' (LEVEL UP!)' : ''}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#d6c7b8]">Enemies Defeated</span>
            <span className="text-[#fef3c7]">{result.enemiesDefeated}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#d6c7b8]">Allies Survived</span>
            <span className="text-[#7dd3fc]">{result.alliesSurvived}</span>
          </div>

          {result.victory && (
            <div className="pt-2 mt-2 border-t border-white/15 space-y-1 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-[#fde68a]">Gold</span>
                <span className="text-[#fde047]">+{result.goldReward}G</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#67e8f9]">Essences</span>
                <span className="text-[#67e8f9]">+{result.essenceReward}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#c4b5fd]">Gem Fragments</span>
                <span className="text-[#c4b5fd]">+{result.gemFragmentReward}</span>
              </div>
              {result.oreReward && (
                <div className="flex items-center justify-between">
                  <span className="text-[#fdba74]">
                    {ORES[result.oreReward.oreId]?.shortName ?? result.oreReward.oreId}
                  </span>
                  <span className="text-[#fdba74]">+{result.oreReward.amount}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="war-fight-again-btn"
            onClick={onFightAgain}
            className="flex-1 py-2.5 font-pixel text-xs bg-[#b91c1c] hover:bg-[#dc2626] border border-[#fca5a5] text-white cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Swords className="w-3.5 h-3.5" />
            Fight Again
          </button>
          <button
            type="button"
            data-testid="war-return-garden-btn"
            onClick={onReturnGarden}
            className="flex-1 py-2.5 font-pixel text-xs hearth-slot text-[#fef3c7] hover:border-[#fde047] cursor-pointer"
          >
            Return to Garden
          </button>
        </div>
      </div>
    </div>
  );
};
