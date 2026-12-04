import charactersRaw from './characters.json';
import weaponsRaw from './weapons.json';
import type { CharacterItem, WeaponItem, WishItem } from '../types/gacha';

export const ENKA_UI_BASE = 'https://enka.network/ui';
export const DEFAULT_SKY_BG_URL = '/assets/ui/wish-bg.jpg';

export const CHARACTERS: CharacterItem[] = charactersRaw as CharacterItem[];
export const WEAPONS: WeaponItem[] = weaponsRaw as WeaponItem[];

export const CHARACTER_MAP: Record<string, CharacterItem> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c]),
);

export const WEAPON_MAP: Record<string, WeaponItem> = Object.fromEntries(
  WEAPONS.map((w) => [w.id, w]),
);

export const STANDARD_5_STAR_CHARACTER_IDS = [
  'dehya',
  'diluc',
  'jean',
  'keqing',
  'mona',
  'qiqi',
  'tighnari',
  'yumemizuki_mizuki',
] as const;

export const STANDARD_5_STAR_WEAPON_IDS = [
  'amos_bow',
  'aquila_favonia',
  'lost_prayer',
  'primordial_jade_winged_spear',
  'skyward_atlas',
  'skyward_blade',
  'skyward_harp',
  'skyward_pride',
  'skyward_spine',
  'wolfs_gravestone',
] as const;

const STANDARD_ONLY_4_STAR_CHARS = new Set(['kaeya', 'lisa', 'amber']);

export const STANDARD_4_STAR_CHARACTER_IDS: string[] = CHARACTERS.filter(
  (c) => c.rarity === 4,
).map((c) => c.id);

export const EVENT_4_STAR_CHARACTER_IDS: string[] = CHARACTERS.filter(
  (c) => c.rarity === 4 && !STANDARD_ONLY_4_STAR_CHARS.has(c.id),
).map((c) => c.id);

export const STANDARD_4_STAR_WEAPON_IDS: string[] = WEAPONS.filter(
  (w) => w.rarity === 4,
).map((w) => w.id);

export const THREE_STAR_WEAPON_IDS: string[] = WEAPONS.filter(
  (w) => w.rarity === 3,
).map((w) => w.id);

export function characterToWishItem(char: CharacterItem): WishItem {
  return {
    id: char.id,
    name: char.name,
    category: 'character',
    rarity: char.rarity,
    element: char.element,
    weaponType: char.weaponType,
    splashUrl: char.splashUrl,
    cardUrl: char.cardUrl,
    iconUrl: char.iconUrl,
    accentColor: char.accentColor,
  };
}

export function weaponToWishItem(weapon: WeaponItem): WishItem {
  return {
    id: weapon.id,
    name: weapon.name,
    category: 'weapon',
    rarity: weapon.rarity,
    weaponType: weapon.weaponType,
    splashUrl: weapon.splashUrl,
    iconUrl: weapon.iconUrl,
  };
}

export function getWishItemById(id: string): WishItem | undefined {
  const c = CHARACTER_MAP[id];
  if (c) return characterToWishItem(c);
  const w = WEAPON_MAP[id];
  if (w) return weaponToWishItem(w);
  return undefined;
}

export function getSplashCandidates(
  item: WishItem,
  overrideUrl?: string,
): string[] {
  const urls: string[] = [];
  if (overrideUrl) urls.push(overrideUrl);
  urls.push(item.splashUrl);

  if (item.category === 'character') {
    const c = CHARACTER_MAP[item.id];
    if (c) {
      urls.push(`${ENKA_UI_BASE}/UI_Gacha_AvatarImg_${c.enkaKey}.png`);
      urls.push(`${ENKA_UI_BASE}/UI_AvatarIcon_${c.enkaKey}.png`);
    }
  } else {
    const w = WEAPON_MAP[item.id];
    if (w) {
      urls.push(`${ENKA_UI_BASE}/UI_Gacha_EquipIcon_${w.enkaKey}.png`);
      urls.push(`${ENKA_UI_BASE}/UI_EquipIcon_${w.enkaKey}.png`);
    }
  }
  return Array.from(new Set(urls));
}

export function getIconCandidates(
  item: WishItem,
  overrideUrl?: string,
): string[] {
  const urls: string[] = [];
  if (overrideUrl) urls.push(overrideUrl);
  urls.push(item.iconUrl);

  if (item.category === 'character') {
    const c = CHARACTER_MAP[item.id];
    if (c) {
      urls.push(`${ENKA_UI_BASE}/UI_AvatarIcon_${c.enkaKey}.png`);
      urls.push(`${ENKA_UI_BASE}/UI_AvatarIcon_Side_${c.enkaKey}.png`);
    }
  } else {
    const w = WEAPON_MAP[item.id];
    if (w) {
      urls.push(`${ENKA_UI_BASE}/UI_EquipIcon_${w.enkaKey}.png`);
      urls.push(`${ENKA_UI_BASE}/UI_Gacha_EquipIcon_${w.enkaKey}.png`);
    }
  }
  return Array.from(new Set(urls));
}
