import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, maxLength, readonly, required, disabled } from '@angular/forms/signals';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import {
  FuiInput,
  type FuiInputAppearance,
  FuiInputContentAfter,
  FuiInputContentBefore,
  type FuiInputSize,
} from './input';

function typeInto(input: HTMLInputElement, text: string): void {
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('FuiInput', () => {
  it('デフォルト状態で描画し、単体の双方向 [(value)] バインディングが動作すること', async () => {
    @Component({
      imports: [FuiInput],
      template: `<fui-input [(value)]="text" placeholder="Name" name="n" autocomplete="name" />`,
    })
    class HostComponent {
      readonly text = signal('init');
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const host = fixture.nativeElement.querySelector('fui-input') as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;

    expect(host.classList.contains('fui-input')).toBe(true);
    expect(host.className).not.toMatch(/--(underline|filled|small|large)/);
    expect(input.type).toBe('text');
    expect(input.value).toBe('init');
    expect(input.getAttribute('placeholder')).toBe('Name');
    expect(input.getAttribute('name')).toBe('n');
    expect(input.getAttribute('autocomplete')).toBe('name');

    typeInto(input, 'typed');
    await fixture.whenStable();
    expect(fixture.componentInstance.text()).toBe('typed');

    fixture.componentInstance.text.set('programmatic');
    await fixture.whenStable();
    expect(input.value).toBe('programmatic');
  });

  it('appearance と size のクラスを適用すること', async () => {
    @Component({
      imports: [FuiInput],
      template: `<fui-input [appearance]="appearance()" [size]="size()" />`,
    })
    class HostComponent {
      readonly appearance = signal<FuiInputAppearance>('underline');
      readonly size = signal<FuiInputSize>('small');
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-input') as HTMLElement;

    expect(host.classList.contains('fui-input--underline')).toBe(true);
    expect(host.classList.contains('fui-input--small')).toBe(true);

    fixture.componentInstance.appearance.set('filled-darker');
    fixture.componentInstance.size.set('large');
    await fixture.whenStable();
    expect(host.classList.contains('fui-input--underline')).toBe(false);
    expect(host.classList.contains('fui-input--filled-darker')).toBe(true);
    expect(host.classList.contains('fui-input--large')).toBe(true);

    fixture.componentInstance.appearance.set('filled-lighter');
    await fixture.whenStable();
    expect(host.classList.contains('fui-input--filled-lighter')).toBe(true);
  });

  it('入力欄の前後に contentBefore / contentAfter スロットを投影すること', async () => {
    @Component({
      imports: [FuiInput, FuiInputContentBefore, FuiInputContentAfter],
      template: `
        <fui-input>
          <span fuiInputContentBefore id="before">B</span>
          <span fuiInputContentAfter id="after">A</span>
        </fui-input>
      `,
    })
    class HostComponent {}

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-input') as HTMLElement;
    const children = Array.from(host.children);
    const before = host.querySelector('.fui-input__content--before #before');
    const after = host.querySelector('.fui-input__content--after #after');
    const input = host.querySelector('input') as HTMLInputElement;

    expect(before).not.toBeNull();
    expect(after).not.toBeNull();
    expect(children.indexOf(before!.parentElement!)).toBeLessThan(children.indexOf(input));
    expect(children.indexOf(after!.parentElement!)).toBeGreaterThan(children.indexOf(input));
  });

  it('id と ARIA 属性をホストに重複させず内部 input へ転送すること', async () => {
    @Component({
      imports: [FuiInput],
      template: `<fui-input
        id="my-input"
        aria-label="Search"
        aria-describedby="help"
        type="search"
      />`,
    })
    class HostComponent {}

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-input') as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;

    expect(host.hasAttribute('id')).toBe(false);
    expect(host.hasAttribute('aria-label')).toBe(false);
    expect(input.id).toBe('my-input');
    expect(input.getAttribute('aria-label')).toBe('Search');
    expect(input.getAttribute('aria-describedby')).toBe('help');
    expect(input.type).toBe('search');
  });

  it('Signal Forms ([formField]) と value・disabled・readonly・required・invalid・touched を同期すること', async () => {
    @Component({
      imports: [FuiInput, FormField],
      template: `
        <fui-input id="a" [formField]="f.name" />
        <fui-input id="b" [formField]="f.locked" />
        <fui-input id="c" [formField]="f.frozen" />
      `,
    })
    class HostComponent {
      readonly isLocked = signal(true);
      readonly model = signal({ name: '', locked: 'x', frozen: 'y' });
      readonly f = form(this.model, (p) => {
        required(p.name, { message: 'required' });
        maxLength(p.name, 5);
        disabled(p.locked, () => this.isLocked());
        readonly(p.frozen);
      });
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const [a, b, c] = ['a', 'b', 'c'].map((id) => el.querySelector(`#${id}`) as HTMLInputElement);
    const hostA = a.closest('fui-input') as HTMLElement;

    // Initial state
    expect(a.required).toBe(true);
    expect(a.hasAttribute('aria-required')).toBe(false);
    // Untouched: form-derived invalid state is not shown yet
    expect(fixture.componentInstance.f.name().invalid()).toBe(true);
    expect(a.getAttribute('aria-invalid')).toBeNull();
    expect(hostA.classList.contains('fui-input--invalid')).toBe(false);
    expect(a.getAttribute('maxlength')).toBe('5');
    expect(b.disabled).toBe(true);
    expect(b.closest('fui-input')!.classList.contains('fui-input--disabled')).toBe(true);
    expect(c.readOnly).toBe(true);
    expect(c.value).toBe('y');

    // Touched (blur) -> invalid state becomes visible
    a.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(a.getAttribute('aria-invalid')).toBe('true');
    expect(hostA.classList.contains('fui-input--invalid')).toBe(true);

    // View -> model
    typeInto(a, 'abc');
    await fixture.whenStable();
    expect(fixture.componentInstance.model().name).toBe('abc');
    expect(a.getAttribute('aria-invalid')).toBeNull();

    // Model -> view
    fixture.componentInstance.model.update((m) => ({ ...m, name: 'xyz' }));
    await fixture.whenStable();
    expect(a.value).toBe('xyz');

    // disabled toggling
    fixture.componentInstance.isLocked.set(false);
    await fixture.whenStable();
    expect(b.disabled).toBe(false);

    // touched state reached the form
    expect(fixture.componentInstance.f.name().touched()).toBe(true);
  });

  it('focus() メソッドで内部 input にフォーカスできること', async () => {
    @Component({ imports: [FuiInput], template: `<fui-input />` })
    class HostComponent {
      readonly input = viewChild.required(FuiInput);
    }
    const fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    try {
      await fixture.whenStable();
      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      fixture.componentInstance.input().focus();
      expect(document.activeElement).toBe(input);
    } finally {
      fixture.nativeElement.remove();
    }
  });

  describe('inside <fui-field>', () => {
    it('<fui-field> 内で id・label[for]・aria-describedby・aria-invalid・aria-required・size を連携すること', async () => {
      @Component({
        imports: [FuiField, FuiInput],
        template: `
          <fui-field
            label="Email"
            required
            hint="Work email"
            validationState="error"
            validationMessage="Bad email"
            size="large"
          >
            <fui-input />
          </fui-field>
        `,
      })
      class HostComponent {}

      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const label = el.querySelector('label') as HTMLLabelElement;
      const input = el.querySelector('input') as HTMLInputElement;
      const host = el.querySelector('fui-input') as HTMLElement;

      expect(input.id).not.toBe('');
      expect(label.htmlFor).toBe(input.id);
      expect(input.hasAttribute('aria-labelledby')).toBe(false);
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(input.required).toBe(true);
      expect(input.hasAttribute('aria-required')).toBe(false);
      expect(input.required).toBe(true);
      const describedBy = input.getAttribute('aria-describedby')!.split(' ');
      expect(describedBy.length).toBe(2);
      for (const id of describedBy) {
        expect(el.querySelector(`#${id}`)).not.toBeNull();
      }
      expect(host.classList.contains('fui-input--large')).toBe(true);
    });

    it('明示的な size でフィールドの size を上書きし、ユーザー指定 id を label[for] に登録すること', async () => {
      @Component({
        imports: [FuiField, FuiInput],
        template: `
          <fui-field label="Name" size="large">
            <fui-input id="custom-id" size="small" />
          </fui-field>
        `,
      })
      class HostComponent {}

      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      expect((el.querySelector('label') as HTMLLabelElement).htmlFor).toBe('custom-id');
      expect((el.querySelector('input') as HTMLInputElement).id).toBe('custom-id');
      expect(el.querySelector('fui-input')!.classList.contains('fui-input--small')).toBe(true);
    });

    it('Signal Forms のバリデーションエラーを <fui-field> 経由で表示すること', async () => {
      @Component({
        imports: [FuiField, FuiInput, FormField],
        template: `
          <fui-field
            label="Name"
            [validationState]="f.name().touched() && f.name().invalid() ? 'error' : 'none'"
            [validationMessage]="f.name().touched() ? f.name().errors()[0]?.message : undefined"
          >
            <fui-input [formField]="f.name" />
          </fui-field>
        `,
      })
      class HostComponent {
        readonly model = signal({ name: '' });
        readonly f = form(this.model, (p) => required(p.name, { message: 'Name is required' }));
      }

      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const input = el.querySelector('input') as HTMLInputElement;

      expect(el.querySelector('.fui-field__validation-message')).toBeNull();
      input.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
      expect(el.querySelector('.fui-field__validation-message')?.textContent).toContain(
        'Name is required',
      );
      expect(input.getAttribute('aria-invalid')).toBe('true');

      typeInto(input, 'ok');
      await fixture.whenStable();
      expect(el.querySelector('.fui-field__validation-message')).toBeNull();
      expect(input.getAttribute('aria-invalid')).toBeNull();
    });
  });

  it('minLength と単体 invalid を反映し、blur 時に (touch) を発火すること', async () => {
    @Component({
      imports: [FuiInput],
      template: `<fui-input
        minLength="3"
        [invalid]="bad()"
        (touch)="touches.set(touches() + 1)"
      />`,
    })
    class HostComponent {
      readonly bad = signal(true);
      readonly touches = signal(0);
    }
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-input') as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;

    expect(input.getAttribute('minlength')).toBe('3');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(host.classList.contains('fui-input--invalid')).toBe(true);

    fixture.componentInstance.bad.set(false);
    await fixture.whenStable();
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    input.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.touches()).toBe(1);
  });

  describe('<fui-field> id / aria wiring edge cases', () => {
    it('フィールドの hint/validationMessage の id と明示的な aria-describedby を重複なくマージすること', async () => {
      @Component({
        imports: [FuiField, FuiInput],
        template: `
          <fui-field label="L" hint="Hint" validationState="error" validationMessage="Bad">
            <fui-input [aria-describedby]="extra()" />
          </fui-field>
          <p id="extra">extra</p>
        `,
      })
      class HostComponent {
        readonly extra = signal('extra');
      }
      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      const ids = input.getAttribute('aria-describedby')!.split(' ');
      expect(ids.length).toBe(3);
      expect(new Set(ids).size).toBe(3);
      expect(ids).toContain('extra');

      // Re-specifying a field-provided id does not duplicate it
      fixture.componentInstance.extra.set(`${ids[0]} extra`);
      await fixture.whenStable();
      const merged = input.getAttribute('aria-describedby')!.split(' ');
      expect(merged.length).toBe(3);
      expect(new Set(merged).size).toBe(3);
    });

    it('label[for] が input の id と一致しないとき aria-labelledby にフォールバックすること', async () => {
      @Component({
        imports: [FuiField, FuiInput],
        template: `
          <fui-field label="Label" controlId="override">
            <fui-input id="mine" />
          </fui-field>
        `,
      })
      class HostComponent {}
      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const label = el.querySelector('label') as HTMLLabelElement;
      const input = el.querySelector('input') as HTMLInputElement;
      expect(label.htmlFor).toBe('override');
      expect(input.id).toBe('mine');
      expect(input.getAttribute('aria-labelledby')).toBe(label.id);
    });

    it('破棄された fui-input の id を <fui-field> から登録解除すること', async () => {
      @Component({
        imports: [FuiField, FuiInput],
        template: `
          <fui-field label="Label">
            @if (show()) {
              <fui-input id="custom" />
            }
          </fui-field>
        `,
      })
      class HostComponent {
        readonly show = signal(true);
      }
      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
      expect(label.htmlFor).toBe('custom');

      fixture.componentInstance.show.set(false);
      await fixture.whenStable();
      expect(label.htmlFor).not.toBe('custom');
      expect(label.htmlFor).toMatch(/fui-field-\d+-control$/);
    });
  });

  it('SSR 環境でブラウザグローバルを参照せず正常にレンダリングすること', async () => {
    @Component({
      selector: 'fui-ssr-root',
      imports: [FuiField, FuiInput],
      template: `<fui-field label="SSR"><fui-input placeholder="p" /></fui-field>`,
    })
    class SsrRootComponent {}

    const html = await renderApplication(
      (context) =>
        bootstrapApplication(SsrRootComponent, { providers: [provideServerRendering()] }, context),
      {
        document: '<!doctype html><html><body><fui-ssr-root></fui-ssr-root></body></html>',
      },
    );
    expect(html).toContain('fui-input');
    expect(html).toContain('placeholder="p"');
  });
});
