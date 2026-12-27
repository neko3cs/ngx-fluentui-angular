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

  it('メッセージ送信時、assertive を優先してキュー処理し完了後にライブリージョンをクリアする', () => {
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

  it('モーダル表示時、既存の aria-owns 要素を維持しつつライブメッセージをモーダルに関連付ける', () => {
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
  it('複数モーダルがある場合、DOM 末尾ではなくフォーカスを持つモーダルを優先する', () => {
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
  it('SSR 実行時、何も実行せず安全に終了する', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    TestBed.inject(FuiAnnouncer).announce('one', 'polite');
    expect(live()).toEqual([null, null]);
  });
});
