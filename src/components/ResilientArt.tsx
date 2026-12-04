import React, { useEffect, useState } from 'react';
import { getIconCandidates, getSplashCandidates } from '../data/catalog';
import { useAssetOverrides } from '../engine/assetOverrides';
import type { WishItem } from '../types/gacha';
import {
  ELEMENT_COLORS,
  ElementEmblem,
  WeaponTypeIcon,
} from './icons/GenshinIcons';

interface ResilientArtProps {
  item: WishItem;
  variant?: 'splash' | 'icon' | 'card';
  className?: string;
  imgClassName?: string;
  alt?: string;
  customUrl?: string;
}

export const ResilientArt: React.FC<ResilientArtProps> = ({
  item,
  variant = 'splash',
  className = '',
  imgClassName = 'w-full h-full object-cover',
  alt,
  customUrl,
}) => {
  const { getOverrideUrl } = useAssetOverrides();
  const overrideKey =
    item.category === 'character'
      ? `character:${item.id}`
      : `weapon:${item.id}`;
  const overrideUrl = getOverrideUrl(overrideKey);

  const candidates = React.useMemo(() => {
    const base =
      variant === 'icon'
        ? getIconCandidates(item, overrideUrl)
        : getSplashCandidates(item, overrideUrl);
    return customUrl ? [customUrl, ...base] : base;
  }, [item, variant, customUrl, overrideUrl]);

  const [index, setIndex] = useState(0);
  const [exhausted, setExhausted] = useState(false);

  useEffect(() => {
    setIndex(0);
    setExhausted(false);
  }, [item.id, variant, customUrl, overrideUrl]);

  const handleError = () => {
    if (index + 1 < candidates.length) {
      setIndex((i) => i + 1);
    } else {
      setExhausted(true);
    }
  };

  const accent = item.element
    ? ELEMENT_COLORS[item.element]
    : item.rarity === 5
      ? '#E9B957'
      : item.rarity === 4
        ? '#A86BE8'
        : '#5A9BE6';

  if (exhausted || candidates.length === 0) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden ${className}`}
        style={{
          background: `radial-gradient(circle at 50% 35%, ${accent}55 0%, rgba(22, 30, 54, 0.94) 68%, rgba(12, 16, 30, 0.98) 100%)`,
        }}
        aria-label={alt ?? item.name}
      >
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, ${accent} 1px, transparent 1px)`,
            backgroundSize: '22px 22px',
          }}
        />
        {item.element ? (
          <ElementEmblem
            element={item.element}
            size={variant === 'icon' ? 32 : 84}
            className="relative z-10 drop-shadow-[0_0_24px_rgba(255,255,255,0.35)]"
          />
        ) : (
          <WeaponTypeIcon
            weaponType={item.weaponType}
            size={variant === 'icon' ? 28 : 76}
            className="relative z-10 text-[#f3d893] drop-shadow-[0_0_20px_rgba(243,216,147,0.45)]"
          />
        )}
        {variant !== 'icon' && (
          <div className="relative z-10 mt-3 px-3 text-center">
            <div className="text-sm font-semibold tracking-wide text-[#f4efe3] drop-shadow">
              {item.name}
            </div>
            <div className="text-[11px] text-[#d3bc8e]/85 mt-0.5">
              {item.element ? `${item.element} · ${item.weaponType}` : item.weaponType}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        src={candidates[index]}
        alt={alt ?? item.name}
        referrerPolicy="no-referrer"
        onError={handleError}
        className={imgClassName}
        draggable={false}
      />
    </div>
  );
};
