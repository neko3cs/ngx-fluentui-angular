import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FuiAnnouncer } from './announcer';

const live = () =>
  ['assertive', 'polite'].map(
    (politeness) =>
      document.querySelector(`.fui-announcer[aria-live="${politeness}"]`)?.textContent ?? null,
  );

describe('FuiAnnouncer', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('queues messages, assertive ones first, and clears the regions', () => {
    const announcer = TestBed.inject(FuiAnnouncer);
    announcer.announce('one', 'polite');
    announcer.announce(' two \n lines ', 'polite');
    announcer.announce('urgent', 'assertive');
    announcer.announce('  ', 'assertive');
    expect(live()).toEqual(['', '']);

    vi.advanceTimersByTime(100);
    expect(live()).toEqual(['urgent', '']);
    vi.advanceTimersByTime(500);
    expect(live()).toEqual(['', 'one']);
    vi.advanceTimersByTime(500);
    expect(live()).toEqual(['', 'two lines']);
    vi.advanceTimersByTime(500);
    expect(live()).toEqual(['', '']);

    announcer.announce('again', 'polite');
    vi.advanceTimersByTime(100);
    expect(live()).toEqual(['', 'again']);

    TestBed.resetTestingModule();
    expect(live()).toEqual([null, null]);
  });

  it('does nothing on the server', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    TestBed.inject(FuiAnnouncer).announce('one', 'polite');
    expect(live()).toEqual([null, null]);
  });
});
