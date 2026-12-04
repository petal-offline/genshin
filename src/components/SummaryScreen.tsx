import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import type { WishResult } from '../types/gacha';
import {
  ElementEmblem,
  GenshinCloseIcon,
  GenshinStarIcon,
  StardustIcon,
  StarglitterIcon,
  StellaFortunaIcon,
  WeaponTypeIcon,
} from './icons/GenshinIcons';
import { ResilientArt } from './ResilientArt';
import { StarParticlesCanvas } from './StarParticlesCanvas';

interface SummaryScreenProps {
  results: WishResult[];
  onClose: () => void;
}

export const SummaryScreen: React.FC<SummaryScreenProps> = ({
  results,
  onClose,
}) => {
  // Official Genshin 10-Pull Summary sorts highest rarity first, characters before weapons
  const sortedResults = useMemo(() => {
    return [...results].sort((a, b) => {
      if (b.item.rarity !== a.item.rarity) return b.item.rarity - a.item.rarity;
      if (a.item.category !== b.item.category) {
        return a.item.category === 'character' ? -1 : 1;
      }
      return 0;
    });
  }, [results]);

  return (
    <div
      data-testid="summary-stage"
      className="relative w-[1920px] h-[1080px] overflow-hidden bg-[#0a1024] select-none flex flex-col items-center justify-center"
    >
      {/* Starry Backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, #1e2d57 0%, #101936 56%, #070b1a 100%)',
        }}
      />
      <StarParticlesCanvas />

      {/* Top-Right Close Button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close wish summary"
        className="absolute top-[36px] right-[48px] z-30 w-[52px] h-[52px] rounded-full bg-[#ece5d8] hover:bg-white text-[#353d50] border-2 border-[#d3bc8e] shadow-[0_6px_22px_rgba(0,0,0,0.55)] flex items-center justify-center transition active:scale-95 cursor-pointer"
      >
        <GenshinCloseIcon size={24} />
      </button>

      {/* 10 Vertical Skewed/Framed Cards in Single Horizontal Row */}
      <div className="relative z-20 flex items-center justify-center gap-[8px] px-[44px] w-full">
        {sortedResults.map((res, idx) => {
          const { item, rewards } = res;
          // Stagger smoothly right-to-left (index 9 first -> index 0 last, fast crisp sweep)
          const reverseIdx = sortedResults.length - 1 - idx;
          const staggerDelay = reverseIdx * 0.055;

          const beamColor =
            item.rarity === 5
              ? 'rgba(255, 198, 66, 0.92)'
              : item.rarity === 4
                ? 'rgba(176, 102, 245, 0.88)'
                : 'rgba(84, 160, 255, 0.72)';

          const borderColor =
            item.rarity === 5
              ? '#f7cf6a'
              : item.rarity === 4
                ? '#c388ff'
                : '#72b4ff';

          const starColor =
            item.rarity === 5
              ? '#FFCE45'
              : item.rarity === 4
                ? '#D8A3FF'
                : '#83C7FF';

          return (
            <motion.div
              key={res.uid}
              initial={{ opacity: 0, x: 90, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{
                delay: staggerDelay,
                duration: 0.34,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative flex flex-col items-center w-[174px] shrink-0"
            >
              {/* Rarity Vertical Glow Beam */}
              <div
                className="pointer-events-none absolute -top-[150px] -bottom-[80px] left-1/2 -translate-x-1/2 w-[110px] blur-[28px] opacity-55"
                style={{
                  background: `linear-gradient(180deg, transparent 0%, ${beamColor} 45%, ${beamColor} 65%, transparent 100%)`,
                }}
              />

              {/* Skewed Vertical Card */}
              <div
                className="gi-summary-card relative w-[166px] h-[590px] bg-[#161f38] overflow-hidden shadow-[0_18px_42px_rgba(0,0,0,0.7)]"
                style={{
                  boxShadow: `inset 0 0 0 2px ${borderColor}`,
                }}
              >
                {/* Rarity Gradient Background */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      item.rarity === 5
                        ? 'linear-gradient(180deg, #4f3715 0%, #8c5f1f 48%, #251c16 100%)'
                        : item.rarity === 4
                          ? 'linear-gradient(180deg, #321f54 0%, #58358c 48%, #1d1633 100%)'
                          : 'linear-gradient(180deg, #1b3157 0%, #2c4e82 48%, #141e33 100%)',
                  }}
                />

                {/* Vertical Cropped Splash Art */}
                <ResilientArt
                  item={item}
                  className="absolute inset-0 w-full h-full"
                  imgClassName={
                    item.category === 'character'
                      ? 'w-full h-full object-cover object-top scale-125'
                      : 'w-full h-full object-contain p-[16px] scale-110'
                  }
                />

                {/* Bottom Card Scrim */}
                <div
                  className="absolute inset-x-0 bottom-0 h-[210px]"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(11,16,32,0) 0%, rgba(11,16,32,0.86) 62%, rgba(9,13,26,0.98) 100%)',
                  }}
                />

                {/* NEW Badge */}
                {rewards.isNew && (
                  <div className="absolute top-[16px] right-[20px] z-20 px-[8px] py-[2px] rounded bg-gradient-to-r from-[#f8cc4b] to-[#e6982a] text-[#281b07] text-[12px] font-extrabold tracking-wider shadow">
                    NEW
                  </div>
                )}

                {/* Capturing Radiance Tag */}
                {res.isCapturingRadiance && (
                  <div className="absolute top-[46px] left-1/2 -translate-x-1/2 z-20 px-[7px] py-[2px] rounded bg-[#d95eb8]/90 text-white text-[10px] font-bold whitespace-nowrap shadow">
                    RADIANCE
                  </div>
                )}

                {/* Element / Weapon Icon + Name + Stars */}
                <div className="absolute inset-x-0 bottom-[22px] z-20 flex flex-col items-center px-[16px] text-center">
                  {item.element ? (
                    <ElementEmblem element={item.element} size={36} />
                  ) : (
                    <WeaponTypeIcon
                      weaponType={item.weaponType}
                      size={32}
                      className="text-[#f3d893]"
                    />
                  )}

                  <div className="mt-[8px] text-[14px] font-bold text-[#faf4e8] leading-tight line-clamp-2 drop-shadow">
                    {item.name}
                  </div>

                  <div className="flex items-center justify-center gap-[2px] mt-[8px]">
                    {Array.from({ length: item.rarity }).map((_, s) => (
                      <GenshinStarIcon key={s} size={15} color={starColor} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Underneath Card: Starglitter / Stardust / Stella Fortuna Badges */}
              <div className="mt-[14px] min-h-[54px] flex items-center justify-center gap-[6px] flex-wrap">
                {rewards.stellaFortuna > 0 && (
                  <div className="flex items-center gap-[4px] bg-[#1a223b]/90 border border-[#e3c37f]/55 rounded-[8px] px-[8px] py-[4px]">
                    <StellaFortunaIcon
                      size={20}
                      rarity={item.rarity === 5 ? 5 : 4}
                    />
                    <span className="text-[12px] font-bold text-[#f7d887]">
                      ×{rewards.stellaFortuna}
                    </span>
                  </div>
                )}
                {rewards.masterlessStellaFortuna > 0 && (
                  <div className="flex items-center gap-[4px] bg-[#2a1d47]/90 border border-[#f5a8f0]/65 rounded-[8px] px-[8px] py-[4px]">
                    <StellaFortunaIcon size={20} masterless rarity={5} />
                    <span className="text-[12px] font-bold text-[#ffc4f7]">
                      ×{rewards.masterlessStellaFortuna}
                    </span>
                  </div>
                )}
                {rewards.starglitter > 0 && (
                  <div className="flex items-center gap-[4px] bg-[#1a223b]/90 border border-[#e3c37f]/55 rounded-[8px] px-[8px] py-[4px]">
                    <StarglitterIcon size={18} />
                    <span className="text-[13px] font-bold text-[#f6d57a]">
                      +{rewards.starglitter}
                    </span>
                  </div>
                )}
                {rewards.stardust > 0 && (
                  <div className="flex items-center gap-[4px] bg-[#1a223b]/90 border border-[#b28ef5]/45 rounded-[8px] px-[8px] py-[4px]">
                    <StardustIcon size={18} />
                    <span className="text-[13px] font-bold text-[#cfb5ff]">
                      +{rewards.stardust}
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
