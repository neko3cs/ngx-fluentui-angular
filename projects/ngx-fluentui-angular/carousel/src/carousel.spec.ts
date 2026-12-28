import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { FuiAnnouncer } from '@neko3cs/ngx-fluentui-angular/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  FuiCarousel,
  type FuiCarouselAlign,
  type FuiCarouselAnnouncement,
  FuiCarouselAutoplayButton,
  FuiCarouselButton,
  FuiCarouselCard,
  type FuiCarouselGroupSize,
  type FuiCarouselIndexChangeEvent,
  FuiCarouselNav,
  FuiCarouselNavButton,
  FuiCarouselNavContainer,
  type FuiCarouselNavContainerLayout,
  FuiCarouselNavImageButton,
  FuiCarouselSlider,
  FuiCarouselViewport,
} from '../public-api';

@Component({
  imports: [
    FuiCarousel,
    FuiCarouselViewport,
    FuiCarouselSlider,
    FuiCarouselCard,
    FuiCarouselNavContainer,
    FuiCarouselNav,
    FuiCarouselButton,
    FuiCarouselAutoplayButton,
  ],
  template: `
    <fui-carousel
      [(activeIndex)]="activeIndex"
      [circular]="circular()"
      [groupSize]="groupSize()"
      [draggable]="draggable()"
      [autoplayInterval]="autoplayInterval()"
      [announcement]="announcement()"
      (indexChange)="onIndexChange($event)"
    >
      <fui-carousel-viewport>
        <fui-carousel-slider>
          <fui-carousel-card id="slide-0">Slide 1</fui-carousel-card>
          <fui-carousel-card id="slide-1">Slide 2</fui-carousel-card>
          <fui-carousel-card id="slide-2">Slide 3</fui-carousel-card>
          <fui-carousel-card id="slide-3">Slide 4</fui-carousel-card>
        </fui-carousel-slider>
      </fui-carousel-viewport>
      <fui-carousel-nav-container [layout]="layout()">
        <button fuiCarouselAutoplayButton [(checked)]="autoplay"></button>
        <button fuiCarouselButton navType="prev"></button>
        <fui-carousel-nav />
        <button fuiCarouselButton navType="next"></button>
      </fui-carousel-nav-container>
    </fui-carousel>
  `,
})
class CarouselHost {
  readonly activeIndex = signal(0);
  readonly circular = signal(false);
  readonly groupSize = signal<FuiCarouselGroupSize>('auto');
  readonly draggable = signal(false);
  readonly autoplay = signal(false);
  readonly autoplayInterval = signal(1000);
  readonly layout = signal<FuiCarouselNavContainerLayout>('inline');
  readonly announcement = signal<FuiCarouselAnnouncement | undefined>(undefined);
  readonly changes: FuiCarouselIndexChangeEvent[] = [];

  onIndexChange(event: FuiCarouselIndexChangeEvent): void {
    this.changes.push(event);
  }
}

@Component({
  imports: [
    FuiCarousel,
    FuiCarouselViewport,
    FuiCarouselSlider,
    FuiCarouselCard,
    FuiCarouselNavContainer,
    FuiCarouselNav,
    FuiCarouselNavImageButton,
  ],
  template: `
    <fui-carousel [(activeIndex)]="activeIndex">
      <fui-carousel-viewport>
        <fui-carousel-slider>
          <fui-carousel-card>Photo 1</fui-carousel-card>
          <fui-carousel-card>Photo 2</fui-carousel-card>
        </fui-carousel-slider>
      </fui-carousel-viewport>
      <fui-carousel-nav-container>
        <fui-carousel-nav>
          <button
            fuiCarouselNavImageButton
            [index]="0"
            src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>"
            alt="Thumb 1"
          ></button>
          <button
            fuiCarouselNavImageButton
            [index]="1"
            src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>"
            alt="Thumb 2"
          ></button>
        </fui-carousel-nav>
      </fui-carousel-nav-container>
    </fui-carousel>
  `,
})
class CarouselImageNavHost {
  readonly activeIndex = signal(0);
}

@Component({
  selector: 'app-ssr-carousel',
  imports: [
    FuiCarousel,
    FuiCarouselViewport,
    FuiCarouselSlider,
    FuiCarouselCard,
    FuiCarouselNavContainer,
    FuiCarouselNav,
    FuiCarouselNavButton,
    FuiCarouselButton,
  ],
  template: `
    <fui-carousel [activeIndex]="0">
      <fui-carousel-viewport>
        <fui-carousel-slider>
          <fui-carousel-card>SSR Slide 1</fui-carousel-card>
          <fui-carousel-card>SSR Slide 2</fui-carousel-card>
        </fui-carousel-slider>
      </fui-carousel-viewport>
      <fui-carousel-nav-container>
        <button fuiCarouselButton navType="prev"></button>
        <fui-carousel-nav>
          <button fuiCarouselNavButton [index]="0" aria-label="Slide 1"></button>
          <button fuiCarouselNavButton [index]="1" aria-label="Slide 2"></button>
        </fui-carousel-nav>
        <button fuiCarouselButton navType="next"></button>
      </fui-carousel-nav-container>
    </fui-carousel>
  `,
})
class SsrCarouselApp {}

