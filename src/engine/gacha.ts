import {
  EVENT_4_STAR_CHARACTER_IDS,
  STANDARD_4_STAR_CHARACTER_IDS,
  STANDARD_4_STAR_WEAPON_IDS,
  STANDARD_5_STAR_CHARACTER_IDS,
  STANDARD_5_STAR_WEAPON_IDS,
  THREE_STAR_WEAPON_IDS,
  getWishItemById,
} from '../data/catalog';
import { getPatchPreset } from '../data/banners';
import type {
  BannerPoolType,
  BannerTabId,
  RewardBreakdown,
  SimulatorState,
  WishHistoryRecord,
  WishItem,
  WishResult,
} from '../types/gacha';

export const PRIMOGEMS_PER_FATE = 160;
export const STARGLITTER_PER_FATE = 5;
export const STARDUST_PER_FATE = 75;
export const STARDUST_MONTHLY_CAP = 5;

/**
 * Maps a UI banner tab to its underlying pity pool.
 * Character Event 1 and 2 share the 'character' pity pool.
 */
export function tabToPool(tab: BannerTabId): BannerPoolType {
  if (tab === 'char1' || tab === 'char2') return 'character';
  if (tab === 'weapon') return 'weapon';
  return 'standard';
}

export function isIntertwinedBanner(tab: BannerTabId): boolean {
  return tab !== 'standard';
}

/**
 * Character Event & Standard Wish 5★ probability for the upcoming pull number (1-indexed: pity5 + 1).
 * Pulls 1-73: 0.6%
 * Pull 74+: +6% per pull (74 -> 6.6%, 75 -> 12.6%, ..., 89 -> 96.6%)
 * Pull 90: 100%
 */
export function getCharacter5StarRate(pullNumber: number): number {
  if (pullNumber >= 90) return 1.0;
  if (pullNumber <= 73) return 0.006;
  return Math.min(1.0, 0.006 + (pullNumber - 73) * 0.06);
}

/**
 * Character Event & Standard Wish 4★ probability for the upcoming pull number (1-indexed: pity4 + 1).
 * Pulls 1-8: 5.1%
 * Pull 9: 56.1%
 * Pull 10+: 100%
 */
export function getCharacter4StarRate(pullNumber: number): number {
  if (pullNumber >= 10) return 1.0;
  if (pullNumber === 9) return 0.561;
  return 0.051;
}

/**
 * Weapon Event Wish 5★ probability for the upcoming pull number (1-indexed: pity5 + 1).
 * Pulls 1-62: 0.7%
 * Pulls 63-73: +7.0% per pull (63 -> 7.7%, ..., 73 -> 77.7%)
 * Pulls 74-79: +3.5% per pull (74 -> 81.2%, ..., 79 -> 98.7%)
 * Pull 80: 100%
 */
export function getWeapon5StarRate(pullNumber: number): number {
  if (pullNumber >= 80) return 1.0;
  if (pullNumber <= 62) return 0.007;
  if (pullNumber <= 73) return 0.007 + (pullNumber - 62) * 0.07;
  return Math.min(1.0, 0.007 + 11 * 0.07 + (pullNumber - 73) * 0.035);
}

/**
 * Weapon Event Wish 4★ probability for the upcoming pull number (1-indexed: pity4 + 1).
 * Pulls 1-8: 6.0%
 * Pull 9: 66.0%
 * Pull 10+: 100%
 */
export function getWeapon4StarRate(pullNumber: number): number {
  if (pullNumber >= 10) return 1.0;
  if (pullNumber === 9) return 0.66;
  return 0.06;
}

function pickRandom<T>(arr: readonly T[], rng: () => number): T {
  const idx = Math.min(arr.length - 1, Math.floor(rng() * arr.length));
  return arr[idx];
}

/**
 * Calculates exact Starglitter, Stardust, Stella Fortuna, and Masterless Stella Fortuna (C7+)
 * based on official Genshin Impact rules.
 */
