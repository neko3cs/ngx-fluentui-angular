import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, maxLength, readonly, required } from '@angular/forms/signals';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import {
  FuiSearchBox,
  type FuiSearchBoxAppearance,
  FuiSearchBoxContentAfter,
  FuiSearchBoxContentBefore,
  type FuiSearchBoxSize,
} from './search-box';

function typeInto(input: HTMLInputElement, text: string): void {
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('FuiSearchBox', () => {
  it('デフォルトで先頭に検索アイコンを描画し、スタンドアロン [(value)] バインディングをサポートする', async () => {
    @Component({
      imports: [FuiSearchBox],
      template: `<fui-search-box
        [(value)]="query"
        placeholder="Search..."
        name="q"
        autocomplete="off"
        inputmode="search"
      />`,
    })
    class HostComponent {
      readonly query = signal('');
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const host = fixture.nativeElement.querySelector('fui-search-box') as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;

    expect(host.classList.contains('fui-search-box')).toBe(true);
    expect(host.className).not.toMatch(/--(underline|filled|small|large|focused)/);
    expect(host.querySelector('.fui-search-box__icon')).not.toBeNull();
    expect(host.querySelector('.fui-search-box__dismiss')).not.toBeNull();
    expect(input.type).toBe('search');
    expect(input.value).toBe('');
    expect(input.getAttribute('placeholder')).toBe('Search...');
    expect(input.getAttribute('name')).toBe('q');
    expect(input.getAttribute('autocomplete')).toBe('off');
    expect(input.getAttribute('inputmode')).toBe('search');

    input.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await fixture.whenStable();
    expect(host.classList.contains('fui-search-box--focused')).toBe(true);

    typeInto(input, 'fluent');
    await fixture.whenStable();
    expect(fixture.componentInstance.query()).toBe('fluent');

    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
    await fixture.whenStable();
    expect(host.classList.contains('fui-search-box--focused')).toBe(false);

    fixture.componentInstance.query.set('angular');
    await fixture.whenStable();
    expect(input.value).toBe('angular');
  });

  it('appearance と size に応じたクラスを適用する', async () => {
    @Component({
      imports: [FuiSearchBox],
      template: `<fui-search-box [appearance]="appearance()" [size]="size()" />`,
    })
    class HostComponent {
      readonly appearance = signal<FuiSearchBoxAppearance>('underline');
      readonly size = signal<FuiSearchBoxSize>('small');
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-search-box') as HTMLElement;

    expect(host.classList.contains('fui-search-box--underline')).toBe(true);
    expect(host.classList.contains('fui-search-box--small')).toBe(true);

    fixture.componentInstance.appearance.set('filled-darker');
    fixture.componentInstance.size.set('large');
    await fixture.whenStable();
    expect(host.classList.contains('fui-search-box--underline')).toBe(false);
    expect(host.classList.contains('fui-search-box--filled-darker')).toBe(true);
    expect(host.classList.contains('fui-search-box--large')).toBe(true);

    fixture.componentInstance.appearance.set('filled-lighter');
    await fixture.whenStable();
    expect(host.classList.contains('fui-search-box--filled-lighter')).toBe(true);
  });

  it('contentBefore で既定アイコンを置き換え、contentAfter を dismiss の前に投影する', async () => {
    @Component({
      imports: [FuiSearchBox, FuiSearchBoxContentBefore, FuiSearchBoxContentAfter],
      template: `
        <fui-search-box [(value)]="query">
          <span fuiSearchBoxContentBefore id="before">B</span>
          <span fuiSearchBoxContentAfter id="after">A</span>
        </fui-search-box>
      `,
    })
    class HostComponent {
      readonly query = signal('hello');
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-search-box') as HTMLElement;

    expect(host.querySelector('.fui-search-box__icon')).toBeNull();
    expect(host.querySelector('.fui-search-box__content--before #before')).not.toBeNull();

    const afterContainer = host.querySelector('.fui-search-box__content--after') as HTMLElement;
    const afterChildren = Array.from(afterContainer.children);
    const customAfter = afterContainer.querySelector('#after') as HTMLElement;
    const dismiss = afterContainer.querySelector('.fui-search-box__dismiss') as HTMLButtonElement;
    expect(customAfter).not.toBeNull();
    expect(dismiss).not.toBeNull();
    expect(afterChildren.indexOf(customAfter)).toBeLessThan(afterChildren.indexOf(dismiss));
  });

  it('dismiss クリック時に値をクリアし、内部 input にフォーカスを維持する', async () => {
    @Component({
      imports: [FuiSearchBox],
      template: `<fui-search-box
        [(value)]="query"
        clearLabel="Clear search"
        [disabled]="isDisabled()"
        [readonly]="isReadonly()"
      />`,
    })
    class HostComponent {
      readonly query = signal('query');
      readonly isDisabled = signal(false);
      readonly isReadonly = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-search-box') as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;
    const dismiss = host.querySelector('.fui-search-box__dismiss') as HTMLButtonElement;

    expect(dismiss.getAttribute('aria-label')).toBe('Clear search');
    expect(dismiss.getAttribute('tabindex')).toBe('-1');

    const mouseDown = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    dismiss.dispatchEvent(mouseDown);
    expect(mouseDown.defaultPrevented).toBe(true);

    dismiss.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.query()).toBe('');
    expect(input.value).toBe('');
    expect(document.activeElement).toBe(input);
    expect(host.classList.contains('fui-search-box--focused')).toBe(true);

    // Disabled / readonly marks dismiss as aria-disabled and prevents clearing.
    fixture.componentInstance.query.set('locked');
    fixture.componentInstance.isDisabled.set(true);
    await fixture.whenStable();
    expect(host.classList.contains('fui-search-box--focused')).toBe(false);
    expect(dismiss.getAttribute('aria-disabled')).toBe('true');
    dismiss.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.query()).toBe('locked');

    fixture.componentInstance.isDisabled.set(false);
    fixture.componentInstance.isReadonly.set(true);
    await fixture.whenStable();
    expect(dismiss.getAttribute('aria-disabled')).toBe('true');
    dismiss.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.query()).toBe('locked');
  });

  it('編集可能かつ値があるときに Escape で値をクリアし、空のときは Escape をバブリングする', async () => {
    @Component({
      imports: [FuiSearchBox],
      template: `<fui-search-box [(value)]="query" [readonly]="isReadonly()" />`,
    })
    class HostComponent {
      readonly query = signal('hello');
      readonly isReadonly = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;

    const clearEvent = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(clearEvent);
    await fixture.whenStable();
    expect(clearEvent.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.query()).toBe('');

    const emptyEvent = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(emptyEvent);
    await fixture.whenStable();
    expect(emptyEvent.defaultPrevented).toBe(false);

    fixture.componentInstance.query.set('fixed');
    fixture.componentInstance.isReadonly.set(true);
    await fixture.whenStable();
    const readonlyEvent = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(readonlyEvent);
    await fixture.whenStable();
    expect(readonlyEvent.defaultPrevented).toBe(false);
    expect(fixture.componentInstance.query()).toBe('fixed');
  });

  it('id と ARIA 属性をホストへ重複させずに内部 input へ転送する', async () => {
    @Component({
      imports: [FuiSearchBox],
      template: `<fui-search-box
        id="my-search"
        aria-label="Filter items"
        aria-describedby="hint"
      />`,
    })
    class HostComponent {}

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-search-box') as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;

    expect(host.hasAttribute('id')).toBe(false);
    expect(host.hasAttribute('aria-label')).toBe(false);
    expect(host.hasAttribute('aria-describedby')).toBe(false);
    expect(input.id).toBe('my-search');
    expect(input.getAttribute('aria-label')).toBe('Filter items');
    expect(input.getAttribute('aria-describedby')).toBe('hint');
  });

  it('dismiss や Escape クリアを含め Signal Forms ([formField]) と同期する', async () => {
    @Component({
      imports: [FuiSearchBox, FormField],
      template: `
        <fui-search-box id="a" [formField]="f.query" />
        <fui-search-box id="b" [formField]="f.locked" />
        <fui-search-box id="c" [formField]="f.frozen" />
      `,
    })
    class HostComponent {
      readonly isLocked = signal(true);
      readonly model = signal({ query: 'initial', locked: 'x', frozen: 'y' });
      readonly f = form(this.model, (p) => {
        required(p.query, { message: 'Query is required.' });
        maxLength(p.query, 10);
        disabled(p.locked, () => this.isLocked());
        readonly(p.frozen);
      });
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const [aHost, bHost, cHost] = Array.from(
      fixture.nativeElement.querySelectorAll('fui-search-box'),
    ) as HTMLElement[];
    const aInput = aHost.querySelector('input') as HTMLInputElement;
    const bInput = bHost.querySelector('input') as HTMLInputElement;
    const cInput = cHost.querySelector('input') as HTMLInputElement;

    expect(aInput.required).toBe(true);
    expect(aInput.getAttribute('maxlength')).toBe('10');
    expect(bInput.disabled).toBe(true);
    expect(bHost.classList.contains('fui-search-box--disabled')).toBe(true);
    expect(cInput.readOnly).toBe(true);
    expect(cHost.classList.contains('fui-search-box--readonly')).toBe(true);

    // Clicking dismiss updates the Signal Form model and validation state.
    const dismiss = aHost.querySelector('.fui-search-box__dismiss') as HTMLButtonElement;
    dismiss.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.model().query).toBe('');
    expect(fixture.componentInstance.f.query().invalid()).toBe(true);
    // Untouched until blur.
    expect(aHost.classList.contains('fui-search-box--invalid')).toBe(false);

    aInput.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(fixture.componentInstance.f.query().touched()).toBe(true);
    expect(aHost.classList.contains('fui-search-box--invalid')).toBe(true);
    expect(aInput.getAttribute('aria-invalid')).toBe('true');

    typeInto(aInput, 'ok');
    await fixture.whenStable();
    expect(fixture.componentInstance.model().query).toBe('ok');
    expect(aHost.classList.contains('fui-search-box--invalid')).toBe(false);

    // Escape also clears the Signal Form model.
    aInput.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.model().query).toBe('');
  });

  it('<fui-field> と連携し、label・hint・validation・size・focus() を統合する', async () => {
    @Component({
      imports: [FuiField, FuiSearchBox],
      template: `
        <fui-field
          label="Search docs"
          hint="Press Escape to clear"
          size="large"
          required
          validationState="error"
          validationMessage="Enter a keyword"
        >
          <fui-search-box #sb />
        </fui-field>
      `,
    })
    class HostComponent {
      readonly sb = viewChild.required<FuiSearchBox>('sb');
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const host = fixture.nativeElement.querySelector('fui-search-box') as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;
    const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement;

    expect(host.classList.contains('fui-search-box--large')).toBe(true);
    expect(host.classList.contains('fui-search-box--invalid')).toBe(true);
    expect(label.getAttribute('for')).toBe(input.id);
    expect(input.required).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBeTruthy();

    fixture.componentInstance.sb().focus();
    expect(document.activeElement).toBe(input);
  });

  it('SSR 環境でエラーなくレンダリングする', async () => {
    @Component({
      selector: 'app-ssr-search-box',
      imports: [FuiSearchBox],
      template: `<fui-search-box value="ssr" placeholder="Search" aria-label="Search" />`,
    })
    class SsrHost {}

    const html = await renderApplication(
      (context) =>
        bootstrapApplication(SsrHost, { providers: [provideServerRendering()] }, context),
      { document: '<app-ssr-search-box></app-ssr-search-box>' },
    );

    expect(html).toContain('fui-search-box');
    expect(html).toContain('type="search"');
    expect(html).toContain('fui-search-box__dismiss');
  });
});
