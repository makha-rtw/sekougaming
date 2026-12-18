import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { GameStatePublic } from '../../../shared/types.js';
import confetti from 'canvas-confetti';
import {
  CrownSimple,
  CaretRight,
  ShareNetwork,
  SignOut,
  House,
  Check,
  SpeakerHigh,
  SpeakerSlash,
} from '@phosphor-icons/react';
import { SekounoLogo } from '../components/SekounoLogo.js';
import { CardView } from '../components/CardView.js';
import { sounds } from '../utils/sound.js';
import { useScreenEnterChoreography } from '../animations/jawooEngine.js';

interface GameOverScreenProps {
  publicState: GameStatePublic;
  myPlayerId: string;
  onRestartGame: () => void;
  onReturnToLobby: () => void;
  onLeaveRoom?: () => void;
  isLoading: boolean;
}

export const GameOverScreen: React.FC<GameOverScreenProps> = ({
  publicState,
  myPlayerId,
  onRestartGame,
  onReturnToLobby,
  onLeaveRoom,
  isLoading,
}) => {
  const reduceMotion = useReducedMotion();
  const [isMuted, setIsMuted] = useState(sounds.isSoundMuted());
  const [copiedShare, setCopiedShare] = useState(false);
  const winner = publicState.winner;
  const isWinner = winner?.id === myPlayerId;
  const isHost = publicState.hostId === myPlayerId;
  const screenRef = useRef<HTMLDivElement>(null);

  useScreenEnterChoreography(screenRef, [publicState.roomCode]);

  const rankedPlayers = publicState.players
    .slice()
    .sort((a, b) => a.cardCount - b.cardCount);

  useEffect(() => {
    sounds.victory();
    if (!reduceMotion) {
      confetti({
        particleCount: 100,
        spread: 75,
        origin: { y: 0.52 },
        colors: ['#D92B1E', '#0D64D8', '#F2C918', '#169E42'],
      });
    }
  }, [reduceMotion]);

  const handleShare = () => {
    sounds.buttonClick();
    const text = `${winner?.name || 'Un joueur'} vient de remporter la partie Sekouno (salon #${publicState.roomCode}) !`;
    if (navigator.share) {
      navigator
        .share({
          title: 'Victoire sur Sekouno !',
          text,
          url: window.location.origin,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  return (
    <div
      ref={screenRef}
      className="sekouno-salon-world min-h-[100dvh] w-full flex flex-col justify-between px-4 sm:px-6 py-4 pt-safe pb-safe select-none relative overflow-x-clip"
    >
      {/* Top Bar */}
      <header data-jawoo-header="" className="w-full max-w-md mx-auto flex items-center justify-between">
        <span className="font-sekouno-mono text-[11px] font-bold uppercase tracking-widest text-[#5C574E]">
          Salon #{publicState.roomCode}
        </span>
        <button
          type="button"
          onClick={() => setIsMuted(sounds.toggleMute())}
          aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
          className="w-9 h-9 rounded-full bg-[#FAF6EE] hover:bg-[#EAE3D5] border-[1.5px] border-[#141414] flex items-center justify-center text-[#141414] transition-colors cursor-pointer"
        >
          {isMuted ? (
            <SpeakerSlash weight="bold" className="w-4 h-4 text-[#D92B1E]" />
          ) : (
            <SpeakerHigh weight="bold" className="w-4 h-4" />
          )}
        </button>
      </header>

      {/* Main Centered Victory Composition (Maquette 05) */}
      <motion.main
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md mx-auto my-auto py-4 flex flex-col items-center text-center"
      >
        <SekounoLogo variant="light" size="md" />

        <h1
          data-jawoo-title=""
          className="mt-2 font-sekouno-display font-black uppercase text-[clamp(2.5rem,11vw,3.6rem)] leading-none tracking-[-0.03em] text-[#141414]"
        >
          {isWinner ? 'VICTOIRE !' : 'FIN DE MANCHE'}
        </h1>

        {/* Signature Red Vertical Winner Card (Maquette 05) */}
        <div
          data-jawoo-pop=""
          className="mt-5 w-44 sm:w-48 rounded-[10px] bg-[#D92B1E] text-[#FAF6EE] px-4 pt-6 pb-4 border-2 border-[#141414] shadow-[0_14px_30px_-8px_rgba(20,20,20,0.45)] flex flex-col items-center"
        >
          <div className="w-24 h-24 rounded-full bg-[#FAF6EE]/15 border-2 border-[#FAF6EE]/70 flex items-center justify-center mb-3">
            <CrownSimple weight="fill" className="w-12 h-12 text-[#FAF6EE]" />
          </div>

          <div className="font-sekouno-display font-black text-2xl leading-tight max-w-full truncate">
            {winner?.name || 'Vainqueur'}
          </div>
          <div className="mt-1.5 w-full h-[2px] bg-[#141414]/65 rounded-full" />
        </div>

        {/* Minimalist Hairline Leaderboard (Real card counts only — no fake points!) */}
        <section
          data-jawoo-card=""
          className="w-full mt-6 text-left"
          aria-label="Classement de la manche"
        >
          {rankedPlayers.length > 0 && (
            <div className="pb-2.5 mb-2 border-b-[1.5px] border-[#141414] flex items-baseline justify-between gap-3">
              <div className="flex items-baseline gap-2">
                <span className="font-sekouno-display font-black text-2xl sm:text-3xl text-[#141414] leading-none">
                  1<sup className="text-base ml-0.5">er</sup>
                </span>
                <span className="font-sekouno-mono text-xs font-bold uppercase text-[#D92B1E]">
                  {rankedPlayers[0].cardCount === 0
                    ? 'Vainqueur'
                    : `${rankedPlayers[0].cardCount} carte${rankedPlayers[0].cardCount > 1 ? 's' : ''}`}
                </span>
              </div>
              <span className="font-sekouno-display font-black text-xl text-[#141414] truncate">
                {rankedPlayers[0].name}
                {rankedPlayers[0].id === myPlayerId ? ' (Toi)' : ''}
              </span>
            </div>
          )}

          <div className="space-y-1.5 max-h-36 overflow-y-auto no-scrollbar pb-2.5 border-b-[1.5px] border-[#141414]">
            {rankedPlayers.slice(1).map((p, i) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 text-base font-bold text-[#141414]"
              >
                <span className="truncate">
                  {p.name}
                  {p.id === myPlayerId && (
                    <span className="text-xs font-sekouno-mono text-[#5C574E] ml-1">(Toi)</span>
                  )}{' '}
                  —{' '}
                  <span className="text-[#0D64D8]">
                    {i + 2}
                    <sup className="text-[11px]">e</sup>
                  </span>
                </span>
                <span className="font-sekouno-mono text-xs font-bold text-[#5C574E] shrink-0">
                  {p.cardCount} carte{p.cardCount > 1 ? 's' : ''}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Actions (Maquette 05: Big Red + Blue & Obsidian row) */}
        <div className="w-full mt-5 space-y-2.5">
          {isHost ? (
            <button
              type="button"
              onClick={() => {
                sounds.playCard();
                onRestartGame();
              }}
              disabled={isLoading}
              className="w-full py-3.5 px-6 rounded-[10px] bg-[#D92B1E] hover:bg-[#BF2419] text-[#FAF6EE] font-sekouno-display font-black text-base uppercase tracking-[0.08em] shadow-[0_3px_0_0_#141414] active:translate-y-0.5 transition-[transform,background-color] flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <span>{isLoading ? 'Relance...' : 'Rejouer'}</span>
              <CaretRight weight="bold" className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                sounds.buttonClick();
                onReturnToLobby();
              }}
              disabled={isLoading}
              className="w-full py-3.5 px-6 rounded-[10px] bg-[#D92B1E] hover:bg-[#BF2419] text-[#FAF6EE] font-sekouno-display font-black text-base uppercase tracking-[0.08em] shadow-[0_3px_0_0_#141414] active:translate-y-0.5 transition-[transform,background-color] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <House weight="bold" className="w-5 h-5" />
              <span>Retour au salon</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            {isHost ? (
              <button
                type="button"
                onClick={() => {
                  sounds.buttonClick();
                  onReturnToLobby();
                }}
                disabled={isLoading}
                className="py-3 px-4 rounded-[10px] bg-[#0D64D8] hover:bg-[#0A52B3] text-[#FAF6EE] font-sekouno-display font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 active:scale-[0.98] transition-[transform,background-color] cursor-pointer"
              >
                <House weight="bold" className="w-4 h-4" />
                <span>Salon</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleShare}
                className="py-3 px-4 rounded-[10px] bg-[#0D64D8] hover:bg-[#0A52B3] text-[#FAF6EE] font-sekouno-display font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 active:scale-[0.98] transition-[transform,background-color] cursor-pointer"
              >
                {copiedShare ? (
                  <>
                    <Check weight="bold" className="w-4 h-4" />
                    <span>Copié</span>
                  </>
                ) : (
                  <>
                    <ShareNetwork weight="bold" className="w-4 h-4" />
                    <span>Partager</span>
                  </>
                )}
              </button>
            )}

            {onLeaveRoom ? (
              <button
                type="button"
                onClick={() => {
                  sounds.buttonClick();
                  onLeaveRoom();
                }}
                className="py-3 px-4 rounded-[10px] bg-[#141414] hover:bg-[#262626] text-[#FAF6EE] font-sekouno-display font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 active:scale-[0.98] transition-[transform,background-color] cursor-pointer"
              >
                <SignOut weight="bold" className="w-4 h-4" />
                <span>Quitter</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleShare}
                className="py-3 px-4 rounded-[10px] bg-[#141414] hover:bg-[#262626] text-[#FAF6EE] font-sekouno-display font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 active:scale-[0.98] transition-[transform,background-color] cursor-pointer"
              >
                <ShareNetwork weight="bold" className="w-4 h-4" />
                <span>Partager</span>
              </button>
            )}
          </div>
        </div>
      </motion.main>

      {/* Subtle corner card accent echoing Maquette 05 bottom-left cards */}
      <footer className="relative w-full max-w-md mx-auto pt-3 flex items-center justify-between">
        <div className="relative w-12 h-10 pointer-events-none" aria-hidden="true">
          <div className="absolute left-0 bottom-0 -rotate-[12deg]">
            <CardView card={{ id: 'go_1', color: 'red', value: '0' }} size="xs" />
          </div>
          <div className="absolute left-4 bottom-0 rotate-[10deg]">
            <CardView showBack size="xs" />
          </div>
        </div>
        <span className="font-sekouno-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#5C574E]">
          SEKOUNO.
        </span>
      </footer>
    </div>
  );
};
