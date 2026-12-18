import React from 'react';
import { PlayerPublic } from '../../../shared/types.js';
import { CrownSimple, Gavel, Lightning, User, Cards } from '@phosphor-icons/react';
import { sounds } from '../utils/sound.js';

export const PLAYER_AVATAR_STYLES = [
  'bg-[#0D64D8] text-[#FAF6EE]',
  'bg-[#169E42] text-[#FAF6EE]',
  'bg-[#D92B1E] text-[#FAF6EE]',
  'bg-[#F2C918] text-[#141414]',
  'bg-[#7A2E8E] text-[#FAF6EE]',
  'bg-[#0E706E] text-[#FAF6EE]',
  'bg-[#C4451C] text-[#FAF6EE]',
  'bg-[#2D46B9] text-[#FAF6EE]',
  'bg-[#A6264C] text-[#FAF6EE]',
  'bg-[#237A3B] text-[#FAF6EE]',
  'bg-[#B84A14] text-[#FAF6EE]',
  'bg-[#127285] text-[#FAF6EE]',
  'bg-[#5636B8] text-[#FAF6EE]',
  'bg-[#E08A00] text-[#141414]',
  'bg-[#3E54AC] text-[#FAF6EE]',
];

export function getPlayerAvatarBg(index: number): string {
  return PLAYER_AVATAR_STYLES[index % PLAYER_AVATAR_STYLES.length];
}

// Alias conservé pour compatibilité éventuelle
export const getPlayerColor = getPlayerAvatarBg;

interface OpponentRingProps {
  opponents: PlayerPublic[];
  currentTurnPlayerId: string | null;
  isHost: boolean;
  onSelectPlayerForPenalty?: (player: PlayerPublic) => void;
  onCatchUno?: (targetPlayerId: string) => void;
}

export const OpponentRing: React.FC<OpponentRingProps> = ({
  opponents,
  currentTurnPlayerId,
  isHost,
  onSelectPlayerForPenalty,
  onCatchUno,
}) => {
  if (opponents.length === 0) return null;

  return (
    <div className="w-full flex items-start justify-center gap-5 sm:gap-9 overflow-x-auto no-scrollbar pt-2 pb-1 px-3">
      {opponents.map((player, idx) => {
        const isCurrentTurn = currentTurnPlayerId === player.id;
        const canCatch = player.cardCount === 1 && !player.hasCalledUno;
        const avatarBg = getPlayerAvatarBg(idx);
        const lowCards = player.cardCount <= 2;

        return (
          <div
            key={player.id}
            onClick={() => {
              if (isHost && onSelectPlayerForPenalty) {
                sounds.buttonClick();
                onSelectPlayerForPenalty(player);
              }
            }}
            className={`relative flex-shrink-0 flex flex-col items-center select-none transition-transform duration-200 ${
              isHost ? 'cursor-pointer hover:-translate-y-0.5' : ''
            } ${isCurrentTurn ? 'scale-[1.04] z-10' : 'opacity-90 hover:opacity-100'}`}
            title={isHost ? `Arbitrage : infliger une pénalité à ${player.name}` : undefined}
          >
            {/* Avatar circulaire coloré (Maquette 02) */}
            <div className="relative">
              <div
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full ${avatarBg} flex items-center justify-center border-[3px] shadow-lg transition-all ${
                  isCurrentTurn
                    ? 'border-[#FAF6EE] ring-[3px] ring-[#F2C918]/80'
                    : 'border-white/25'
                }`}
              >
                <User weight="fill" className="w-8 h-8 sm:w-9 sm:h-9 opacity-90" />
              </div>

              {/* Point de connexion */}
              <span
                className={`absolute top-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-[#121212] ${
                  player.isConnected ? 'bg-[#169E42]' : 'bg-zinc-500'
                }`}
                title={player.isConnected ? 'En ligne' : 'Hors ligne'}
              />

              {/* Couronne hôte */}
              {player.isHost && (
                <span
                  className="absolute -top-1.5 -left-1 w-5 h-5 rounded-full bg-[#141414] border border-[#F2C918] flex items-center justify-center"
                  title="Hôte du salon"
                >
                  <CrownSimple weight="fill" className="w-3 h-3 text-[#F2C918]" />
                </span>
              )}

              {/* Bouton arbitrage hôte discret */}
              {isHost && onSelectPlayerForPenalty && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    sounds.buttonClick();
                    onSelectPlayerForPenalty(player);
                  }}
                  className="absolute -bottom-0.5 -right-1.5 w-6 h-6 rounded-full bg-[#241214] hover:bg-[#D92B1E] text-[#FAF6EE] border border-[#D92B1E] flex items-center justify-center transition-colors cursor-pointer z-20"
                  title={`Infliger une pénalité à ${player.name}`}
                >
                  <Gavel weight="bold" className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Étiquette nom sombre (chevauche légèrement l'avatar comme sur la Maquette 02) */}
            <div
              className={`-mt-2.5 relative z-10 px-3 py-0.5 rounded-full border text-xs font-extrabold max-w-[104px] truncate shadow ${
                isCurrentTurn
                  ? 'bg-[#FAF6EE] text-[#141414] border-[#141414]'
                  : 'bg-[#1F1F1F] text-[#FAF6EE] border-white/15'
              }`}
            >
              {player.name}
            </div>

            {/* Compteur de cartes + badges réels SEKO / Contre */}
            <div className="mt-1 flex items-center gap-1">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] font-sekouno-mono text-[11px] font-bold border ${
                  lowCards
                    ? 'bg-[#D92B1E] text-[#FAF6EE] border-[#FAF6EE]/30'
                    : 'bg-[#1C1C1C] text-[#FAF6EE] border-white/15'
                }`}
              >
                <Cards weight="fill" className="w-3 h-3 opacity-85" />
                <span>{player.cardCount}</span>
              </span>

              {player.hasCalledUno && (
                <span className="px-1.5 py-0.5 rounded-[4px] bg-[#F2C918] text-[#141414] font-sekouno-mono text-[9px] font-bold uppercase">
                  SEKO
                </span>
              )}
            </div>

            {/* Bouton Contre-UNO si 1 carte et oubli d'annonce */}
            {canCatch && onCatchUno && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  sounds.catchUno();
                  onCatchUno(player.id);
                }}
                className="mt-1 px-2 py-0.5 rounded-full bg-[#D92B1E] hover:bg-[#BF2419] text-[#FAF6EE] border border-[#FAF6EE]/60 font-sekouno-mono font-bold text-[10px] uppercase tracking-wider active:scale-95 flex items-center gap-1 cursor-pointer animate-pulse-fast shadow-lg"
                title={`Prendre ${player.name} en défaut d'annonce (+2 cartes)`}
              >
                <Lightning weight="fill" className="w-3 h-3" />
                <span>Contre</span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};
