import { ChangeDetectionStrategy, Component } from '@angular/core';

import { BottomBar } from './bottom-bar/bottom-bar';
import { ProductList } from './product-list/product-list';
import { TopBar } from './top-bar/top-bar';

@Component({
  selector: 'app-root',
  imports: [TopBar, ProductList, BottomBar],
  template: `
    <app-top-bar />
    <main class="page">
      <app-product-list />
    </main>
    <app-bottom-bar />
  `,
  styles: `
    /* Keeps the bottom bar at the bottom of the window when the shop has few items. */
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .page {
      flex: 1;
      width: 100%;
      max-width: 72rem;
      margin: 0 auto;
      padding: 1rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