export function computeItemRewards(
  item: WishItem,
  priorOwnedCount: number,
): RewardBreakdown {
  const ownedCountAfter = priorOwnedCount + 1;
  const isNew = priorOwnedCount === 0;

  if (item.category === 'weapon') {
    if (item.rarity === 3) {
      return {
        starglitter: 0,
        stardust: 15,
        stellaFortuna: 0,
        masterlessStellaFortuna: 0,
        isNew,
        ownedCountAfter,
      };
    }
    if (item.rarity === 4) {
      return {
        starglitter: 2,
        stardust: 0,
        stellaFortuna: 0,
        masterlessStellaFortuna: 0,
        isNew,
        ownedCountAfter,
      };
    }
    // 5★ weapon
    return {
      starglitter: 10,
      stardust: 0,
      stellaFortuna: 0,
      masterlessStellaFortuna: 0,
      isNew,
      ownedCountAfter,
    };
  }

  // Character rewards
  const constellationAfter = Math.max(0, ownedCountAfter - 1);

  if (isNew) {
    return {
      starglitter: 0,
      stardust: 0,
      stellaFortuna: 0,
      masterlessStellaFortuna: 0,
      isNew: true,
      ownedCountAfter,
      constellationAfter: 0,
    };
  }

  if (item.rarity === 4) {
    // 2nd..7th copy -> C1..C6: +1 Stella Fortuna + 2 Masterless Starglitter
    if (ownedCountAfter <= 7) {
      return {
        starglitter: 2,
        stardust: 0,
        stellaFortuna: 1,
        masterlessStellaFortuna: 0,
        isNew: false,
        ownedCountAfter,
        constellationAfter,
      };
    }
    // 8th+ copy -> C7+: +5 Masterless Starglitter
    return {
      starglitter: 5,
      stardust: 0,
      stellaFortuna: 0,
      masterlessStellaFortuna: 0,
      isNew: false,
      ownedCountAfter,
      constellationAfter,
    };
  }

  // 5★ Character duplicate
  // 2nd..7th copy -> C1..C6: +1 Stella Fortuna + 10 Masterless Starglitter
  if (ownedCountAfter <= 7) {
    return {
      starglitter: 10,
      stardust: 0,
      stellaFortuna: 1,
      masterlessStellaFortuna: 0,
      isNew: false,
      ownedCountAfter,
      constellationAfter,
    };
  }

  // 8th+ copy -> C7+: +1 Masterless Stella Fortuna + 25 Masterless Starglitter
  return {
    starglitter: 25,
    stardust: 0,
    stellaFortuna: 0,
    masterlessStellaFortuna: 1,
    isNew: false,
    ownedCountAfter,
    constellationAfter,
  };
}

export interface ExecuteWishOptions {
  rng?: () => number;
  now?: number;
  convertPrimogems?: boolean;
}

export interface ExecuteWishOutcome {
  nextState: SimulatorState;
  results: WishResult[];
  fatesSpent: number;
  primogemsSpent: number;
}

/**
 * Checks whether the player can afford `count` wishes on `tab` directly with fates or with primogem top-up.
 */
export function getWishCostBreakdown(
  state: SimulatorState,
  tab: BannerTabId,
  count: 1 | 10,
) {
  const usesIntertwined = isIntertwinedBanner(tab);
  const availableFates = usesIntertwined
    ? state.currencies.intertwinedFates
    : state.currencies.acquaintFates;
  const fatesMissing = Math.max(0, count - availableFates);
  const primogemsNeeded = fatesMissing * PRIMOGEMS_PER_FATE;
  const canAffordWithPrimogems = state.currencies.primogems >= primogemsNeeded;

  return {
    usesIntertwined,
    fateLabel: usesIntertwined ? 'Intertwined Fate' : 'Acquaint Fate',
    availableFates,
    fatesMissing,
    primogemsNeeded,
    canAffordDirect: fatesMissing === 0,
    canAffordWithPrimogems,
  };
}

/**
 * Executes 1 or 10 wishes cleanly, returning the next immutable SimulatorState and ordered WishResults.
 */
