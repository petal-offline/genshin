import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { soundManager } from './audio/soundManager';
import { ConfirmPurchaseModal } from './components/ConfirmPurchaseModal';
import { DetailsModal } from './components/DetailsModal';
import { DirectorPanel } from './components/DirectorPanel';
import { EpitomizedPathModal } from './components/EpitomizedPathModal';
import { HistoryModal } from './components/HistoryModal';
import { MainWishScreen, TAB_ORDER } from './components/MainWishScreen';
import {
  MeteorSequence,
  MeteorVideoPreloader,
} from './components/MeteorSequence';
import { ShopModal } from './components/ShopModal';
import { SingleRevealScreen } from './components/SingleRevealScreen';
import { SummaryScreen } from './components/SummaryScreen';
import { AssetOverrideProvider } from './engine/assetOverrides';
import {
  executeWish,
  getWishCostBreakdown,
  purchaseFromShop,
  resolveMeteorClip,
  tabToPool,
  type FateKind,
  type MeteorClipKey,
  type ShopTab,
} from './engine/gacha';
import {
  loadSimulatorState,
  resetSimulatorState,
  saveSimulatorState,
} from './engine/storage';
import type { BannerTabId, SimulatorState, WishResult } from './types/gacha';

type ActivePhase = 'main' | 'meteor' | 'reveal' | 'summary';
type ActiveModal =
  | null
  | 'shop'
  | 'details'
  | 'history'
  | 'epitomized'
  | 'confirm-purchase';

const STAGE_WIDTH = 1920;
const STAGE_HEIGHT = 1080;

export default function App() {
  return (
    <AssetOverrideProvider>
      <WishSimulatorApp />
    </AssetOverrideProvider>
  );
}

