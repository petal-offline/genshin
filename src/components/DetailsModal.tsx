import React from 'react';
import { motion } from 'motion/react';
import { getPatchPreset } from '../data/banners';
import {
  STANDARD_5_STAR_CHARACTER_IDS,
  STANDARD_5_STAR_WEAPON_IDS,
  getWishItemById,
} from '../data/catalog';
import type { BannerTabId } from '../types/gacha';
import { GenshinCloseIcon } from './icons/GenshinIcons';

interface DetailsModalProps {
  patchId: string;
  activeTab: BannerTabId;
  onClose: () => void;
}

export const DetailsModal: React.FC<DetailsModalProps> = ({
  patchId,
  activeTab,
  onClose,
}) => {
  const patch = getPatchPreset(patchId);
  const isChar = activeTab === 'char1' || activeTab === 'char2';
  const isWeapon = activeTab === 'weapon';
  const charConfig = activeTab === 'char2' ? patch.char2 : patch.char1;

  const title = isChar
    ? charConfig.bannerName
    : isWeapon
      ? patch.weapon.bannerName
      : patch.standard.bannerName;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wish-details-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090d1b]/74 backdrop-blur-[4px]"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-[1040px] h-[680px] rounded-[16px] bg-[#ede7da] text-[#4c473e] border-[3px] border-[#d3bc8e] shadow-[0_28px_80px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden"
      >
        <div className="pointer-events-none absolute inset-[8px] rounded-[10px] border border-[#c6b595]" />

        <div className="relative z-10 flex items-center justify-between px-[42px] pt-[26px] pb-[18px] border-b border-[#d5c8b0]">
          <div>
            <h2
              id="wish-details-title"
              className="text-[26px] font-bold text-[#4a4337]"
            >
              Details — {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Details"
            className="w-[40px] h-[40px] rounded-full bg-[#d8ceba] hover:bg-[#cbc0aa] text-[#4a4337] flex items-center justify-center transition cursor-pointer"
          >
            <GenshinCloseIcon size={18} />
          </button>
        </div>

        <div className="relative z-10 flex-1 overflow-y-auto gi-scroll px-[44px] py-[26px] space-y-[22px] text-[16px] leading-[1.6]">
          <section className="rounded-[10px] bg-[#f5f0e4] border border-[#d4c7af] p-[20px]">
            <h3 className="text-[19px] font-bold text-[#4a4337] mb-[10px]">
              Drop Rates &amp; Pity Rules
            </h3>
            {isWeapon ? (
              <ul className="space-y-[6px] text-[#575045] list-disc pl-[20px]">
                <li>
                  <strong>5-Star Weapons:</strong> Base probability 0.700%. Soft pity begins at pull 63 (+7.0% per pull through pull 73, then +3.5% per pull). Hard pity guaranteed at pull 80 (100%).
                </li>
                <li>
                  <strong>75/25 &amp; Epitomized Path:</strong> 75% chance for one of the two promotional 5-star weapons. Charting a course sets a maximum of 1 Fate Point; obtaining a non-charted 5-star weapon grants 1 Fate Point and guarantees the charted weapon on the next 5-star drop.
                </li>
                <li>
                  <strong>4-Star Items:</strong> Base probability 6.000% (pulls 1–8), ~66% at pull 9, guaranteed at pull 10.
                </li>
              </ul>
            ) : isChar ? (
              <ul className="space-y-[6px] text-[#575045] list-disc pl-[20px]">
                <li>
                  <strong>5-Star Characters:</strong> Base probability 0.600% (pulls 1–73). Soft pity starts at pull 74 (+6.0% per pull). Hard pity guaranteed at pull 90 (100%). Shared pity between Character Event Wish and Character Event Wish-2.
                </li>
                <li>
                  <strong>50/50 &amp; Capturing Radiance:</strong> First 5-star has a 50% chance to be the promotional character. Losing 50/50 checks Capturing Radiance (scales with consecutive losses, 100% at counter 3) before granting a Standard 5-star and guaranteeing the next 5-star.
                </li>
                <li>
                  <strong>4-Star Items:</strong> Base probability 5.100% (pulls 1–8), 56.1% at pull 9, guaranteed at pull 10. If 5-star and 4-star pity collide, 5-star takes priority and the guaranteed 4-star shifts to the next pull.
                </li>
              </ul>
            ) : (
              <ul className="space-y-[6px] text-[#575045] list-disc pl-[20px]">
                <li>
                  <strong>5-Star Items:</strong> Base probability 0.600% (pulls 1–73), soft pity at pull 74 (+6.0%/pull), hard pity at pull 90. Equal split across 8 Standard 5-star characters and 10 Standard 5-star weapons.
                </li>
                <li>
                  <strong>4-Star Items:</strong> Base probability 5.100%, hard pity at pull 10.
                </li>
              </ul>
            )}
          </section>

          <section className="rounded-[10px] bg-[#f5f0e4] border border-[#d4c7af] p-[20px]">
            <h3 className="text-[19px] font-bold text-[#4a4337] mb-[12px]">
              Featured &amp; 5-Star Pool
            </h3>
            {isChar && (
              <div className="space-y-[8px]">
                <div>
                  <span className="font-bold text-[#bd6932]">Promotional 5-Star: </span>
                  <span>{getWishItemById(charConfig.featured5StarId)?.name}</span>
                </div>
                <div>
                  <span className="font-bold text-[#9b4dca]">Promotional 4-Stars: </span>
                  <span>
                    {charConfig.featured4StarIds
                      .map((id) => getWishItemById(id)?.name)
                      .join(', ')}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-[#5a5347]">Standard 5-Star Pool: </span>
                  <span>
                    {STANDARD_5_STAR_CHARACTER_IDS.map(
                      (id) => getWishItemById(id)?.name,
                    ).join(', ')}
                  </span>
                </div>
              </div>
            )}

            {isWeapon && (
              <div className="space-y-[8px]">
                <div>
                  <span className="font-bold text-[#bd6932]">Promotional 5-Star Weapons: </span>
                  <span>
                    {patch.weapon.featured5StarIds
                      .map((id) => getWishItemById(id)?.name)
                      .join(' · ')}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-[#9b4dca]">Promotional 4-Star Weapons: </span>
                  <span>
                    {patch.weapon.featured4StarIds
                      .map((id) => getWishItemById(id)?.name)
                      .join(', ')}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-[#5a5347]">Standard 5-Star Weapons: </span>
                  <span>
                    {STANDARD_5_STAR_WEAPON_IDS.map(
                      (id) => getWishItemById(id)?.name,
                    ).join(', ')}
                  </span>
                </div>
              </div>
            )}

            {!isChar && !isWeapon && (
              <div className="space-y-[8px]">
                <div>
                  <span className="font-bold text-[#bd6932]">Standard 5-Star Characters (8): </span>
                  <span>
                    {STANDARD_5_STAR_CHARACTER_IDS.map(
                      (id) => getWishItemById(id)?.name,
                    ).join(', ')}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-[#bd6932]">Standard 5-Star Weapons (10): </span>
                  <span>
                    {STANDARD_5_STAR_WEAPON_IDS.map(
                      (id) => getWishItemById(id)?.name,
                    ).join(', ')}
                  </span>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-[10px] bg-[#f5f0e4] border border-[#d4c7af] p-[20px]">
            <h3 className="text-[19px] font-bold text-[#4a4337] mb-[8px]">
              Duplicate Conversion &amp; Starglitter
            </h3>
            <p className="text-[#575045]">
              3-Star Weapon: +15 Masterless Stardust · 4-Star Weapon: +2 Masterless Starglitter · 5-Star Weapon: +10 Masterless Starglitter · 4-Star Character Duplicate (C1–C6): +1 Stella Fortuna &amp; +2 Starglitter (C7+: +5 Starglitter) · 5-Star Character Duplicate (C1–C6): +1 Stella Fortuna &amp; +10 Starglitter (C7+: +1 Masterless Stella Fortuna &amp; +25 Starglitter).
            </p>
          </section>
        </div>
      </motion.div>
    </div>
  );
};
