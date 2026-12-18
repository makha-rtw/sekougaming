import React from 'react';
import { Card, CardColor, CardValue } from '../../../shared/types.js';
import { Diamond, Circle, Triangle, Square, StarFour } from '@phosphor-icons/react';
import { sounds } from '../utils/sound.js';

interface CardViewProps {
  card?: Card;
  isPlayable?: boolean;
  isDimmed?: boolean;
  isSelected?: boolean;
  isNewlyDrawn?: boolean;
  onClick?: () => void;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showBack?: boolean;
  className?: string;
}

const SUIT_THEME: Record<
  CardColor,
  {
    bg: string;
    stroke: string;
    cornerFill: string;
    pipColor: string;
    isLight?: boolean;
  }
> = {
  red: {
    bg: '#D92B1E',
    stroke: '#D92B1E',
    cornerFill: '#FAF6EE',
    pipColor: '#FAF6EE',
  },
  blue: {
    bg: '#0D64D8',
    stroke: '#0D64D8',
    cornerFill: '#FAF6EE',
    pipColor: '#FAF6EE',
  },
  green: {
    bg: '#169E42',
    stroke: '#169E42',
    cornerFill: '#FAF6EE',
    pipColor: '#FAF6EE',
  },
  yellow: {
    bg: '#F2C918',
    stroke: '#C59E00',
    cornerFill: '#FAF6EE',
    pipColor: '#141414',
    isLight: true,
  },
  black: {
    bg: '#141414',
    stroke: '#141414',
    cornerFill: '#FAF6EE',
    pipColor: '#F2C918',
  },
};

export const SuitPip: React.FC<{ color: CardColor; className?: string }> = ({
  color,
  className = 'w-2 h-2',
}) => {
  switch (color) {
    case 'red':
      return <Diamond weight="fill" className={className} />;
    case 'blue':
      return <Circle weight="fill" className={className} />;
    case 'green':
      return <Triangle weight="fill" className={className} />;
    case 'yellow':
      return <Square weight="fill" className={className} />;
    default:
      return <StarFour weight="fill" className={`${className} text-[#F2C918]`} />;
  }
};

/** Icône double flèche "Inversion" fidèle à cartes_speciales.jpeg */
const ReverseIcon: React.FC<{ color: string; className?: string; strokeWidth?: number }> = ({
  color,
  className = 'w-9 h-9',
  strokeWidth = 2.6,
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Flèche montante (droite) */}
    <path
      d="M22 39 L40 21 L35 16 L51 15 L50 31 L45 26 L27 44 Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      fill="#FAF6EE"
    />
    {/* Flèche descendante (gauche) */}
    <path
      d="M42 25 L24 43 L29 48 L13 49 L14 33 L19 38 L37 20 Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      fill="#FAF6EE"
    />
  </svg>
);

/** Icône "Passe-tour" fidèle à cartes_speciales.jpeg */
const SkipIcon: React.FC<{ color: string; className?: string }> = ({
  color,
  className = 'w-9 h-9',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="32" cy="32" r="22" stroke={color} strokeWidth="6" />
    <circle cx="32" cy="32" r="16" stroke={color} strokeWidth="2.5" opacity="0.25" />
    <line x1="17" y1="47" x2="47" y2="17" stroke={color} strokeWidth="6" strokeLinecap="round" />
  </svg>
);

/** Icône "Double carte +2" fidèle à cartes_speciales.jpeg */
const Draw2Icon: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="24"
      y="10"
      width="24"
      height="34"
      rx="4"
      fill="#FAF6EE"
      stroke="#141414"
      strokeWidth="3.2"
    />
    <rect
      x="14"
      y="20"
      width="24"
      height="34"
      rx="4"
      fill="#FAF6EE"
      stroke="#141414"
      strokeWidth="3.2"
    />
  </svg>
);

/** Icône "4 cartes éventail +4" fidèle à cartes_speciales.jpeg */
const Wild4Icon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg
    viewBox="0 0 72 68"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="42"
      y="6"
      width="20"
      height="30"
      rx="3.5"
      fill="#F2C918"
      stroke="#141414"
      strokeWidth="3"
    />
    <rect
      x="21"
      y="12"
      width="20"
      height="30"
      rx="3.5"
      fill="#0D64D8"
      stroke="#141414"
      strokeWidth="3"
    />
    <rect
      x="30"
      y="24"
      width="20"
      height="30"
      rx="3.5"
      fill="#D92B1E"
      stroke="#141414"
      strokeWidth="3"
    />
    <rect
      x="10"
      y="32"
      width="20"
      height="30"
      rx="3.5"
      fill="#169E42"
      stroke="#141414"
      strokeWidth="3"
    />
  </svg>
);