export function executeWish(
  state: SimulatorState,
  tab: BannerTabId,
  count: 1 | 10,
  options: ExecuteWishOptions = {},
): ExecuteWishOutcome {
  const rng = options.rng ?? Math.random;
  const baseTimestamp = options.now ?? Date.now();
  const convertPrimogems = options.convertPrimogems ?? false;

  const cost = getWishCostBreakdown(state, tab, count);
  if (cost.fatesMissing > 0) {
    if (!convertPrimogems || !cost.canAffordWithPrimogems) {
      throw new Error('INSUFFICIENT_CURRENCY');
    }
  }

  const patch = getPatchPreset(state.activePatchId);
  const pool = tabToPool(tab);
  const bannerName =
    tab === 'char1'
      ? patch.char1.bannerName
      : tab === 'char2'
        ? patch.char2.bannerName
        : tab === 'weapon'
          ? patch.weapon.bannerName
          : patch.standard.bannerName;

  // Deep-clone mutable slices cleanly
  const currencies = { ...state.currencies };
  if (cost.fatesMissing > 0) {
    currencies.primogems -= cost.primogemsNeeded;
    if (cost.usesIntertwined) {
      currencies.intertwinedFates = 0;
    } else {
      currencies.acquaintFates = 0;
    }
  } else {
    if (cost.usesIntertwined) {
      currencies.intertwinedFates -= count;
    } else {
      currencies.acquaintFates -= count;
    }
  }

  const pity = {
    character: { ...state.pity.character },
    weapon: { ...state.pity.weapon },
    standard: { ...state.pity.standard },
  };
  const inventory: Record<string, number> = { ...state.inventory };
  const newHistory: WishHistoryRecord[] = [];
  const results: WishResult[] = [];

  for (let i = 0; i < count; i++) {
    const pullTs = baseTimestamp + i;
    let itemId = '';
    let isCapturingRadiance = false;
    let won5050: boolean | undefined;
    let pityAtPull5 = 0;
    let pityAtPull4 = 0;

    if (pool === 'character') {
      const charBanner = tab === 'char1' ? patch.char1 : patch.char2;
      const nextPity5 = pity.character.pity5 + 1;
      const nextPity4 = pity.character.pity4 + 1;
      pityAtPull5 = nextPity5;
      pityAtPull4 = nextPity4;

      const rate5 = getCharacter5StarRate(nextPity5);
      const rate4 = getCharacter4StarRate(nextPity4);
      const roll = rng();

      // Priority Rule: 5★ takes priority over 4★ on collision; pity4 increments so 4★ guarantee shifts to next pull!
      if (roll < rate5) {
        pity.character.pity5 = 0;
        pity.character.pity4 = nextPity4;

        if (pity.character.guaranteedFeatured5Star) {
          itemId = charBanner.featured5StarId;
          pity.character.guaranteedFeatured5Star = false;
          won5050 = true;
        } else {
          const fiftyFifty = rng();
          if (fiftyFifty < 0.5) {
            // Won 50/50
            itemId = charBanner.featured5StarId;
            pity.character.radianceCounter = Math.max(
              0,
              pity.character.radianceCounter - 1,
            );
            won5050 = true;
          } else {
            // Lost 50/50 -> check Capturing Radiance
            const rc = pity.character.radianceCounter;
            let triggeredRadiance = false;
            if (rc >= 3) {
              triggeredRadiance = true;
            } else if (rc === 2) {
              triggeredRadiance = rng() < 0.5;
            } else {
              triggeredRadiance = rng() < 0.00018;
            }

            if (triggeredRadiance) {
              itemId = charBanner.featured5StarId;
              isCapturingRadiance = true;
              pity.character.radianceCounter = 1;
              pity.character.guaranteedFeatured5Star = false;
              won5050 = true;
            } else {
              itemId = pickRandom(STANDARD_5_STAR_CHARACTER_IDS, rng);
              pity.character.radianceCounter = Math.min(3, rc + 1);
              pity.character.guaranteedFeatured5Star = true;
              won5050 = false;
            }
          }
        }
      } else if (roll < rate5 + rate4) {
        pity.character.pity5 = nextPity5;
        pity.character.pity4 = 0;

        const isFeatured4 =
          pity.character.guaranteedFeatured4Star || rng() < 0.5;

        if (isFeatured4) {
          itemId = pickRandom(charBanner.featured4StarIds, rng);
          pity.character.guaranteedFeatured4Star = false;
        } else {
          pity.character.guaranteedFeatured4Star = true;
          // 50/50 between off-banner 4★ character and 4★ weapon
          const featuredSet = new Set<string>(charBanner.featured4StarIds);
          const offBannerChars = EVENT_4_STAR_CHARACTER_IDS.filter(
            (id) => !featuredSet.has(id),
          );
          if (rng() < 0.5 && offBannerChars.length > 0) {
            itemId = pickRandom(offBannerChars, rng);
          } else {
            itemId = pickRandom(STANDARD_4_STAR_WEAPON_IDS, rng);
          }
        }
      } else {
        pity.character.pity5 = nextPity5;
        pity.character.pity4 = nextPity4;
        itemId = pickRandom(THREE_STAR_WEAPON_IDS, rng);
      }
    } else if (pool === 'weapon') {
      const weapBanner = patch.weapon;
      const nextPity5 = pity.weapon.pity5 + 1;
      const nextPity4 = pity.weapon.pity4 + 1;
      pityAtPull5 = nextPity5;
      pityAtPull4 = nextPity4;

      const rate5 = getWeapon5StarRate(nextPity5);
      const rate4 = getWeapon4StarRate(nextPity4);
      const roll = rng();

      if (roll < rate5) {
        pity.weapon.pity5 = 0;
        pity.weapon.pity4 = nextPity4;

        const targetId = pity.weapon.epitomizedPathTargetId;
        const targetIsValid =
          targetId !== null && weapBanner.featured5StarIds.includes(targetId);

        if (targetIsValid && pity.weapon.fatePoints >= 1) {
          // Guaranteed charted weapon via Epitomized Path
          itemId = targetId;
          pity.weapon.fatePoints = 0;
          pity.weapon.guaranteedFeatured5Star = false;
        } else {
          const isFeatured =
            pity.weapon.guaranteedFeatured5Star || rng() < 0.75;
          if (isFeatured) {
            itemId = pickRandom(weapBanner.featured5StarIds, rng);
            pity.weapon.guaranteedFeatured5Star = false;
          } else {
            itemId = pickRandom(STANDARD_5_STAR_WEAPON_IDS, rng);
            pity.weapon.guaranteedFeatured5Star = true;
          }

          if (targetIsValid) {
            if (itemId === targetId) {
              pity.weapon.fatePoints = 0;
            } else {
              pity.weapon.fatePoints = 1;
            }
          }
        }
      } else if (roll < rate5 + rate4) {
        pity.weapon.pity5 = nextPity5;
        pity.weapon.pity4 = 0;

        // Weapon banner 4★ rate-up is 75/25 featured vs off-banner
        const isFeatured4 = pity.weapon.guaranteedFeatured4Star || rng() < 0.75;
        if (isFeatured4) {
          itemId = pickRandom(weapBanner.featured4StarIds, rng);
          pity.weapon.guaranteedFeatured4Star = false;
        } else {
          pity.weapon.guaranteedFeatured4Star = true;
          const featuredSet = new Set<string>(weapBanner.featured4StarIds);
          const offWeapons = STANDARD_4_STAR_WEAPON_IDS.filter(
            (id) => !featuredSet.has(id),
          );
          if (rng() < 0.5 && offWeapons.length > 0) {
            itemId = pickRandom(offWeapons, rng);
          } else {
            itemId = pickRandom(EVENT_4_STAR_CHARACTER_IDS, rng);
          }
        }
      } else {
        pity.weapon.pity5 = nextPity5;
        pity.weapon.pity4 = nextPity4;
        itemId = pickRandom(THREE_STAR_WEAPON_IDS, rng);
      }
    } else {
      // Standard Wish (Wanderlust Invocation)
      const nextPity5 = pity.standard.pity5 + 1;
      const nextPity4 = pity.standard.pity4 + 1;
      pityAtPull5 = nextPity5;
      pityAtPull4 = nextPity4;

      const rate5 = getCharacter5StarRate(nextPity5);
      const rate4 = getCharacter4StarRate(nextPity4);
      const roll = rng();

      if (roll < rate5) {
        pity.standard.pity5 = 0;
        pity.standard.pity4 = nextPity4;
        // 50/50 character vs weapon on standard 5★ pool
        if (rng() < 0.5) {
          itemId = pickRandom(STANDARD_5_STAR_CHARACTER_IDS, rng);
        } else {
          itemId = pickRandom(STANDARD_5_STAR_WEAPON_IDS, rng);
        }
      } else if (roll < rate5 + rate4) {
        pity.standard.pity5 = nextPity5;
        pity.standard.pity4 = 0;
        if (rng() < 0.5) {
          itemId = pickRandom(STANDARD_4_STAR_CHARACTER_IDS, rng);
        } else {
          itemId = pickRandom(STANDARD_4_STAR_WEAPON_IDS, rng);
        }
      } else {
        pity.standard.pity5 = nextPity5;
        pity.standard.pity4 = nextPity4;
        itemId = pickRandom(THREE_STAR_WEAPON_IDS, rng);
      }
    }

    const item = getWishItemById(itemId)!;
    const priorOwned = inventory[item.id] ?? 0;
    const rewards = computeItemRewards(item, priorOwned);
    inventory[item.id] = rewards.ownedCountAfter;

    currencies.starglitter += rewards.starglitter;
    currencies.stardust += rewards.stardust;

    const uid = `${pullTs}-${i}-${item.id}`;
    results.push({
      uid,
      item,
      pool,
      bannerTab: tab,
      bannerName,
      timestamp: pullTs,
      pityAtPull5,
      pityAtPull4,
      isCapturingRadiance,
      won5050,
      rewards,
    });

    newHistory.push({
      id: uid,
      itemId: item.id,
      itemName: item.name,
      category: item.category,
      rarity: item.rarity,
      pool,
      bannerName,
      timestamp: pullTs,
      isCapturingRadiance: isCapturingRadiance || undefined,
    });
  }

  // Newest wishes appear first in Wish History
  const updatedHistory = [...newHistory.reverse(), ...state.history];

  return {
    nextState: {
      ...state,
      currencies,
      pity,
      inventory,
      history: updatedHistory,
    },
    results,
    fatesSpent: count - cost.fatesMissing,
    primogemsSpent: cost.primogemsNeeded,
  };
}

