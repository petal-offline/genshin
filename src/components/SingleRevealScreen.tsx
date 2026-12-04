import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import type { WishResult } from '../types/gacha';
import {
  ELEMENT_COLORS,
  ElementEmblem,
  GenshinStarIcon,
  StardustIcon,
  StarglitterIcon,
  StellaFortunaIcon,
  WeaponTypeIcon,
} from './icons/GenshinIcons';
import { ResilientArt } from './ResilientArt';
import { StarParticlesCanvas } from './StarParticlesCanvas';

interface SingleRevealScreenProps {
  result: WishResult;
  index: number;
  total: number;
  onNext: () => void;
  onSkipToSummary: () => void;
}

export const SingleRevealScreen: React.FC<SingleRevealScreenProps> = ({
  result,
  index,
  total,
  onNext,
  onSkipToSummary,
}) => {
  const { item, rewards, isCapturingRadiance } = result;
  const [revealed, setRevealed] = useState(false);

  // Brief silhouette snap into full-color splash art (authentic ~220ms silhouette beat)
  useEffect(() => {
    setRevealed(false);
    const timer = window.setTimeout(() => setRevealed(true), 220);
    return () => window.clearTimeout(timer);
  }, [result.uid]);

  const starColor =
    item.rarity === 5 ? '#FFCA45' : item.rarity === 4 ? '#D094FF' : '#7BC2FF';

  const auraColor = item.element
    ? ELEMENT_COLORS[item.element]
    : item.rarity === 5
      ? '#F2B94B'
      : item.rarity === 4
        ? '#A664E8'
        : '#4E94E8';

  const flashColor = isCapturingRadiance
    ? 'rgba(255, 198, 240, 0.95)'
    : item.rarity === 5
      ? 'rgba(255, 242, 194, 0.95)'
      : item.rarity === 4
        ? 'rgba(232, 206, 255, 0.92)'
        : 'rgba(218, 238, 255, 0.9)';

  const hasConversionBox =
    rewards.starglitter > 0 ||
    rewards.stardust > 0 ||
    rewards.stellaFortuna > 0 ||
    rewards.masterlessStellaFortuna > 0;

  return (
    <div
      data-testid="single-reveal-stage"
      onClick={onNext}
      role="button"
      tabIndex={0}
      aria-label={`Revealed ${item.name} (${item.rarity}-star). Click to continue.`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onNext();
        }
      }}
      className="relative w-[1920px] h-[1080px] overflow-hidden bg-[#0c1328] cursor-pointer select-none"
    >
      {/* Starry deep navy sky */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, #1d2c54 0%, #101936 55%, #070b1a 100%)',
        }}
      />
      <StarParticlesCanvas />

      {/* Elemental / Rarity Aura Glow Behind Splash */}
      <motion.div
        key={`aura-${result.uid}`}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 0.78, scale: 1.05 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[980px] h-[980px] rounded-full blur-[95px]"
        style={{
          background: `radial-gradient(circle, ${auraColor}99 0%, ${auraColor}30 45%, transparent 72%)`,
        }}
      />

      {/* Decorative rotating constellation ring behind character/weapon */}
      <motion.div
        key={`ring-${result.uid}`}
        initial={{ opacity: 0, scale: 0.85, rotate: -14 }}
        animate={{ opacity: 0.28, scale: 1, rotate: 12 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[780px] rounded-full border border-[#f2dca4]/55"
      />

      {/* Character / Weapon Splash Art with Silhouette-to-Color Snap & Zoom-Out Easing */}
      <motion.div
        key={`art-${result.uid}`}
        initial={{ scale: 1.2, opacity: 0.9 }}
        animate={{ scale: 1.0, opacity: 1 }}
        transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <div
          className={`relative transition-[filter] duration-200 ${
            item.category === 'character'
              ? 'w-[1440px] h-[940px]'
              : 'w-[760px] h-[760px]'
          }`}
          style={{
            filter: revealed
              ? 'brightness(1) drop-shadow(0 24px 48px rgba(0,0,0,0.65))'
              : 'brightness(0) contrast(1.4)',
          }}
        >
          <ResilientArt
            item={item}
            className="w-full h-full rounded-[16px]"
            imgClassName={
              item.category === 'character'
                ? 'w-full h-full object-contain'
                : 'w-full h-full object-contain p-[36px]'
            }
          />
        </div>
      </motion.div>

      {/* Brief Entry Flash */}
      <motion.div
        key={`flash-${result.uid}`}
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.36, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0 z-40"
        style={{ backgroundColor: flashColor }}
      />

      {/* Top-Left Pull Index Indicator (Multi-pull only) */}
      {total > 1 && (
        <div className="absolute top-[36px] left-[52px] z-20 text-[18px] font-semibold text-[#e6dfd1]/80 tracking-wide">
          {index + 1} / {total}
        </div>
      )}

      {/* Top-Right Skip Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSkipToSummary();
        }}
        aria-label="Skip to wish summary"
        className="absolute top-[36px] right-[48px] z-30 flex items-center gap-[8px] px-[26px] py-[10px] rounded-full bg-black/45 hover:bg-black/65 border border-white/35 text-[#f6f1e4] text-[20px] font-semibold tracking-wide backdrop-blur-sm transition cursor-pointer"
      >
        <span>Skip</span>
        <span aria-hidden="true">»</span>
      </button>

      {/* Capturing Radiance Special Banner */}
      {isCapturingRadiance && (
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.35 }}
          className="absolute top-[42px] left-1/2 -translate-x-1/2 z-30 px-[28px] py-[8px] rounded-full bg-gradient-to-r from-[#b54aa8]/85 via-[#e5a852]/90 to-[#b54aa8]/85 border border-[#ffe4f8] text-[#fffdf8] text-[18px] font-bold tracking-[0.14em] uppercase shadow-[0_0_28px_rgba(255,168,236,0.65)]"
        >
          Capturing Radiance
        </motion.div>
      )}

      {/* Bottom-Left: Element Icon + Item Name + Staggered Stars + NEW Badge */}
      <motion.div
        key={`info-${result.uid}`}
        initial={{ opacity: 0, x: -34 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.16, duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
        className="absolute left-[76px] bottom-[96px] z-20 flex items-center gap-[22px] bg-[#0c1328]/65 backdrop-blur-md px-[28px] py-[20px] rounded-[14px] border border-[#e3cfa2]/35 shadow-[0_14px_38px_rgba(0,0,0,0.55)]"
      >
        <div className="shrink-0">
          {item.element ? (
            <ElementEmblem
              element={item.element}
              size={68}
              className="drop-shadow-[0_0_16px_rgba(255,255,255,0.35)]"
            />
          ) : (
            <WeaponTypeIcon
              weaponType={item.weaponType}
              size={60}
              className="text-[#f3d893] drop-shadow-[0_0_16px_rgba(243,216,147,0.4)]"
            />
          )}
        </div>

        <div>
          <div className="flex items-center gap-[14px]">
            <h2 className="text-[44px] font-bold text-[#faf6ec] leading-tight drop-shadow-[0_3px_10px_rgba(0,0,0,0.75)]">
              {item.name}
            </h2>
            {rewards.isNew && (
              <span className="px-[12px] py-[3px] rounded-[6px] bg-gradient-to-r from-[#f7c845] to-[#e8982e] text-[#281c08] text-[16px] font-extrabold tracking-[0.08em] shadow">
                NEW
              </span>
            )}
          </div>

          <div className="flex items-center gap-[6px] mt-[8px]">
            {Array.from({ length: item.rarity }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.2, rotate: -30 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{
                  delay: 0.24 + i * 0.065,
                  duration: 0.24,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <GenshinStarIcon size={28} color={starColor} />
              </motion.div>
            ))}
            <span className="ml-[10px] text-[16px] text-[#dcd3c0] font-medium">
              {item.category === 'character'
                ? `${item.element} · ${item.weaponType}`
                : item.weaponType}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Bottom-Right: Authentic Duplicate / Starglitter / Stella Fortuna Conversion Box */}
      {hasConversionBox && (
        <motion.div
          key={`reward-${result.uid}`}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.32, duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="absolute right-[76px] bottom-[96px] z-20 flex items-center gap-[14px] bg-[#141c33]/82 backdrop-blur-md border border-[#d3bc8e]/50 rounded-[12px] px-[22px] py-[16px] shadow-[0_14px_36px_rgba(0,0,0,0.55)]"
        >
          <div className="text-[14px] font-semibold text-[#d3bc8e] pr-[6px] border-r border-[#d3bc8e]/30">
            <div>Bonus</div>
            <div>Obtained</div>
          </div>

          {rewards.stellaFortuna > 0 && (
            <div className="flex items-center gap-[10px] bg-[#222c4a] px-[14px] py-[8px] rounded-[10px] border border-[#e3c27a]/45">
              <StellaFortunaIcon
                size={36}
                rarity={item.rarity === 5 ? 5 : 4}
              />
              <div>
                <div className="text-[15px] font-semibold text-[#faf4e8]">
                  Stella Fortuna
                </div>
                <div className="text-[13px] text-[#f3cf78] font-bold">
                  ×{rewards.stellaFortuna}
                  {typeof rewards.constellationAfter === 'number'
                    ? ` (C${Math.min(6, rewards.constellationAfter)})`
                    : ''}
                </div>
              </div>
            </div>
          )}

          {rewards.masterlessStellaFortuna > 0 && (
            <div className="flex items-center gap-[10px] bg-[#2a1f47] px-[14px] py-[8px] rounded-[10px] border border-[#f5a8f0]/60">
              <StellaFortunaIcon size={36} masterless rarity={5} />
              <div>
                <div className="text-[15px] font-semibold text-[#fff1fd]">
                  Masterless Stella Fortuna
                </div>
                <div className="text-[13px] text-[#ffbbf5] font-bold">
                  ×{rewards.masterlessStellaFortuna} (C7+)
                </div>
              </div>
            </div>
          )}

          {rewards.starglitter > 0 && (
            <div className="flex items-center gap-[10px] bg-[#222c4a] px-[14px] py-[8px] rounded-[10px] border border-[#e3c27a]/45">
              <StarglitterIcon size={32} />
              <div>
                <div className="text-[15px] font-semibold text-[#faf4e8]">
                  Masterless Starglitter
                </div>
                <div className="text-[14px] text-[#f5cf72] font-bold">
                  ×{rewards.starglitter}
                </div>
              </div>
            </div>
          )}

          {rewards.stardust > 0 && (
            <div className="flex items-center gap-[10px] bg-[#222c4a] px-[14px] py-[8px] rounded-[10px] border border-[#b28ef5]/45">
              <StardustIcon size={32} />
              <div>
                <div className="text-[15px] font-semibold text-[#faf4e8]">
                  Masterless Stardust
                </div>
                <div className="text-[14px] text-[#cbb0ff] font-bold">
                  ×{rewards.stardust}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}

      <div className="pointer-events-none absolute bottom-[26px] left-1/2 -translate-x-1/2 text-[15px] tracking-wider text-white/55">
        Click anywhere to continue
      </div>
    </div>
  );
};
