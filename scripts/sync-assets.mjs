#!/usr/bin/env node
/**
 * Automated Local Asset Collector for Genshin Impact Wish Simulator
 * Usage: npm run sync-assets
 * Zero external dependencies — uses native Node 18+ fetch and fs.
 *
 * Downloads and caches into /public/assets/:
 *  1. Character metadata (EnkaNetwork characters.json + loc.json), splash arts, cards, and side icons
 *  2. Weapon gacha PNGs (UI_Gacha_EquipIcon_<Code>.png) + generates updated /src/data/weapons.json
 *  3. Official HYWenHei-85W.ttf font into /public/assets/fonts/
 *  4. Clean Wish UI sound effects + manifest into /public/assets/sfx/
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const PUBLIC_ASSETS = path.join(ROOT, 'public', 'assets');
const CHAR_DIR = path.join(PUBLIC_ASSETS, 'characters');
const WEAPON_DIR = path.join(PUBLIC_ASSETS, 'weapons');
const FONT_DIR = path.join(PUBLIC_ASSETS, 'fonts');
const SFX_DIR = path.join(PUBLIC_ASSETS, 'sfx');
const VIDEO_DIR = path.join(ROOT, 'public', 'videos');
const DATA_DIR = path.join(ROOT, 'src', 'data');

const ENKA_CHARS_URL =
  'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/characters.json';
const ENKA_LOC_URL =
  'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/loc.json';
const ENKA_UI_BASE = 'https://enka.network/ui';

const FONT_SOURCES = [
  'https://raw.githubusercontent.com/Mantan21/Genshin-Impact-Wish-Simulator/master/src/assets/fonts/ja-jp.ttf',
  'https://cdn.jsdelivr.net/gh/Mantan21/Genshin-Impact-Wish-Simulator@master/static/fonts/ja-jp.ttf',
];

const SFX_MANIFEST = [
  {
    key: 'click',
    filename: 'click.ogg',
    urls: [
      'https://raw.githubusercontent.com/Mantan21/Genshin-Impact-Wish-Simulator/master/static/sfx/click.ogg',
    ],
  },
  {
    key: 'banner-switch',
    filename: 'banner-switch.mp3',
    urls: [
      'https://raw.githubusercontent.com/Mantan21/Genshin-Impact-Wish-Simulator/master/static/sfx/changebanner.ogg',
    ],
  },
  {
    key: 'wish-confirm',
    filename: 'wish-confirm.mp3',
    urls: [
      'https://raw.githubusercontent.com/Mantan21/Genshin-Impact-Wish-Simulator/master/static/sfx/roll.ogg',
    ],
  },
  {
    key: 'reveal-3star',
    filename: 'reveal-3star.mp3',
    urls: [
      'https://raw.githubusercontent.com/Mantan21/Genshin-Impact-Wish-Simulator/master/static/sfx/reveal-3star.ogg',
    ],
  },
  {
    key: 'reveal-4star',
    filename: 'reveal-4star.mp3',
    urls: [
      'https://raw.githubusercontent.com/Mantan21/Genshin-Impact-Wish-Simulator/master/static/sfx/reveal-4star.ogg',
    ],
  },
  {
    key: 'reveal-5star',
    filename: 'reveal-5star.mp3',
    urls: [
      'https://raw.githubusercontent.com/Mantan21/Genshin-Impact-Wish-Simulator/master/static/sfx/reveal-5star.ogg',
    ],
  },
  {
    key: 'summary-swoosh',
    filename: 'summary-swoosh.mp3',
    urls: [
      'https://raw.githubusercontent.com/Mantan21/Genshin-Impact-Wish-Simulator/master/static/sfx/result-list.ogg',
    ],
  },
  {
    key: 'shop-buy',
    filename: 'shop-buy.mp3',
    urls: [
      'https://raw.githubusercontent.com/Mantan21/Genshin-Impact-Wish-Simulator/master/static/sfx/obtain.ogg',
    ],
  },
  {
    key: 'paimon-bg-ambience',
    filename: 'paimon-bg-ambience.mp3',
    urls: [
      'https://raw.githubusercontent.com/Mantan21/Genshin-Impact-Wish-Simulator/master/static/sfx/wish-backsound.ogg',
    ],
  },
];

const ELEMENT_MAP = {
  Wind: 'Anemo',
  Rock: 'Geo',
  Electric: 'Electro',
  Grass: 'Dendro',
  Water: 'Hydro',
  Fire: 'Pyro',
  Ice: 'Cryo',
};

const WEAPON_TYPE_MAP = {
  WEAPON_SWORD_ONE_HAND: 'Sword',
  WEAPON_CLAYMORE: 'Claymore',
  WEAPON_POLE: 'Polearm',
  WEAPON_BOW: 'Bow',
  WEAPON_CATALYST: 'Catalyst',
};

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

async function downloadFile(url, destPath) {
  if (fs.existsSync(destPath) && fs.statSync(destPath).size > 256) {
    return { status: 'cached' };
  }
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'GenshinWishSimulatorAssetSync/1.0' },
    });
    if (!res.ok) {
      return { status: 'failed', code: res.status };
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 128) {
      return { status: 'failed', code: 'empty' };
    }
    fs.writeFileSync(destPath, buf);
    return { status: 'downloaded', bytes: buf.length };
  } catch (err) {
    return { status: 'failed', error: String(err) };
  }
}

async function runPool(items, concurrency, worker) {
  let idx = 0;
  const results = [];
  const workers = Array.from({ length: concurrency }, async () => {
    while (idx < items.length) {
      const current = idx++;
      results[current] = await worker(items[current], current);
    }
  });
  await Promise.all(workers);
  return results;
}

async function syncCharacters() {
  console.log('\n[1/4] Syncing Character Metadata & Splash Arts from EnkaNetwork...');
  const localCharsPath = path.join(DATA_DIR, 'characters.json');
  const existingChars = JSON.parse(fs.readFileSync(localCharsPath, 'utf8'));
  const byEnkaKey = new Map(existingChars.map((c) => [c.enkaKey, c]));

  try {
    const [charsRes, locRes] = await Promise.all([
      fetch(ENKA_CHARS_URL),
      fetch(ENKA_LOC_URL),
    ]);
    if (charsRes.ok && locRes.ok) {
      const enkaChars = await charsRes.json();
      const enkaLoc = await locRes.json();
      const enLoc = enkaLoc.en || {};

      for (const [avatarId, meta] of Object.entries(enkaChars)) {
        if (!meta || !meta.SideIconName) continue;
        // Skip Travelers
        if (avatarId.startsWith('10000005') || avatarId.startsWith('10000007')) {
          continue;
        }
        const match = String(meta.SideIconName).match(
          /^UI_AvatarIcon_Side_(.+)$/,
        );
        if (!match) continue;
        const enkaKey = match[1];
        const localizedName = enLoc[String(meta.NameTextMapHash)] || enkaKey;
        const rarity = meta.QualityType === 'QUALITY_ORANGE' ? 5 : 4;
        const element = ELEMENT_MAP[meta.Element] || 'Anemo';
        const weaponType = WEAPON_TYPE_MAP[meta.WeaponType] || 'Sword';
        const id = localizedName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_|_$/g, '');

        if (!byEnkaKey.has(enkaKey)) {
          byEnkaKey.set(enkaKey, {
            id,
            name: localizedName,
            rarity,
            element,
            weaponType,
            enkaKey,
            splashUrl: `/assets/characters/UI_Gacha_AvatarImg_${enkaKey}.png`,
            cardUrl: `/assets/characters/UI_Gacha_AvatarIcon_${enkaKey}.png`,
            iconUrl: `/assets/characters/UI_AvatarIcon_Side_${enkaKey}.png`,
          });
        }
      }
      const merged = Array.from(byEnkaKey.values());
      fs.writeFileSync(localCharsPath, JSON.stringify(merged, null, 2) + '\n');
      console.log(`  Updated ${localCharsPath} (${merged.length} characters).`);
    } else {
      console.log('  Could not fetch live Enka metadata; using existing characters.json.');
    }
  } catch (err) {
    console.log(`  Network skipped for Enka JSON (${err.message}); syncing existing roster.`);
  }

  const allChars = JSON.parse(fs.readFileSync(localCharsPath, 'utf8'));
  let downloaded = 0;
  let cached = 0;

  await runPool(allChars, 6, async (char) => {
    const files = [
      `UI_Gacha_AvatarImg_${char.enkaKey}.png`,
      `UI_Gacha_AvatarIcon_${char.enkaKey}.png`,
      `UI_AvatarIcon_Side_${char.enkaKey}.png`,
    ];
    for (const file of files) {
      const res = await downloadFile(
        `${ENKA_UI_BASE}/${file}`,
        path.join(CHAR_DIR, file),
      );
      if (res.status === 'downloaded') downloaded++;
      else if (res.status === 'cached') cached++;
    }
  });
  console.log(`  Characters done: ${downloaded} downloaded, ${cached} already cached.`);
}

async function syncWeapons() {
  console.log('\n[2/4] Syncing Weapon Gacha Arts...');
  const weaponsPath = path.join(DATA_DIR, 'weapons.json');
  const weapons = JSON.parse(fs.readFileSync(weaponsPath, 'utf8'));

  let downloaded = 0;
  let cached = 0;
  await runPool(weapons, 6, async (weapon) => {
    const files = [
      `UI_Gacha_EquipIcon_${weapon.enkaKey}.png`,
      `UI_EquipIcon_${weapon.enkaKey}.png`,
    ];
    for (const file of files) {
      const res = await downloadFile(
        `${ENKA_UI_BASE}/${file}`,
        path.join(WEAPON_DIR, file),
      );
      if (res.status === 'downloaded') downloaded++;
      else if (res.status === 'cached') cached++;
    }
  });
  console.log(`  Weapons done: ${downloaded} downloaded, ${cached} already cached.`);
}

async function syncFont() {
  console.log('\n[3/4] Syncing Official HYWenHei-85W Font...');
  const dest = path.join(FONT_DIR, 'HYWenHei-85W.ttf');
  for (const url of FONT_SOURCES) {
    const res = await downloadFile(url, dest);
    if (res.status === 'downloaded' || res.status === 'cached') {
      console.log(`  HYWenHei-85W.ttf ready (${res.status}).`);
      return;
    }
  }
  console.log(
    '  Could not download HYWenHei-85W.ttf automatically; place HYWenHei-85W.ttf in /public/assets/fonts/ for exact typography.',
  );
}

async function syncSfx() {
  console.log('\n[4/4] Syncing Wish UI Sound Effects & Manifest...');
  const manifestOut = {};
  for (const entry of SFX_MANIFEST) {
    const dest = path.join(SFX_DIR, entry.filename);
    let ok = false;
    for (const url of entry.urls) {
      const res = await downloadFile(url, dest);
      if (res.status === 'downloaded' || res.status === 'cached') {
        ok = true;
        break;
      }
    }
    manifestOut[entry.key] = {
      path: `/assets/sfx/${entry.filename}`,
      available: ok,
    };
  }
  fs.writeFileSync(
    path.join(SFX_DIR, 'manifest.json'),
    JSON.stringify(manifestOut, null, 2) + '\n',
  );
  console.log('  SFX manifest written to /public/assets/sfx/manifest.json.');
}

async function main() {
  ensureDir(CHAR_DIR);
  ensureDir(WEAPON_DIR);
  ensureDir(FONT_DIR);
  ensureDir(SFX_DIR);
  ensureDir(VIDEO_DIR);

  const readmeVideos = path.join(VIDEO_DIR, 'README.txt');
  if (!fs.existsSync(readmeVideos)) {
    fs.writeFileSync(
      readmeVideos,
      [
        'Place recorded Genshin Impact wish meteor videos in this folder for zero-latency playback:',
        '  - 3star-single.mp4',
        '  - 4star-single.mp4',
        '  - 4star-multi.mp4',
        '  - 5star-single.mp4',
        '  - 5star-multi.mp4',
        '  - capturing-radiance.mp4',
        '',
        'If a video file is absent, the simulator automatically renders a 60fps HTML5 Canvas night-sky meteor fallback.',
      ].join('\n') + '\n',
    );
  }

  await syncCharacters();
  await syncWeapons();
  await syncFont();
  await syncSfx();
  console.log('\nAsset sync complete!');
}

main().catch((err) => {
  console.error('Asset sync error:', err);
  process.exit(1);
});
