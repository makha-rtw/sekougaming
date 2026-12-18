import React from 'react';
import { PenaltyStack, PlayerPublic } from '../../../shared/types.js';
import { Fire, Stack } from '@phosphor-icons/react';

interface PenaltyBannerProps {
  penaltyStack: PenaltyStack;
  players: PlayerPublic[];
  currentTurnPlayerId: string | null;
  myPlayerId: string;
  onDrawPenalty: () => void;
}

export const PenaltyBanner: React.FC<PenaltyBannerProps> = ({
  penaltyStack,
  players,
  currentTurnPlayerId,
  myPlayerId,
  onDrawPenalty,
}) => {
  const targetPlayer = players.find((p) => p.id === penaltyStack.targetPlayerId);
  const targetName = targetPlayer ? targetPlayer.name : 'Joueur';
  const isMyTurn = currentTurnPlayerId === myPlayerId;
  const isTargeted = penaltyStack.targetPlayerId === myPlayerId;

  return (
    <div className="w-full max-w-md mx-auto px-3.5 py-2.5 rounded-[12px] bg-[#1E1111] border-2 border-[#D92B1E] flame-banner flex items-center justify-between gap-3 shadow-2xl">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-9 rounded-[8px] bg-[#D92B1E] text-[#FAF6EE] flex items-center justify-center shrink-0">
          <Fire weight="fill" className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-sekouno-display font-black text-[#FAF6EE] text-xs sm:text-sm uppercase tracking-wider">
              Cumul actif
            </span>
            <span className="bg-[#F2C918] text-[#141414] font-sekouno-mono font-bold px-2 py-0.5 rounded-[4px] text-xs">
              +{penaltyStack.totalCards}
            </span>
          </div>
          <p className="text-[11px] text-[#FAF6EE]/80 truncate mt-0.5">
            {isTargeted ? (
              <span className="font-bold text-[#F2C918]">
                {penaltyStack.cardType === 'draw2'
                  ? 'Posez un +2 ou +4, sinon piochez.'
                  : 'Aucun contre sur un +4 : encaissez.'}
              </span>
            ) : (
              <span>
                Cible : <strong className="text-[#FAF6EE]">{targetName}</strong>
              </span>
            )}
          </p>
        </div>
      </div>

      {isMyTurn && isTargeted && (
        <button
          type="button"
          onClick={onDrawPenalty}
          className="shrink-0 px-3 py-2 rounded-[8px] bg-[#D92B1E] hover:bg-[#BF2419] text-[#FAF6EE] font-sekouno-mono font-bold text-xs uppercase border border-[#FAF6EE]/40 active:scale-95 transition-[transform,background-color] flex items-center gap-1.5 cursor-pointer"
        >
          <Stack weight="bold" className="w-4 h-4" />
          <span>+{penaltyStack.totalCards}</span>
        </button>
      )}
    </div>
  );
};
