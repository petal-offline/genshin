export type ElementType =
  | 'Anemo'
  | 'Geo'
  | 'Electro'
  | 'Dendro'
  | 'Hydro'
  | 'Pyro'
  | 'Cryo';

export type WeaponType = 'Sword' | 'Claymore' | 'Polearm' | 'Bow' | 'Catalyst';

export type Rarity = 3 | 4 | 5;

export type ItemCategory = 'character' | 'weapon';

export type BannerPoolType = 'character' | 'weapon' | 'standard';

export type BannerTabId = 'char1' | 'char2' | 'weapon' | 'standard';

export interface CharacterItem {
  id: string;
  name: string;
  title?: string;
  rarity: 4 | 5;
  element: ElementType;
  weaponType: WeaponType;
  enkaKey: string;
  splashUrl: string;
  cardUrl: string;
  iconUrl: string;
  accentColor?: string;
}

export interface WeaponItem {
  id: string;
  name: string;
  rarity: 3 | 4 | 5;
  weaponType: WeaponType;
  enkaKey: string;
  splashUrl: string;
  iconUrl: string;
}

export interface WishItem {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: Rarity;
  element?: ElementType;
  weaponType: WeaponType;
  splashUrl: string;
  cardUrl?: string;
  iconUrl: string;
  accentColor?: string;
}

export interface CharacterBannerConfig {
  id: string;
  bannerName: string;
  subtitle: string;
  tagLabel: string;
  featured5StarId: string;
  featured4StarIds: [string, string, string];
  accentPrimary: string;
  accentSecondary: string;
  badgeColor: string;
  durationText: string;
  description: string;
  bannerImageUrl: string;
  tabImageUrl: string;
}

export interface WeaponBannerConfig {
  id: string;
  bannerName: string;
  subtitle: string;
  tagLabel: string;
  featured5StarIds: [string, string];
  featured4StarIds: [string, string, string, string, string];
  accentPrimary: string;
  accentSecondary: string;
  badgeColor: string;
  durationText: string;
  description: string;
  bannerImageUrl: string;
  tabImageUrl: string;
}

export interface StandardBannerConfig {
  id: string;
  bannerName: string;
  subtitle: string;
  tagLabel: string;
  accentPrimary: string;
  accentSecondary: string;
  badgeColor: string;
  durationText: string;
  description: string;
  featuredPreviewIds: [string, string, string];
  bannerImageUrl: string;
  tabImageUrl: string;
}

export interface PatchPreset {
  id: string;
  version: string;
  phaseLabel: string;
  displayName: string;
  char1: CharacterBannerConfig;
  char2: CharacterBannerConfig;
  weapon: WeaponBannerConfig;
  standard: StandardBannerConfig;
}

export interface CharacterPoolPity {
  pity5: number;
  pity4: number;
  guaranteedFeatured5Star: boolean;
  guaranteedFeatured4Star: boolean;
  radianceCounter: number;
}

export interface WeaponPoolPity {
  pity5: number;
  pity4: number;
  guaranteedFeatured5Star: boolean;
  guaranteedFeatured4Star: boolean;
  epitomizedPathTargetId: string | null;
  fatePoints: number;
}

export interface StandardPoolPity {
  pity5: number;
  pity4: number;
}

export interface PityPoolsState {
  character: CharacterPoolPity;
  weapon: WeaponPoolPity;
  standard: StandardPoolPity;
}

export interface RewardBreakdown {
  starglitter: number;
  stardust: number;
  stellaFortuna: number;
  masterlessStellaFortuna: number;
  isNew: boolean;
  ownedCountAfter: number;
  constellationAfter?: number;
}

export interface WishResult {
  uid: string;
  item: WishItem;
  pool: BannerPoolType;
  bannerTab: BannerTabId;
  bannerName: string;
  timestamp: number;
  pityAtPull5: number;
  pityAtPull4: number;
  isCapturingRadiance: boolean;
  won5050?: boolean;
  rewards: RewardBreakdown;
}

export interface WishHistoryRecord {
  id: string;
  itemId: string;
  itemName: string;
  category: ItemCategory;
  rarity: Rarity;
  pool: BannerPoolType;
  bannerName: string;
  timestamp: number;
  isCapturingRadiance?: boolean;
}

export interface CurrencyState {
  primogems: number;
  intertwinedFates: number;
  acquaintFates: number;
  starglitter: number;
  stardust: number;
}

export interface MonthlyShopCounts {
  monthKey: string;
  stardustIntertwinedBought: number;
  stardustAcquaintBought: number;
}

export interface DirectorSettings {
  customUid: string;
  showUid: boolean;
  showTimeRemaining: boolean;
  timeRemainingText: string;
  showPing: boolean;
  pingMs: number;
  bgmEnabled: boolean;
  sfxVolume: number;
}

export interface SimulatorState {
  version: number;
  activePatchId: string;
  activeTab: BannerTabId;
  currencies: CurrencyState;
  pity: PityPoolsState;
  inventory: Record<string, number>;
  history: WishHistoryRecord[];
  shop: MonthlyShopCounts;
  director: DirectorSettings;
}
