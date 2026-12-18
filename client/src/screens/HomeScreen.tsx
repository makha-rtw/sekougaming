import React, { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  SpeakerHigh,
  SpeakerSlash,
  Lightning,
  Prohibit,
  EyeSlash,
  UsersThree,
  MagnifyingGlass,
  Play,
  WarningCircle,
  WifiHigh,
  WifiSlash,
} from '@phosphor-icons/react';
import { Card } from '../../../shared/types.js';
import { CardView } from '../components/CardView.js';
import { SekounoLogo } from '../components/SekounoLogo.js';
import { sounds } from '../utils/sound.js';
import { useScreenEnterChoreography } from '../animations/jawooEngine.js';

interface HomeScreenProps {
  onCreateRoom: (name: string) => void;
  onJoinRoom: (code: string, name: string) => void;
  onBackToHub?: () => void;
  invitedRoomCode?: string | null;
  savedPlayerName?: string;
  isLoading: boolean;
  isConnected?: boolean;
  error?: string | null;
}

const HERO_CARDS: { card: Card; className: string }[] = [
  {
    card: { id: 'hc_1', color: 'blue', value: '5' },
    className: '-rotate-[24deg] -translate-x-[7.8rem] sm:-translate-x-[10.8rem] translate-y-4 z-[1]',
  },
  {
    card: { id: 'hc_2', color: 'red', value: '0' },
    className: '-rotate-[9deg] -translate-x-[3.9rem] sm:-translate-x-[5.5rem] -translate-y-4 z-[2]',
  },
  {
    card: { id: 'hc_3', color: 'yellow', value: 'skip' },
    className: 'rotate-[10deg] translate-x-[3.9rem] sm:translate-x-[5.5rem] -translate-y-4 z-[2]',
  },
  {
    card: { id: 'hc_4', color: 'green', value: 'draw2' },
    className: 'rotate-[22deg] translate-x-[7.8rem] sm:translate-x-[10.8rem] translate-y-5 z-[1]',
  },
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onCreateRoom,
  onJoinRoom,
  onBackToHub,
  invitedRoomCode,
  savedPlayerName = '',
  isLoading,
  isConnected = true,
  error,
}) => {
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<'create' | 'join'>(invitedRoomCode ? 'join' : 'create');
  const [playerName, setPlayerName] = useState(savedPlayerName);
  const [roomCode, setRoomCode] = useState(invitedRoomCode || '');
  const [isInviteMode, setIsInviteMode] = useState(Boolean(invitedRoomCode));
  const [localError, setLocalError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(sounds.isSoundMuted());
  const screenRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);

  useScreenEnterChoreography(screenRef, [mode]);

  useEffect(() => {
    if (invitedRoomCode) {
      setMode('join');
      setRoomCode(invitedRoomCode.toUpperCase());
      setIsInviteMode(true);
    }
  }, [invitedRoomCode]);

  useEffect(() => {
    if (savedPlayerName && !playerName) {
      setPlayerName(savedPlayerName);
    }
  }, [savedPlayerName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    const name = playerName.trim();
    if (!name || name.length < 2) {
      sounds.penalty();
      setLocalError('Votre pseudonyme doit comporter au moins 2 caractères.');
      nameInputRef.current?.focus();
      return;
    }
    if (name.length > 20) {
      sounds.penalty();
      setLocalError('Votre pseudonyme ne peut pas dépasser 20 caractères.');
      nameInputRef.current?.focus();
      return;
    }

    if (mode === 'create') {
      sounds.playCard();
      onCreateRoom(name);
    } else {
      const code = roomCode.trim().toUpperCase();
      if (!code || code.length !== 4) {
        sounds.penalty();
        setLocalError('Saisissez un code de salon valide à 4 caractères.');
        codeInputRef.current?.focus();
        return;
      }
      sounds.playCard();
      onJoinRoom(code, name);
    }
  };

  return (
    <div
      ref={screenRef}
      className="sekouno-salon-world min-h-[100dvh] w-full flex flex-col justify-between px-4 sm:px-6 py-3 pt-safe pb-safe select-none relative overflow-x-clip"
    >
      {/* Top Bar (Minimal, Real Controls Only) */}
      <header data-jawoo-header="" className="relative z-20 w-full max-w-xl mx-auto flex items-center justify-between gap-2 py-1">
        {onBackToHub ? (
          <button
            type="button"
            onClick={() => {
              sounds.buttonClick();
              onBackToHub();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF6EE] hover:bg-[#EAE3D5] border-[1.5px] border-[#141414] text-xs font-extrabold uppercase tracking-wider text-[#141414] transition-colors cursor-pointer"
          >
            <ArrowLeft weight="bold" className="w-3.5 h-3.5" />
            <span>Portail</span>
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2">
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border-[1.5px] border-[#141414] font-sekouno-mono text-[10px] font-bold uppercase tracking-wider ${
              isConnected ? 'bg-[#FAF6EE] text-[#141414]' : 'bg-[#D92B1E] text-[#FAF6EE]'
            }`}
          >
            {isConnected ? (
              <>
                <WifiHigh weight="bold" className="w-3.5 h-3.5 text-[#169E42]" />
                <span>En ligne</span>
              </>
            ) : (
              <>
                <WifiSlash weight="bold" className="w-3.5 h-3.5" />
                <span>Hors ligne</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsMuted(sounds.toggleMute())}
            aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
            title={isMuted ? 'Activer le son' : 'Couper le son'}
            className="w-9 h-9 rounded-full bg-[#FAF6EE] hover:bg-[#EAE3D5] border-[1.5px] border-[#141414] flex items-center justify-center text-[#141414] transition-colors cursor-pointer"
          >
            {isMuted ? (
              <SpeakerSlash weight="bold" className="w-4 h-4 text-[#D92B1E]" />
            ) : (
              <SpeakerHigh weight="bold" className="w-4 h-4 text-[#141414]" />
            )}
          </button>
        </div>
      </header>

      {/* Main Centered Editorial Column (Maquette 01 Rhythm) */}
      <main className="relative z-10 w-full max-w-xl mx-auto my-auto py-4 flex flex-col items-center">
        {/* Hero Card Fan + Monumental SEKOUNO. Sticker Logo */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative w-full flex flex-col items-center justify-center pt-4 pb-2"
        >
          <div className="relative w-full h-[10.5rem] sm:h-[13.5rem] flex items-center justify-center">
            {HERO_CARDS.map((item) => (
              <div
                key={item.card.id}
                data-jawoo-pop=""
                className={`absolute transition-transform duration-300 pointer-events-none ${item.className}`}
              >
                <CardView card={item.card} size="md" className="sm:scale-[1.12]" />
              </div>
            ))}

            <h1
              data-jawoo-title=""
              className="relative z-10 text-center translate-y-2"
            >
              <SekounoLogo
                variant="light"
                size="hero"
                className="text-[clamp(3.3rem,13vw,5.6rem)]"
              />
            </h1>
          </div>

          {/* Subtitle Bar */}
          <div className="mt-2 flex flex-col items-center gap-1.5">
            <span className="w-9 h-[3px] rounded-full bg-[#0D64D8]" aria-hidden="true" />
            <p className="font-sekouno-display text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-[#141414]/80 text-center">
              — Le classique, encore plus vivant —
            </p>
          </div>
        </motion.div>

        {/* Action Form (Real Multiplayer Create / Join Controls) */}
        <motion.form
          data-jawoo-card=""
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          onSubmit={handleSubmit}
          className="w-full max-w-md mt-4 space-y-3"
        >
          {/* Mode Selector Buttons (Red = Create, Blue = Join, matching Maquette 01) */}
          {!isInviteMode ? (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  sounds.buttonClick();
                  setMode('create');
                  setLocalError(null);
                }}
                className={`py-3 px-3 rounded-[10px] font-sekouno-display font-black text-xs sm:text-[13px] uppercase tracking-wider flex items-center justify-center gap-2 transition-[transform,box-shadow,background-color] active:scale-[0.98] cursor-pointer ${
                  mode === 'create'
                    ? 'bg-[#D92B1E] text-[#FAF6EE] border-2 border-[#141414] shadow-[0_3px_0_0_#141414]'
                    : 'bg-[#D92B1E]/90 text-[#FAF6EE]/95 border-2 border-transparent opacity-80 hover:opacity-100'
                }`}
              >
                <UsersThree weight="fill" className="w-4 h-4 shrink-0" />
                <span>Créer un salon</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sounds.buttonClick();
                  setMode('join');
                  setLocalError(null);
                  window.setTimeout(() => codeInputRef.current?.focus(), 60);
                }}
                className={`py-3 px-3 rounded-[10px] font-sekouno-display font-black text-xs sm:text-[13px] uppercase tracking-wider flex items-center justify-center gap-2 transition-[transform,box-shadow,background-color] active:scale-[0.98] cursor-pointer ${
                  mode === 'join'
                    ? 'bg-[#0D64D8] text-[#FAF6EE] border-2 border-[#141414] shadow-[0_3px_0_0_#141414]'
                    : 'bg-[#0D64D8]/90 text-[#FAF6EE]/95 border-2 border-transparent opacity-80 hover:opacity-100'
                }`}
              >
                <MagnifyingGlass weight="bold" className="w-4 h-4 shrink-0" />
                <span>Rejoindre</span>
              </button>
            </div>
          ) : (
            <div className="p-3 rounded-[10px] bg-[#141414] text-[#FAF6EE] border-2 border-[#141414] flex items-center justify-between gap-3">
              <div>
                <span className="font-sekouno-mono text-[10px] font-bold uppercase tracking-widest text-[#F2C918] block">
                  Invitation reçue
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sounds.buttonClick();
                    setIsInviteMode(false);
                    setMode('create');
                    setRoomCode('');
                  }}
                  className="text-[11px] text-[#FAF6EE]/70 hover:text-[#FAF6EE] underline cursor-pointer"
                >
                  Changer de salon
                </button>
              </div>
              <span className="font-sekouno-mono text-2xl font-bold tracking-[0.2em] text-[#FAF6EE] bg-[#D92B1E] px-3 py-1 rounded-[6px]">
                {roomCode}
              </span>
            </div>
          )}

          {/* Error Alert */}
          {(error || localError) && (
            <div
              role="alert"
              className="p-3 rounded-[10px] bg-[#D92B1E]/10 border-[1.5px] border-[#D92B1E] text-xs font-semibold text-[#9B1C13] flex items-center gap-2"
            >
              <WarningCircle weight="fill" className="w-4 h-4 text-[#D92B1E] shrink-0" />
              <span>{error || localError}</span>
            </div>
          )}

          {/* Clean Outlined Inputs */}
          <div className={`grid gap-2.5 ${mode === 'join' && !isInviteMode ? 'grid-cols-1 sm:grid-cols-5' : 'grid-cols-1'}`}>
            <div className={mode === 'join' && !isInviteMode ? 'sm:col-span-3' : ''}>
              <label htmlFor="sekouno-player-name" className="sr-only">
                Pseudonyme
              </label>
              <input
                ref={nameInputRef}
                id="sekouno-player-name"
                type="text"
                autoComplete="nickname"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Votre pseudo (ex : Sekou, Lina...)"
                maxLength={20}
                required
                className="w-full px-4 py-3 bg-[#FAF6EE] border-[1.5px] border-[#141414] rounded-[10px] text-[#141414] placeholder:text-[#5C574E]/65 text-sm font-bold outline-none focus:ring-2 focus:ring-[#0D64D8] transition-shadow"
              />
            </div>

            {mode === 'join' && !isInviteMode && (
              <div className="sm:col-span-2">
                <label htmlFor="sekouno-room-code" className="sr-only">
                  Code du salon (4 caractères)
                </label>
                <input
                  ref={codeInputRef}
                  id="sekouno-room-code"
                  type="text"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  value={roomCode}
                  onChange={(e) =>
                    setRoomCode(e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase())
                  }
                  placeholder="CODE"
                  maxLength={4}
                  required
                  className="w-full px-3 py-3 bg-[#FAF6EE] border-[1.5px] border-[#141414] rounded-[10px] text-[#0D64D8] font-sekouno-mono font-bold text-base uppercase tracking-[0.22em] text-center placeholder:text-[#5C574E]/55 placeholder:text-xs placeholder:tracking-widest outline-none focus:ring-2 focus:ring-[#0D64D8] transition-shadow"
                />
              </div>
            )}
          </div>

          {/* Primary Obsidian Pill CTA ("▶ JOUER", matching Maquette 01) */}
          <button
            type="submit"
            disabled={isLoading || !isConnected}
            className="w-full py-3.5 px-6 rounded-full bg-[#141414] hover:bg-[#222222] text-[#FAF6EE] font-sekouno-display font-black text-base sm:text-lg uppercase tracking-[0.08em] sekouno-btn-shadow active:translate-y-0.5 transition-[transform,background-color] flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <span>Préparation...</span>
            ) : !isConnected ? (
              <span>Connexion...</span>
            ) : (
              <>
                <Play weight="fill" className="w-5 h-5" />
                <span>
                  {isInviteMode
                    ? `Rejoindre #${roomCode}`
                    : mode === 'create'
                    ? 'Jouer'
                    : 'Rejoindre le salon'}
                </span>
              </>
            )}
          </button>
        </motion.form>

        {/* 3 Real Rules Cards (exact visual rhythm of Maquette 01) */}
        <motion.section
          data-jawoo-card=""
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3 mt-7"
          aria-label="Règles de la table Sekouno"
        >
          <div className="relative pt-4">
            <div className="flex justify-center -mb-3 relative z-10">
              <span className="w-8 h-8 rounded-full bg-[#F5F1E8] flex items-center justify-center">
                <Lightning weight="fill" className="w-6 h-6 text-[#0D64D8]" />
              </span>
            </div>
            <div className="h-full px-3 pt-5 pb-3.5 rounded-[10px] border-[1.5px] border-[#141414] bg-[#F5F1E8] text-center">
              <h2 className="font-sekouno-display font-black text-xs uppercase tracking-wider text-[#0D64D8]">
                Cumul +2 / +4
              </h2>
              <p className="mt-1 text-[11px] font-medium text-[#141414]/80 leading-snug">
                Surenchère possible sur un +2. Aucun contre sur un +4.
              </p>
            </div>
          </div>

          <div className="relative pt-4">
            <div className="flex justify-center -mb-3 relative z-10">
              <span className="w-8 h-8 rounded-full bg-[#F5F1E8] flex items-center justify-center">
                <Prohibit weight="bold" className="w-6 h-6 text-[#D92B1E]" />
              </span>
            </div>
            <div className="h-full px-3 pt-5 pb-3.5 rounded-[10px] border-[1.5px] border-[#141414] bg-[#F5F1E8] text-center">
              <h2 className="font-sekouno-display font-black text-xs uppercase tracking-wider text-[#D92B1E]">
                Fin en couleur
              </h2>
              <p className="mt-1 text-[11px] font-medium text-[#141414]/80 leading-snug">
                Interdit de finir sur un Joker ou un +4.
              </p>
            </div>
          </div>

          <div className="relative pt-4">
            <div className="flex justify-center -mb-3 relative z-10">
              <span className="w-8 h-8 rounded-full bg-[#F5F1E8] flex items-center justify-center">
                <EyeSlash weight="fill" className="w-6 h-6 text-[#0D64D8]" />
              </span>
            </div>
            <div className="h-full px-3 pt-5 pb-3.5 rounded-[10px] border-[1.5px] border-[#141414] bg-[#F5F1E8] text-center">
              <h2 className="font-sekouno-display font-black text-xs uppercase tracking-wider text-[#0D64D8]">
                Pioche secrète
              </h2>
              <p className="mt-1 text-[11px] font-medium text-[#141414]/80 leading-snug">
                Posez ou gardez la carte piochée sans la révéler.
              </p>
            </div>
          </div>
        </motion.section>
      </main>

      {/* Bottom Editorial Signature (Maquette 01 diamond rule) */}
      <footer className="relative z-10 w-full max-w-md mx-auto pt-4 pb-1 flex items-center justify-center gap-3 text-[#141414]">
        <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent to-[#D92B1E]" aria-hidden="true" />
        <span className="w-2 h-2 rotate-45 bg-[#D92B1E] shrink-0" aria-hidden="true" />
        <span className="font-sekouno-display text-[11px] font-black uppercase tracking-[0.26em]">
          SEKOUNO
        </span>
        <span className="w-2 h-2 rotate-45 bg-[#0D64D8] shrink-0" aria-hidden="true" />
        <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent to-[#0D64D8]" aria-hidden="true" />
      </footer>
    </div>
  );
};
