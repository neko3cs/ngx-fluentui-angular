import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly, required } from '@angular/forms/signals';
import { FuiOption, FuiOptionGroup } from '@neko3cs/ngx-fluentui-angular/dropdown';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { press, renderOnServer } from '../../testing/test-utils';
import { FuiCombobox, type FuiComboboxFilter } from './combobox';

const visibleOptions = () =>
  Array.from(
    document.querySelectorAll<HTMLElement>('.cdk-overlay-container fui-option:not([hidden])'),
  );

describe('FuiCombobox', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiCombobox, FuiOption, FuiOptionGroup],
    template: `
      <fui-combobox
        aria-label="Fruit"
        name="fruit"
        placeholder="Pick"
        [freeform]="freeform()"
        [filter]="filter()"
        [(value)]="value"
        (queryChange)="queries.push($event)"
      >
        <fui-option-group label="A">
          @if (showApple()) {<fui-option value="1">Apple</fui-option>}
          <fui-option value="2">Apricot</fui-option>
        </fui-option-group>
        <fui-option-group label="B">
          <fui-option value="3">Banana</fui-option>
          <fui-option value="4" disabled>Blueberry</fui-option>
        </fui-option-group>
      </fui-combobox>
    `,
  })
  class HostComponent {
    readonly value = signal('');
    readonly freeform = signal(false);
    readonly filter = signal<FuiComboboxFilter | boolean>(false);
    readonly showApple = signal(true);
    readonly queries: string[] = [];
  }

  async function setup(options: { freeform?: boolean; filter?: FuiComboboxFilter | boolean } = {}) {
    const fixture = TestBed.createComponent(HostComponent);
    const host = fixture.componentInstance;
    host.freeform.set(options.freeform ?? false);
    host.filter.set(options.filter ?? false);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      'input[role="combobox"]',
    )!;
    const type = async (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const key = async (name: string) => {
      const event = press(input, name);
      await fixture.whenStable();
      return event;
    };
    const blur = async () => {
      input.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    };
    const active = () =>
      document.getElementById(input.getAttribute('aria-activedescendant') ?? '-')?.textContent;
    return { fixture, host, input, type, key, blur, active };
  }

  it('Tab 押下時、フォーカスをトラップせず置換候補のオプションを確定する', async () => {
    const { fixture, host, type, key, active } = await setup();
    await type('ap');
    host.showApple.set(false);
    await fixture.whenStable();
    expect(active()).toBe('Apricot');
    expect((await key('Tab')).defaultPrevented).toBe(false);
    expect(host.value()).toBe('2');
  });
  it('外部から値が更新されたとき、freeform の入力途中テキストがクリアされる', async () => {
    const { fixture, host, input, type } = await setup({ freeform: true });
    input.focus();
    await type('ap');
    host.value.set('3');
    await fixture.whenStable();
    expect(input.value).toBe('Banana');
  });
  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
  });

  it('クリックまたはキーボード操作でポップアップを開きオプションを選択できる', async () => {
    const { fixture, host, input, key, active } = await setup();
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.placeholder).toBe('Pick');

    input.click();
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('true');
    const listbox = document.getElementById(input.getAttribute('aria-controls')!)!;
    expect(listbox.getAttribute('role')).toBe('listbox');
    expect(active()).toBe('Apple');

    await key('ArrowDown');
    expect(active()).toBe('Apricot');
    expect((await key('Enter')).defaultPrevented).toBe(true);
    expect([host.value(), input.value]).toEqual(['2', 'Apricot']);
    expect(input.getAttribute('aria-expanded')).toBe('false');

    await key('ArrowDown');
    expect(active()).toBe('Apricot');
    visibleOptions()[0].click();
    await fixture.whenStable();
    expect([host.value(), input.value]).toEqual(['1', 'Apple']);
  });

  it('デフォルトでは入力テキストでフィルタリングせず一致するオプションをハイライトする', async () => {
    const { host, type, key, active } = await setup();
    await type('ban');
    expect(visibleOptions().length).toBe(4);
    expect(active()).toBe('Banana');
    await key('Enter');
    expect(host.value()).toBe('3');
    expect(host.queries).toEqual(['ban']);
  });

  it('入力中は Space を文字入力し、候補移動後は Space で選択確定する', async () => {
    const { host, type, key } = await setup();
    await type('ap');
    expect((await key(' ')).defaultPrevented).toBe(false);
    await key('ArrowDown');
    expect((await key(' ')).defaultPrevented).toBe(true);
    expect(host.value()).toBe('2');
  });

  it('blur 時、不一致テキストを元に戻し完全一致を選択確定し空入力でクリアする', async () => {
    const { host, input, type, blur } = await setup();
    host.value.set('1');
    await type('nothing');
    await blur();
    expect([host.value(), input.value]).toEqual(['1', 'Apple']);

    await type('banana');
    await blur();
    expect([host.value(), input.value]).toEqual(['3', 'Banana']);

    await type('');
    await blur();
    expect([host.value(), input.value]).toEqual(['', '']);
  });

  it('freeform=true のとき、自由入力テキストを受け付ける', async () => {
    const { host, input, type, key, blur, active } = await setup({ freeform: true });
    await type('Durian');
    expect(host.value()).toBe('Durian');
    expect(active()).toBeUndefined();
    await key('Enter');
    await blur();
    expect([host.value(), input.value]).toEqual(['Durian', 'Durian']);

    await type('apple');
    expect(host.value()).toBe('1');
    await blur();
    expect(input.value).toBe('Apple');
  });

  it('フィルタ有効時、既定で部分一致によりオプションとグループを絞り込み一致なしメッセージを表示する', async () => {
    const { fixture, input, type, key, host, active } = await setup({ filter: true });
    expect(input.getAttribute('aria-autocomplete')).toBe('list');
    await type('AP');
    expect(visibleOptions().map((o) => o.textContent)).toEqual(['Apple', 'Apricot']);
    expect(
      document.querySelectorAll('.cdk-overlay-container fui-option-group:not([hidden])').length,
    ).toBe(1);

    await type('RIC');
    expect(visibleOptions().map((o) => o.textContent)).toEqual(['Apricot']);
    expect(active()).toBe('Apricot');
    await key('Enter');
    expect(host.value()).toBe('2');

    await type('zzz');
    expect(visibleOptions()).toEqual([]);
    expect(document.querySelector('.cdk-overlay-container')?.textContent).toContain(
      "We couldn't find any matches",
    );

    host.filter.set((text, query) => text.toLowerCase().startsWith(query.toLowerCase()));
    await type('ana');
    await fixture.whenStable();
    expect(visibleOptions()).toEqual([]);
    await type('ban');
    await fixture.whenStable();
    expect(visibleOptions().map((o) => o.textContent)).toEqual(['Banana']);
  });

  it('Escape 押下時、親要素へ伝播させずポップアップを閉じる', async () => {
    const { fixture, input, key } = await setup();
    const keydown = vi.fn();
    (fixture.nativeElement as HTMLElement).addEventListener('keydown', keydown);
    await key('ArrowDown');
    keydown.mockClear();
    await key('Escape');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(keydown).not.toHaveBeenCalled();
  });

  it('multiselect=true のとき、複数オプションを選択・解除できる', async () => {
    @Component({
      imports: [FuiCombobox, FuiOption],
      template: `
        <fui-combobox multiselect filter [(value)]="value">
          <fui-option value="a">Alpha</fui-option><fui-option value="b">Beta</fui-option>
        </fui-combobox>
      `,
    })
    class MultiHost {
      readonly value = signal<string[]>(['a']);
    }
    const fixture = TestBed.createComponent(MultiHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;

    input.value = 'be';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    press(input, 'Enter');
    await fixture.whenStable();
    expect(fixture.componentInstance.value()).toEqual(['a', 'b']);
    expect([input.value, input.getAttribute('aria-expanded')]).toEqual(['', 'true']);
    expect(visibleOptions().map((o) => o.getAttribute('aria-checked'))).toEqual(['true', 'true']);
  });

  it('[formField] の状態同期と <fui-field> との ARIA 関連付けが機能する', async () => {
    @Component({
      imports: [FormField, FuiCombobox, FuiField, FuiOption],
      template: `
        <fui-field label="Fruit" size="large">
          <fui-combobox [formField]="f.fruit"
            ><fui-option value="1">Apple</fui-option></fui-combobox
          >
        </fui-field>
      `,
    })
    class FormHost {
      readonly model = signal({ fruit: '', mode: '' });
      readonly f = form(this.model, (p) => {
        required(p.fruit);
        disabled(p.fruit, ({ valueOf }) => valueOf(p.mode) === 'disabled');
        readonly(p.fruit, ({ valueOf }) => valueOf(p.mode) === 'readonly');
      });
    }
    const fixture = TestBed.createComponent(FormHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('input')!;
    const { model, f } = fixture.componentInstance;

    expect(el.querySelector('label')!.htmlFor).toBe(input.id);
    expect(el.querySelector('.fui-dropdown--large')).not.toBeNull();
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(f.fruit().touched()).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');

    input.value = 'draft';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    f().reset();
    await fixture.whenStable();
    expect(input.value).toBe('');
    // Also before the typed text has been rendered.
    input.value = 'draft';
    input.dispatchEvent(new Event('input'));
    f().reset();
    await fixture.whenStable();
    expect(input.value).toBe('');
    model.set({ fruit: '1', mode: 'readonly' });
    await fixture.whenStable();
    expect([input.value, input.readOnly]).toEqual(['Apple', true]);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    input.click();
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('false');

    model.set({ fruit: '1', mode: 'disabled' });
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });

  it('ポップアップの min-height に 1px を使い、positionChange 時にアクティブオプションへスクロールする', async () => {
    const scrolled: HTMLElement[] = [];
    HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) {
      scrolled.push(this);
    };
    try {
      @Component({
        imports: [FuiCombobox, FuiOption],
        template: `
          <fui-combobox value="b">
            <fui-option value="a">Alpha</fui-option>
            <fui-option value="b">Beta</fui-option>
          </fui-combobox>
        `,
      })
      class PopupHost {}
      const fixture = TestBed.createComponent(PopupHost);
      document.body.appendChild(fixture.nativeElement);
      await fixture.whenStable();
      try {
        (fixture.nativeElement as HTMLElement).querySelector('input')!.click();
        await fixture.whenStable();
        const pane = document.querySelector<HTMLElement>('.cdk-overlay-pane')!;
        expect(pane.style.minHeight).toBe('1px');
        const active = document.querySelector<HTMLElement>('.fui-option--active')!;
        expect(scrolled.filter((el) => el === active).length).toBeGreaterThanOrEqual(2);
      } finally {
        fixture.nativeElement.remove();
      }
    } finally {
      delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
    }
  });

  it('SSR 実行時、エラーなく描画される', async () => {
    expect(await renderOnServer(HostComponent)).toContain('role="combobox"');
  });
});
