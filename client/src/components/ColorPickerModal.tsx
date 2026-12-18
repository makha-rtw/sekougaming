import React, { useEffect, useRef } from 'react';
import { PlayableColor } from '../../../shared/types.js';
import { sounds } from '../utils/sound.js';
import { X, Diamond, Circle, Triangle, Square } from '@phosphor-icons/react';
import { SekounoLogo } from './SekounoLogo.js';

interface ColorPickerModalProps {
  isOpen: boolean;
  onSelectColor: (color: PlayableColor) => void;
  onCancel: () => void;
}

export const ColorPickerModal: React.FC<ColorPickerModalProps> = ({
  isOpen,
  onSelectColor,
  onCancel,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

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

  if (!isOpen) return null;

  const pick = (color: PlayableColor) => {
    sounds.colorSelect(color);
    onSelectColor(color);
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label="Choisir une couleur"
      onClose={onCancel}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          sounds.buttonClick();
          onCancel();
        }
      }}
      className="sekou-dialog max-w-md w-full"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[#121212] text-[#FAF6EE] border border-white/15 rounded-[16px] p-6 sm:p-7 shadow-[0_28px_70px_rgba(0,0,0,0.9)] overflow-hidden"
      >
        {/* Top Row: Stacked Monumental Title + Close */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <h3 className="font-sekouno-display font-black uppercase text-[2.25rem] sm:text-[2.7rem] leading-[0.94] tracking-[-0.03em] text-[#FAF6EE] text-left">
            CHOISIS
            <br />
            UNE
            <br />
            COULEUR
          </h3>

          <button
            type="button"
            onClick={() => {
              sounds.buttonClick();
              onCancel();
            }}
            aria-label="Annuler et garder la carte"
            className="w-10 h-10 rounded-full bg-[#1F1F1F] hover:bg-[#2E2E2E] border border-white/15 flex items-center justify-center text-[#FAF6EE] transition-colors cursor-pointer shrink-0"
          >
            <X weight="bold" className="w-5 h-5" />
          </button>
        </div>

        {/* Asymmetric 2x2 Flat Lacquer Color Blocks (Maquette 04) */}
        <div className="grid grid-cols-2 grid-rows-[6.5rem_1.5rem_6.5rem] gap-3">
          {/* ROUGE (top-left) */}
          <button
            type="button"
            onMouseEnter={() => sounds.cardHover()}
            onClick={() => pick('red')}
            className="row-span-1 col-span-1 bg-[#D92B1E] hover:brightness-110 active:scale-[0.97] text-[#FAF6EE] p-4 flex flex-col justify-between text-left transition-[transform,filter] cursor-pointer"
          >
            <Diamond weight="fill" className="w-4 h-4 opacity-90 self-end" />
            <span className="font-sekouno-display font-black text-xl sm:text-2xl uppercase tracking-wide">
              Rouge
            </span>
          </button>

          {/* JAUNE (top-right, tall) */}
          <button
            type="button"
            onMouseEnter={() => sounds.cardHover()}
            onClick={() => pick('yellow')}
            className="row-span-2 col-span-1 bg-[#F2C918] hover:brightness-105 active:scale-[0.97] text-[#141414] p-4 flex flex-col justify-between text-left transition-[transform,filter] cursor-pointer"
          >
            <Square weight="fill" className="w-4 h-4 opacity-85 self-end" />
            <span className="font-sekouno-display font-black text-xl sm:text-2xl uppercase tracking-wide">
              Jaune
            </span>
          </button>

          {/* VERT (bottom-left, tall) */}
          <button
            type="button"
            onMouseEnter={() => sounds.cardHover()}
            onClick={() => pick('green')}
            className="row-span-2 col-span-1 bg-[#169E42] hover:brightness-110 active:scale-[0.97] text-[#FAF6EE] p-4 flex flex-col justify-between text-left transition-[transform,filter] cursor-pointer"
          >
            <Triangle weight="fill" className="w-4 h-4 opacity-90 self-end" />
            <span className="font-sekouno-display font-black text-xl sm:text-2xl uppercase tracking-wide">
              Vert
            </span>
          </button>

          {/* BLEU (bottom-right) */}
          <button
            type="button"
            onMouseEnter={() => sounds.cardHover()}
            onClick={() => pick('blue')}
            className="row-span-1 col-span-1 bg-[#0D64D8] hover:brightness-110 active:scale-[0.97] text-[#FAF6EE] p-4 flex flex-col justify-between text-right transition-[transform,filter] cursor-pointer"
          >
            <Circle weight="fill" className="w-4 h-4 opacity-90 self-start" />
            <span className="font-sekouno-display font-black text-xl sm:text-2xl uppercase tracking-wide">
              Bleu
            </span>
          </button>
        </div>

        {/* Footer action + subtle SEKOUNO. mark */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              sounds.buttonClick();
              onCancel();
            }}
            className="px-4 py-2 rounded-full bg-[#1F1F1F] hover:bg-[#2E2E2E] border border-white/15 font-sekouno-mono text-[11px] font-bold uppercase text-[#FAF6EE]/80 hover:text-[#FAF6EE] transition-colors cursor-pointer"
          >
            Annuler
          </button>
          <SekounoLogo variant="dark" size="sm" className="!text-base opacity-80" />
        </div>
      </div>
    </dialog>
  );
};
