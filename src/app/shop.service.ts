import { Injectable, computed, signal } from '@angular/core';

import { ITEM_ADJECTIVES, ITEM_TYPES } from './data/item-names';
import { SHOP_GREETINGS, SHOP_OWNER_STAT_BLOCKS, StatBlock } from './data/shop-owner';
import { SPELLS } from './data/spells';
import { MagicItem, saveDcForLevel, spellUrl } from './magic-item';
import { pickRandom } from './random';

export const MIN_SPELL_LEVEL = 0;
export const MAX_SPELL_LEVEL = 9;
export const DEFAULT_ITEM_COUNT = 9;
export const MAX_ITEM_COUNT = 30;

/** Holds the shop's state and generates its random stock. Runs entirely in the browser. */
@Injectable({ providedIn: 'root' })
export class ShopService {
  readonly minLevel = signal(MIN_SPELL_LEVEL);
  readonly maxLevel = signal(MAX_SPELL_LEVEL);
  readonly isLevelRangeValid = computed(() => this.minLevel() <= this.maxLevel());

  /** How many items the next {@link openShop} stocks. */
  readonly itemCount = signal(DEFAULT_ITEM_COUNT);

  private readonly _items = signal<readonly MagicItem[]>([]);
  private readonly _greeting = signal('');
  private readonly _statBlock = signal<StatBlock>(SHOP_OWNER_STAT_BLOCKS[0]);
  private nextItemId = 0;

  readonly items = this._items.asReadonly();
  readonly greeting = this._greeting.asReadonly();
  readonly statBlock = this._statBlock.asReadonly();

  constructor() {
    this.openShop();
  }

  /** Restocks every item and picks a new greeting and shop owner stat block. */
  openShop(): void {
    if (!this.isLevelRangeValid()) {
      return;
    }
    this._greeting.set(pickRandom(SHOP_GREETINGS));
    this.rollStatBlock();
    const items: MagicItem[] = [];
    while (items.length < this.itemCount()) {
      items.push(this.generateItem(items));
    }
    this._items.set(items);
  }

  /**
   * Replaces one item with a new one in the current level range. The new item's adjective and type
   * differ from every item on display, including the one it replaces.
   */
  reshuffle(index: number): void {
    if (!this.isLevelRangeValid()) {
      return;
    }
    this._items.update((items) =>
      items.map((item, i) => (i === index ? this.generateItem(items) : item)),
    );
  }

  /** Picks a new stat block for the shop owner. */
  rollStatBlock(): void {
    this._statBlock.set(pickRandom(SHOP_OWNER_STAT_BLOCKS));
  }

  /** Builds an item whose adjective and type are not used by any of the given items. */
  private generateItem(existing: readonly MagicItem[]): MagicItem {
    const min = this.minLevel();
    const max = this.maxLevel();
    const spell = pickRandom(SPELLS.filter((s) => s.level >= min && s.level <= max));
    const adjective = pickRandom(
      ITEM_ADJECTIVES.filter((word) => !existing.some((item) => item.adjective === word)),
    );
    const type = pickRandom(
      ITEM_TYPES.filter((word) => !existing.some((item) => item.type === word)),
    );
    return {
      id: this.nextItemId++,
      adjective,
      type,
      name: `${adjective} ${type}`,
      spell,
      spellUrl: spellUrl(spell.name),
      saveDc: spell.savingThrow ? saveDcForLevel(spell.level) : null,
    };
  }
}
