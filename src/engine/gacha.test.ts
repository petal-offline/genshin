import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeItemRewards,
  executeWish,
  getCharacter4StarRate,
  getCharacter5StarRate,
  getMaxShopPurchasable,
  getWeapon4StarRate,
  getWeapon5StarRate,
  purchaseFromShop,
  resolveMeteorClip,
} from './gacha';
import { createInitialState } from './storage';
import {
  STANDARD_5_STAR_CHARACTER_IDS,
  STANDARD_5_STAR_WEAPON_IDS,
  getWishItemById,
} from '../data/catalog';

function seqRng(values: number[]): () => number {
  let i = 0;
  return () => {
    const val = values[Math.min(i, values.length - 1)];
    i++;
    return val;
  };
}

test('Character 5★ soft and hard pity curve matches official rates', () => {
  assert.equal(getCharacter5StarRate(1), 0.006);
  assert.equal(getCharacter5StarRate(73), 0.006);
  assert.ok(Math.abs(getCharacter5StarRate(74) - 0.066) < 1e-9);
  assert.ok(Math.abs(getCharacter5StarRate(75) - 0.126) < 1e-9);
  assert.ok(Math.abs(getCharacter5StarRate(89) - 0.966) < 1e-9);
  assert.equal(getCharacter5StarRate(90), 1.0);
});

test('Character 4★ pity curve matches official rates', () => {
  assert.equal(getCharacter4StarRate(1), 0.051);
  assert.equal(getCharacter4StarRate(8), 0.051);
  assert.equal(getCharacter4StarRate(9), 0.561);
  assert.equal(getCharacter4StarRate(10), 1.0);
});

test('Weapon 5★ and 4★ soft/hard pity curve matches official rates', () => {
  assert.equal(getWeapon5StarRate(1), 0.007);
  assert.equal(getWeapon5StarRate(62), 0.007);
  assert.ok(Math.abs(getWeapon5StarRate(63) - 0.077) < 1e-9);
  assert.ok(Math.abs(getWeapon5StarRate(73) - 0.777) < 1e-9);
  assert.ok(Math.abs(getWeapon5StarRate(74) - 0.812) < 1e-9);
  assert.equal(getWeapon5StarRate(80), 1.0);
  assert.equal(getWeapon4StarRate(8), 0.06);
  assert.equal(getWeapon4StarRate(9), 0.66);
  assert.equal(getWeapon4StarRate(10), 1.0);
});

test('Priority rule: 5★ colliding with 4★ hard pity shifts 4★ guarantee to next pull', () => {
  const state = createInitialState();
  state.pity.character.pity5 = 89; // Next pull is 90 (100% 5★)
  state.pity.character.pity4 = 9; // Next pull is 10 (100% 4★)

  // Roll 1: triggers 5★ (0.0 < 1.0), wins 50/50 (0.1 < 0.5)
  const first = executeWish(state, 'char1', 1, { rng: seqRng([0.2, 0.1]) });
  assert.equal(first.results[0].item.rarity, 5);
  assert.equal(first.nextState.pity.character.pity5, 0);
  assert.equal(first.nextState.pity.character.pity4, 10); // Shifted!

  // Roll 2: roll 0.99 would normally be 3★, but pity4 is 10 -> nextPity4 is 11 -> 100% 4★
  const second = executeWish(first.nextState, 'char1', 1, {
    rng: seqRng([0.99, 0.1, 0.0]),
  });
  assert.equal(second.results[0].item.rarity, 4);
  assert.equal(second.nextState.pity.character.pity4, 0);
});

test('Capturing Radiance triggers 100% when radianceCounter >= 3 and resets counter to 1', () => {
  const state = createInitialState();
  state.pity.character.pity5 = 89;
  state.pity.character.guaranteedFeatured5Star = false;
  state.pity.character.radianceCounter = 3;

  // roll=0.1 (5★), fiftyFifty=0.9 (lost 50/50) -> rc=3 -> 100% Capturing Radiance
  const outcome = executeWish(state, 'char1', 1, { rng: seqRng([0.1, 0.9]) });
  assert.equal(outcome.results[0].item.id, 'zibai');
  assert.equal(outcome.results[0].isCapturingRadiance, true);
  assert.equal(outcome.nextState.pity.character.radianceCounter, 1);
  assert.equal(outcome.nextState.pity.character.guaranteedFeatured5Star, false);
  assert.equal(resolveMeteorClip(outcome.results), 'capturing-radiance');
});

test('Losing 50/50 increments radianceCounter, grants Standard 5★, and guarantees next featured 5★', () => {
  const state = createInitialState();
  state.pity.character.pity5 = 89;
  state.pity.character.radianceCounter = 1;

  // roll=0.1 (5★), fiftyFifty=0.8 (lose), radianceCheck=0.5 (>0.00018 fail), pick standard idx 0
  const lost = executeWish(state, 'char1', 1, {
    rng: seqRng([0.1, 0.8, 0.5, 0.0]),
  });
  assert.equal(lost.results[0].isCapturingRadiance, false);
  assert.ok(
    STANDARD_5_STAR_CHARACTER_IDS.includes(
      lost.results[0].item.id as (typeof STANDARD_5_STAR_CHARACTER_IDS)[number],
    ),
  );
  assert.equal(lost.nextState.pity.character.guaranteedFeatured5Star, true);
  assert.equal(lost.nextState.pity.character.radianceCounter, 2);

  // Next 5★ on Banner 2 (shared pity!) is guaranteed featured Linnea
  lost.nextState.pity.character.pity5 = 89;
  const guaranteed = executeWish(lost.nextState, 'char2', 1, {
    rng: seqRng([0.1]),
  });
  assert.equal(guaranteed.results[0].item.id, 'linnea');
  assert.equal(
    guaranteed.nextState.pity.character.guaranteedFeatured5Star,
    false,
  );
});

