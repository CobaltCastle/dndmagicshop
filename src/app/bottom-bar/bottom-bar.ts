import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Footer with the notice that the Wizards of the Coast Fan Content Policy asks for. */
@Component({
  selector: 'app-bottom-bar',
  templateUrl: './bottom-bar.html',
  styleUrl: './bottom-bar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomBar {}