/** Mini ovale 4 couleurs pour les coins de la carte Joker (sans id SVG dupliqué) */
const MiniWildOval: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-5' }) => (
  <span
    className={`inline-block rounded-[50%] rotate-[22deg] overflow-hidden border border-[#FAF6EE] ${className}`}
    aria-hidden="true"
  >
    <span className="w-full h-full grid grid-cols-2 grid-rows-2">
      <span className="bg-[#D92B1E]" />
      <span className="bg-[#0D64D8]" />
      <span className="bg-[#F2C918]" />
      <span className="bg-[#169E42]" />
    </span>
  </span>
);

export const CardView: React.FC<CardViewProps> = ({
  card,
  isPlayable = false,
  isDimmed = false,
  isSelected = false,
  isNewlyDrawn = false,
  onClick,
  size = 'md',
  showBack = false,
  className = '',
}) => {
  const sizeConfig = {
    xs: {
      box: 'w-9 h-[3.3rem] rounded-[6px] p-[2px]',
      innerRadius: 'rounded-[4px]',
      centerText: 'text-base',
      cornerText: 'text-[8px]',
      cornerPosTop: 'top-0.5 left-0.5',
      cornerPosBot: 'bottom-0.5 right-0.5',
      iconCenter: 'w-5 h-5',
      iconCorner: 'w-2.5 h-2.5',
      wild4Center: 'w-6 h-6',
      pipSize: 'w-1.5 h-1.5',
      ovalBorder: 'border',
    },
    sm: {
      box: 'w-12 h-[4.5rem] sm:w-14 sm:h-[5.25rem] rounded-[8px] p-[2.5px]',
      innerRadius: 'rounded-[6px]',
      centerText: 'text-[1.6rem] sm:text-[1.85rem]',
      cornerText: 'text-[10px] sm:text-[11px]',
      cornerPosTop: 'top-1 left-1',
      cornerPosBot: 'bottom-1 right-1',
      iconCenter: 'w-7 h-7 sm:w-8 sm:h-8',
      iconCorner: 'w-3 h-3',
      wild4Center: 'w-8 h-8 sm:w-9 sm:h-9',
      pipSize: 'w-1.5 h-1.5',
      ovalBorder: 'border-[1.5px]',
    },
    md: {
      box: 'w-[4.7rem] h-[7rem] sm:w-[5.5rem] sm:h-[8.2rem] md:w-[6rem] md:h-[8.9rem] rounded-[11px] p-[3.5px]',
      innerRadius: 'rounded-[8px]',
      centerText: 'text-[2.35rem] sm:text-[2.75rem] md:text-[3rem]',
      cornerText: 'text-[13px] sm:text-[15px]',
      cornerPosTop: 'top-1 left-1.5',
      cornerPosBot: 'bottom-1 right-1.5',
      iconCenter: 'w-10 h-10 sm:w-12 sm:h-12 md:w-[3.3rem] md:h-[3.3rem]',
      iconCorner: 'w-4 h-4 sm:w-[1.1rem] sm:h-[1.1rem]',
      wild4Center: 'w-12 h-12 sm:w-14 sm:h-14',
      pipSize: 'w-2 h-2',
      ovalBorder: 'border-2',
    },
    lg: {
      box: 'w-28 h-[10.5rem] md:w-32 md:h-48 rounded-[14px] p-[4.5px]',
      innerRadius: 'rounded-[10px]',
      centerText: 'text-5xl md:text-[3.5rem]',
      cornerText: 'text-base md:text-lg',
      cornerPosTop: 'top-1.5 left-2',
      cornerPosBot: 'bottom-1.5 right-2',
      iconCenter: 'w-14 h-14 md:w-16 md:h-16',
      iconCorner: 'w-5 h-5',
      wild4Center: 'w-16 h-16 md:w-[4.5rem] md:h-[4.5rem]',
      pipSize: 'w-2.5 h-2.5',
      ovalBorder: 'border-2',
    },
  }[size];

  // Dos de carte fidèle à dos_des_cartes.jpeg (logo perroquet SekouGaming sur fond bleu royal)
  if (showBack || !card) {
    return (
      <div
        onClick={onClick}
        onMouseEnter={() => onClick && sounds.cardHover()}
        className={`${sizeConfig.box} relative flex-shrink-0 bg-[#FAF6EE] border border-[#DDD5C4] sekouno-card-dark-shadow flex items-center justify-center select-none overflow-hidden transition-transform duration-200 ${
          onClick ? 'cursor-pointer' : ''
        } ${className}`}
      >
        <div
          className={`w-full h-full ${sizeConfig.innerRadius} relative flex items-center justify-center overflow-hidden`}
          style={{
            background:
              'repeating-linear-gradient(128deg, #0B4BA3 0px, #0B4BA3 8px, #0D58BF 8px, #0D58BF 15px, #083B85 15px, #083B85 21px)',
          }}
        >
          {/* Liseré géométrique intérieur crème */}
          <div className="pointer-events-none absolute inset-[3px] rounded-[5px] border border-[#FAF6EE]/55" />

          {/* Motifs d'angle façon carte à jouer classique */}
          {(size === 'md' || size === 'lg') && (
            <>
              <span className="pointer-events-none absolute top-1.5 left-1.5 font-sekouno-display font-black text-[8px] sm:text-[9px] text-[#FAF6EE]/90 tracking-tighter leading-none">
                SG
              </span>
              <span className="pointer-events-none absolute bottom-1.5 right-1.5 font-sekouno-display font-black text-[8px] sm:text-[9px] text-[#FAF6EE]/90 tracking-tighter leading-none rotate-180">
                SG
              </span>
            </>
          )}

          {/* Ovale central incliné à double bordure or + rouge */}
          <div
            className="relative w-[84%] h-[90%] rounded-[50%] rotate-[22deg] flex items-center justify-center bg-[#FAF6EE] shadow-[0_3px_10px_rgba(0,0,0,0.35)]"
            style={{
              border: size === 'xs' ? '1.5px solid #D92B1E' : '2.5px solid #D92B1E',
              boxShadow:
                size === 'xs'
                  ? '0 0 0 1px #EAB308, 0 2px 6px rgba(0,0,0,0.3)'
                  : '0 0 0 2px #EAB308, 0 3px 10px rgba(0,0,0,0.35)',
            }}
          >
            <img
              src="/sekouG_logo.jpg"
              alt="SekouGaming"
              draggable={false}
              className="w-[92%] h-[92%] object-contain -rotate-[22deg] mix-blend-multiply pointer-events-none select-none"
            />
          </div>
        </div>
      </div>
    );
  }

  const theme = SUIT_THEME[card.color] || SUIT_THEME.black;

  const renderCornerGlyph = (val: CardValue) => {
    const cornerStrokeStyle: React.CSSProperties = {
      color: '#FAF6EE',
      WebkitTextStroke: '3px #141414',
      paintOrder: 'stroke fill',
    };

    if (val === 'skip') {
      return <SkipIcon color="#141414" className={sizeConfig.iconCorner} />;
    }
    if (val === 'reverse') {
      return <ReverseIcon color="#141414" className={sizeConfig.iconCorner} strokeWidth={3.5} />;
    }
    if (val === 'draw2') {
      return (
        <span
          className={`font-sekouno-display font-black leading-none tracking-tighter ${sizeConfig.cornerText}`}
          style={cornerStrokeStyle}
        >
          +2
        </span>
      );
    }
    if (val === 'wild') {
      return (
        <MiniWildOval
          className={
            size === 'xs'
              ? 'w-2.5 h-3.5'
              : size === 'sm'
              ? 'w-3 h-4'
              : 'w-4 h-5 sm:w-[1.1rem] sm:h-[1.4rem]'
          }
        />
      );
    }
    if (val === 'wild4') {
      return (
        <span
          className={`font-sekouno-display font-black leading-none tracking-tighter ${sizeConfig.cornerText}`}
          style={cornerStrokeStyle}
        >
          +4
        </span>
      );
    }

    const showUnderline = val === '6' || val === '9';
    return (
      <span
        className={`font-sekouno-display font-black leading-none tracking-tight ${
          showUnderline ? 'underline decoration-2 underline-offset-1' : ''
        } ${sizeConfig.cornerText}`}
        style={cornerStrokeStyle}
      >
        {val}
      </span>
    );
  };

  const renderCenterGlyph = (val: CardValue) => {
    if (val === 'skip') {
      return <SkipIcon color={theme.stroke} className={sizeConfig.iconCenter} />;
    }
    if (val === 'reverse') {
      return <ReverseIcon color={theme.stroke} className={sizeConfig.iconCenter} strokeWidth={3} />;
    }
    if (val === 'draw2') {
      return <Draw2Icon className={sizeConfig.iconCenter} />;
    }
    if (val === 'wild4') {
      return <Wild4Icon className={sizeConfig.wild4Center} />;
    }
    if (val === 'wild') {
      return null; // Le centre de la carte Joker est l'ovale 4 couleurs lui-même
    }

    const showUnderline = val === '6' || val === '9';
    return (
      <span
        className={`font-sekouno-display font-black leading-none tracking-[-0.04em] text-[#141414] ${
          showUnderline ? 'underline decoration-[3px] underline-offset-2' : ''
        } ${sizeConfig.centerText}`}
      >
        {val}
      </span>
    );
  };

  return (
    <button
      type="button"
      onClick={isPlayable || onClick ? onClick : undefined}
      onMouseEnter={() => {
        if (isPlayable) sounds.cardHover();
      }}
      disabled={(!isPlayable && !onClick) || isDimmed}
      className={`
        ${sizeConfig.box}
        relative flex-shrink-0 bg-[#FAF6EE] border border-[#DDD5C4]
        sekouno-card-paper-shadow flex items-center justify-center select-none overflow-visible
        transition-[transform,box-shadow,filter,opacity] duration-200 ease-out
        ${
          isPlayable
            ? '-translate-y-3 sm:-translate-y-4 hover:-translate-y-7 hover:scale-[1.06] active:scale-[0.97] cursor-pointer sekouno-card-playable-shadow z-10'
            : ''
        }
        ${isDimmed ? 'brightness-[0.58] saturate-[0.82] cursor-not-allowed scale-[0.97]' : ''}
        ${!isPlayable && !isDimmed ? 'cursor-default' : ''}
        ${isSelected ? '-translate-y-7 ring-2 ring-[#F2C918] scale-[1.06] z-20' : ''}
        ${className}
      `}
    >
      {/* Badge privé pour la carte piochée jouable */}
      {isNewlyDrawn && (
        <span className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 z-30 px-1.5 py-0.5 rounded-[4px] bg-[#F2C918] text-[#141414] border border-[#141414] font-sekouno-mono text-[9px] font-bold uppercase tracking-wider whitespace-nowrap shadow">
          PIOCHÉE
        </span>
      )}

      {/* Champ laqué couleur unie */}
      <div
        className={`w-full h-full ${sizeConfig.innerRadius} relative flex items-center justify-center overflow-hidden`}
        style={{ backgroundColor: theme.bg }}
      >
        {/* Ovale incliné crème (ou 4 quadrants pour Joker) */}
        {card.value === 'wild' ? (
          <div
            className="w-[82%] h-[92%] rounded-[50%] rotate-[24deg] overflow-hidden border-2 border-[#FAF6EE] shadow-sm grid grid-cols-2 grid-rows-2"
            aria-hidden="true"
          >
            <div className="bg-[#D92B1E]" />
            <div className="bg-[#0D64D8]" />
            <div className="bg-[#F2C918]" />
            <div className="bg-[#169E42]" />
          </div>
        ) : (
          <div
            className={`w-[80%] h-[92%] rounded-[50%] rotate-[24deg] bg-[#FAF6EE] flex items-center justify-center ${sizeConfig.ovalBorder} border-[#FAF6EE]/80`}
          >
            <div className="-rotate-[24deg] flex items-center justify-center">
              {renderCenterGlyph(card.value)}
            </div>
          </div>
        )}

        {/* Indice haut-gauche + symbole géométrique de couleur (accessibilité daltonisme) */}
        <div
          className={`absolute ${sizeConfig.cornerPosTop} flex flex-col items-center gap-0.5 leading-none z-10`}
        >
          {renderCornerGlyph(card.value)}
          {card.color !== 'black' && size !== 'xs' && (
            <span style={{ color: theme.pipColor }} className="opacity-90 drop-shadow-[0_1px_1px_rgba(0,0,0,0.28)]">
              <SuitPip color={card.color} className={sizeConfig.pipSize} />
            </span>
          )}
        </div>

        {/* Indice bas-droite inversé */}
        <div
          className={`absolute ${sizeConfig.cornerPosBot} flex flex-col items-center gap-0.5 leading-none rotate-180 z-10`}
        >
          {renderCornerGlyph(card.value)}
          {card.color !== 'black' && size !== 'xs' && (
            <span style={{ color: theme.pipColor }} className="opacity-90 drop-shadow-[0_1px_1px_rgba(0,0,0,0.28)]">
              <SuitPip color={card.color} className={sizeConfig.pipSize} />
            </span>
          )}
        </div>
      </div>
    </button>
  );
};
