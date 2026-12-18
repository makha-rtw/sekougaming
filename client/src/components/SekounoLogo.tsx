import React from 'react';

interface SekounoLogoProps {
  /** 'light' = dark ink on cream background; 'dark' = cream ink on obsidian background */
  variant?: 'light' | 'dark';
  /** 'sm' = compact header/lobby, 'md' = medium, 'hero' = monumental home display with sticker halo */
  size?: 'sm' | 'md' | 'hero';
  className?: string;
}

/**
 * Logo principal SEKOUNO adapté depuis le logotype signature "SEKOUGAMING."
 * du footer du portail principal (Bricolage Grotesque, font-black, tracking-tight + point rouge).
 */
export const SekounoLogo: React.FC<SekounoLogoProps> = ({
  variant = 'light',
  size = 'md',
  className = '',
}) => {
  const isLight = variant === 'light';

  if (size === 'hero') {
    return (
      <span
        className={`inline-block font-['Bricolage_Grotesque',_sans-serif] font-black leading-[0.88] tracking-[-0.04em] select-none ${className}`}
        style={{
          color: isLight ? '#141414' : '#FAF6EE',
          WebkitTextStroke: isLight ? '10px #FAF6EE' : '10px #141414',
          paintOrder: 'stroke fill',
          filter: isLight
            ? 'drop-shadow(0 6px 14px rgba(20, 20, 20, 0.16))'
            : 'drop-shadow(0 8px 18px rgba(0, 0, 0, 0.55))',
        }}
        aria-label="SEKOUNO"
      >
        SEKO<span style={{ color: '#D92B1E' }}>UNO</span>
        <span style={{ color: '#D92B1E' }}>.</span>
      </span>
    );
  }

  const sizeClass =
    size === 'sm'
      ? 'text-xl sm:text-2xl'
      : 'text-3xl sm:text-4xl';

  return (
    <span
      className={`inline-block font-['Bricolage_Grotesque',_sans-serif] ${sizeClass} font-black leading-none tracking-[-0.03em] select-none ${
        isLight ? 'text-[#141414]' : 'text-[#FAF6EE]'
      } ${className}`}
      aria-label="SEKOUNO"
    >
      SEKOUNO<span className="text-[#D92B1E]">.</span>
    </span>
  );
};
