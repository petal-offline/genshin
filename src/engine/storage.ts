import { DEFAULT_PATCH_ID } from '../data/banners';
import type { SimulatorState } from '../types/gacha';

export const STORAGE_KEY = 'genshin_wish_sim_state_v1';

export function getCurrentMonthKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function createInitialState(): SimulatorState {
  return {
    version: 1,
    activePatchId: DEFAULT_PATCH_ID,
    activeTab: 'char1',
    currencies: {
      primogems: 16000,
      intertwinedFates: 10,
      acquaintFates: 10,
      starglitter: 25,
      stardust: 750,
    },
    pity: {
      character: {
        pity5: 0,
        pity4: 0,
        guaranteedFeatured5Star: false,
        guaranteedFeatured4Star: false,
        radianceCounter: 1,
      },
      weapon: {
        pity5: 0,
        pity4: 0,
        guaranteedFeatured5Star: false,
        guaranteedFeatured4Star: false,
        epitomizedPathTargetId: null,
        fatePoints: 0,
      },
      standard: {
        pity5: 0,
        pity4: 0,
      },
    },
    inventory: {},
    history: [],
    shop: {
      monthKey: getCurrentMonthKey(),
      stardustIntertwinedBought: 0,
      stardustAcquaintBought: 0,
    },
    director: {
      customUid: '1812912038',
      showUid: true,
      showTimeRemaining: true,
      timeRemainingText: '11 day(s) 13 minute(s)',
      showPing: true,
      pingMs: 96,
      bgmEnabled: false,
      sfxVolume: 0.75,
    },
  };
}

export function loadSimulatorState(): SimulatorState {
  const fallback = createInitialState();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SimulatorState>;
    const currentMonth = getCurrentMonthKey();
    const shopSameMonth = parsed.shop?.monthKey === currentMonth;

    return {
      version: 1,
      activePatchId: parsed.activePatchId ?? fallback.activePatchId,
      activeTab: parsed.activeTab ?? fallback.activeTab,
      currencies: {
        ...fallback.currencies,
        ...(parsed.currencies ?? {}),
      },
      pity: {
        character: {
          ...fallback.pity.character,
          ...(parsed.pity?.character ?? {}),
        },
        weapon: {
          ...fallback.pity.weapon,
          ...(parsed.pity?.weapon ?? {}),
        },
        standard: {
          ...fallback.pity.standard,
          ...(parsed.pity?.standard ?? {}),
        },
      },
      inventory: parsed.inventory ?? {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
      shop: shopSameMonth
        ? {
            monthKey: currentMonth,
            stardustIntertwinedBought:
              parsed.shop?.stardustIntertwinedBought ?? 0,
            stardustAcquaintBought: parsed.shop?.stardustAcquaintBought ?? 0,
          }
        : fallback.shop,
      director: {
        ...fallback.director,
        ...(parsed.director ?? {}),
      },
    };
  } catch {
    return fallback;
  }
}

export function saveSimulatorState(state: SimulatorState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetSimulatorState(currentState: SimulatorState): SimulatorState {
  const fresh = createInitialState();
  const reset: SimulatorState = {
    ...fresh,
    activePatchId: currentState.activePatchId,
    activeTab: currentState.activeTab,
    currencies: { ...currentState.currencies },
    director: { ...currentState.director },
  };
  saveSimulatorState(reset);
  return reset;
}
