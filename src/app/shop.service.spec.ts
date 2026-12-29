import { TestBed } from '@angular/core/testing';

import { SHOP_OWNER_STAT_BLOCKS } from './data/shop-owner';
import { SPELLS } from './data/spells';
import { saveDcForLevel, spellUrl } from './magic-item';
import {
  DEFAULT_ITEM_COUNT,
  MAX_ITEM_COUNT,
  MAX_SPELL_LEVEL,
  MIN_SPELL_LEVEL,
  ShopService,
} from './shop.service';

describe('ShopService', () => {
  let shop: ShopService;

  beforeEach(() => {
    shop = TestBed.inject(ShopService);
  });

  function expectNoRepeats(): void {
    const items = shop.items();
    expect(new Set(items.map((item) => item.adjective)).size).toBe(items.length);
    expect(new Set(items.map((item) => item.type)).size).toBe(items.length);
  }

  it('opens with a full shop and a greeting', () => {
    expect(shop.items().length).toBe(DEFAULT_ITEM_COUNT);
    expect(shop.greeting()).not.toBe('');
  });

  it('only stocks spells inside the chosen level range', () => {
    shop.minLevel.set(3);
    shop.maxLevel.set(4);
    shop.openShop();
    for (const item of shop.items()) {
      expect(item.spell.level).toBeGreaterThanOrEqual(3);
      expect(item.spell.level).toBeLessThanOrEqual(4);
    }
  });

  it('replaces only the reshuffled item', () => {
    const before = shop.items();
    shop.reshuffle(2);
    const after = shop.items();
    expect(after[2].id).not.toBe(before[2].id);
    expect(after.filter((item, i) => i !== 2)).toEqual(before.filter((item, i) => i !== 2));
  });

  it('does nothing while the level range is invalid', () => {
    const before = shop.items();
    shop.minLevel.set(5);
    shop.maxLevel.set(2);
    expect(shop.isLevelRangeValid()).toBe(false);
    shop.openShop();
    shop.reshuffle(0);
    expect(shop.items()).toBe(before);
  });

  it('starts with the full level range selected', () => {
    expect(shop.minLevel()).toBe(MIN_SPELL_LEVEL);
    expect(shop.maxLevel()).toBe(MAX_SPELL_LEVEL);
    expect(shop.isLevelRangeValid()).toBe(true);
  });

  it('treats an equal min and max level as a valid range', () => {
    shop.minLevel.set(4);
    shop.maxLevel.set(4);
    expect(shop.isLevelRangeValid()).toBe(true);
    shop.openShop();
    expect(shop.items().every((item) => item.spell.level === 4)).toBe(true);
  });

  it('stocks only cantrips when the range is cantrip to cantrip', () => {
    shop.minLevel.set(0);
    shop.maxLevel.set(0);
    shop.openShop();
    expect(shop.items().every((item) => item.spell.level === 0)).toBe(true);
  });

  it('builds every item from a real spell with a matching link and save DC', () => {
    for (const item of shop.items()) {
      expect(SPELLS).toContain(item.spell);
      expect(item.spellUrl).toBe(spellUrl(item.spell.name));
      expect(item.saveDc).toBe(item.spell.savingThrow ? saveDcForLevel(item.spell.level) : null);
      expect(item.name).toMatch(/\S+ \S+/);
    }
  });

  it('gives every item a unique id, even across restocks', () => {
    const first = shop.items().map((item) => item.id);
    shop.openShop();
    const second = shop.items().map((item) => item.id);
    const all = [...first, ...second];
    expect(new Set(all).size).toBe(all.length);
  });

  it('restocks every item when the shop is opened again', () => {
    const before = shop.items();
    shop.openShop();
    const after = shop.items();
    expect(after.length).toBe(DEFAULT_ITEM_COUNT);
    after.forEach((item, i) => expect(item.id).not.toBe(before[i].id));
  });

  it('stocks the chosen number of items the next time the shop opens', () => {
    const before = shop.items();
    shop.itemCount.set(4);
    expect(shop.items()).toBe(before);
    shop.openShop();
    expect(shop.items().length).toBe(4);
  });

  it('never shows the same adjective or item type twice in a full shop', () => {
    shop.itemCount.set(MAX_ITEM_COUNT);
    for (let i = 0; i < 50; i++) {
      shop.openShop();
      expectNoRepeats();
    }
  });

  it('keeps adjectives and item types unique when items are reshuffled', () => {
    shop.itemCount.set(MAX_ITEM_COUNT);
    shop.openShop();
    for (let i = 0; i < 300; i++) {
      const index = i % MAX_ITEM_COUNT;
      const before = shop.items()[index];
      shop.reshuffle(index);
      expect(shop.items()[index].adjective).not.toBe(before.adjective);
      expect(shop.items()[index].type).not.toBe(before.type);
      expectNoRepeats();
    }
  });

  it('allows the same spell on more than one item', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    shop.openShop();
    vi.restoreAllMocks();
    expect(new Set(shop.items().map((item) => item.spell.name)).size).toBe(1);
    expectNoRepeats();
  });

  it('ignores a reshuffle of an index outside the list', () => {
    const before = shop.items();
    shop.reshuffle(DEFAULT_ITEM_COUNT);
    expect(shop.items()).toEqual(before);
  });

  it('rolls the shop owner from the known stat blocks', () => {
    for (let i = 0; i < 20; i++) {
      shop.rollStatBlock();
      expect(SHOP_OWNER_STAT_BLOCKS).toContain(shop.statBlock());
    }
  });
});
