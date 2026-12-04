import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getPatchPreset } from '../data/banners';
import { DEFAULT_SKY_BG_URL, getWishItemById } from '../data/catalog';
import { useAssetOverrides } from '../engine/assetOverrides';
import { isIntertwinedBanner } from '../engine/gacha';
import type { BannerTabId, SimulatorState, WishItem } from '../types/gacha';
import {
  AcquaintFateIcon,
  EpitomizedPathEmblem,
  GenshinCloseIcon,
  IntertwinedFateIcon,
  PrimogemIcon,
  StardustIcon,
  StarglitterIcon,
  WishHeaderEmblem,
} from './icons/GenshinIcons';
import { ResilientArt } from './ResilientArt';

interface MainWishScreenProps {
  state: SimulatorState;
  onSelectTab: (tab: BannerTabId) => void;
  onCycleTab: (delta: -1 | 1) => void;
  onWish: (count: 1 | 10) => void;
  onOpenShop: () => void;
  onOpenDetails: () => void;
  onOpenHistory: () => void;
  onOpenEpitomizedPath: () => void;
  onQuickAddPrimogems: () => void;
  onCloseWishScreen?: () => void;
}

const TAB_ORDER: BannerTabId[] = ['char1', 'char2', 'weapon', 'standard'];

export const MainWishScreen: React.FC<MainWishScreenProps> = ({
  state,
  onSelectTab,
  onCycleTab,
  onWish,
  onOpenShop,
  onOpenDetails,
  onOpenHistory,
  onOpenEpitomizedPath,
  onQuickAddPrimogems,
  onCloseWishScreen,
}) => {
  const { getOverrideUrl } = useAssetOverrides();
  const patch = getPatchPreset(state.activePatchId);
  const activeTab = state.activeTab;
  const usesIntertwined = isIntertwinedBanner(activeTab);
  const currentFateCount = usesIntertwined
    ? state.currencies.intertwinedFates
    : state.currencies.acquaintFates;

  // Sky background: IndexedDB override -> /assets/ui/wish-bg.jpg -> CSS bright misty sky fallback
  const skyOverride = getOverrideUrl('ui:wish-bg');
  const skySrc = skyOverride ?? DEFAULT_SKY_BG_URL;
  const [skyImgLoaded, setSkyImgLoaded] = useState(true);

  useEffect(() => {
    setSkyImgLoaded(true);
  }, [skySrc]);

  const char1Featured = getWishItemById(patch.char1.featured5StarId)!;
  const char2Featured = getWishItemById(patch.char2.featured5StarId)!;
  const weapon5A = getWishItemById(patch.weapon.featured5StarIds[0])!;
  const standardPreview0 = getWishItemById(patch.standard.featuredPreviewIds[0])!;

  const activeBannerMeta =
    activeTab === 'char1'
      ? {
          id: patch.char1.id,
          name: patch.char1.bannerName,
          imageUrl: patch.char1.bannerImageUrl,
          isPermanent: false,
        }
      : activeTab === 'char2'
        ? {
            id: patch.char2.id,
            name: patch.char2.bannerName,
            imageUrl: patch.char2.bannerImageUrl,
            isPermanent: false,
          }
        : activeTab === 'weapon'
          ? {
              id: patch.weapon.id,
              name: patch.weapon.bannerName,
              imageUrl: patch.weapon.bannerImageUrl,
              isPermanent: false,
            }
          : {
              id: patch.standard.id,
              name: patch.standard.bannerName,
              imageUrl: patch.standard.bannerImageUrl,
              isPermanent: true,
            };

  const tabs: {
    id: BannerTabId;
    bannerId: string;
    label: string;
    tabImageUrl: string;
    fallbackItem: WishItem;
  }[] = [
    {
      id: 'char1',
      bannerId: patch.char1.id,
      label: patch.char1.bannerName,
      tabImageUrl: patch.char1.tabImageUrl,
      fallbackItem: char1Featured,
    },
    {
      id: 'char2',
      bannerId: patch.char2.id,
      label: patch.char2.bannerName,
      tabImageUrl: patch.char2.tabImageUrl,
      fallbackItem: char2Featured,
    },
    {
      id: 'weapon',
      bannerId: patch.weapon.id,
      label: patch.weapon.bannerName,
      tabImageUrl: patch.weapon.tabImageUrl,
      fallbackItem: weapon5A,
    },
    {
      id: 'standard',
      bannerId: patch.standard.id,
      label: patch.standard.bannerName,
      tabImageUrl: patch.standard.tabImageUrl,
      fallbackItem: standardPreview0,
    },
  ];

  const activeWeaponTarget = state.pity.weapon.epitomizedPathTargetId
    ? getWishItemById(state.pity.weapon.epitomizedPathTargetId)
    : undefined;

  const activeBannerSrc =
    getOverrideUrl(`banner:${activeBannerMeta.id}`) ?? activeBannerMeta.imageUrl;

  const pingColor =
    state.director.pingMs < 75
      ? '#6ce070'
      : state.director.pingMs < 150
        ? '#f4a63a'
        : '#f05a4f';

  return (
    <div className="relative w-[1920px] h-[1080px] overflow-hidden gi-wish-sky-bg select-none">
      {/* Optional full-bleed sky image override or /assets/ui/wish-bg.jpg */}
      {skyImgLoaded && (
        <img
          src={skySrc}
          alt=""
          onError={() => setSkyImgLoaded(false)}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          draggable={false}
        />
      )}

      {/* Subtle bright celestial cloud mist atmospheric sheen */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 42% at 50% 100%, rgba(232, 245, 255, 0.36) 0%, rgba(232, 245, 255, 0) 70%)',
        }}
      />

      {/* TOP BAR */}
      <header className="relative z-20 flex items-start justify-between px-[42px] pt-[18px] h-[118px]">
        {/* Top-Left: Small pale-gold 4-point Wish star emblem + thin light-weight white "Wish" */}
        <div className="flex items-center gap-[18px] pt-[10px] w-[300px] shrink-0">
          <WishHeaderEmblem
            size={36}
            className="drop-shadow-[0_2px_6px_rgba(65,86,120,0.45)]"
          />
          <h1 className="text-[24px] font-normal tracking-[0.03em] text-white drop-shadow-[0_2px_5px_rgba(32,52,86,0.65)]">
            Wish
          </h1>
        </div>

        {/* Top-Center: [Q] + Compact Artwork-Only Banner Tabs + [E] */}
        <nav
          aria-label="Wish Banners"
          className="flex items-center justify-center gap-[14px] pt-[4px]"
        >
          <button
            type="button"
            onClick={() => onCycleTab(-1)}
            aria-label="Previous Wish Banner (Q)"
            className="flex items-center justify-center w-[28px] h-[24px] rounded-[4px] bg-[#f8f6f0] text-[#3a4254] text-[14px] font-bold shadow-[0_2px_6px_rgba(18,32,58,0.42)] hover:bg-white active:scale-95 transition cursor-pointer mr-[4px]"
          >
            Q
          </button>

          <div className="flex items-center gap-[14px]">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const tabSrc =
                getOverrideUrl(`tab:${tab.bannerId}`) ??
                getOverrideUrl(`banner:${tab.bannerId}`) ??
                tab.tabImageUrl;
              return (
                <BannerThumbnailTab
                  key={tab.id}
                  tab={tab}
                  tabSrc={tabSrc}
                  isActive={isActive}
                  onClick={() => onSelectTab(tab.id)}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onCycleTab(1)}
            aria-label="Next Wish Banner (E)"
            className="flex items-center justify-center w-[28px] h-[24px] rounded-[4px] bg-[#f8f6f0] text-[#3a4254] text-[14px] font-bold shadow-[0_2px_6px_rgba(18,32,58,0.42)] hover:bg-white active:scale-95 transition cursor-pointer ml-[4px]"
          >
            E
          </button>
        </nav>

        {/* Top-Right: Primogem Pill + Fate Pill + Circular Cream Close Button + Ping */}
        <div className="relative flex items-center justify-end gap-[14px] pt-[8px] w-[420px] shrink-0">
          {/* Primogem Pill */}
          <div className="flex items-center h-[36px] rounded-full bg-black/45 border border-white/18 pl-[9px] pr-[5px] gap-[10px] shadow-[0_2px_8px_rgba(0,0,0,0.22)]">
            <PrimogemIcon size={23} />
            <span
              data-testid="primogem-count"
              className="text-[19px] font-medium tracking-wide text-white min-w-[46px] text-center drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
            >
              {state.currencies.primogems.toLocaleString()}
            </span>
            <button
              type="button"
              onClick={onQuickAddPrimogems}
              aria-label="Open Paimon's Bargains Shop"
              className="w-[24px] h-[24px] rounded-full bg-[#f1ece0] text-[#3a4254] flex items-center justify-center text-[19px] font-bold leading-none hover:bg-white active:scale-95 transition cursor-pointer"
            >
              +
            </button>
          </div>

          {/* Active Fate Pill */}
          <div className="flex items-center h-[36px] rounded-full bg-black/45 border border-white/18 pl-[9px] pr-[18px] gap-[10px] shadow-[0_2px_8px_rgba(0,0,0,0.22)]">
            {usesIntertwined ? (
              <IntertwinedFateIcon size={24} />
            ) : (
              <AcquaintFateIcon size={24} />
            )}
            <span
              data-testid="active-fate-count"
              className="text-[19px] font-medium tracking-wide text-white min-w-[26px] text-center drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
            >
              {currentFateCount.toLocaleString()}
            </span>
          </div>

          {/* Circular Cream-White Close Button (×) + Optional Ping Readout */}
          <div className="relative ml-[10px] flex flex-col items-center">
            <button
              type="button"
              onClick={() => onCloseWishScreen?.()}
              aria-label="Close Wish Screen"
              className="w-[46px] h-[46px] rounded-full bg-[#ede7dc]/95 hover:bg-white border-[3px] border-[#d3cebe]/80 shadow-[0_3px_10px_rgba(18,32,58,0.32)] flex items-center justify-center text-[#3c4355] active:scale-95 transition cursor-pointer"
            >
              <GenshinCloseIcon size={20} />
            </button>

            {state.director.showPing && (
              <div
                data-testid="ping-readout"
                className="pointer-events-none absolute top-[54px] flex flex-col items-center leading-none"
                style={{ color: pingColor }}
              >
                <svg
                  width="16"
                  height="11"
                  viewBox="0 0 16 11"
                  fill="none"
                  aria-hidden="true"
                  className="mb-[2px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]"
                >
                  <path
                    d="M2 3.5C5.3 0.8 10.7 0.8 14 3.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    opacity="0.45"
                  />
                  <path
                    d="M4.3 6.2C6.4 4.4 9.6 4.4 11.7 6.2"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <circle cx="8" cy="9.2" r="1.4" fill="currentColor" />
                </svg>
                <span className="text-[12px] font-semibold tracking-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)]">
                  {state.director.pingMs}ms
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* FAR-LEFT & FAR-RIGHT CAROUSEL ARROWS */}
      <button
        type="button"
        onClick={() => onCycleTab(-1)}
        aria-label="Previous Banner"
        className="group absolute left-[46px] top-[540px] -translate-y-1/2 z-20 w-[44px] h-[64px] flex items-center justify-center text-white/75 hover:text-white active:scale-95 transition cursor-pointer"
      >
        <svg
          width="24"
          height="38"
          viewBox="0 0 24 38"
          fill="none"
          aria-hidden="true"
          className="drop-shadow-[0_2px_6px_rgba(24,42,74,0.45)]"
        >
          <path
            d="M19 3L4 19L19 35L14.5 19L19 3Z"
            fill="currentColor"
          />
        </svg>
      </button>

      <button
        type="button"
        onClick={() => onCycleTab(1)}
        aria-label="Next Banner"
        className="group absolute right-[46px] top-[540px] -translate-y-1/2 z-20 w-[44px] h-[64px] flex items-center justify-center text-white/75 hover:text-white active:scale-95 transition cursor-pointer"
      >
        <svg
          width="24"
          height="38"
          viewBox="0 0 24 38"
          fill="none"
          aria-hidden="true"
          className="drop-shadow-[0_2px_6px_rgba(24,42,74,0.45)]"
        >
          <path
            d="M5 3L20 19L5 35L9.5 19L5 3Z"
            fill="currentColor"
          />
        </svg>
      </button>

      {/* CENTER BANNER STAGE — SINGLE FULL-BLEED 1296×674 BANNER PNG */}
      <main className="relative z-10 flex items-center justify-center h-[778px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${patch.id}-${activeTab}`}
            initial={{ opacity: 0, x: 22 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -22 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-[1296px] h-[674px] mt-[8px] rounded-[6px] overflow-hidden shadow-[0_14px_38px_rgba(20,38,72,0.3)]"
          >
            <BannerImageSurface
              src={activeBannerSrc}
              alt={activeBannerMeta.name}
              bannerId={activeBannerMeta.id}
            />

            {/* OVERLAY 1: Weapon Banner ONLY — Floating Epitomized Path Circular Emblem */}
            {activeTab === 'weapon' && (
              <button
                type="button"
                onClick={onOpenEpitomizedPath}
                aria-label="Open Epitomized Path"
                data-testid="epitomized-path-btn"
                className="group absolute left-[42px] top-[406px] z-20 flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#e58d22]"
              >
                {/* Circular Emblem Dial */}
                <div className="relative w-[132px] h-[132px] rounded-full bg-[#f4efe5] border-[3px] border-[#d9ccb3] shadow-[0_6px_18px_rgba(38,44,62,0.28)] flex items-center justify-center group-hover:scale-[1.03] transition-transform">
                  {/* Decorative inner dashed gold ring */}
                  <span
                    className="pointer-events-none absolute inset-[5px] rounded-full border border-[#d1bc93]/85"
                    aria-hidden="true"
                  />
                  {/* Inner circular weapon / compass disk */}
                  <div className="relative w-[106px] h-[106px] rounded-full overflow-hidden bg-gradient-to-b from-[#496691] to-[#6d85a9] border-[2px] border-[#e7dbc2] flex items-center justify-center shadow-inner">
                    {activeWeaponTarget ? (
                      <ResilientArt
                        item={activeWeaponTarget}
                        variant="icon"
                        className="w-full h-full"
                        imgClassName="w-full h-full object-contain scale-[1.05]"
                      />
                    ) : (
                      <EpitomizedPathEmblem size={68} active={false} />
                    )}
                  </div>
                </div>

                {/* Fate Points Cream Pill Directly Below Dial */}
                <div className="relative -mt-[12px] min-w-[162px] h-[36px] px-[20px] rounded-[8px] bg-[#f5f0e6] border-[2px] border-[#d5c6a8] shadow-[0_3px_10px_rgba(34,42,60,0.22)] flex items-center justify-center">
                  <span className="text-[22px] font-bold leading-none tracking-wide">
                    <span className="text-[#e88b19]">
                      {state.pity.weapon.fatePoints}
                    </span>
                    <span className="text-[#565f73]">/1</span>
                  </span>
                </div>
              </button>
            )}

            {/* OVERLAY 2: Bottom-Left Translucent Time Remaining Text (Event Banners Only) */}
            {!activeBannerMeta.isPermanent &&
              state.director.showTimeRemaining &&
              state.director.timeRemainingText.trim() !== '' && (
                <div
                  data-testid="time-remaining-overlay"
                  className="pointer-events-none absolute left-[46px] bottom-[22px] z-20 text-left leading-[1.3] text-[#555c6e] drop-shadow-[0_1px_1px_rgba(255,255,255,0.6)]"
                >
                  <div className="text-[18px] font-semibold tracking-[0.01em]">
                    Time Remaining
                  </div>
                  <div className="text-[18px] font-semibold tracking-[0.01em]">
                    {state.director.timeRemainingText}
                  </div>
                </div>
              )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* BOTTOM BAR */}
      <footer className="relative z-20 flex items-end justify-between px-[64px] pb-[28px] h-[184px]">
        {/* Bottom-Left: Bare Starglitter/Stardust Icons+Counts directly above Shop/Details/History */}
        <div className="flex flex-col gap-[14px]">
          <div className="flex items-center gap-[36px] pl-[4px]">
            <div className="flex items-center gap-[10px]">
              <StarglitterIcon
                size={24}
                className="drop-shadow-[0_1px_4px_rgba(0,0,0,0.55)]"
              />
              <span
                data-testid="starglitter-count"
                className="text-[21px] font-semibold text-white drop-shadow-[0_1px_4px_rgba(16,28,48,0.75)]"
              >
                {state.currencies.starglitter.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-[10px]">
              <StardustIcon
                size={24}
                className="drop-shadow-[0_1px_4px_rgba(0,0,0,0.55)]"
              />
              <span
                data-testid="stardust-count"
                className="text-[21px] font-semibold text-white drop-shadow-[0_1px_4px_rgba(16,28,48,0.75)]"
              >
                {state.currencies.stardust.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-[18px]">
            <button
              type="button"
              onClick={onOpenShop}
              className="gi-pill-btn h-[44px] w-[166px] rounded-full text-[19px] font-semibold tracking-[0.01em] cursor-pointer"
            >
              Shop
            </button>
            <button
              type="button"
              onClick={onOpenDetails}
              className="gi-pill-btn h-[44px] w-[166px] rounded-full text-[19px] font-semibold tracking-[0.01em] cursor-pointer"
            >
              Details
            </button>
            <button
              type="button"
              onClick={onOpenHistory}
              className="gi-pill-btn h-[44px] w-[166px] rounded-full text-[19px] font-semibold tracking-[0.01em] cursor-pointer"
            >
              History
            </button>
          </div>
        </div>

        {/* Bottom-Right: Wide Cream Wish ×1 & Wish ×10 Pill Buttons */}
        <div className="flex items-center gap-[26px] pr-[2px]">
          <WishActionButton
            count={1}
            usesIntertwined={usesIntertwined}
            hasEnoughFates={currentFateCount >= 1}
            onClick={() => onWish(1)}
          />
          <WishActionButton
            count={10}
            usesIntertwined={usesIntertwined}
            hasEnoughFates={currentFateCount >= 10}
            onClick={() => onWish(10)}
          />
        </div>
      </footer>

      {/* Bottom-Right Corner UID Watermark */}
      {state.director.showUid && state.director.customUid.trim() !== '' && (
        <div
          data-testid="uid-watermark"
          className="pointer-events-none absolute right-[56px] bottom-[4px] z-30 text-[18px] font-semibold tracking-[0.02em] text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]"
        >
          UID: {state.director.customUid}
        </div>
      )}
    </div>
  );
};

interface BannerThumbnailTabProps {
  tab: {
    id: BannerTabId;
    bannerId: string;
    label: string;
    tabImageUrl: string;
    fallbackItem: WishItem;
  };
  tabSrc: string;
  isActive: boolean;
  onClick: () => void;
}

const BannerThumbnailTab: React.FC<BannerThumbnailTabProps> = ({
  tab,
  tabSrc,
  isActive,
  onClick,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [tabSrc]);

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      aria-label={`${tab.label} banner`}
      onClick={onClick}
      className={`group relative flex items-center justify-center rounded-[5px] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f5d484] ${
        isActive
          ? 'w-[184px] h-[74px] bg-[#f7f2e5] border-[2px] border-[#fbf8ef] shadow-[0_4px_18px_rgba(255,246,214,0.6),0_3px_10px_rgba(20,38,72,0.3)] z-10'
          : 'w-[144px] h-[56px] bg-[#6682a6]/65 border-[2px] border-[#a5bdd9]/65 hover:border-[#e6decb]/85 hover:bg-[#718eb3]/75 shadow-[0_2px_8px_rgba(18,32,58,0.24)]'
      }`}
    >
      {/* Inner artwork frame (overflow-visible on active so character head rises slightly above top border) */}
      <div
        className={`relative w-full h-full rounded-[3px] ${
          isActive ? 'overflow-visible' : 'overflow-hidden'
        }`}
      >
        {!imgFailed ? (
          <img
            src={tabSrc}
            alt={tab.label}
            onError={() => setImgFailed(true)}
            draggable={false}
            className={
              isActive
                ? 'w-full h-[84px] -mt-[10px] object-cover object-top rounded-[3px]'
                : 'w-full h-full object-cover object-top opacity-92 group-hover:opacity-100 transition-opacity'
            }
          />
        ) : (
          <ResilientArt
            item={tab.fallbackItem}
            variant="icon"
            className="w-full h-full"
            imgClassName="w-full h-full object-cover object-top"
          />
        )}
      </div>

      {/* Subtle pale-gold bottom glow bar on active tab */}
      {isActive && (
        <span
          className="pointer-events-none absolute inset-x-[6px] bottom-[2px] h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#e0c178] to-transparent"
          aria-hidden="true"
        />
      )}
    </button>
  );
};

const BannerImageSurface: React.FC<{
  src: string;
  alt: string;
  bannerId: string;
}> = ({ src, alt, bannerId }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div className="w-full h-full bg-[#f3efe7] flex flex-col items-center justify-center text-center px-[48px] text-[#464e62]">
        <div className="text-[32px] font-bold tracking-wide text-[#3b4255]">
          {alt}
        </div>
        <div className="mt-[10px] text-[16px] text-[#6d7487]">
          Missing local banner artwork at{' '}
          <span className="font-semibold text-[#3b4255]">
            /assets/banners/{bannerId}.png
          </span>
        </div>
        <div className="mt-[6px] text-[14px] text-[#8a90a2]">
          Press Shift + D and open Local Asset Override to drop a 16:9 banner PNG.
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="w-full h-full object-cover block"
      draggable={false}
    />
  );
};

interface WishActionButtonProps {
  count: 1 | 10;
  usesIntertwined: boolean;
  hasEnoughFates: boolean;
  onClick: () => void;
}

const WishActionButton: React.FC<WishActionButtonProps> = ({
  count,
  usesIntertwined,
  hasEnoughFates,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={`Wish ×${count}`}
    className="gi-wish-btn relative flex flex-col items-center justify-center w-[322px] h-[72px] rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f3d284]"
  >
    {/* Inner left pale-gold chevron-diamond flourish */}
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute left-[18px] top-1/2 -translate-y-1/2 text-[#cbb992]"
    >
      <path
        d="M11 3L5 8L11 13"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="10.5"
        y="6.5"
        width="3"
        height="3"
        transform="rotate(45 10.5 6.5)"
        fill="currentColor"
      />
    </svg>

    {/* Inner right pale-gold chevron-diamond flourish */}
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute right-[18px] top-1/2 -translate-y-1/2 text-[#cbb992]"
    >
      <path
        d="M5 3L11 8L5 13"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="5.5"
        y="6.5"
        width="3"
        height="3"
        transform="rotate(45 5.5 6.5)"
        fill="currentColor"
      />
    </svg>

    <span className="text-[20px] font-semibold tracking-[0.02em] text-[#b4965b] leading-tight">
      Wish ×{count}
    </span>
    <span className="flex items-center gap-[7px] mt-[2px]">
      {usesIntertwined ? (
        <IntertwinedFateIcon size={24} />
      ) : (
        <AcquaintFateIcon size={24} />
      )}
      <span
        className={`text-[19px] font-semibold leading-none ${
          hasEnoughFates ? 'text-[#6a7080]' : 'text-[#e05a47]'
        }`}
      >
        × {count}
      </span>
    </span>
  </button>
);

export { TAB_ORDER };
