import React from 'react';
import type { ElementType, WeaponType } from '../../types/gacha';

interface IconProps {
  className?: string;
  size?: number;
}

export const WishHeaderEmblem: React.FC<IconProps> = ({
  className = '',
  size = 38,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="wishStarGold" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF7D6" />
        <stop offset="50%" stopColor="#E6C987" />
        <stop offset="100%" stopColor="#B8934C" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="20" stroke="url(#wishStarGold)" strokeWidth="1.5" strokeOpacity="0.45" />
    <path
      d="M24 4L28.8 19.2L44 24L28.8 28.8L24 44L19.2 28.8L4 24L19.2 19.2L24 4Z"
      fill="url(#wishStarGold)"
    />
    <path
      d="M24 11L26.3 21.7L37 24L26.3 26.3L24 37L21.7 26.3L11 24L21.7 21.7L24 11Z"
      fill="#FFFDF5"
      fillOpacity="0.9"
    />
  </svg>
);

export const PrimogemIcon: React.FC<IconProps> = ({
  className = '',
  size = 24,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="primoOuter" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF5FB" />
        <stop offset="35%" stopColor="#C4E9FF" />
        <stop offset="70%" stopColor="#A6C8FF" />
        <stop offset="100%" stopColor="#D7B7FF" />
      </linearGradient>
      <linearGradient id="primoCore" x1="18" y1="7" x2="18" y2="29" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="50%" stopColor="#E5F6FF" />
        <stop offset="100%" stopColor="#8EC2FF" />
      </linearGradient>
    </defs>
    <path
      d="M18 2.5L22.2 13.8L33.5 18L22.2 22.2L18 33.5L13.8 22.2L2.5 18L13.8 13.8L18 2.5Z"
      fill="url(#primoOuter)"
      stroke="#789DD9"
      strokeWidth="1.2"
    />
    <path
      d="M18 8L20.5 15.5L28 18L20.5 20.5L18 28L15.5 20.5L8 18L15.5 15.5L18 8Z"
      fill="url(#primoCore)"
    />
    <path d="M18 2.5V33.5M2.5 18H33.5" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="0.8" />
  </svg>
);

export const IntertwinedFateIcon: React.FC<IconProps> = ({
  className = '',
  size = 26,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="ifPink" x1="6" y1="6" x2="34" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F8A8EA" />
        <stop offset="48%" stopColor="#D874D4" />
        <stop offset="100%" stopColor="#4B9EEB" />
      </linearGradient>
      <radialGradient id="ifGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="55%" stopColor="#F5A6EC" />
        <stop offset="100%" stopColor="#5CA8F5" stopOpacity="0.25" />
      </radialGradient>
    </defs>
    <circle cx="20" cy="20" r="16" fill="url(#ifGlow)" fillOpacity="0.38" />
    <path
      d="M20 4C11.8 7.5 8 15.2 11 24C13.6 31.2 21.8 34.8 29.2 31.4C23.4 31.8 18 27.6 17.5 21.8C17 16 21.2 10.6 27.5 9.6C25.2 6.8 22.8 5 20 4Z"
      fill="url(#ifPink)"
      stroke="#5C6294"
      strokeOpacity="0.45"
      strokeWidth="1.2"
    />
    <path
      d="M21.5 11.5L23.5 17.8L29.8 19.8L23.5 21.8L21.5 28.1L19.5 21.8L13.2 19.8L19.5 17.8L21.5 11.5Z"
      fill="#FFFFFF"
    />
    <circle cx="29" cy="11" r="2.2" fill="#B5E6FF" />
    <circle cx="12" cy="29" r="1.8" fill="#FFD3F5" />
  </svg>
);

export const AcquaintFateIcon: React.FC<IconProps> = ({
  className = '',
  size = 26,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="afBlue" x1="5" y1="5" x2="35" y2="35" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E6FBFF" />
        <stop offset="50%" stopColor="#7FD3FF" />
        <stop offset="100%" stopColor="#4686E6" />
      </linearGradient>
    </defs>
    <circle cx="20" cy="20" r="15" fill="#7FD3FF" fillOpacity="0.24" />
    <circle cx="20" cy="20" r="11.5" stroke="url(#afBlue)" strokeWidth="2.4" />
    <path
      d="M20 5L22.6 17.4L35 20L22.6 22.6L20 35L17.4 22.6L5 20L17.4 17.4L20 5Z"
      fill="url(#afBlue)"
      stroke="#FFFFFF"
      strokeWidth="0.9"
    />
    <circle cx="20" cy="20" r="3.4" fill="#FFFFFF" />
  </svg>
);

export const StarglitterIcon: React.FC<IconProps> = ({
  className = '',
  size = 22,
}) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="sgGrad" x1="6" y1="4" x2="30" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF7CF" />
        <stop offset="50%" stopColor="#F5CA69" />
        <stop offset="100%" stopColor="#C9832B" />
      </linearGradient>
    </defs>
    <path
      d="M18 3L21.5 14.5L33 18L21.5 21.5L18 33L14.5 21.5L3 18L14.5 14.5L18 3Z"
      fill="url(#sgGrad)"
      stroke="#FFF4CC"
      strokeWidth="1"
    />
    <circle cx="27" cy="9" r="2.2" fill="#FFE69B" />
    <circle cx="9.5" cy="26.5" r="1.8" fill="#FFD978" />
  </svg>
);

export const StardustIcon: React.FC<IconProps> = ({
  className = '',
  size = 22,
}) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="sdGrad" x1="6" y1="4" x2="30" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F5EAFF" />
        <stop offset="50%" stopColor="#B890F7" />
        <stop offset="100%" stopColor="#6D57C9" />
      </linearGradient>
    </defs>
    <path
      d="M18 4L21 15L32 18L21 21L18 32L15 21L4 18L15 15L18 4Z"
      fill="url(#sdGrad)"
      stroke="#EBD9FF"
      strokeWidth="1"
    />
    <circle cx="27" cy="10" r="2" fill="#D9C4FF" />
    <circle cx="10" cy="26" r="1.7" fill="#C4A6FF" />
  </svg>
);

export const StellaFortunaIcon: React.FC<IconProps & { masterless?: boolean; rarity?: 4 | 5 }> = ({
  className = '',
  size = 34,
  masterless = false,
  rarity = 5,
}) => {
  const strokeColor = masterless
    ? '#FFB4F0'
    : rarity === 5
      ? '#FFD980'
      : '#D4A4FF';
  const fillColor = masterless
    ? '#B964E8'
    : rarity === 5
      ? '#E59A38'
      : '#8F58D9';

  return (
    <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <circle cx="22" cy="22" r="17" fill={fillColor} fillOpacity="0.22" stroke={strokeColor} strokeWidth="1.5" />
      <path
        d="M22 6L26 17.5L38 22L26 26.5L22 38L18 26.5L6 22L18 17.5L22 6Z"
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth="1.3"
      />
      <circle cx="22" cy="22" r="4.5" fill="#FFFDF5" />
    </svg>
  );
};

export const GenshinStarIcon: React.FC<IconProps & { color?: string }> = ({
  className = '',
  size = 20,
  color = '#FFCE45',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 1.8L14.85 8.55L22.1 9.25L16.65 14.05L18.25 21.2L12 17.45L5.75 21.2L7.35 14.05L1.9 9.25L9.15 8.55L12 1.8Z"
      fill={color}
      stroke="#FFF6D1"
      strokeOpacity="0.55"
      strokeWidth="0.7"
    />
  </svg>
);

export const EpitomizedPathEmblem: React.FC<IconProps & { active?: boolean }> = ({
  className = '',
  size = 44,
  active = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
    <circle
      cx="28"
      cy="28"
      r="24"
      fill={active ? 'rgba(184, 132, 48, 0.28)' : 'rgba(26, 34, 58, 0.72)'}
      stroke={active ? '#F5D387' : '#D3BC8E'}
      strokeWidth="2"
    />
    <circle
      cx="28"
      cy="28"
      r="19"
      stroke={active ? '#FFF2C6' : '#D3BC8E'}
      strokeOpacity="0.55"
      strokeWidth="1.2"
      strokeDasharray="3 3"
    />
    <path
      d="M28 11L32.5 23.5L45 28L32.5 32.5L28 45L23.5 32.5L11 28L23.5 23.5L28 11Z"
      fill={active ? '#FFE08A' : '#E7D5AE'}
    />
    <path
      d="M18 38L38 18"
      stroke={active ? '#FFFFFF' : '#2A334D'}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

export const ELEMENT_COLORS: Record<ElementType, string> = {
  Anemo: '#74C2A8',
  Geo: '#FAB632',
  Electro: '#AF8EC1',
  Dendro: '#A5C83B',
  Hydro: '#4CC2F1',
  Pyro: '#EF7938',
  Cryo: '#9FD6E3',
};

export const ElementEmblem: React.FC<{
  element: ElementType;
  size?: number;
  className?: string;
}> = ({ element, size = 32, className = '' }) => {
  const color = ELEMENT_COLORS[element];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-label={`${element} element`}
    >
      {element === 'Anemo' && (
        <g fill={color}>
          <path d="M20 5C13 5 8 10.5 8 17.5C8 22 10.5 25.5 14 27.2C12 24.5 12 20.5 14.5 18C17 15.5 21 15.5 23.5 18C25.5 20 25 23.5 22.8 25C26.5 25 30 21.5 30 17C30 10.4 25.5 5 20 5Z" />
          <path d="M13 30C16 33 22 34.5 27.5 31.5C31.5 29.3 33.5 25.2 33 21C31.5 26 27 29.2 21.5 29.2C18.5 29.2 15.5 29.6 13 30Z" />
        </g>
      )}
      {element === 'Geo' && (
        <g fill={color}>
          <path d="M20 4L34 15L29 34H11L6 15L20 4ZM20 10.5L12.5 16.8L15.4 28.5H24.6L27.5 16.8L20 10.5Z" />
          <path d="M20 15L24.2 19.8L20 25.2L15.8 19.8L20 15Z" />
        </g>
      )}
      {element === 'Electro' && (
        <g fill={color}>
          <path d="M20 5C12 5 6 11.4 6 19.5C6 27.6 12.2 34 20 34C27.8 34 34 27.6 34 19.5C34 11.4 28 5 20 5ZM20 10.5C25 10.5 29 14.5 29 19.5C29 24.5 25 28.5 20 28.5C15 28.5 11 24.5 11 19.5C11 14.5 15 10.5 20 10.5Z" fillOpacity="0.35" />
          <path d="M22.5 7L12.5 21H19.5L17.5 33L27.5 18.5H20.5L22.5 7Z" />
        </g>
      )}
      {element === 'Dendro' && (
        <g fill={color}>
          <path d="M20 5C13.5 10.5 9.5 16.2 9.5 22.8C9.5 29 14.2 34 20 34C25.8 34 30.5 29 30.5 22.8C30.5 16.2 26.5 10.5 20 5ZM20 12.5C23.4 16 25.3 19.3 25.3 22.8C25.3 26.2 23 28.8 20 28.8C17 28.8 14.7 26.2 14.7 22.8C14.7 19.3 16.6 16 20 12.5Z" />
          <path d="M20 15.5L22.8 21.8L20 26.2L17.2 21.8L20 15.5Z" />
        </g>
      )}
      {element === 'Hydro' && (
        <g fill={color}>
          <path d="M20 5C15.8 12.5 9.5 18.5 9.5 24.5C9.5 30.2 14.2 34.5 20 34.5C25.8 34.5 30.5 30.2 30.5 24.5C30.5 18.5 24.2 12.5 20 5Z" />
          <circle cx="20" cy="24.5" r="5" fill="#E8FAFF" fillOpacity="0.6" />
        </g>
      )}
      {element === 'Pyro' && (
        <g fill={color}>
          <path d="M20.5 4.5C22.5 11 16 14 16 20C16 22.8 17.8 25 20.3 25C22.8 25 24.8 22.8 24.8 19.8C24.8 17.5 23.8 15.8 23.4 14C27.8 16.5 30.8 20.6 30.8 25.2C30.8 30.6 26.1 35 20 35C13.9 35 9.2 30.6 9.2 24.8C9.2 18.4 14.4 11.4 20.5 4.5Z" />
        </g>
      )}
      {element === 'Cryo' && (
        <g stroke={color} strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d="M20 5V35M7 12.5L33 27.5M33 12.5L7 27.5" />
          <path d="M20 13L26 16.5V23.5L20 27L14 23.5V16.5L20 13Z" fill={color} fillOpacity="0.3" />
        </g>
      )}
    </svg>
  );
};

export const WeaponTypeIcon: React.FC<{
  weaponType: WeaponType;
  size?: number;
  className?: string;
}> = ({ weaponType, size = 28, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-label={weaponType}>
    {weaponType === 'Sword' && (
      <path d="M27 5L29 7L15 21L18 24L16 26L13 23L9 27L7 25L11 21L8 18L10 16L13 19L27 5Z" fill="currentColor" />
    )}
    {weaponType === 'Claymore' && (
      <path d="M26 4L31 9L17 23L20 26L18 28L14 24L9 29L6 26L11 21L7 17L9 15L12 18L26 4Z" fill="currentColor" />
    )}
    {weaponType === 'Polearm' && (
      <path d="M29 4L25 14L22 11L9 24L7 29L12 27L25 14L22 11L29 4Z" fill="currentColor" />
    )}
    {weaponType === 'Bow' && (
      <path d="M25 6C17 7 11 13 10 21L13 24C14 17.5 18.5 13 25 12L28 9L25 6ZM9 26L26 9L27.5 10.5L10.5 27.5L9 26Z" fill="currentColor" />
    )}
    {weaponType === 'Catalyst' && (
      <g fill="currentColor">
        <path d="M18 6L28 12V24L18 30L8 24V12L18 6ZM18 10L12 13.6V22.4L18 26L24 22.4V13.6L18 10Z" />
        <circle cx="18" cy="18" r="3" />
      </g>
    )}
  </svg>
);

export const GenshinCloseIcon: React.FC<IconProps> = ({
  className = '',
  size = 20,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 6L18 18M18 6L6 18"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </svg>
);