test('Weapon Epitomized Path grants Fate Point on non-charted 5★ and guarantees charted weapon next', () => {
  const state = createInitialState();
  state.pity.weapon.pity5 = 79;
  state.pity.weapon.epitomizedPathTargetId = 'golden_frostbound_oath';
  state.pity.weapon.fatePoints = 0;

  // roll=0.1 (5★), featuredCheck=0.9 (lost 75/25 -> standard weapon), standardIdx=0
  const first = executeWish(state, 'weapon', 1, {
    rng: seqRng([0.1, 0.9, 0.0]),
  });
  assert.ok(
    STANDARD_5_STAR_WEAPON_IDS.includes(
      first.results[0].item.id as (typeof STANDARD_5_STAR_WEAPON_IDS)[number],
    ),
  );
  assert.equal(first.nextState.pity.weapon.fatePoints, 1);

  // Next 5★ with Fate Point === 1 guarantees charted weapon and resets Fate Points to 0
  first.nextState.pity.weapon.pity5 = 79;
  const second = executeWish(first.nextState, 'weapon', 1, {
    rng: seqRng([0.1]),
  });
  assert.equal(second.results[0].item.id, 'golden_frostbound_oath');
  assert.equal(second.nextState.pity.weapon.fatePoints, 0);
});

test('Duplicate rewards follow exact Starglitter, Stardust, Stella Fortuna, and C7+ Masterless rules', () => {
  const w3 = getWishItemById('cool_steel')!;
  const w4 = getWishItemById('favonius_sword')!;
  const w5 = getWishItemById('skyward_blade')!;
  const c4 = getWishItemById('ningguang')!;
  const c5 = getWishItemById('linnea')!;

  assert.deepEqual(computeItemRewards(w3, 0), {
    starglitter: 0,
    stardust: 15,
    stellaFortuna: 0,
    masterlessStellaFortuna: 0,
    isNew: true,
    ownedCountAfter: 1,
  });

  assert.equal(computeItemRewards(w4, 0).starglitter, 2);
  assert.equal(computeItemRewards(w5, 0).starglitter, 10);

  // 4★ character: 1st copy = NEW, 0 starglitter; 2nd-7th (C1-C6) = +1 Stella + 2 Starglitter; 8th+ (C7+) = +5 Starglitter
  assert.equal(computeItemRewards(c4, 0).starglitter, 0);
  assert.equal(computeItemRewards(c4, 0).isNew, true);
  assert.equal(computeItemRewards(c4, 1).stellaFortuna, 1);
  assert.equal(computeItemRewards(c4, 1).starglitter, 2);
  assert.equal(computeItemRewards(c4, 6).stellaFortuna, 1);
  assert.equal(computeItemRewards(c4, 6).starglitter, 2);
  assert.equal(computeItemRewards(c4, 7).stellaFortuna, 0);
  assert.equal(computeItemRewards(c4, 7).starglitter, 5);

  // 5★ character: 2nd-7th (C1-C6) = +1 Stella + 10 Starglitter; 8th+ (C7+) = +1 Masterless Stella + 25 Starglitter
  assert.equal(computeItemRewards(c5, 0).starglitter, 0);
  assert.equal(computeItemRewards(c5, 1).stellaFortuna, 1);
  assert.equal(computeItemRewards(c5, 1).starglitter, 10);
  assert.equal(computeItemRewards(c5, 7).stellaFortuna, 0);
  assert.equal(computeItemRewards(c5, 7).masterlessStellaFortuna, 1);
  assert.equal(computeItemRewards(c5, 7).starglitter, 25);
});

test('Paimon Bargains enforces 5/5 monthly Stardust cap and unlimited Starglitter exchange', () => {
  const state = createInitialState();
  state.currencies.stardust = 1000;
  state.currencies.starglitter = 50;

  assert.equal(getMaxShopPurchasable(state, 'stardust', 'intertwined'), 5);
  assert.equal(getMaxShopPurchasable(state, 'starglitter', 'intertwined'), 10);

  const afterDust = purchaseFromShop(state, 'stardust', 'intertwined', 5);
  assert.equal(afterDust.currencies.stardust, 1000 - 375);
  assert.equal(afterDust.currencies.intertwinedFates, state.currencies.intertwinedFates + 5);
  assert.equal(getMaxShopPurchasable(afterDust, 'stardust', 'intertwined'), 0);

  assert.throws(() =>
    purchaseFromShop(afterDust, 'stardust', 'intertwined', 1),
  );

  const afterGlitter = purchaseFromShop(
    afterDust,
    'starglitter',
    'acquaint',
    10,
  );
  assert.equal(afterGlitter.currencies.starglitter, 0);
  assert.equal(
    afterGlitter.currencies.acquaintFates,
    state.currencies.acquaintFates + 10,
  );
});
