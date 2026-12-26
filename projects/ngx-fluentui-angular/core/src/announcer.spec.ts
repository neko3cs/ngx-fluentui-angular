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

  it('associates live messages with a modal while retaining its other owned elements', () => {
    const modal = document.createElement('div');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-owns', 'existing');
    document.body.appendChild(modal);
    try {
      TestBed.inject(FuiAnnouncer).announce('saved', 'polite');
      vi.advanceTimersByTime(100);
      const region = document.querySelector('.fui-announcer[aria-live="polite"]')!;
      expect(modal.getAttribute('aria-owns')).toBe('existing ' + region.id);
    } finally {
      modal.remove();
    }
  });
  it('prefers the modal with the focus over the last one in the DOM', () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div id="a" aria-modal="true"><button></button></div><div id="b" aria-modal="true"></div>',
    );
    const [a, b] = ['a', 'b'].map((id) => document.getElementById(id)!);
    try {
      a.querySelector('button')!.focus();
      TestBed.inject(FuiAnnouncer).announce('saved', 'polite');
      vi.advanceTimersByTime(100);
      expect([a.hasAttribute('aria-owns'), b.hasAttribute('aria-owns')]).toEqual([true, false]);
    } finally {
      a.remove();
      b.remove();
    }
  });
  it('does nothing on the server', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    TestBed.inject(FuiAnnouncer).announce('one', 'polite');
    expect(live()).toEqual([null, null]);
  });
});
