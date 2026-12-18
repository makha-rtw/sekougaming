import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Card, ClientGameState, PlayableColor, PlayerPublic } from '../../../shared/types.js';
import { CardView, SuitPip } from '../components/CardView.js';
import { OpponentRing } from '../components/OpponentRing.js';
import { PenaltyBanner } from '../components/PenaltyBanner.js';
import { ColorPickerModal } from '../components/ColorPickerModal.js';
import { HostPenaltyModal } from '../components/HostPenaltyModal.js';
import {
  ArrowsClockwise,
  ArrowsCounterClockwise,
  ArrowRight,
  FastForward,
  WarningCircle,
  SignOut,
  XCircle,
  SpeakerHigh,
  SpeakerSlash,
  ArrowsDownUp,
  Lightbulb,
  User,
  Cards,
} from '@phosphor-icons/react';
import { sounds } from '../utils/sound.js';
import { useScreenEnterChoreography } from '../animations/jawooEngine.js';

interface FlyingCardAnim {
  id: string;
  type: 'draw' | 'play';
  card?: Card;
}

interface TableCallout {
  id: string;
  title: string;
  subtitle?: string;
  accent: string;
}

interface DiscardHistoryItem {
  card: Card;
  angle: number;
  offsetX: number;
  offsetY: number;
}

interface GameScreenProps {
  clientState: ClientGameState;
  onPlayCard: (cardId: string, chosenColor?: PlayableColor) => void;
  onDrawCard: () => void;
  onPassTurn?: () => void;
  onCallUno?: () => void;
  onCatchUno: (targetPlayerId: string) => void;
  onHostGivePenalty?: (targetPlayerId: string, count: number) => void;
  onLeaveRoom: () => void;
  onCloseRoom?: () => void;
  error?: string | null;
}

const SUIT_STATUS: Record<
  PlayableColor,
  { hex: string; label: string; dotClass: string; badgeClass: string }
> = {
  red: {
    hex: '#D92B1E',
    label: 'Rouge',
    dotClass: 'bg-[#D92B1E]',
    badgeClass: 'bg-[#D92B1E] text-[#FAF6EE] border-[#FAF6EE]/30',
  },
  blue: {
    hex: '#0D64D8',
    label: 'Bleu',
    dotClass: 'bg-[#0D64D8]',
    badgeClass: 'bg-[#0D64D8] text-[#FAF6EE] border-[#FAF6EE]/30',
  },
  green: {
    hex: '#169E42',
    label: 'Vert',
    dotClass: 'bg-[#169E42]',
    badgeClass: 'bg-[#169E42] text-[#FAF6EE] border-[#FAF6EE]/30',
  },
  yellow: {
    hex: '#F2C918',
    label: 'Jaune',
    dotClass: 'bg-[#F2C918]',
    badgeClass: 'bg-[#F2C918] text-[#141414] border-[#141414]/30',
  },
};

