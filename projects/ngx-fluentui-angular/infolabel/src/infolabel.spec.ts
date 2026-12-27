import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { type FuiLabelSize, type FuiLabelWeight } from '@neko3cs/ngx-fluentui-angular/label';
import { FuiInfoButton } from './info-button';
import { FuiInfoContent } from './info-content';
import { FuiInfoLabel } from './info-label';

describe('FuiInfoLabel & FuiInfoButton', () => {
  it('ラベルと情報ボタンをアクセシブル名で関連付けて描画し、for 属性を転送すること', async () => {
    @Component({
      imports: [FuiInfoLabel],
      template: `
        <fui-info-label
          for="username-input"
          info="Must be 3-20 alphanumeric characters."
          required
          [weight]="weight()"
          [disabled]="disabled()"
          infoButtonLabel="More info"
        >
          Username
        </fui-info-label>
        <input id="username-input" />
      `,
    })
    class HostComponent {
      readonly weight = signal<FuiLabelWeight>('semibold');
      readonly disabled = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const host = fixture.nativeElement.querySelector('fui-info-label') as HTMLElement;
    const label = host.querySelector('label') as HTMLLabelElement;
    const button = host.querySelector('button.fui-info-button__trigger') as HTMLButtonElement;

    expect(host.hasAttribute('for')).toBe(false);
    expect(host.getAttribute('aria-owns')).toBeNull();
    expect(label.getAttribute('for')).toBe('username-input');
    expect(label.textContent).toContain('Username');
    expect(label.classList.contains('fui-label--semibold')).toBe(true);
    expect(label.querySelector('.fui-label__required')).not.toBeNull();

    expect(button).not.toBeNull();
    expect(button.getAttribute('aria-label')).toBe('More info');
    expect(button.getAttribute('aria-labelledby')).toBe(`${label.id} ${button.id}`);
    expect(button.getAttribute('aria-expanded')).toBe('false');

    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();
    expect(label.classList.contains('fui-label--disabled')).toBe(true);
  });

  it('info と fuiInfoContent がいずれも未指定のとき情報ボタンを描画しないこと', async () => {
    @Component({
      imports: [FuiInfoLabel],
      template: `<fui-info-label [info]="info()">Plain label</fui-info-label>`,
    })
    class HostComponent {
      readonly info = signal<string | undefined>(undefined);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('fui-info-button')).toBeNull();

    fixture.componentInstance.info.set('Helpful detail');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('fui-info-button')).not.toBeNull();
  });

  it('キーボードで開閉し、表示中に aria-owns を設定し、Escape で閉じた際にフォーカスを復元すること', async () => {
    @Component({
      imports: [FuiInfoLabel],
      template: `
        <fui-info-label [(open)]="open" info="Detailed explanation" [inline]="false">
          API key
        </fui-info-label>
      `,
    })
    class HostComponent {
      readonly open = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const host = fixture.nativeElement.querySelector('fui-info-label') as HTMLElement;
    const button = host.querySelector('button.fui-info-button__trigger') as HTMLButtonElement;

    button.focus();
    button.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.open()).toBe(true);
    expect(button.getAttribute('aria-expanded')).toBe('true');

    const note = document.querySelector('.fui-info-button__info') as HTMLElement;
    expect(note).not.toBeNull();
    expect(note.getAttribute('role')).toBe('note');
    expect(note.textContent?.trim()).toBe('Detailed explanation');
    expect(host.getAttribute('aria-owns')).toBe(note.id);

    const surface = document.querySelector('.fui-popover-surface') as HTMLElement;
    expect(surface.getAttribute('aria-labelledby')).toBe(note.id);

    surface.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();

    expect(fixture.componentInstance.open()).toBe(false);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(host.getAttribute('aria-owns')).toBeNull();
    expect(document.querySelector('.fui-info-button__info')).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it('<ng-template fuiInfoContent> によるリッチコンテンツとサイズバリアントに対応すること', async () => {
    @Component({
      imports: [FuiInfoLabel, FuiInfoContent],
      template: `
        <fui-info-label [size]="size()" [(open)]="open">
          Storage quota
          <ng-template fuiInfoContent>
            Learn more in <a id="quota-link" href="#quota">docs</a>.
          </ng-template>
        </fui-info-label>
      `,
    })
    class HostComponent {
      readonly size = signal<FuiLabelSize>('small');
      readonly open = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const icon = () =>
      fixture.nativeElement.querySelector('.fui-info-button__icon--regular') as SVGElement;

    expect(icon().getAttribute('width')).toBe('12');

    fixture.componentInstance.size.set('medium');
    await fixture.whenStable();
    expect(icon().getAttribute('width')).toBe('16');

    fixture.componentInstance.size.set('large');
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    expect(icon().getAttribute('width')).toBe('20');

    const note = document.querySelector('.fui-info-button__info') as HTMLElement;
    expect(note.classList.contains('fui-info-button__info--large')).toBe(true);
    expect(note.querySelector('#quota-link')?.textContent).toBe('docs');
  });

  it('FuiInfoButton 単体でデフォルト aria-label と投影テンプレートが動作すること', async () => {
    @Component({
      imports: [FuiInfoButton, FuiInfoContent],
      template: `
        <fui-info-button [(open)]="open" [inline]="false">
          <ng-template fuiInfoContent>Standalone note</ng-template>
        </fui-info-button>
      `,
    })
    class HostComponent {
      readonly open = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const button = fixture.nativeElement.querySelector(
      'button.fui-info-button__trigger',
    ) as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Information');

    button.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.open()).toBe(true);
    expect(document.querySelector('.fui-info-button__info')?.textContent?.trim()).toBe(
      'Standalone note',
    );
  });

  it('SSR 環境で安全にレンダリングすること', async () => {
    @Component({
      selector: 'app-ssr-infolabel',
      imports: [FuiInfoLabel],
      template: `<fui-info-label for="f" info="SSR info">Server label</fui-info-label>`,
    })
    class SsrHost {}

    const html = await renderApplication(
      (context) =>
        bootstrapApplication(SsrHost, { providers: [provideServerRendering()] }, context),
      { document: '<app-ssr-infolabel></app-ssr-infolabel>' },
    );

    expect(html).toContain('fui-info-label');
    expect(html).toContain('Server label');
    expect(html).toContain('fui-info-button__trigger');
  });
});
