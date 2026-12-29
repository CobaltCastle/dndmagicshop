import { TestBed } from '@angular/core/testing';

import { BottomBar } from './bottom-bar';

describe('BottomBar', () => {
  it('shows the Fan Content Policy notice word for word', async () => {
    const fixture = TestBed.createComponent(BottomBar);
    await fixture.whenStable();
    const footer = (fixture.nativeElement as HTMLElement).querySelector('footer')!;
    expect(footer.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'D&D Magic Shop is unofficial Fan Content permitted under the Fan Content Policy. ' +
        'Not approved/endorsed by Wizards. Portions of the materials used are property of ' +
        'Wizards of the Coast. ©Wizards of the Coast LLC.',
    );
  });
});