function WishSimulatorApp() {
  const [state, setState] = useState<SimulatorState>(() => loadSimulatorState());
  const [scale, setScale] = useState(1);
  const [phase, setPhase] = useState<ActivePhase>('main');
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [pendingWishCount, setPendingWishCount] = useState<1 | 10>(1);
  const [directorOpen, setDirectorOpen] = useState(false);

  const [currentBatch, setCurrentBatch] = useState<WishResult[]>([]);
  const [revealIndex, setRevealIndex] = useState(0);
  const [activeClip, setActiveClip] = useState<MeteorClipKey>('3star-single');
  const [availableVideos, setAvailableVideos] = useState<
    Record<MeteorClipKey, boolean>
  >({
    '3star-single': false,
    '4star-single': false,
    '4star-multi': false,
    '5star-single': false,
    '5star-multi': false,
    'capturing-radiance': false,
  });

  // Persist every state change to localStorage
  useEffect(() => {
    saveSimulatorState(state);
  }, [state]);

  // Keep audio manager synced with director volume & BGM setting
  useEffect(() => {
    soundManager.setVolume(state.director.sfxVolume);
    soundManager.setAmbience(state.director.bgmEnabled);
  }, [state.director.sfxVolume, state.director.bgmEnabled]);

  // Crisp 16:9 proportional viewport lock (zero scrollbars, zero layout shift)
  useEffect(() => {
    const updateScale = () => {
      const sx = window.innerWidth / STAGE_WIDTH;
      const sy = window.innerHeight / STAGE_HEIGHT;
      setScale(Math.min(sx, sy));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  const handleSelectTab = useCallback((tab: BannerTabId) => {
    setState((prev) => {
      if (prev.activeTab === tab) return prev;
      soundManager.play('banner-switch');
      return { ...prev, activeTab: tab };
    });
  }, []);

  const handleCycleTab = useCallback((delta: -1 | 1) => {
    soundManager.play('banner-switch');
    setState((prev) => {
      const idx = TAB_ORDER.indexOf(prev.activeTab);
      const nextIdx = (idx + delta + TAB_ORDER.length) % TAB_ORDER.length;
      return { ...prev, activeTab: TAB_ORDER[nextIdx] };
    });
  }, []);

  // Keyboard shortcuts: Shift+D (Director Panel), Q/E & Arrows (Banner cycle), Escape (Dismiss)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      if (e.shiftKey && e.key.toLowerCase() === 'd' && !isEditingInput) {
        e.preventDefault();
        setDirectorOpen((open) => !open);
        return;
      }

      if (e.key === 'Escape') {
        if (directorOpen) {
          setDirectorOpen(false);
        } else if (activeModal) {
          setActiveModal(null);
        }
        return;
      }

      if (
        !isEditingInput &&
        !directorOpen &&
        !activeModal &&
        phase === 'main'
      ) {
        const lower = e.key.toLowerCase();
        if (lower === 'q' || e.key === 'ArrowLeft') {
          e.preventDefault();
          handleCycleTab(-1);
        } else if (lower === 'e' || e.key === 'ArrowRight') {
          e.preventDefault();
          handleCycleTab(1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [directorOpen, activeModal, phase, handleCycleTab]);

  const triggerWishExecution = useCallback(
    (count: 1 | 10, convertPrimogems: boolean) => {
      soundManager.play('wish-confirm');
      const outcome = executeWish(state, state.activeTab, count, {
        convertPrimogems,
      });
      setState(outcome.nextState);
      setCurrentBatch(outcome.results);
      setRevealIndex(0);
      setActiveClip(resolveMeteorClip(outcome.results));
      setActiveModal(null);
      setPhase('meteor');
    },
    [state],
  );

  const handleRequestWish = (count: 1 | 10) => {
    const cost = getWishCostBreakdown(state, state.activeTab, count);
    if (cost.canAffordDirect) {
      triggerWishExecution(count, false);
    } else {
      soundManager.play('click');
      setPendingWishCount(count);
      setActiveModal('confirm-purchase');
    }
  };

  const playRevealSfxForItem = useCallback((result: WishResult | undefined) => {
    if (!result) return;
    if (result.item.rarity === 5) soundManager.play('reveal-5star');
    else if (result.item.rarity === 4) soundManager.play('reveal-4star');
    else soundManager.play('reveal-3star');
  }, []);

  const handleMeteorComplete = useCallback(() => {
    setPhase('reveal');
    setRevealIndex(0);
    playRevealSfxForItem(currentBatch[0]);
  }, [currentBatch, playRevealSfxForItem]);

  const handleMeteorSkip = useCallback(() => {
    soundManager.play('click');
    if (currentBatch.length > 1) {
      soundManager.play('summary-swoosh');
      setPhase('summary');
    } else {
      setPhase('reveal');
      setRevealIndex(0);
      playRevealSfxForItem(currentBatch[0]);
    }
  }, [currentBatch, playRevealSfxForItem]);

  const handleAdvanceReveal = useCallback(() => {
    if (revealIndex + 1 < currentBatch.length) {
      const nextIdx = revealIndex + 1;
      setRevealIndex(nextIdx);
      playRevealSfxForItem(currentBatch[nextIdx]);
    } else if (currentBatch.length > 1) {
      soundManager.play('summary-swoosh');
      setPhase('summary');
    } else {
      soundManager.play('click');
      setPhase('main');
    }
  }, [revealIndex, currentBatch, playRevealSfxForItem]);

  const handleSkipRevealToSummary = useCallback(() => {
    soundManager.play('click');
    if (currentBatch.length > 1) {
      soundManager.play('summary-swoosh');
      setPhase('summary');
    } else {
      setPhase('main');
    }
  }, [currentBatch]);

  const handleShopPurchase = (
    shopTab: ShopTab,
    fateKind: FateKind,
    quantity: number,
  ) => {
    soundManager.play('shop-buy');
    setState((prev) => purchaseFromShop(prev, shopTab, fateKind, quantity));
  };

  const handleSetEpitomizedTarget = (weaponId: string | null) => {
    soundManager.play('click');
    setState((prev) => {
      const changed = prev.pity.weapon.epitomizedPathTargetId !== weaponId;
      return {
        ...prev,
        pity: {
          ...prev.pity,
          weapon: {
            ...prev.pity.weapon,
            epitomizedPathTargetId: weaponId,
            fatePoints: changed ? 0 : prev.pity.weapon.fatePoints,
          },
        },
      };
    });
  };

  const pendingCost = getWishCostBreakdown(
    state,
    state.activeTab,
    pendingWishCount,
  );

  return (
    <div
      data-phase={phase}
      className="fixed inset-0 w-screen h-screen bg-[#070a15] overflow-hidden flex items-center justify-center"
    >
      {/* Hidden Preloader for Local /public/videos/*.mp4 & IndexedDB Override Clips */}
      <MeteorVideoPreloader onStatusChange={setAvailableVideos} />

      {/* 16:9 Scaled Stage Container (1920x1080 native virtual space) */}
      <div
        style={{
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
        className="relative shrink-0 overflow-hidden shadow-[0_0_90px_rgba(0,0,0,0.85)]"
      >
        {phase === 'main' && (
          <MainWishScreen
            state={state}
            onSelectTab={handleSelectTab}
            onCycleTab={handleCycleTab}
            onWish={handleRequestWish}
            onOpenShop={() => {
              soundManager.play('click');
              setActiveModal('shop');
            }}
            onOpenDetails={() => {
              soundManager.play('click');
              setActiveModal('details');
            }}
            onOpenHistory={() => {
              soundManager.play('click');
              setActiveModal('history');
            }}
            onOpenEpitomizedPath={() => {
              soundManager.play('click');
              setActiveModal('epitomized');
            }}
            onQuickAddPrimogems={() => {
              soundManager.play('click');
              setActiveModal('shop');
            }}
            onCloseWishScreen={() => {
              soundManager.play('click');
            }}
          />
        )}

        {phase === 'meteor' && (
          <MeteorSequence
            clipKey={activeClip}
            availableVideos={availableVideos}
            onComplete={handleMeteorComplete}
            onSkip={handleMeteorSkip}
          />
        )}

        {phase === 'reveal' && currentBatch[revealIndex] && (
          <SingleRevealScreen
            result={currentBatch[revealIndex]}
            index={revealIndex}
            total={currentBatch.length}
            onNext={handleAdvanceReveal}
            onSkipToSummary={handleSkipRevealToSummary}
          />
        )}

        {phase === 'summary' && (
          <SummaryScreen
            results={currentBatch}
            onClose={() => {
              soundManager.play('click');
              setPhase('main');
            }}
          />
        )}

        {/* In-Stage Modals (scaled cleanly at 16:9) */}
        <AnimatePresence>
          {activeModal === 'confirm-purchase' && (
            <ConfirmPurchaseModal
              fatesMissing={pendingCost.fatesMissing}
              primogemsNeeded={pendingCost.primogemsNeeded}
              usesIntertwined={pendingCost.usesIntertwined}
              canAfford={pendingCost.canAffordWithPrimogems}
              currentPrimogems={state.currencies.primogems}
              onConfirm={() => triggerWishExecution(pendingWishCount, true)}
              onCancel={() => {
                soundManager.play('click');
                setActiveModal(null);
              }}
            />
          )}

          {activeModal === 'shop' && (
            <ShopModal
              state={state}
              onPurchase={handleShopPurchase}
              onClose={() => {
                soundManager.play('click');
                setActiveModal(null);
              }}
            />
          )}

          {activeModal === 'history' && (
            <HistoryModal
              history={state.history}
              initialPool={tabToPool(state.activeTab)}
              onClose={() => {
                soundManager.play('click');
                setActiveModal(null);
              }}
            />
          )}

          {activeModal === 'details' && (
            <DetailsModal
              patchId={state.activePatchId}
              activeTab={state.activeTab}
              onClose={() => {
                soundManager.play('click');
                setActiveModal(null);
              }}
            />
          )}

          {activeModal === 'epitomized' && (
            <EpitomizedPathModal
              patchId={state.activePatchId}
              currentTargetId={state.pity.weapon.epitomizedPathTargetId}
              fatePoints={state.pity.weapon.fatePoints}
              onSelectTarget={handleSetEpitomizedTarget}
              onClose={() => {
                soundManager.play('click');
                setActiveModal(null);
              }}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Hidden Director Panel Overlay (Shift + D, full native viewport height) */}
      <AnimatePresence>
        {directorOpen && (
          <DirectorPanel
            state={state}
            onUpdateState={(updater) => setState(updater)}
            onResetAllData={() => {
              soundManager.play('click');
              setState((prev) => resetSimulatorState(prev));
            }}
            onClose={() => setDirectorOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
