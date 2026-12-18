import React, { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';
import { GameStatePublic } from '../../../shared/types.js';
import {
  CrownSimple,
  Copy,
  Check,
  UsersThree,
  SignOut,
  XCircle,
  QrCode,
  Infinity as InfinityIcon,
  UserCircle,
  X,
} from '@phosphor-icons/react';
import { CardView } from '../components/CardView.js';
import { SekounoLogo } from '../components/SekounoLogo.js';
import { getPlayerAvatarBg } from '../components/OpponentRing.js';
import { sounds } from '../utils/sound.js';
import { useScreenEnterChoreography } from '../animations/jawooEngine.js';

interface LobbyScreenProps {
  publicState: GameStatePublic;
  myPlayerId: string;
  onStartGame: () => void;
  onLeaveRoom: () => void;
  onCloseRoom?: () => void;
  isLoading: boolean;
  error?: string | null;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  publicState,
  myPlayerId,
  onStartGame,
  onLeaveRoom,
  onCloseRoom,
  isLoading,
  error,
}) => {
  const reduceMotion = useReducedMotion();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const screenRef = useRef<HTMLDivElement>(null);

  useScreenEnterChoreography(screenRef, [publicState.roomCode]);

  const isHost = publicState.hostId === myPlayerId;
  const connectedPlayers = publicState.players.filter((p) => p.isConnected);
  const canStart = isHost && connectedPlayers.length >= 2 && connectedPlayers.length <= 15;

  const joinUrl = `${window.location.origin}/?game=sekouno&room=${publicState.roomCode}`;

  const prevPlayerCountRef = useRef(publicState.players.length);
  useEffect(() => {
    if (publicState.players.length > prevPlayerCountRef.current) {
      sounds.buttonClick();
    }
    prevPlayerCountRef.current = publicState.players.length;
  }, [publicState.players.length]);

  useEffect(() => {
    fetch(`/api/qrcode?text=${encodeURIComponent(joinUrl)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.dataUrl) setQrCodeUrl(data.dataUrl);
      })
      .catch(() => {});
  }, [joinUrl]);

  const handleCopyCode = () => {
    sounds.buttonClick();
    navigator.clipboard.writeText(publicState.roomCode);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = () => {
    sounds.buttonClick();
    if (navigator.share) {
      navigator
        .share({
          title: 'Rejoins ma table Sekouno !',
          text: `Rejoins ma partie Sekouno avec le code ${publicState.roomCode} !`,
          url: joinUrl,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(joinUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div
      ref={screenRef}
      className="sekouno-salon-world min-h-[100dvh] w-full flex flex-col justify-between px-4 sm:px-6 py-3 pt-safe pb-safe select-none"
    >
      <div className="w-full max-w-lg mx-auto flex-1 flex flex-col justify-between">
        {/* Top Minimal Action Bar */}
        <header data-jawoo-header="" className="flex items-center justify-between py-1">
          {isHost ? (
            <button
              type="button"
              onClick={onCloseRoom || onLeaveRoom}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF6EE] hover:bg-[#D92B1E] hover:text-[#FAF6EE] border-[1.5px] border-[#141414] font-sekouno-mono text-[11px] font-bold uppercase text-[#141414] transition-colors cursor-pointer"
            >
              <XCircle weight="bold" className="w-3.5 h-3.5" />
              <span>Fermer</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onLeaveRoom}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF6EE] hover:bg-[#141414] hover:text-[#FAF6EE] border-[1.5px] border-[#141414] font-sekouno-mono text-[11px] font-bold uppercase text-[#141414] transition-colors cursor-pointer"
            >
              <SignOut weight="bold" className="w-3.5 h-3.5" />
              <span>Quitter</span>
            </button>
          )}

          <span className="font-sekouno-mono text-[11px] font-bold uppercase tracking-wider text-[#5C574E]">
            {connectedPlayers.length} / 15 en ligne
          </span>
        </header>

        {/* Main Centered Lobby Content (Maquette 03) */}
        <main className="my-auto py-4 flex flex-col items-center w-full">
          {/* Brand Logo + Heading + Pill Room Code */}
          <div className="text-center mb-5 flex flex-col items-center">
            <SekounoLogo variant="light" size="md" />

            <h1
              data-jawoo-title=""
              className="mt-2 font-sekouno-display font-black italic uppercase text-[clamp(2.2rem,8vw,3.1rem)] leading-none tracking-[-0.02em] text-[#141414]"
            >
              SALON PRIVÉ
            </h1>

            <button
              type="button"
              onClick={handleCopyCode}
              title="Cliquer pour copier le code"
              className="mt-3.5 inline-flex items-center gap-2.5 px-5 py-1.5 rounded-full border-[1.5px] border-[#141414] bg-[#FAF6EE] hover:bg-[#EAE3D5] transition-colors cursor-pointer"
            >
              <span className="font-sekouno-mono text-lg sm:text-xl font-bold tracking-[0.28em] text-[#141414] pl-1">
                {publicState.roomCode}
              </span>
              {copiedCode ? (
                <Check weight="bold" className="w-4 h-4 text-[#169E42]" />
              ) : (
                <Copy weight="bold" className="w-4 h-4 text-[#5C574E]" />
              )}
            </button>
            {copiedCode && (
              <span className="mt-1 font-sekouno-mono text-[10px] font-bold uppercase text-[#169E42]">
                Code copié !
              </span>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="w-full mb-3 p-3 rounded-[10px] bg-[#D92B1E]/10 border-[1.5px] border-[#D92B1E] text-xs font-semibold text-[#9B1C13] text-center"
            >
              {error}
            </div>
          )}

          {/* 2-Column Matte Obsidian Player Cards Grid (Maquette 03) */}
          <motion.section
            data-jawoo-card=""
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full grid grid-cols-2 gap-2.5 max-h-[38vh] overflow-y-auto no-scrollbar pb-1"
            aria-label="Joueurs dans le salon"
          >
            {publicState.players.map((p, idx) => {
              const avatarBg = getPlayerAvatarBg(idx);
              return (
                <div
                  key={p.id}
                  className={`rounded-[10px] bg-[#141414] text-[#FAF6EE] p-3 flex flex-col justify-between min-h-[5.75rem] border-2 ${
                    p.id === myPlayerId ? 'border-[#D92B1E]' : 'border-[#141414]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full ${avatarBg} flex items-center justify-center shrink-0 relative`}
                      >
                        <UserCircle weight="fill" className="w-6 h-6 sm:w-7 sm:h-7 opacity-90" />
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#141414] ${
                            p.isConnected ? 'bg-[#169E42]' : 'bg-zinc-500'
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-sekouno-display font-bold text-sm sm:text-[15px] leading-tight truncate text-[#FAF6EE]">
                          {p.name}
                        </div>
                        {p.id === myPlayerId && (
                          <span className="font-sekouno-mono text-[9px] font-bold uppercase tracking-wider text-[#F2C918]">
                            TOI
                          </span>
                        )}
                      </div>
                    </div>

                    <span
                      className={`w-2 h-2 rounded-full shrink-0 mt-1 ${
                        p.isConnected ? 'bg-[#FAF6EE]' : 'bg-zinc-600'
                      }`}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-white/10">
                    <span className="font-sekouno-mono text-[10px] text-[#FAF6EE]/65">
                      SIÈGE #{String(idx + 1).padStart(2, '0')}
                    </span>

                    {p.isHost ? (
                      <span className="inline-flex items-center gap-1 font-sekouno-mono text-[10px] font-bold uppercase text-[#F2C918]">
                        <CrownSimple weight="fill" className="w-3 h-3" />
                        <span>Hôte</span>
                      </span>
                    ) : (
                      <span
                        className={`font-sekouno-mono text-[10px] font-bold uppercase ${
                          p.isConnected ? 'text-[#FAF6EE]/90' : 'text-zinc-500'
                        }`}
                      >
                        • {p.isConnected ? 'En ligne' : 'Absent'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </motion.section>

          {/* Horizontally Divided Cream Rules Summary Box (Maquette 03) */}
          <div
            data-jawoo-card=""
            className="w-full mt-4 rounded-[12px] border-[1.5px] border-[#141414] bg-[#F5F1E8] grid grid-cols-12 items-stretch overflow-hidden"
          >
            <div className="col-span-5 px-3 py-3.5 flex items-center justify-center gap-2 border-r-[1.5px] border-[#141414]">
              <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                <div className="absolute -rotate-[14deg] -translate-x-2">
                  <CardView showBack size="xs" />
                </div>
                <div className="relative rotate-[8deg] translate-x-2">
                  <CardView card={{ id: 'lb_w4', color: 'black', value: 'wild4' }} size="xs" />
                </div>
              </div>
              <InfinityIcon weight="bold" className="w-7 h-7 text-[#0D64D8] shrink-0" />
            </div>

            <div className="col-span-7 px-4 py-3 flex flex-col justify-center space-y-0.5 text-xs sm:text-[13px] font-bold text-[#141414]">
              <span>7 cartes par joueur</span>
              <span>2 à 15 joueurs</span>
              <span className="text-[#5C574E] font-semibold">Cumul +2/+4 · Fin en couleur</span>
            </div>
          </div>

          {/* Stacked Action Buttons (Red primary + Outlined Invite + QR Code toggle) */}
          <div className="w-full mt-4 space-y-2.5">
            {isHost ? (
              <button
                type="button"
                onClick={() => {
                  sounds.playCard();
                  onStartGame();
                }}
                disabled={!canStart || isLoading}
                className={`w-full py-3.5 px-6 rounded-[10px] font-sekouno-display font-black text-sm sm:text-base uppercase tracking-[0.06em] transition-[transform,background-color] active:scale-[0.98] ${
                  canStart
                    ? 'bg-[#D92B1E] hover:bg-[#BF2419] text-[#FAF6EE] shadow-[0_3px_0_0_#141414] cursor-pointer'
                    : 'bg-[#141414]/15 text-[#141414]/45 border-[1.5px] border-[#141414]/20 cursor-not-allowed'
                }`}
              >
                {isLoading
                  ? 'Distribution en cours...'
                  : canStart
                  ? `Lancer la partie (${connectedPlayers.length})`
                  : 'En attente d’un 2e joueur...'}
              </button>
            ) : (
              <div className="w-full py-3.5 px-4 rounded-[10px] bg-[#141414] text-[#FAF6EE] text-center font-sekouno-mono text-xs font-bold uppercase tracking-wider">
                En attente du lancement par l’hôte...
              </div>
            )}

            <div className="flex items-stretch gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex-1 py-3 px-4 rounded-[10px] bg-[#FAF6EE] hover:bg-[#EAE3D5] border-[1.5px] border-[#141414] text-[#141414] font-sekouno-display font-black text-xs sm:text-[13px] uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check weight="bold" className="w-4 h-4 text-[#169E42]" />
                    <span>Lien copié !</span>
                  </>
                ) : (
                  <>
                    <UsersThree weight="fill" className="w-4 h-4 text-[#0D64D8]" />
                    <span>Inviter des amis</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  sounds.buttonClick();
                  setShowQrModal(true);
                }}
                aria-label="Afficher le QR Code"
                title="Afficher le QR Code"
                className="px-4 rounded-[10px] bg-[#FAF6EE] hover:bg-[#EAE3D5] border-[1.5px] border-[#141414] text-[#141414] flex items-center justify-center transition-colors cursor-pointer"
              >
                <QrCode weight="bold" className="w-5 h-5 text-[#141414]" />
              </button>
            </div>
          </div>
        </main>

        <div className="h-2" />
      </div>

      {/* QR Code Modal (preserves full QR code feature cleanly) */}
      <AnimatePresence>
        {showQrModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowQrModal(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={reduceMotion ? false : { scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs rounded-[14px] bg-[#F5F1E8] border-2 border-[#141414] p-5 text-center shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-sekouno-display font-black text-sm uppercase tracking-wider text-[#141414]">
                  QR Code du salon
                </span>
                <button
                  type="button"
                  onClick={() => setShowQrModal(false)}
                  aria-label="Fermer"
                  className="p-1.5 rounded-full hover:bg-[#EAE3D5] text-[#141414] cursor-pointer"
                >
                  <X weight="bold" className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 bg-white rounded-[10px] border-[1.5px] border-[#141414] inline-block">
                {qrCodeUrl ? (
                  <img
                    src={qrCodeUrl}
                    alt={`QR Code du salon ${publicState.roomCode}`}
                    className="w-44 h-44 object-contain"
                  />
                ) : (
                  <div className="w-44 h-44 bg-[#EAE3D5] rounded-[6px] flex items-center justify-center font-sekouno-mono text-xs text-[#5C574E]">
                    Chargement...
                  </div>
                )}
              </div>

              <div className="mt-3 font-sekouno-mono text-xl font-bold tracking-[0.26em] text-[#141414]">
                {publicState.roomCode}
              </div>
              <p className="mt-1 text-xs text-[#5C574E]">
                Scannez pour rejoindre directement la partie.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
