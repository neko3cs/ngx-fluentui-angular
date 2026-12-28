import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly } from '@angular/forms/signals';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { FluentProvider } from '@neko3cs/ngx-fluentui-angular/theme';
import { FuiAlphaSlider } from './alpha-slider';
import { FuiColorArea } from './color-area';
import { FuiColorPicker } from './color-picker';
import type { FuiColorChannel, FuiColorPickerShape } from './color-picker-context';
import { FuiColorSlider } from './color-slider';
import { type FuiHsvColor, hexToHsv, hsvToCssString, hsvToHex, hsvToHsl } from './color-utils';

function pointerEvent(type: string, init: PointerEventInit): PointerEvent {
  if (typeof PointerEvent !== 'undefined') {
    return new PointerEvent(type, { bubbles: true, cancelable: true, ...init });
  }
  const ev = new MouseEvent(type, { bubbles: true, cancelable: true, ...init }) as PointerEvent;
  return ev;
}

describe('FuiColorPicker', () => {
  it('ColorArea・ColorSlider・AlphaSlider 間で HSV カラーと shape が共有される', async () => {
    @Component({
      imports: [FuiColorPicker, FuiColorArea, FuiColorSlider, FuiAlphaSlider],
      template: `
        <fui-color-picker [(value)]="color" [shape]="shape()" aria-label="Theme color">
          <fui-color-area />
          <fui-color-slider />
          <fui-alpha-slider />
        </fui-color-picker>
      `,
    })
    class HostComponent {
      readonly color = signal<FuiHsvColor>({ h: 120, s: 0.5, v: 0.8, a: 0.6 });
      readonly shape = signal<FuiColorPickerShape>('square');
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const area = root.querySelector('fui-color-area') as HTMLElement;
    const slider = root.querySelector('fui-color-slider') as HTMLElement;
    const alpha = root.querySelector('fui-alpha-slider') as HTMLElement;

    expect(area.classList.contains('fui-color-area--square')).toBe(true);
    expect(slider.classList.contains('fui-color-slider--square')).toBe(true);
    expect(alpha.classList.contains('fui-color-slider--square')).toBe(true);

    const hueInput = slider.querySelector('input') as HTMLInputElement;
    const alphaInput = alpha.querySelector('input') as HTMLInputElement;
    expect(hueInput.value).toBe('120');
    expect(alphaInput.value).toBe('60');

    // Update hue slider via input event
    hueInput.value = '240';
    hueInput.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.color().h).toBe(240);

    // Update alpha slider via input event
    alphaInput.value = '25';
    alphaInput.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.color().a).toBe(0.25);
  });

  it('LTR / RTL 環境でポインタドラッグおよび Arrow キー操作時、彩度と明度が更新される', async () => {
    @Component({
      imports: [FluentProvider, FuiColorPicker, FuiColorArea, FuiColorSlider],
      template: `
        <fui-fluent-provider [dir]="dir()">
          <fui-color-picker [(value)]="color" aria-label="Color">
            <fui-color-area />
            <fui-color-slider />
          </fui-color-picker>
        </fui-fluent-provider>
      `,
    })
    class HostComponent {
      readonly dir = signal<'ltr' | 'rtl'>('ltr');
      readonly color = signal<FuiHsvColor>({ h: 180, s: 0.5, v: 0.5, a: 1 });
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const area = root.querySelector('fui-color-area') as HTMLElement;
    const hueInput = root.querySelector('fui-color-slider input') as HTMLInputElement;

    area.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        right: 200,
        bottom: 200,
        width: 200,
        height: 200,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    // LTR pointer drag: clientX=150 (75%), clientY=50 (75% from bottom)
    area.dispatchEvent(pointerEvent('pointerdown', { clientX: 150, clientY: 50, buttons: 1 }));
    await fixture.whenStable();
    expect(fixture.componentInstance.color().s).toBe(0.75);
    expect(fixture.componentInstance.color().v).toBe(0.75);

    document.dispatchEvent(pointerEvent('pointermove', { clientX: 40, clientY: 160, buttons: 1 }));
    await fixture.whenStable();
    expect(fixture.componentInstance.color().s).toBe(0.2);
    expect(fixture.componentInstance.color().v).toBe(0.2);
    document.dispatchEvent(pointerEvent('pointerup', { clientX: 40, clientY: 160, buttons: 0 }));

    // LTR arrow keys (+10% with Shift)
    area.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true }),
    );
    area.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.color().s).toBe(0.3);
    expect(fixture.componentInstance.color().v).toBe(0.21);

    // Switch to RTL
    fixture.componentInstance.dir.set('rtl');
    await fixture.whenStable();
    expect(area.classList.contains('fui-color-area--rtl')).toBe(true);

    // RTL pointer drag: clientX=40 is 80% from right edge (200 - 40) / 200 = 0.8
    area.dispatchEvent(pointerEvent('pointerdown', { clientX: 40, clientY: 100, buttons: 1 }));
    document.dispatchEvent(pointerEvent('pointerup', { clientX: 40, clientY: 100, buttons: 0 }));
    await fixture.whenStable();
    expect(fixture.componentInstance.color().s).toBe(0.8);
    expect(fixture.componentInstance.color().v).toBe(0.5);

    // RTL ArrowLeft increases saturation and Hue slider
    area.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', shiftKey: true, bubbles: true }),
    );
    hueInput.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', shiftKey: true, bubbles: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.color().s).toBe(0.9);
    expect(fixture.componentInstance.color().h).toBe(190);
  });

  it('ColorSlider の各チャンネル・vertical モードおよび AlphaSlider の透過モードが機能する', async () => {
    @Component({
      imports: [FuiColorPicker, FuiColorSlider, FuiAlphaSlider],
      template: `
        <fui-color-picker [(value)]="color" aria-label="Channels">
          <fui-color-slider [channel]="channel()" vertical />
          <fui-alpha-slider transparency />
        </fui-color-picker>
      `,
    })
    class HostComponent {
      readonly channel = signal<FuiColorChannel>('saturation');
      readonly color = signal<FuiHsvColor>({ h: 60, s: 0.4, v: 0.7, a: 0.8 });
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const slider = root.querySelector('fui-color-slider') as HTMLElement;
    const sliderInput = slider.querySelector('input') as HTMLInputElement;
    const alphaInput = root.querySelector('fui-alpha-slider input') as HTMLInputElement;

    expect(slider.classList.contains('fui-color-slider--vertical')).toBe(true);
    expect(sliderInput.getAttribute('aria-orientation')).toBe('vertical');
    expect(sliderInput.value).toBe('40');
    // transparency=true: a=0.8 => 20% transparent
    expect(alphaInput.value).toBe('20');
    expect(alphaInput.getAttribute('aria-label')).toBe('Transparency');

    alphaInput.value = '70';
    alphaInput.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.color().a).toBe(0.3);

    fixture.componentInstance.channel.set('value');
    await fixture.whenStable();
    expect(sliderInput.value).toBe('70');
  });

  it('Signal Forms ([formField]) 連携時、disabled・readonly・touched を含めて同期される', async () => {
    @Component({
      imports: [FuiColorPicker, FuiColorArea, FuiColorSlider, FormField],
      template: `
        <fui-color-picker id="active" [formField]="f.accent" aria-label="Accent">
          <fui-color-area />
          <fui-color-slider />
        </fui-color-picker>
        <fui-color-picker id="locked" [formField]="f.locked" aria-label="Locked">
          <fui-color-slider />
        </fui-color-picker>
        <fui-color-picker id="frozen" [formField]="f.frozen" aria-label="Frozen">
          <fui-color-slider />
        </fui-color-picker>
      `,
    })
    class HostComponent {
      readonly model = signal<{ accent: FuiHsvColor; locked: FuiHsvColor; frozen: FuiHsvColor }>({
        accent: { h: 200, s: 0.8, v: 0.9, a: 1 },
        locked: { h: 100, s: 0.5, v: 0.5, a: 1 },
        frozen: { h: 50, s: 0.5, v: 0.5, a: 1 },
      });
      readonly f = form(this.model, (p) => {
        disabled(p.locked);
        readonly(p.frozen);
      });
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const pickers = Array.from(root.querySelectorAll<HTMLElement>('fui-color-picker'));
    const [activePicker, lockedPicker, frozenPicker] = pickers;

    const activeHue = activePicker.querySelector('fui-color-slider input') as HTMLInputElement;
    const lockedHue = lockedPicker.querySelector('fui-color-slider input') as HTMLInputElement;
    const frozenHue = frozenPicker.querySelector('fui-color-slider input') as HTMLInputElement;

    expect(lockedHue.disabled).toBe(true);

    activeHue.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.model().accent.h).toBe(210);

    // Readonly blocks keyboard updates
    frozenHue.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.model().frozen.h).toBe(50);

    // Focus leaving marks touched
    activePicker
      .querySelector('.fui-color-picker__group')!
      .dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
    await fixture.whenStable();
    expect(fixture.componentInstance.f.accent().touched()).toBe(true);
  });

  it('色変換ユーティリティ使用時、HSV・HSL・CSS 文字列・Hex 間で相互変換される', () => {
    const red: FuiHsvColor = { h: 0, s: 1, v: 1, a: 1 };
    expect(hsvToHex(red)).toBe('#ff0000');
    expect(hsvToHex({ h: 0, s: 1, v: 1, a: 0.5 }, true)).toBe('#ff000080');
    expect(hsvToHsl(red)).toEqual({ h: 0, s: 1, l: 0.5, a: 1 });
    expect(hsvToCssString(red)).toBe('hsla(0, 100%, 50%, 1)');
    expect(hexToHsv('#00ff00')).toEqual({ h: 120, s: 1, v: 1, a: 1 });
    expect(hexToHsv('  #0f0  ')).toEqual({ h: 120, s: 1, v: 1, a: 1 });
    expect(hexToHsv('00ff0080')).toEqual({ h: 120, s: 1, v: 1, a: 0.5 });
    expect(hexToHsv('invalid')).toBeNull();
    expect(hexToHsv('#1z2z3z')).toBeNull();
    expect(hexToHsv('#12g')).toBeNull();
    expect(hexToHsv('#1234567z')).toBeNull();
    expect(hexToHsv('##00ff00')).toBeNull();
    expect(hexToHsv('#1234')).toBeNull();
    expect(hexToHsv('')).toBeNull();
  });

  it('SSR 実行時、安全に描画される', async () => {
    @Component({
      selector: 'app-ssr-color-picker',
      imports: [FuiColorPicker, FuiColorArea, FuiColorSlider, FuiAlphaSlider],
      template: `
        <fui-color-picker aria-label="SSR Color">
          <fui-color-area />
          <fui-color-slider />
          <fui-alpha-slider />
        </fui-color-picker>
      `,
    })
    class SsrHost {}

    const html = await renderApplication(
      (context) =>
        bootstrapApplication(SsrHost, { providers: [provideServerRendering()] }, context),
      { document: '<app-ssr-color-picker></app-ssr-color-picker>' },
    );

    expect(html).toContain('fui-color-picker');
    expect(html).toContain('fui-color-area');
    expect(html).toContain('fui-color-slider');
    expect(html).toContain('fui-alpha-slider');
  });
});