describe('FuiCarousel', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function setup() {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(CarouselHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const prevBtn = () => root.querySelector<HTMLButtonElement>('.fui-carousel-button--prev')!;
    const nextBtn = () => root.querySelector<HTMLButtonElement>('.fui-carousel-button--next')!;
    const autoplayBtn = () =>
      root.querySelector<HTMLButtonElement>('.fui-carousel-autoplay-button')!;
    const navButtons = () =>
      Array.from(root.querySelectorAll<HTMLButtonElement>('button[role="tab"]'));
    const cards = () => Array.from(root.querySelectorAll<HTMLElement>('fui-carousel-card'));
    return {
      fixture,
      host: fixture.componentInstance,
      root,
      prevBtn,
      nextBtn,
      autoplayBtn,
      navButtons,
      cards,
    };
  }

  it('初期描画時、最初のスライドが表示され aria-controls が関連付けられ先頭で prev ボタンが無効化される', () => {
    const { root, prevBtn, nextBtn, navButtons, cards } = setup();
    const carouselEl = root.querySelector('fui-carousel')!;

    expect(carouselEl.getAttribute('role')).toBe('region');
    expect(carouselEl.getAttribute('aria-roledescription')).toBe('carousel');

    expect(prevBtn().disabled).toBe(true);
    expect(nextBtn().disabled).toBe(false);

    const tabs = navButtons();
    expect(tabs.length).toBe(4);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].getAttribute('aria-controls')).toBe('slide-0');
    expect(tabs[1].getAttribute('aria-selected')).toBe('false');
    expect(tabs[1].getAttribute('aria-controls')).toBe('slide-1');

    const cardEls = cards();
    expect(cardEls[0].getAttribute('aria-hidden')).toBeNull();
    expect(cardEls[0].hasAttribute('inert')).toBe(false);
    expect(cardEls[1].getAttribute('aria-hidden')).toBe('true');
    expect(cardEls[1].hasAttribute('inert')).toBe(true);
  });

  it('prev / next ボタン操作時、スライド移動・境界でのフォーカス移譲・circular モードが機能する', () => {
    const { fixture, host, prevBtn, nextBtn } = setup();

    nextBtn().click();
    fixture.detectChanges();
    expect(host.activeIndex()).toBe(1);
    expect(prevBtn().disabled).toBe(false);

    // Jump to last slide via next clicks
    nextBtn().click();
    fixture.detectChanges();
    nextBtn().click();
    fixture.detectChanges();
    expect(host.activeIndex()).toBe(3);
    expect(nextBtn().disabled).toBe(true);
    // Focus moved to opposite (prev) button when next became trailing
    expect(document.activeElement).toBe(prevBtn());

    // Enable circular mode: next wraps to 0, prev wraps to 3
    host.circular.set(true);
    fixture.detectChanges();
    expect(nextBtn().disabled).toBe(false);

    nextBtn().click();
    fixture.detectChanges();
    expect(host.activeIndex()).toBe(0);

    prevBtn().click();
    fixture.detectChanges();
    expect(host.activeIndex()).toBe(3);
  });

  it('FuiCarouselNav タブで Arrow キー移動とクリック選択ができる', () => {
    const { fixture, host, navButtons } = setup();
    const tabs = navButtons();

    tabs[0].focus();
    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(tabs[1]);

    tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).toBe(tabs[3]);

    tabs[3].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement).toBe(tabs[0]);

    tabs[2].click();
    fixture.detectChanges();
    expect(host.activeIndex()).toBe(2);
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
  });

  it('groupSize 指定時、ページネーションと 1 ページあたり複数カード表示が機能する', () => {
    const { fixture, host, navButtons, cards } = setup();
    host.groupSize.set(2);
    fixture.detectChanges();

    expect(navButtons().length).toBe(2);
    expect(navButtons()[0].getAttribute('aria-controls')).toBe('slide-0 slide-1');
    expect(cards()[0].getAttribute('aria-hidden')).toBeNull();
    expect(cards()[1].getAttribute('aria-hidden')).toBeNull();
    expect(cards()[2].getAttribute('aria-hidden')).toBe('true');

    navButtons()[1].click();
    fixture.detectChanges();
    expect(host.activeIndex()).toBe(1);
    expect(cards()[2].getAttribute('aria-hidden')).toBeNull();
    expect(cards()[3].getAttribute('aria-hidden')).toBeNull();
  });

  it('autoplay 有効時、自動再生され hover および focus で一時停止する', () => {
    vi.useFakeTimers();
    const { fixture, host, root, autoplayBtn } = setup();
    const carouselEl = root.querySelector('fui-carousel')!;

    autoplayBtn().click();
    fixture.detectChanges();
    expect(host.autoplay()).toBe(true);
    expect(autoplayBtn().getAttribute('aria-pressed')).toBe('true');

    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(host.activeIndex()).toBe(1);

    // Pause on hover
    carouselEl.dispatchEvent(new Event('pointerenter'));
    fixture.detectChanges();
    vi.advanceTimersByTime(2000);
    fixture.detectChanges();
    expect(host.activeIndex()).toBe(1);

    // Resume on pointerleave
    carouselEl.dispatchEvent(new Event('pointerleave'));
    fixture.detectChanges();
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(host.activeIndex()).toBe(2);

    // Pause on focusin
    carouselEl.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    fixture.detectChanges();
    vi.advanceTimersByTime(2000);
    fixture.detectChanges();
    expect(host.activeIndex()).toBe(2);
  });

  it('prefers-reduced-motion 一致時、autoplay が抑止されモーション低減状態が設定される', () => {
    vi.useFakeTimers();
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      media: '(prefers-reduced-motion: reduce)',
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    } as unknown as MediaQueryList);

    const { fixture, host, root, autoplayBtn } = setup();
    const carouselEl = root.querySelector('fui-carousel')!;
    expect(carouselEl.classList.contains('fui-carousel--reduced-motion')).toBe(true);

    autoplayBtn().click();
    fixture.detectChanges();
    vi.advanceTimersByTime(3000);
    fixture.detectChanges();
    expect(host.activeIndex()).toBe(0);
  });

  it('スライド変更時、FuiAnnouncer 経由で polite アナウンスが行われる', () => {
    const { fixture, host, nextBtn } = setup();
    const announcer = TestBed.inject(FuiAnnouncer);
    const spy = vi.spyOn(announcer, 'announce');

    host.announcement.set((idx, total) => `Slide ${idx + 1} of ${total}`);
    fixture.detectChanges();
    // Initial render should not announce
    expect(spy).not.toHaveBeenCalled();

    nextBtn().click();
    fixture.detectChanges();
    expect(spy).toHaveBeenCalledWith('Slide 2 of 4', 'polite');
  });

  it('FuiCarouselNavImageButton とレイアウトクラス指定時、対応する要素とクラスが描画される', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(CarouselImageNavHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const imgBtns = Array.from(
      root.querySelectorAll<HTMLButtonElement>('button.fui-carousel-nav-image-button'),
    );
    expect(imgBtns.length).toBe(2);
    expect(imgBtns[0].getAttribute('aria-selected')).toBe('true');

    imgBtns[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.activeIndex()).toBe(1);
    expect(imgBtns[1].getAttribute('aria-selected')).toBe('true');
  });

  it('align と whitespace に応じてスライダーのクラスとオフセット計算が反映される', () => {
    @Component({
      imports: [FuiCarousel, FuiCarouselViewport, FuiCarouselSlider, FuiCarouselCard],
      template: `
        <fui-carousel
          [(activeIndex)]="activeIndex"
          [align]="align()"
          [whitespace]="whitespace()"
          [groupSize]="2"
        >
          <fui-carousel-viewport>
            <fui-carousel-slider>
              <fui-carousel-card>Slide 1</fui-carousel-card>
              <fui-carousel-card>Slide 2</fui-carousel-card>
              <fui-carousel-card>Slide 3</fui-carousel-card>
              <fui-carousel-card>Slide 4</fui-carousel-card>
              <fui-carousel-card>Slide 5</fui-carousel-card>
            </fui-carousel-slider>
          </fui-carousel-viewport>
        </fui-carousel>
      `,
    })
    class AlignWhitespaceHost {
      readonly activeIndex = signal(2);
      readonly align = signal<FuiCarouselAlign>('center');
      readonly whitespace = signal(false);
    }

    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(AlignWhitespaceHost);
    fixture.detectChanges();

    const host = fixture.componentInstance;
    const slider = fixture.nativeElement.querySelector('fui-carousel-slider') as HTMLElement;

    // Default: align='center', whitespace=false -> clamped to maxOffset (150%)
    expect(slider.classList.contains('fui-carousel-slider--align-center')).toBe(true);
    expect(slider.classList.contains('fui-carousel-slider--whitespace')).toBe(false);
    expect(slider.style.transform).toBe('translateX(-150%)');

    // whitespace=true: partial last page (width 50%) is centered at 175%
    host.whitespace.set(true);
    fixture.detectChanges();
    expect(slider.classList.contains('fui-carousel-slider--whitespace')).toBe(true);
    expect(slider.style.transform).toBe('translateX(-175%)');

    // align='start' with whitespace=true -> aligned to start edge (200%)
    host.align.set('start');
    fixture.detectChanges();
    expect(slider.classList.contains('fui-carousel-slider--align-start')).toBe(true);
    expect(slider.classList.contains('fui-carousel-slider--align-center')).toBe(false);
    expect(slider.style.transform).toBe('translateX(-200%)');

    // align='end' with whitespace=true -> aligned to end edge (150%)
    host.align.set('end');
    fixture.detectChanges();
    expect(slider.classList.contains('fui-carousel-slider--align-end')).toBe(true);
    expect(slider.style.transform).toBe('translateX(-150%)');
  });

  it('FuiCarouselViewport はドラッグ中のみネイティブリスナーを登録し、終了・キャンセル・破棄時に解除する', () => {
    const pointerEvent = (type: string, init: PointerEventInit = {}): PointerEvent => {
      if (typeof PointerEvent !== 'undefined') {
        return new PointerEvent(type, { bubbles: true, cancelable: true, ...init });
      }
      const event = new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        ...init,
      }) as PointerEvent;
      Object.defineProperty(event, 'pointerId', { value: init.pointerId ?? 0 });
      return event;
    };

    const { fixture, host, root } = setup();
    host.draggable.set(true);
    fixture.detectChanges();

    const viewport = root.querySelector<HTMLElement>('fui-carousel-viewport')!;
    const addSpy = vi.spyOn(viewport, 'addEventListener');
    const removeSpy = vi.spyOn(viewport, 'removeEventListener');

    // Non-dragging pointermove does not attach listeners or move slides
    viewport.dispatchEvent(pointerEvent('pointermove', { pointerId: 1, clientX: 50 }));
    expect(addSpy).not.toHaveBeenCalled();
    expect(host.activeIndex()).toBe(0);

    // Drag left by 60px (>= default 40px threshold) -> advances to slide 1 and removes listeners
    viewport.dispatchEvent(pointerEvent('pointerdown', { button: 0, pointerId: 1, clientX: 200 }));
    expect(addSpy).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(addSpy).toHaveBeenCalledWith('pointerup', expect.any(Function));
    expect(addSpy).toHaveBeenCalledWith('pointercancel', expect.any(Function));

    viewport.dispatchEvent(pointerEvent('pointermove', { pointerId: 1, clientX: 140 }));
    fixture.detectChanges();
    expect(viewport.classList.contains('fui-carousel-viewport--dragging')).toBe(true);

    viewport.dispatchEvent(pointerEvent('pointerup', { pointerId: 1, clientX: 140 }));
    fixture.detectChanges();
    expect(host.activeIndex()).toBe(1);
    expect(viewport.classList.contains('fui-carousel-viewport--dragging')).toBe(false);
    expect(removeSpy).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointerup', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointercancel', expect.any(Function));

    // pointercancel cancels drag without changing slide and removes listeners
    removeSpy.mockClear();
    viewport.dispatchEvent(pointerEvent('pointerdown', { button: 0, pointerId: 2, clientX: 200 }));
    viewport.dispatchEvent(pointerEvent('pointercancel', { pointerId: 2, clientX: 100 }));
    fixture.detectChanges();
    expect(host.activeIndex()).toBe(1);
    expect(removeSpy).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointerup', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointercancel', expect.any(Function));

    // Destroying mid-drag removes listeners via DestroyRef
    removeSpy.mockClear();
    viewport.dispatchEvent(pointerEvent('pointerdown', { button: 0, pointerId: 3, clientX: 200 }));
    fixture.destroy();
    expect(removeSpy).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointerup', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointercancel', expect.any(Function));
  });

  it('SSR 実行時、初期スライドがエラーなく描画される', async () => {
    const html = await renderApplication(
      (context) =>
        bootstrapApplication(
          SsrCarouselApp,
          { providers: [provideZonelessChangeDetection(), provideServerRendering()] },
          context,
        ),
      { document: '<app-ssr-carousel></app-ssr-carousel>' },
    );

    expect(html).toContain('fui-carousel');
    expect(html).toContain('SSR Slide 1');
    expect(html).toContain('translateX(0%)');
    expect(html).toContain('aria-selected="true"');
  });
});
