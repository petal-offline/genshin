import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getPatchPreset } from '../data/banners';
import { getWishItemById } from '../data/catalog';
import { GenshinCloseIcon, GenshinStarIcon } from './icons/GenshinIcons';
import { ResilientArt } from './ResilientArt';

interface EpitomizedPathModalProps {
  patchId: string;
  currentTargetId: string | null;
  fatePoints: number;
  onSelectTarget: (weaponId: string | null) => void;
  onClose: () => void;
}

export const EpitomizedPathModal: React.FC<EpitomizedPathModalProps> = ({
  patchId,
  currentTargetId,
  fatePoints,
  onSelectTarget,
  onClose,
}) => {
  const patch = getPatchPreset(patchId);
  const featured = patch.weapon.featured5StarIds.map(
    (id) => getWishItemById(id)!,
  );

  const [selectedId, setSelectedId] = useState<string>(
    currentTargetId ?? featured[0].id,
  );
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  const isCourseActive = currentTargetId !== null;
  const activeWeapon =
    featured.find((w) => w.id === (isCourseActive ? currentTargetId : selectedId)) ??
    featured[0];

  const handleChartCourse = () => {
    onSelectTarget(selectedId);
    onClose();
  };

  const handleConfirmCancelCourse = () => {
    setConfirmCancelOpen(false);
    onSelectTarget(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="epitomized-path-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090d1b]/65"
      onClick={onClose}
    >
      {/* Authentic Open Two-Page Cream Parchment Book */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-[1240px] h-[730px] rounded-[12px] bg-[#f4f0e8] border-[2px] border-[#dfd6c5] shadow-[0_24px_70px_rgba(6,10,24,0.72)] overflow-visible"
      >
        {/* Subtle outer book edge accent */}
        <div
          className="pointer-events-none absolute inset-[8px] rounded-[8px] border border-[#e3dacb]"
          aria-hidden="true"
        />

        {/* LEFT PAGE: Bookmark Ribbon + Official Epitomized Path Rules */}
        <div className="relative flex-1 flex flex-col pl-[48px] pr-[42px] pt-[34px] pb-[38px] border-r border-[#dfd6c6]">
          {/* Hanging Dark Slate-Blue Bookmark Ribbon */}
          <div
            className="absolute left-[34px] -top-[6px] w-[50px] h-[112px] z-20 flex flex-col items-center pt-[46px] shadow-[0_4px_10px_rgba(20,30,52,0.3)]"
            style={{
              background:
                'linear-gradient(180deg, #4b6182 0%, #3d5270 78%, #344763 100%)',
              clipPath: 'polygon(0 0, 100% 0, 100% 84%, 50% 100%, 0 84%)',
            }}
          >
            <div className="pointer-events-none absolute inset-[3px] border border-[#b6a684]/55" />
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M8 1L9.6 6.4L15 8L9.6 9.6L8 15L6.4 9.6L1 8L6.4 6.4L8 1Z"
                fill="#ede0b8"
              />
            </svg>
          </div>

          {/* Warm Parchment Header Strip */}
          <div className="ml-[28px] mb-[20px] pl-[42px] pr-[24px] py-[14px] rounded-r-[6px] bg-gradient-to-r from-[#e7dfd1] to-[#ede6da]">
            <h2
              id="epitomized-path-title"
              className="text-[28px] font-bold tracking-[0.01em] text-[#8a6a42]"
            >
              Epitomized Path
            </h2>
          </div>

          {/* Scrollable Official Rules Copy */}
          <div className="flex-1 overflow-y-auto gi-scroll pr-[18px] text-[19px] leading-[1.58] text-[#7a6f62] font-medium space-y-[10px]">
            <p>&ldquo;Epitomized Path&rdquo; is a mechanic included in this &ldquo;Epitome Invocation&rdquo;:</p>
            <p>
              · Once you have charted a course towards your chosen weapon, you
              will obtain 1 Fate Point upon{' '}
              <span className="text-[#e89524] font-semibold">
                receiving a 5-star weapon that is not the one you chose.
              </span>
            </p>
            <p>
              · Once you have accumulated enough Fate Points, your next 5-star
              weapon will be the one you chose through &ldquo;Epitomized
              Path.&rdquo;
            </p>
            <p>
              · Your Fate Points{' '}
              <span className="text-[#e89524] font-semibold">
                will be reset upon obtaining an &ldquo;Epitomized Path&rdquo;
                weapon
              </span>{' '}
              during this &ldquo;Epitome Invocation.&rdquo;
            </p>
            <p>
              · If you do not choose a weapon, wishes will not accumulate Fate
              Points.
            </p>
            <p>
              · You can change or cancel your chosen weapon at any time. Doing
              so will reset your accumulated Fate Points.
            </p>
          </div>
        </div>

        {/* Center Book Spine Shadow */}
        <div
          className="pointer-events-none absolute top-[6px] bottom-[6px] left-1/2 -translate-x-1/2 w-[36px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(145,132,112,0) 0%, rgba(145,132,112,0.16) 48%, rgba(255,255,255,0.45) 52%, rgba(145,132,112,0.1) 100%)',
          }}
          aria-hidden="true"
        />

        {/* RIGHT PAGE: Select Weapon / Selected Weapon */}
        <div className="relative flex-1 flex flex-col items-center justify-between px-[54px] pt-[46px] pb-[48px]">
          {/* Top-Right Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Epitomized Path"
            className="absolute right-[28px] top-[24px] w-[42px] h-[42px] rounded-full hover:bg-black/6 text-[#5f687a] flex items-center justify-center transition cursor-pointer"
          >
            <GenshinCloseIcon size={24} />
          </button>

          {/* Header & Ornamental Divider */}
          <div className="w-full flex flex-col items-center">
            <h3 className="text-[30px] font-bold text-[#4a5366] tracking-[0.01em]">
              {isCourseActive ? 'Selected Weapon' : 'Select Weapon'}
            </h3>
            <div className="mt-[18px] w-full flex items-center gap-[10px]">
              <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent to-[#dad0bf]" />
              <span className="w-[7px] h-[7px] rotate-45 bg-[#d6cab6]" />
              <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent to-[#dad0bf]" />
            </div>
          </div>

          {/* Weapon Cards Tray (Select Mode) OR Selected Weapon Compass (Active Mode) */}
          {!isCourseActive ? (
            <div className="w-full flex flex-col items-center">
              <div className="w-full rounded-[6px] bg-[#e9e3d9] py-[34px] px-[28px] flex items-center justify-center gap-[28px]">
                {featured.map((weapon) => {
                  const isSelected = selectedId === weapon.id;
                  return (
                    <button
                      key={weapon.id}
                      type="button"
                      onClick={() => setSelectedId(weapon.id)}
                      className={`relative w-[138px] rounded-[8px] overflow-visible transition cursor-pointer ${
                        isSelected
                          ? 'ring-[4px] ring-[#9ee627] shadow-[0_6px_18px_rgba(120,175,30,0.3)] scale-[1.03]'
                          : 'ring-[2px] ring-[#d5cbb9] hover:ring-[#bfa87c]'
                      }`}
                    >
                      {/* Top-Right Lime Checkmark Badge */}
                      {isSelected && (
                        <span
                          className="absolute -top-[6px] -right-[6px] z-20 w-[26px] h-[26px] rounded-[4px] bg-[#9ee627] text-[#28331a] flex items-center justify-center shadow"
                          aria-hidden="true"
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                          >
                            <path
                              d="M3.2 8.2L6.6 11.6L12.8 4.6"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      )}

                      <div className="rounded-[6px] overflow-hidden bg-[#f7f4ee]">
                        {/* Gold 5★ Weapon Art Box */}
                        <div className="relative h-[124px] bg-gradient-to-b from-[#a86e2e] via-[#c68737] to-[#df9e43] flex items-center justify-center p-[6px]">
                          <ResilientArt
                            item={weapon}
                            variant="icon"
                            className="w-full h-full"
                            imgClassName="w-full h-full object-contain"
                          />
                          {/* 5 Stars Row */}
                          <div className="absolute bottom-[4px] inset-x-0 flex items-center justify-center gap-[1px]">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <GenshinStarIcon key={i} size={15} />
                            ))}
                          </div>
                        </div>

                        {/* Cream Label Bar */}
                        <div className="h-[34px] px-[8px] bg-[#f5f2eb] flex items-center justify-center">
                          <span className="text-[15px] font-semibold text-[#474f63] truncate">
                            {weapon.name}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-[26px] text-center text-[24px] font-bold leading-snug text-[#495266]">
                Chart Course for{' '}
                <span className="text-[#e88b19]">{activeWeapon.name}</span>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center">
              {/* Ornamental Circle Highlight for Active Charted Weapon */}
              <div className="relative w-[196px] h-[196px] rounded-full border-[2px] border-[#dfd4c0] bg-[#ece6da]/75 flex items-center justify-center">
                <div className="w-[144px] rounded-[8px] overflow-hidden ring-[3px] ring-[#d5bc88] shadow-md bg-[#f7f4ee]">
                  <div className="relative h-[126px] bg-gradient-to-b from-[#a86e2e] via-[#c68737] to-[#df9e43] flex items-center justify-center p-[6px]">
                    <ResilientArt
                      item={activeWeapon}
                      variant="icon"
                      className="w-full h-full"
                      imgClassName="w-full h-full object-contain"
                    />
                    <div className="absolute bottom-[4px] inset-x-0 flex items-center justify-center gap-[1px]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <GenshinStarIcon key={i} size={15} />
                      ))}
                    </div>
                  </div>
                  <div className="h-[34px] px-[8px] bg-[#f5f2eb] flex items-center justify-center">
                    <span className="text-[15px] font-semibold text-[#474f63] truncate">
                      {activeWeapon.name}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-[24px] text-center text-[23px] font-bold text-[#495266]">
                Course Set For:{' '}
                <span className="text-[#e88b19]">{activeWeapon.name}</span>
              </div>
            </div>
          )}

          {/* Bottom: Fate Point Pill + Dark Slate Action Button */}
          <div className="w-full flex flex-col items-center gap-[22px]">
            {/* Fate Point Ribbon Pill */}
            <div className="flex items-center justify-center gap-[16px] min-w-[260px] h-[44px] px-[24px] rounded-full bg-[#eae4d8] text-[22px] font-bold text-[#525b6e]">
              <span className="text-[#c5b9a3] text-[16px]" aria-hidden="true">
                ‹
              </span>
              <span>
                Fate Point:{' '}
                <span className="text-[#e88b19]">{fatePoints}</span>/1
              </span>
              <span className="text-[#c5b9a3] text-[16px]" aria-hidden="true">
                ›
              </span>
            </div>

            {!isCourseActive ? (
              <button
                type="button"
                onClick={handleChartCourse}
                className="relative flex items-center justify-center w-[348px] h-[58px] rounded-full bg-[#4a5368] hover:bg-[#566078] active:scale-[0.985] text-[#f5f1e8] text-[22px] font-semibold shadow-[0_6px_16px_rgba(28,34,52,0.35)] border-[2px] border-[#d3c8b4] transition cursor-pointer"
              >
                <span className="absolute left-[14px] w-[32px] h-[32px] rounded-full bg-[#303849] flex items-center justify-center">
                  <span className="w-[14px] h-[14px] rounded-full border-[2.5px] border-[#f2c85b]" />
                </span>
                <span>Chart Course</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmCancelOpen(true)}
                className="relative flex items-center justify-center w-[348px] h-[58px] rounded-full bg-[#4a5368] hover:bg-[#566078] active:scale-[0.985] text-[#f5f1e8] text-[22px] font-semibold shadow-[0_6px_16px_rgba(28,34,52,0.35)] border-[2px] border-[#d3c8b4] transition cursor-pointer"
              >
                <span className="absolute left-[14px] w-[32px] h-[32px] rounded-full bg-[#303849] flex items-center justify-center">
                  <span className="w-[14px] h-[14px] rounded-full border-[2.5px] border-[#f2c85b]" />
                </span>
                <span>Cancel Course</span>
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Authentic Genshin "Hint" Confirmation Modal for Cancelling Course */}
      <AnimatePresence>
        {confirmCancelOpen && (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label="Cancel Course Confirmation"
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55"
            onClick={() => setConfirmCancelOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.14 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-[860px] h-[520px] rounded-[10px] bg-[#f4efe5] border-[3px] border-[#e6cda0] shadow-[0_24px_65px_rgba(0,0,0,0.7)] flex flex-col justify-between px-[56px] py-[34px]"
            >
              {/* Gold Corner Diamonds */}
              <span className="pointer-events-none absolute -top-[4px] -left-[4px] w-[14px] h-[14px] bg-[#f5c26b] rotate-45 rounded-[2px]" />
              <span className="pointer-events-none absolute -top-[4px] -right-[4px] w-[14px] h-[14px] bg-[#f5c26b] rotate-45 rounded-[2px]" />
              <span className="pointer-events-none absolute -bottom-[4px] -left-[4px] w-[14px] h-[14px] bg-[#f5c26b] rotate-45 rounded-[2px]" />
              <span className="pointer-events-none absolute -bottom-[4px] -right-[4px] w-[14px] h-[14px] bg-[#f5c26b] rotate-45 rounded-[2px]" />

              {/* Title + Divider */}
              <div className="flex flex-col items-center">
                <h4 className="text-[32px] font-bold text-[#4a5366]">Hint</h4>
                <div className="mt-[16px] w-full flex items-center gap-[10px]">
                  <span className="w-[7px] h-[7px] rotate-45 bg-[#d6cab6]" />
                  <span className="h-[1.5px] flex-1 bg-[#ded5c5]" />
                  <span className="w-[7px] h-[7px] rotate-45 bg-[#d6cab6]" />
                </div>
              </div>

              {/* Message */}
              <div className="text-center px-[24px] leading-[1.48]">
                <p className="text-[28px] font-bold text-[#495266]">
                  Do you wish to cancel your current course?
                </p>
                <p className="mt-[6px] text-[26px] font-bold text-[#eb8e15]">
                  Cancellation will reset your accumulated Fate Points.
                </p>
              </div>

              {/* Bottom Divider + Cancel / Confirm Buttons */}
              <div className="flex flex-col items-center gap-[24px]">
                <div className="w-full flex items-center gap-[10px]">
                  <span className="w-[7px] h-[7px] rotate-45 bg-[#d6cab6]" />
                  <span className="h-[1.5px] flex-1 bg-[#ded5c5]" />
                  <span className="w-[7px] h-[7px] rotate-45 bg-[#d6cab6]" />
                </div>

                <div className="flex items-center justify-center gap-[32px] w-full">
                  <button
                    type="button"
                    onClick={() => setConfirmCancelOpen(false)}
                    className="relative flex items-center justify-center w-[340px] h-[58px] rounded-full bg-[#4a5368] hover:bg-[#566078] text-[#f5f1e8] text-[22px] font-semibold border-[2px] border-[#d3c8b4] transition cursor-pointer"
                  >
                    <span className="absolute left-[14px] w-[32px] h-[32px] rounded-full bg-[#303849] text-[#5db8f5] flex items-center justify-center font-bold text-[18px]">
                      ×
                    </span>
                    <span>Cancel</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleConfirmCancelCourse}
                    className="relative flex items-center justify-center w-[340px] h-[58px] rounded-full bg-[#4a5368] hover:bg-[#566078] text-[#f5f1e8] text-[22px] font-semibold border-[2px] border-[#e6cb8e] transition cursor-pointer"
                  >
                    <span className="absolute left-[14px] w-[32px] h-[32px] rounded-full bg-[#303849] flex items-center justify-center">
                      <span className="w-[14px] h-[14px] rounded-full border-[2.5px] border-[#f2c85b]" />
                    </span>
                    <span>Confirm</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
