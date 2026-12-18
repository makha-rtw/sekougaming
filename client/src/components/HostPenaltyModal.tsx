import React, { useState, useEffect, useRef } from 'react';
import { PlayerPublic } from '../../../shared/types.js';
import { Gavel, WarningCircle, X } from '@phosphor-icons/react';
import { sounds } from '../utils/sound.js';

interface HostPenaltyModalProps {
  targetPlayer: PlayerPublic | null;
  onApplyPenalty: (targetPlayerId: string, count: number) => void;
  onClose: () => void;
}

export const HostPenaltyModal: React.FC<HostPenaltyModalProps> = ({
  targetPlayer,
  onApplyPenalty,
  onClose,
}) => {
  const [penaltyCount, setPenaltyCount] = useState<number>(2);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const isOpen = Boolean(targetPlayer);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          dialog.setAttribute('open', '');
        }
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleConfirm = () => {
    if (!targetPlayer) return;
    onApplyPenalty(targetPlayer.id, penaltyCount);
    onClose();
  };

  if (!targetPlayer) return null;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label="Arbitrage de la table"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          sounds.buttonClick();
          onClose();
        }
      }}
      className="sekou-dialog max-w-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[#141414] text-[#FAF6EE] border-2 border-[#D92B1E] rounded-[14px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
      >
        {/* Top Cream Header */}
        <div className="bg-[#F5F1E8] text-[#141414] px-5 py-3.5 flex items-center justify-between border-b-2 border-[#141414]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[8px] bg-[#D92B1E] text-[#FAF6EE] flex items-center justify-center">
              <Gavel weight="bold" className="w-5 h-5" />
            </div>
            <div>
              <span className="font-sekouno-mono text-[10px] font-bold uppercase tracking-widest text-[#5C574E] block">
                Arbitrage hôte
              </span>
              <h3 className="font-sekouno-display font-black text-base uppercase tracking-wide leading-tight">
                Sanction de table
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.buttonClick();
              onClose();
            }}
            aria-label="Fermer"
            className="w-8 h-8 rounded-full bg-[#EAE3D5] hover:bg-[#141414] hover:text-[#FAF6EE] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X weight="bold" className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-[#FAF6EE]/85">
            Attribuer des cartes de pénalité à{' '}
            <strong className="text-[#F2C918]">{targetPlayer.name}</strong> :
          </p>

          <div className="p-3 bg-[#1E1E1E] border border-white/10 rounded-[10px] text-[11px] text-[#FAF6EE]/75 flex items-start gap-2">
            <WarningCircle weight="fill" className="w-4 h-4 text-[#F2C918] shrink-0 mt-0.5" />
            <span>
              Réservé aux fautes de jeu convenues entre participants (oubli d’annonce ou règle maison).
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 4].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => {
                  sounds.buttonClick();
                  setPenaltyCount(count);
                }}
                className={`py-2.5 rounded-[8px] font-sekouno-mono font-bold text-xs border-2 transition-colors cursor-pointer ${
                  penaltyCount === count
                    ? 'bg-[#D92B1E] text-[#FAF6EE] border-[#FAF6EE]'
                    : 'bg-[#1E1E1E] text-[#FAF6EE]/80 border-white/15 hover:border-white/40'
                }`}
              >
                +{count} {count > 1 ? 'cartes' : 'carte'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                sounds.buttonClick();
                onClose();
              }}
              className="flex-1 py-2.5 rounded-[8px] bg-[#1E1E1E] hover:bg-[#2B2B2B] text-[#FAF6EE]/80 text-xs font-bold border border-white/15 cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 py-2.5 rounded-[8px] bg-[#D92B1E] hover:bg-[#BF2419] text-[#FAF6EE] font-sekouno-display font-black text-xs uppercase tracking-wider active:scale-95 transition-[transform,background-color] cursor-pointer"
            >
              Infliger +{penaltyCount}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
};
