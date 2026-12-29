import { TestBed } from '@angular/core/testing';

import { App } from './app';

describe('App', () => {
  it('renders the shop title, nine items and the bottom bar', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toContain('Magic Shop');
    expect(element.querySelectorAll('.product').length).toBe(9);
    expect(element.querySelector('footer')).not.toBeNull();
  });
});