export type ShopTab = 'starglitter' | 'stardust';
export type FateKind = 'intertwined' | 'acquaint';

export function getShopRemainingCap(
  state: SimulatorState,
  shopTab: ShopTab,
  fateKind: FateKind,
): number | null {
  if (shopTab === 'starglitter') return null; // Unlimited
  const bought =
    fateKind === 'intertwined'
      ? state.shop.stardustIntertwinedBought
      : state.shop.stardustAcquaintBought;
  return Math.max(0, STARDUST_MONTHLY_CAP - bought);
}

export function getMaxShopPurchasable(
  state: SimulatorState,
  shopTab: ShopTab,
  fateKind: FateKind,
): number {
  const unitPrice =
    shopTab === 'starglitter' ? STARGLITTER_PER_FATE : STARDUST_PER_FATE;
  const balance =
    shopTab === 'starglitter'
      ? state.currencies.starglitter
      : state.currencies.stardust;
  const byBalance = Math.floor(balance / unitPrice);
  const cap = getShopRemainingCap(state, shopTab, fateKind);
  if (cap === null) return byBalance;
  return Math.min(byBalance, cap);
}

export function purchaseFromShop(
  state: SimulatorState,
  shopTab: ShopTab,
  fateKind: FateKind,
  quantity: number,
): SimulatorState {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('INVALID_QUANTITY');
  }
  const maxAllowed = getMaxShopPurchasable(state, shopTab, fateKind);
  if (quantity > maxAllowed) {
    throw new Error('EXCEEDS_LIMIT_OR_BALANCE');
  }

  const currencies = { ...state.currencies };
  const shop = { ...state.shop };

  if (shopTab === 'starglitter') {
    currencies.starglitter -= quantity * STARGLITTER_PER_FATE;
  } else {
    currencies.stardust -= quantity * STARDUST_PER_FATE;
    if (fateKind === 'intertwined') {
      shop.stardustIntertwinedBought += quantity;
    } else {
      shop.stardustAcquaintBought += quantity;
    }
  }

  if (fateKind === 'intertwined') {
    currencies.intertwinedFates += quantity;
  } else {
    currencies.acquaintFates += quantity;
  }

  return {
    ...state,
    currencies,
    shop,
  };
}

/**
 * Determines which meteor clip should play for a single or 10-pull batch.
 */
export type MeteorClipKey =
  | '3star-single'
  | '4star-single'
  | '4star-multi'
  | '5star-single'
  | '5star-multi'
  | 'capturing-radiance';

export function resolveMeteorClip(results: WishResult[]): MeteorClipKey {
  const hasRadiance = results.some((r) => r.isCapturingRadiance);
  if (hasRadiance) return 'capturing-radiance';

  const maxRarity = results.reduce<3 | 4 | 5>(
    (acc, r) => (r.item.rarity > acc ? r.item.rarity : acc),
    3,
  );
  const isMulti = results.length > 1;

  if (maxRarity === 5) return isMulti ? '5star-multi' : '5star-single';
  if (maxRarity === 4) return isMulti ? '4star-multi' : '4star-single';
  return '3star-single';
}