export const GameScreen: React.FC<GameScreenProps> = ({
  clientState,
  onPlayCard,
  onDrawCard,
  onPassTurn,
  onCallUno,
  onCatchUno,
  onHostGivePenalty,
  onLeaveRoom,
  onCloseRoom,
  error,
}) => {
  const reduceMotion = useReducedMotion();
  const { public: pub, myHand, myPlayerId, isMyTurn } = clientState;

  const [pendingCard, setPendingCard] = useState<Card | null>(null);
  const [selectedPenaltyTarget, setSelectedPenaltyTarget] = useState<PlayerPublic | null>(null);
  const [isMuted, setIsMuted] = useState(sounds.isSoundMuted());
  const [sortMode, setSortMode] = useState<'none' | 'color' | 'value'>('none');
  const screenRef = useRef<HTMLDivElement>(null);

  useScreenEnterChoreography(screenRef, [pub.roomCode]);

  const [flyingCards, setFlyingCards] = useState<FlyingCardAnim[]>([]);
  const [discardHistory, setDiscardHistory] = useState<DiscardHistoryItem[]>(() =>
    pub.topDiscard ? [{ card: pub.topDiscard, angle: 4, offsetX: 0, offsetY: 0 }] : []
  );
  const [callout, setCallout] = useState<TableCallout | null>(null);

  const opponents = pub.players.filter((p) => p.id !== myPlayerId);
  const mePublic = pub.players.find((p) => p.id === myPlayerId);
  const currentTurnPlayer = pub.players.find((p) => p.id === pub.currentTurnPlayerId);
  const isHost = pub.hostId === myPlayerId;

  const triggerCallout = (title: string, subtitle?: string, accent = '#F2C918') => {
    const id = `c_${Date.now()}_${Math.random()}`;
    setCallout({ id, title, subtitle, accent });
    window.setTimeout(() => {
      setCallout((prev) => (prev?.id === id ? null : prev));
    }, 1450);
  };

  const prevTopDiscardIdRef = useRef<string | null>(pub.topDiscard?.id || null);
  const playedLocallyCardIdRef = useRef<string | null>(null);

  useEffect(() => {
    const top = pub.topDiscard;
    if (!top) return;

    if (top.id !== prevTopDiscardIdRef.current) {
      prevTopDiscardIdRef.current = top.id;

      const angle = ((top.id.charCodeAt(0) + top.id.charCodeAt(top.id.length - 1)) % 18) - 9;
      const offsetX = ((top.id.charCodeAt(1) || 3) % 7) - 3;
      const offsetY = ((top.id.charCodeAt(2) || 5) % 5) - 2;

      setDiscardHistory((prev) => {
        const filtered = prev.filter((item) => item.card.id !== top.id);
        return [...filtered.slice(-4), { card: top, angle, offsetX, offsetY }];
      });

      if (playedLocallyCardIdRef.current !== top.id) {
        sounds.playCard(top);
      }
      playedLocallyCardIdRef.current = null;

      if (top.value === 'skip') {
        triggerCallout('PASSE-TOUR', pub.lastActionMessage || undefined, '#D92B1E');
      } else if (top.value === 'reverse') {
        triggerCallout(
          'SENS INVERSÉ',
          pub.direction === 1 ? 'Sens horaire' : 'Sens anti-horaire',
          '#0D64D8'
        );
      } else if (top.value === 'draw2') {
        triggerCallout(
          '+2 CARTES',
          pub.penaltyStack ? `Cumul : +${pub.penaltyStack.totalCards}` : undefined,
          '#F2C918'
        );
      } else if (top.value === 'wild4') {
        triggerCallout(
          '+4 JOKER',
          pub.penaltyStack ? `Cumul : +${pub.penaltyStack.totalCards}` : undefined,
          '#D92B1E'
        );
      } else if (top.value === 'wild') {
        const suitName = pub.currentColor ? SUIT_STATUS[pub.currentColor].label : '';
        triggerCallout(
          'COULEUR IMPOSÉE',
          suitName ? `Nouvelle couleur : ${suitName}` : undefined,
          pub.currentColor ? SUIT_STATUS[pub.currentColor].hex : '#F2C918'
        );
      }
    }
  }, [pub.topDiscard, pub.currentColor, pub.direction, pub.penaltyStack, pub.lastActionMessage]);

  const prevUnoTimestampRef = useRef<number>(pub.unoNotice?.timestamp || 0);
  useEffect(() => {
    if (pub.unoNotice && pub.unoNotice.timestamp !== prevUnoTimestampRef.current) {
      prevUnoTimestampRef.current = pub.unoNotice.timestamp;
      sounds.uno();
      triggerCallout('SEKO !', `${pub.unoNotice.playerName} n'a plus qu'une carte.`, '#F2C918');
    }
  }, [pub.unoNotice]);

  const prevHandLengthRef = useRef(myHand.length);
  const initialMountRef = useRef(true);

  useEffect(() => {
    if (initialMountRef.current) {
      initialMountRef.current = false;
      prevHandLengthRef.current = myHand.length;
      return;
    }

    const currentLen = myHand.length;
    const prevLen = prevHandLengthRef.current;

    if (currentLen > prevLen) {
      const drawnCount = currentLen - prevLen;
      if (drawnCount >= 2) {
        sounds.penalty();
      }
      for (let i = 0; i < drawnCount; i++) {
        window.setTimeout(() => {
          sounds.drawCard(i);
          if (!reduceMotion) {
            const animId = `draw_${Date.now()}_${i}`;
            setFlyingCards((prev) => [...prev, { id: animId, type: 'draw' }]);
            window.setTimeout(() => {
              setFlyingCards((prev) => prev.filter((f) => f.id !== animId));
            }, 430);
          }
        }, i * 145);
      }
    }

    prevHandLengthRef.current = currentLen;
  }, [myHand.length, reduceMotion]);

  const prevIsMyTurn = useRef(isMyTurn);
  useEffect(() => {
    if (isMyTurn && !prevIsMyTurn.current) {
      sounds.myTurn();
    }
    prevIsMyTurn.current = isMyTurn;
  }, [isMyTurn]);

  const isCardPlayable = (card: Card): boolean => {
    if (!isMyTurn) return false;

    if (myHand.length === 1 && card.color === 'black') {
      return false;
    }

    if (pub.penaltyStack) {
      if (pub.penaltyStack.cardType === 'draw2') {
        return card.value === 'draw2' || card.value === 'wild4';
      }
      if (pub.penaltyStack.cardType === 'wild4') {
        return false;
      }
    }

    if (card.color === 'black') return true;
    if (pub.currentColor && card.color === pub.currentColor) return true;
    if (pub.topDiscard && card.value === pub.topDiscard.value) return true;

    return false;
  };

  const playableCardsCount = myHand.filter(isCardPlayable).length;
  const hasNoPlayableCards = isMyTurn && playableCardsCount === 0;

  const displayedHand = useMemo(() => {
    if (sortMode === 'none') return myHand;
    const colorOrder: Record<string, number> = { red: 1, blue: 2, green: 3, yellow: 4, black: 5 };
    return [...myHand].sort((a, b) => {
      if (sortMode === 'color') {
        const cDiff = (colorOrder[a.color] || 9) - (colorOrder[b.color] || 9);
        if (cDiff !== 0) return cDiff;
        return a.value.localeCompare(b.value);
      }
      const vDiff = a.value.localeCompare(b.value);
      if (vDiff !== 0) return vDiff;
      return (colorOrder[a.color] || 9) - (colorOrder[b.color] || 9);
    });
  }, [myHand, sortMode]);

  useEffect(() => {
    if (isMyTurn && pub.penaltyStack && pub.penaltyStack.targetPlayerId === myPlayerId) {
      const canCounter = myHand.some(isCardPlayable);
      if (!canCounter) {
        const timer = window.setTimeout(() => {
          onDrawCard();
        }, 900);
        return () => window.clearTimeout(timer);
      }
    }
  }, [isMyTurn, pub.penaltyStack, myPlayerId, myHand]);

  const handleCardClick = (card: Card) => {
    if (!isMyTurn || !isCardPlayable(card)) return;

    if (card.color === 'black') {
      sounds.buttonClick();
      setPendingCard(card);
    } else {
      triggerPlayCard(card);
    }
  };

  const triggerPlayCard = (card: Card, chosenColor?: PlayableColor) => {
    playedLocallyCardIdRef.current = card.id;
    sounds.playCard(card);

    if (!reduceMotion) {
      const animId = `play_${Date.now()}`;
      setFlyingCards((prev) => [...prev, { id: animId, type: 'play', card }]);
      window.setTimeout(() => {
        setFlyingCards((prev) => prev.filter((f) => f.id !== animId));
      }, 360);
    }

    onPlayCard(card.id, chosenColor);
  };

  const handleColorSelected = (color: PlayableColor) => {
    if (pendingCard) {
      triggerPlayCard(pendingCard, color);
      setPendingCard(null);
    }
  };

  const handleManualDraw = () => {
    if (!isMyTurn) return;
    onDrawCard();
  };

  const handleManualUno = () => {
    if (!onCallUno) return;
    sounds.uno();
    onCallUno();
  };

  const toggleSound = () => {
    setIsMuted(sounds.toggleMute());
  };

  const cycleSortMode = () => {
    sounds.buttonClick();
    setSortMode((prev) => (prev === 'none' ? 'color' : prev === 'color' ? 'value' : 'none'));
  };

  const activeSuit = pub.currentColor ? SUIT_STATUS[pub.currentColor] : null;
  const showUnoButton =
    Boolean(onCallUno) &&
    (clientState.canCallUno || (myHand.length <= 2 && myHand.length >= 1 && !mePublic?.hasCalledUno));

  const tipMessage = isMyTurn
    ? clientState.canPassTurn
      ? 'CARTE PIOCHÉE JOUABLE'
      : hasNoPlayableCards
      ? 'PIOCHEZ UNE CARTE'
      : `${playableCardsCount} COUP${playableCardsCount > 1 ? 'S' : ''} POSSIBLE${playableCardsCount > 1 ? 'S' : ''}`
    : pub.lastActionMessage || 'EN ATTENTE DE VOTRE TOUR';

  return (
    <div
      ref={screenRef}
      className="sekouno-table-world h-[100dvh] max-h-[100dvh] overflow-hidden flex flex-col justify-between pt-safe pl-safe pr-safe select-none relative"
    >
      {/* Subtle curved table horizon echoing Maquette 02 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-[-20%] top-[6.5rem] h-[70vh] rounded-[50%] border-t border-white/[0.06] bg-gradient-to-b from-white/[0.025] to-transparent"
      />

      {/* 1. TOP HEADER BAR (Maquette 02) */}
      <header data-jawoo-header="" className="relative z-20 flex-shrink-0 px-3 pt-2 pb-1">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          {/* Left compact icon buttons */}
          <div className="flex items-center gap-1.5">
            {isHost ? (
              <button
                type="button"
                onClick={onCloseRoom || onLeaveRoom}
                className="w-9 h-9 rounded-[10px] bg-[#1F1F1F] hover:bg-[#D92B1E] border border-white/15 flex items-center justify-center text-[#FAF6EE] transition-colors cursor-pointer"
                title="Fermer la table"
                aria-label="Fermer la table"
              >
                <XCircle weight="bold" className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onLeaveRoom}
                className="w-9 h-9 rounded-[10px] bg-[#1F1F1F] hover:bg-[#2E2E2E] border border-white/15 flex items-center justify-center text-[#FAF6EE] transition-colors cursor-pointer"
                title="Quitter la table"
                aria-label="Quitter la table"
              >
                <SignOut weight="bold" className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={toggleSound}
              aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
              title={isMuted ? 'Activer le son' : 'Couper le son'}
              className="w-9 h-9 rounded-[10px] bg-[#1F1F1F] hover:bg-[#2E2E2E] border border-white/15 flex items-center justify-center text-[#FAF6EE] transition-colors cursor-pointer"
            >
              {isMuted ? (
                <SpeakerSlash weight="bold" className="w-4 h-4 text-[#D92B1E]" />
              ) : (
                <SpeakerHigh weight="bold" className="w-4 h-4 text-[#FAF6EE]" />
              )}
            </button>
          </div>

          {/* Center Bold Turn Announcement (No fake timer!) */}
          <div className="text-center min-w-0">
            <div className="font-sekouno-display font-black text-base sm:text-xl uppercase tracking-[0.04em] text-[#FAF6EE] leading-none truncate">
              {isMyTurn ? 'À TON TOUR' : `TOUR DE ${currentTurnPlayer?.name || '...'}`}
            </div>
            <div className="mt-1 font-sekouno-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#FAF6EE]/55">
              SALON #{pub.roomCode}
            </div>
          </div>

          {/* Right Status Pill (Maquette 02 "EN LIGNE") */}
          <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#1E1E1E] border border-white/15 shrink-0">
            <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
              <span className="w-[3px] h-1.5 bg-[#84CC16] rounded-full" />
              <span className="w-[3px] h-2 bg-[#84CC16] rounded-full" />
              <span className="w-[3px] h-2.5 bg-[#84CC16] rounded-full" />
              <span className="w-[3px] h-3 bg-[#84CC16] rounded-full" />
            </span>
            <span className="font-sekouno-mono text-[10px] font-bold uppercase tracking-wider text-[#FAF6EE] hidden xs:inline">
              En ligne
            </span>
          </div>
        </div>

        {/* Opponents Row */}
        <div className="mt-2 sm:mt-3">
          <OpponentRing
            opponents={opponents}
            currentTurnPlayerId={pub.currentTurnPlayerId}
            isHost={isHost}
            onSelectPlayerForPenalty={(player) => setSelectedPenaltyTarget(player)}
            onCatchUno={onCatchUno}
          />
        </div>
      </header>

      {/* 2. CENTER TABLE PILES + ACTION BAR (Maquette 02) */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-3 min-h-0">
        <AnimatePresence>
          {error && (
            <motion.div
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="alert"
              className="absolute top-0 z-40 max-w-sm w-full px-3.5 py-2 bg-[#2A1212] border-2 border-[#D92B1E] rounded-[10px] text-xs font-semibold text-[#FAF6EE] flex items-center gap-2 shadow-xl"
            >
              <WarningCircle weight="fill" className="w-4 h-4 text-[#D92B1E] shrink-0" />
              <span className="leading-snug">{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {pub.penaltyStack && (
          <div className="w-full px-1 z-30 mb-3">
            <PenaltyBanner
              penaltyStack={pub.penaltyStack}
              players={pub.players}
              currentTurnPlayerId={pub.currentTurnPlayerId}
              myPlayerId={myPlayerId}
              onDrawPenalty={handleManualDraw}
            />
          </div>
        )}

        {/* Center Piles Row */}
        <div className="relative flex items-center justify-center gap-5 sm:gap-9">
          {/* DRAW PILE (Pioche épaisse façon Maquette 02) */}
          <div className="relative -rotate-[4deg]" id="draw-pile-anchor">
            {/* Tranches de cartes empilées */}
            <div className="pointer-events-none absolute top-[9px] left-[3px] w-full h-full rounded-[11px] bg-[#9E9789] border border-black/40" />
            <div className="pointer-events-none absolute top-[6px] left-[2px] w-full h-full rounded-[11px] bg-[#C9C1B2] border border-black/30" />
            <div className="pointer-events-none absolute top-[3px] left-[1px] w-full h-full rounded-[11px] bg-[#E5DEC9] border border-black/20" />

            <CardView
              showBack
              size="md"
              onClick={isMyTurn && !clientState.canPassTurn ? handleManualDraw : undefined}
              className={`relative sm:scale-[1.12] ${
                isMyTurn && !clientState.canPassTurn
                  ? 'cursor-pointer hover:-translate-y-2 active:scale-95'
                  : 'brightness-95'
              } ${hasNoPlayableCards ? 'ring-[3px] ring-[#F2C918]' : ''}`}
            />
          </div>

          {/* DISCARD PILE (Défausse épaisse façon Maquette 02) */}
          <div className="relative rotate-[4deg]" id="discard-pile-anchor">
            <div className="pointer-events-none absolute top-[8px] right-[2px] w-full h-full rounded-[11px] bg-[#A39C8E] border border-black/35" />
            <div className="pointer-events-none absolute top-[4px] right-[1px] w-full h-full rounded-[11px] bg-[#DDD5C4] border border-black/25" />

            <div className="relative w-[4.7rem] h-[7rem] sm:w-[5.5rem] sm:h-[8.2rem] md:w-[6rem] md:h-[8.9rem] sm:scale-[1.12] flex items-center justify-center">
              {discardHistory.length > 0 ? (
                discardHistory.map((item, idx) => {
                  const isTop = idx === discardHistory.length - 1;
                  return (
                    <motion.div
                      key={`${item.card.id}_${idx}`}
                      initial={
                        isTop && !reduceMotion
                          ? { scale: 1.25, y: -24, rotate: item.angle - 6, opacity: 0.85 }
                          : false
                      }
                      animate={{
                        scale: isTop ? 1 : 0.96,
                        x: isTop ? 0 : item.offsetX,
                        y: isTop ? 0 : item.offsetY,
                        rotate: item.angle,
                        opacity: isTop ? 1 : 0.78,
                      }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                      style={{ zIndex: idx }}
                    >
                      <CardView card={item.card} size="md" />
                    </motion.div>
                  );
                })
              ) : (
                <div className="w-full h-full rounded-[11px] border-2 border-dashed border-white/25 flex items-center justify-center font-sekouno-mono text-xs text-white/50">
                  Vide
                </div>
              )}
            </div>
          </div>

          {/* Floating Turn & Suit Pill (desktop / tablet side pill echoing Maquette 02) */}
          <div className="hidden sm:flex flex-col items-start gap-1.5 ml-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1C1C1C] border border-white/12 text-[11px] font-bold uppercase tracking-wider text-[#FAF6EE] shadow-lg">
              <ArrowRight weight="bold" className="w-3.5 h-3.5 text-[#F2C918]" />
              <span>{isMyTurn ? 'À toi de jouer' : `Tour de ${currentTurnPlayer?.name || '...'}`}</span>
            </div>

            <div className="inline-flex items-center gap-2">
              {activeSuit && pub.currentColor && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-sekouno-mono text-[10px] font-bold uppercase ${activeSuit.badgeClass}`}
                >
                  <SuitPip color={pub.currentColor} className="w-2.5 h-2.5" />
                  <span>{activeSuit.label}</span>
                </span>
              )}

              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1C1C1C] border border-white/12 font-sekouno-mono text-[10px] font-bold text-[#FAF6EE]/80"
                title={pub.direction === 1 ? 'Sens horaire' : 'Sens anti-horaire'}
              >
                {pub.direction === 1 ? (
                  <ArrowsClockwise weight="bold" className="w-3.5 h-3.5 text-[#F2C918] animate-spin-slow" />
                ) : (
                  <ArrowsCounterClockwise weight="bold" className="w-3.5 h-3.5 text-[#0D64D8] animate-spin-slow" />
                )}
                <span>{pub.direction === 1 ? 'Horaire' : 'Anti-hor.'}</span>
              </span>
            </div>
          </div>

          {/* KINETIC TABLE CALLOUT */}
          <AnimatePresence>
            {callout && (
              <motion.div
                key={callout.id}
                initial={reduceMotion ? { opacity: 1 } : { scale: 0.85, opacity: 0, y: 8 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="pointer-events-none absolute inset-x-[-1rem] top-1/2 -translate-y-1/2 z-30 flex flex-col items-center justify-center text-center"
              >
                <div
                  className="px-5 py-2.5 rounded-[12px] bg-[#141414]/95 border-2 shadow-2xl"
                  style={{ borderColor: callout.accent }}
                >
                  <div
                    className="font-sekouno-display font-black text-base sm:text-xl uppercase tracking-wider"
                    style={{ color: callout.accent }}
                  >
                    {callout.title}
                  </div>
                  {callout.subtitle && (
                    <div className="text-[11px] sm:text-xs font-medium text-[#FAF6EE] mt-0.5">
                      {callout.subtitle}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile compact suit + direction strip */}
        <div className="sm:hidden mt-4 flex items-center justify-center gap-2">
          {activeSuit && pub.currentColor && (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-sekouno-mono text-[10px] font-bold uppercase ${activeSuit.badgeClass}`}
            >
              <SuitPip color={pub.currentColor} className="w-2.5 h-2.5" />
              <span>{activeSuit.label}</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1C1C1C] border border-white/12 font-sekouno-mono text-[10px] font-bold text-[#FAF6EE]/80">
            {pub.direction === 1 ? (
              <ArrowsClockwise weight="bold" className="w-3 h-3 text-[#F2C918] animate-spin-slow" />
            ) : (
              <ArrowsCounterClockwise weight="bold" className="w-3 h-3 text-[#0D64D8] animate-spin-slow" />
            )}
            <span>{pub.direction === 1 ? 'Horaire' : 'Anti-hor.'}</span>
          </span>
        </div>

        {/* CENTER TACTILE ACTION STRIP (Exact Maquette 02: [count] [PIOCHER] [SEKO!]) */}
        <div className="mt-5 sm:mt-7 flex items-center justify-center gap-2.5 sm:gap-3">
          {/* Draw pile counter square */}
          <div
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-[12px] bg-[#1C1C1C] border border-white/15 flex items-center justify-center font-sekouno-display font-black text-xl sm:text-2xl text-[#FAF6EE] shadow-inner"
            title={`${pub.drawPileCount} cartes restantes dans la pioche`}
          >
            {pub.drawPileCount}
          </div>

          {/* Primary Cream Button: PIOCHER (ou PASSER) */}
          {clientState.canPassTurn && onPassTurn ? (
            <button
              type="button"
              onClick={() => {
                sounds.buttonClick();
                onPassTurn();
              }}
              className="h-12 sm:h-14 px-8 sm:px-12 rounded-[12px] bg-[#F2C918] hover:bg-[#F7D332] text-[#141414] font-sekouno-display font-black text-base sm:text-xl uppercase tracking-[0.06em] shadow-[0_4px_0_0_#A68700] active:translate-y-0.5 transition-[transform,background-color] flex items-center justify-center gap-2 cursor-pointer"
            >
              <FastForward weight="bold" className="w-5 h-5" />
              <span>Passer</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleManualDraw}
              disabled={!isMyTurn}
              className={`h-12 sm:h-14 px-8 sm:px-12 rounded-[12px] font-sekouno-display font-black text-base sm:text-xl uppercase tracking-[0.06em] transition-[transform,background-color,opacity] flex items-center justify-center gap-2 ${
                isMyTurn
                  ? `bg-[#F5F1E8] hover:bg-white text-[#141414] shadow-[0_4px_0_0_rgba(0,0,0,0.45)] active:translate-y-0.5 cursor-pointer ${
                      hasNoPlayableCards ? 'ring-[3px] ring-[#F2C918] animate-pulse-fast' : ''
                    }`
                  : 'bg-[#F5F1E8]/20 text-[#FAF6EE]/45 border border-white/10 cursor-not-allowed'
              }`}
            >
              <span>Piocher</span>
            </button>
          )}

          {/* Bold Red SEKO! Button (Maquette 02 red UNO badge with ! dot) */}
          <button
            type="button"
            onClick={showUnoButton ? handleManualUno : undefined}
            disabled={!showUnoButton}
            className={`relative h-12 sm:h-14 px-4 sm:px-5 rounded-[12px] flex flex-col items-center justify-center transition-[transform,background-color,opacity] ${
              showUnoButton
                ? 'bg-[#D92B1E] hover:bg-[#BF2419] text-[#FAF6EE] shadow-[0_4px_0_0_#7F1811] active:translate-y-0.5 cursor-pointer animate-pulse-fast'
                : 'bg-[#D92B1E]/35 text-[#FAF6EE]/55 border border-[#D92B1E]/40 cursor-not-allowed'
            }`}
            title={showUnoButton ? 'Crier SEKO !' : 'Disponible à 1 ou 2 cartes'}
          >
            {showUnoButton && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#FAF6EE] text-[#D92B1E] border-2 border-[#121212] font-sekouno-display font-black text-xs flex items-center justify-center">
                !
              </span>
            )}
            <Cards weight="fill" className="w-4 h-4 leading-none" />
            <span className="font-sekouno-display font-black text-[11px] sm:text-xs uppercase tracking-wider leading-none mt-0.5">
              SEKO
            </span>
          </button>
        </div>
      </main>

      {/* 3. BOTTOM PLAYER HAND ZONE (Maquette 02) */}
      <footer className="relative z-20 flex-shrink-0 pt-1 pb-2 px-2 sm:px-4">
        {/* Contextual Tip & Sort Pill Row */}
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 px-1 mb-1">
          <div className="flex items-center gap-2">
            {myHand.length > 2 && (
              <button
                type="button"
                onClick={cycleSortMode}
                className="px-2.5 py-1 rounded-full bg-[#1C1C1C] hover:bg-[#2A2A2A] border border-white/15 font-sekouno-mono text-[10px] font-bold uppercase text-[#FAF6EE] flex items-center gap-1 transition-colors cursor-pointer"
                title="Trier vos cartes par couleur ou par valeur"
              >
                <ArrowsDownUp weight="bold" className="w-3.5 h-3.5 text-[#F2C918]" />
                <span>
                  {sortMode === 'none' ? 'Trier' : sortMode === 'color' ? 'Couleur' : 'Valeur'}
                </span>
              </button>
            )}
            {mePublic?.hasCalledUno && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#F2C918] text-[#141414] font-sekouno-mono font-bold text-[10px] uppercase tracking-wider">
                SEKO annoncé
              </span>
            )}
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1C1C1C] border border-white/12 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#FAF6EE] max-w-[65%] truncate">
            <Lightbulb weight="fill" className="w-3.5 h-3.5 text-[#F2C918] shrink-0" />
            <span className="truncate">{tipMessage}</span>
          </div>
        </div>

        {/* Fanned Player Hand */}
        <div className="w-full overflow-x-auto no-scrollbar pt-4 pb-1 px-2">
          <div
            className="flex items-center justify-start sm:justify-center min-w-max pl-2 pr-6 mx-auto"
            id="player-hand-container"
          >
            {displayedHand.map((card, idx) => {
              const playable = isCardPlayable(card);
              const dimmed = !isMyTurn || !playable;
              const isNewlyDrawn = Boolean(
                clientState.canPassTurn && pub.drawnCardPlayableId === card.id
              );
              const mid = (displayedHand.length - 1) / 2;
              const tilt = displayedHand.length <= 12 ? (idx - mid) * 1.6 : 0;

              return (
                <div
                  key={card.id}
                  style={{
                    zIndex: idx,
                    transform: `rotate(${tilt}deg)`,
                  }}
                  className={`relative transition-transform duration-200 ${
                    idx === 0 ? '' : '-ml-3.5 sm:-ml-4 md:-ml-5'
                  } hover:z-40 hover:!rotate-0`}
                >
                  <CardView
                    card={card}
                    size="md"
                    isPlayable={isMyTurn && playable}
                    isDimmed={dimmed}
                    isNewlyDrawn={isNewlyDrawn}
                    onClick={() => handleCardClick(card)}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom-left Player Pill (Maquette 02) */}
        <div className="max-w-5xl mx-auto flex items-center justify-between px-1 pt-1">
          <div className="inline-flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-[#D92B1E] text-[#FAF6EE] border-2 border-[#FAF6EE]/80 flex items-center justify-center shrink-0">
              <User weight="fill" className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1C1C1C] border border-white/15">
              <span className="font-sekouno-display font-bold text-xs text-[#FAF6EE] max-w-[120px] truncate">
                {mePublic?.name || 'Moi'}
              </span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#84CC16] text-[#141414] font-sekouno-mono text-[9px] font-bold uppercase leading-none">
                En ligne
              </span>
            </div>
          </div>

          <span className="font-sekouno-mono text-[11px] font-bold text-[#FAF6EE]/60">
            {myHand.length} carte{myHand.length > 1 ? 's' : ''}
          </span>
        </div>
      </footer>

      {/* 4. FLYING CARDS LAYER */}
      {flyingCards.map((anim) => {
        if (anim.type === 'draw') {
          return (
            <div
              key={anim.id}
              className="fixed z-50 pointer-events-none top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flying-draw-card"
              style={
                {
                  '--target-x': '90px',
                  '--target-y': '250px',
                } as React.CSSProperties
              }
            >
              <CardView showBack size="sm" />
            </div>
          );
        }

        if (anim.type === 'play' && anim.card) {
          return (
            <div
              key={anim.id}
              className="fixed z-50 pointer-events-none bottom-24 left-1/2 -translate-x-1/2 flying-play-card"
              style={
                {
                  '--fly-x': '0px',
                  '--fly-y': '-195px',
                } as React.CSSProperties
              }
            >
              <CardView card={anim.card} size="sm" isPlayable />
            </div>
          );
        }

        return null;
      })}

      {/* Color Picker Modal (Maquette 04) */}
      <ColorPickerModal
        isOpen={pendingCard !== null}
        onSelectColor={handleColorSelected}
        onCancel={() => setPendingCard(null)}
      />

      {/* Host Arbiter Penalty Modal */}
      {isHost && onHostGivePenalty && (
        <HostPenaltyModal
          targetPlayer={selectedPenaltyTarget}
          onApplyPenalty={(targetId, count) => onHostGivePenalty(targetId, count)}
          onClose={() => setSelectedPenaltyTarget(null)}
        />
      )}
    </div>
  );
};
