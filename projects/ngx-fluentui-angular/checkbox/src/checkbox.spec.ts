import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly, required } from '@angular/forms/signals';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import {
  FuiCheckbox,
  type FuiCheckboxLabelPosition,
  type FuiCheckboxShape,
  type FuiCheckboxSize,
} from './checkbox';

function pressSpace(input: HTMLInputElement): void {
  // Browsers fire a click on Space keyup for checkboxes.
  input.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
  input.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
  input.click();
}

describe('FuiCheckbox', () => {
  it('renders defaults and supports standalone two-way [(checked)] binding', async () => {
    @Component({
      imports: [FuiCheckbox],
      template: `<fui-checkbox [(checked)]="on" label="Agree" name="agree" />`,
    })
    class HostComponent {
      readonly on = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-checkbox') as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;

    expect(host.classList.contains('fui-checkbox')).toBe(true);
    expect(host.className).not.toMatch(/--(large|circular|label-before|checked|disabled)/);
    expect(input.type).toBe('checkbox');
    expect(input.checked).toBe(false);
    expect(input.getAttribute('name')).toBe('agree');
    expect(input.hasAttribute('aria-checked')).toBe(false);
    expect(input.hasAttribute('aria-readonly')).toBe(false);

    input.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.on()).toBe(true);
    expect(host.classList.contains('fui-checkbox--checked')).toBe(true);

    pressSpace(input);
    await fixture.whenStable();
    expect(fixture.componentInstance.on()).toBe(false);
    expect(host.classList.contains('fui-checkbox--checked')).toBe(false);

    fixture.componentInstance.on.set(true);
    await fixture.whenStable();
    expect(input.checked).toBe(true);
  });

  it('toggles when the label text is clicked', async () => {
    @Component({
      imports: [FuiCheckbox],
      template: `<fui-checkbox [(checked)]="on" label="Click me" />`,
    })
    class HostComponent {
      readonly on = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    (fixture.nativeElement.querySelector('.fui-checkbox__label') as HTMLElement).click();
    await fixture.whenStable();
    expect(fixture.componentInstance.on()).toBe(true);
  });

  it('supports indeterminate (aria-checked="mixed") and clears it on user toggle', async () => {
    @Component({
      imports: [FuiCheckbox],
      template: `<fui-checkbox [(checked)]="on" [(indeterminate)]="mixed" label="All" />`,
    })
    class HostComponent {
      readonly on = signal(false);
      readonly mixed = signal(true);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-checkbox') as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;

    expect(input.indeterminate).toBe(true);
    expect(input.getAttribute('aria-checked')).toBe('mixed');
    expect(host.classList.contains('fui-checkbox--indeterminate')).toBe(true);
    expect(host.classList.contains('fui-checkbox--checked')).toBe(false);

    input.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.mixed()).toBe(false);
    expect(fixture.componentInstance.on()).toBe(true);
    expect(input.indeterminate).toBe(false);
    expect(input.hasAttribute('aria-checked')).toBe(false);
    expect(host.classList.contains('fui-checkbox--indeterminate')).toBe(false);

    fixture.componentInstance.mixed.set(true);
    await fixture.whenStable();
    expect(input.indeterminate).toBe(true);
    expect(input.getAttribute('aria-checked')).toBe('mixed');
  });

  it('applies size, shape and labelPosition classes', async () => {
    @Component({
      imports: [FuiCheckbox],
      template: `<fui-checkbox
        [size]="size()"
        [shape]="shape()"
        [labelPosition]="position()"
        label="L"
      />`,
    })
    class HostComponent {
      readonly size = signal<FuiCheckboxSize>('large');
      readonly shape = signal<FuiCheckboxShape>('circular');
      readonly position = signal<FuiCheckboxLabelPosition>('before');
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-checkbox') as HTMLElement;
    expect(host.classList.contains('fui-checkbox--large')).toBe(true);
    expect(host.classList.contains('fui-checkbox--circular')).toBe(true);
    expect(host.classList.contains('fui-checkbox--label-before')).toBe(true);

    fixture.componentInstance.size.set('medium');
    fixture.componentInstance.shape.set('square');
    fixture.componentInstance.position.set('after');
    await fixture.whenStable();
    expect(host.className).not.toMatch(/--(large|circular|label-before)/);
  });

  it('renders both the label input and projected content in the label', async () => {
    @Component({
      imports: [FuiCheckbox],
      template: `<fui-checkbox label="Accept"> the <b>terms</b></fui-checkbox> <fui-checkbox />`,
    })
    class HostComponent {}

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const labels = fixture.nativeElement.querySelectorAll('.fui-checkbox__label');
    expect(labels[0].textContent).toContain('Accept');
    expect(labels[0].textContent).toContain('terms');
    expect(labels[0].querySelector('b')).not.toBeNull();
    expect(labels[1].textContent).toBe('');
  });

  it('forwards id and aria attributes to the inner input without duplicating them on the host', async () => {
    @Component({
      imports: [FuiCheckbox],
      template: `<fui-checkbox id="my-cb" aria-label="Opt in" aria-describedby="help" />`,
    })
    class HostComponent {}

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-checkbox') as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;

    expect(host.hasAttribute('id')).toBe(false);
    expect(host.hasAttribute('aria-label')).toBe(false);
    expect(host.hasAttribute('aria-describedby')).toBe(false);
    expect(input.id).toBe('my-cb');
    expect(input.getAttribute('aria-label')).toBe('Opt in');
    expect(input.getAttribute('aria-describedby')).toBe('help');
  });

  it('does not toggle when disabled', async () => {
    @Component({
      imports: [FuiCheckbox],
      template: `<fui-checkbox [(checked)]="on" disabled label="D" />`,
    })
    class HostComponent {
      readonly on = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-checkbox') as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect(host.classList.contains('fui-checkbox--disabled')).toBe(true);

    input.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.on()).toBe(false);
  });

  it('blocks click and Space toggles when readonly and sets aria-readonly', async () => {
    @Component({
      imports: [FuiCheckbox],
      template: `<fui-checkbox [(checked)]="on" [(indeterminate)]="mixed" readonly label="R" />`,
    })
    class HostComponent {
      readonly on = signal(true);
      readonly mixed = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-checkbox') as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;

    expect(input.getAttribute('aria-readonly')).toBe('true');
    expect(host.classList.contains('fui-checkbox--readonly')).toBe(true);

    input.click();
    await fixture.whenStable();
    expect(input.checked).toBe(true);
    expect(fixture.componentInstance.on()).toBe(true);

    pressSpace(input);
    (host.querySelector('.fui-checkbox__label') as HTMLElement).click();
    await fixture.whenStable();
    expect(input.checked).toBe(true);
    expect(fixture.componentInstance.on()).toBe(true);

    // A stray change event must not mutate the model either.
    input.checked = false;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.on()).toBe(true);
    expect(input.checked).toBe(true);
  });

  it('syncs with Signal Forms ([formField]): checked, disabled, readonly, required, invalid, touched', async () => {
    @Component({
      imports: [FuiCheckbox, FormField],
      template: `
        <fui-checkbox id="a" [formField]="f.agree" />
        <fui-checkbox id="b" [formField]="f.locked" />
        <fui-checkbox id="c" [formField]="f.frozen" />
      `,
    })
    class HostComponent {
      readonly isLocked = signal(true);
      readonly model = signal({ agree: false, locked: true, frozen: true });
      readonly f = form(this.model, (p) => {
        required(p.agree, { message: 'required' });
        disabled(p.locked, () => this.isLocked());
        readonly(p.frozen);
      });
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const [a, b, c] = ['a', 'b', 'c'].map((id) => el.querySelector(`#${id}`) as HTMLInputElement);
    const hostA = a.closest('fui-checkbox') as HTMLElement;

    expect(a.required).toBe(true);
    expect(a.hasAttribute('aria-required')).toBe(false);
    // Untouched: form-derived invalid state is not shown yet
    expect(fixture.componentInstance.f.agree().invalid()).toBe(true);
    expect(a.getAttribute('aria-invalid')).toBeNull();
    expect(hostA.classList.contains('fui-checkbox--invalid')).toBe(false);
    expect(b.disabled).toBe(true);
    expect(c.getAttribute('aria-readonly')).toBe('true');
    expect(c.checked).toBe(true);

    // Touched (blur) -> invalid state becomes visible
    a.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(fixture.componentInstance.f.agree().touched()).toBe(true);
    expect(a.getAttribute('aria-invalid')).toBe('true');
    expect(hostA.classList.contains('fui-checkbox--invalid')).toBe(true);

    // View -> model
    a.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.model().agree).toBe(true);
    expect(a.getAttribute('aria-invalid')).toBeNull();

    // readonly field cannot be toggled
    c.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.model().frozen).toBe(true);

    // Model -> view
    fixture.componentInstance.model.update((m) => ({ ...m, agree: false }));
    await fixture.whenStable();
    expect(a.checked).toBe(false);

    fixture.componentInstance.isLocked.set(false);
    await fixture.whenStable();
    expect(b.disabled).toBe(false);
  });

  it('exposes focus() that focuses the inner input', async () => {
    @Component({ imports: [FuiCheckbox], template: `<fui-checkbox />` })
    class HostComponent {
      readonly checkbox = viewChild.required(FuiCheckbox);
    }
    const fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    try {
      await fixture.whenStable();
      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      fixture.componentInstance.checkbox().focus();
      expect(document.activeElement).toBe(input);
    } finally {
      fixture.nativeElement.remove();
    }
  });

  it('reflects standalone invalid and emits (touch) on blur', async () => {
    @Component({
      imports: [FuiCheckbox],
      template: `<fui-checkbox [invalid]="bad()" (touch)="touches.set(touches() + 1)" />`,
    })
    class HostComponent {
      readonly bad = signal(true);
      readonly touches = signal(0);
    }
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-checkbox') as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(host.classList.contains('fui-checkbox--invalid')).toBe(true);

    fixture.componentInstance.bad.set(false);
    await fixture.whenStable();
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    input.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.touches()).toBe(1);
  });

  describe('inside <fui-field>', () => {
    it('wires id, label[for], aria-describedby, aria-invalid, required and size', async () => {
      @Component({
        imports: [FuiField, FuiCheckbox],
        template: `
          <fui-field
            label="Terms"
            required
            hint="Please read"
            validationState="error"
            validationMessage="Must accept"
            size="large"
          >
            <fui-checkbox label="I agree" />
          </fui-field>
        `,
      })
      class HostComponent {}

      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const fieldLabel = el.querySelector('.fui-field__label') as HTMLLabelElement;
      const input = el.querySelector('input') as HTMLInputElement;
      const host = el.querySelector('fui-checkbox') as HTMLElement;

      expect(input.id).not.toBe('');
      expect(fieldLabel.htmlFor).toBe(input.id);
      expect(input.hasAttribute('aria-labelledby')).toBe(false);
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(input.required).toBe(true);
      expect(input.hasAttribute('aria-required')).toBe(false);
      const describedBy = input.getAttribute('aria-describedby')!.split(' ');
      expect(describedBy.length).toBe(2);
      for (const id of describedBy) {
        expect(el.querySelector(`#${id}`)).not.toBeNull();
      }
      expect(host.classList.contains('fui-checkbox--large')).toBe(true);
    });

    it('lets explicit size override the field size', async () => {
      @Component({
        imports: [FuiField, FuiCheckbox],
        template: `
          <fui-field label="Name" size="large">
            <fui-checkbox id="custom-id" size="medium" />
          </fui-field>
        `,
      })
      class HostComponent {}

      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      expect((el.querySelector('.fui-field__label') as HTMLLabelElement).htmlFor).toBe('custom-id');
      expect((el.querySelector('input') as HTMLInputElement).id).toBe('custom-id');
      expect(el.querySelector('fui-checkbox')!.classList.contains('fui-checkbox--large')).toBe(
        false,
      );
    });

    it('stays medium in a small/medium field', async () => {
      @Component({
        imports: [FuiField, FuiCheckbox],
        template: `<fui-field label="X" size="small"><fui-checkbox /></fui-field>`,
      })
      class HostComponent {}
      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      expect(
        fixture.nativeElement
          .querySelector('fui-checkbox')
          .classList.contains('fui-checkbox--large'),
      ).toBe(false);
    });

    it('merges field ids with explicit aria-describedby without duplicates', async () => {
      @Component({
        imports: [FuiField, FuiCheckbox],
        template: `
          <fui-field label="L" hint="Hint" validationState="error" validationMessage="Bad">
            <fui-checkbox [aria-describedby]="extra()" />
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

      fixture.componentInstance.extra.set(`${ids[0]} extra`);
      await fixture.whenStable();
      const merged = input.getAttribute('aria-describedby')!.split(' ');
      expect(merged.length).toBe(3);
      expect(new Set(merged).size).toBe(3);
    });

    it('falls back to aria-labelledby when label[for] does not match the input id', async () => {
      @Component({
        imports: [FuiField, FuiCheckbox],
        template: `
          <fui-field label="Label" controlId="override">
            <fui-checkbox id="mine" />
          </fui-field>
        `,
      })
      class HostComponent {}
      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const label = el.querySelector('.fui-field__label') as HTMLLabelElement;
      const input = el.querySelector('input') as HTMLInputElement;
      expect(label.htmlFor).toBe('override');
      expect(input.id).toBe('mine');
      expect(input.getAttribute('aria-labelledby')).toBe(label.id);
    });

    it('unregisters a destroyed fui-checkbox id from <fui-field>', async () => {
      @Component({
        imports: [FuiField, FuiCheckbox],
        template: `
          <fui-field label="Label">
            @if (show()) {
              <fui-checkbox id="custom" />
            }
          </fui-field>
        `,
      })
      class HostComponent {
        readonly show = signal(true);
      }
      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      const label = fixture.nativeElement.querySelector('.fui-field__label') as HTMLLabelElement;
      expect(label.htmlFor).toBe('custom');

      fixture.componentInstance.show.set(false);
      await fixture.whenStable();
      expect(label.htmlFor).not.toBe('custom');
      expect(label.htmlFor).toMatch(/fui-field-\d+-control$/);
    });

    it('shows Signal Forms validation errors through <fui-field>', async () => {
      @Component({
        imports: [FuiField, FuiCheckbox, FormField],
        template: `
          <fui-field
            label="Terms"
            [validationState]="f.agree().touched() && f.agree().invalid() ? 'error' : 'none'"
            [validationMessage]="f.agree().touched() ? f.agree().errors()[0]?.message : undefined"
          >
            <fui-checkbox [formField]="f.agree" label="I agree" />
          </fui-field>
        `,
      })
      class HostComponent {
        readonly model = signal({ agree: false });
        readonly f = form(this.model, (p) => required(p.agree, { message: 'Must accept' }));
      }

      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const input = el.querySelector('input') as HTMLInputElement;

      expect(el.querySelector('.fui-field__validation-message')).toBeNull();
      input.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
      expect(el.querySelector('.fui-field__validation-message')?.textContent).toContain(
        'Must accept',
      );
      expect(input.getAttribute('aria-invalid')).toBe('true');

      input.click();
      await fixture.whenStable();
      expect(el.querySelector('.fui-field__validation-message')).toBeNull();
      expect(input.getAttribute('aria-invalid')).toBeNull();
    });
  });

  it('renders on the server without touching browser globals', async () => {
    @Component({
      selector: 'fui-ssr-root',
      imports: [FuiField, FuiCheckbox],
      template: `<fui-field label="SSR"
        ><fui-checkbox label="ssr-label" [checked]="true" [indeterminate]="false"
      /></fui-field>`,
    })
    class SsrRootComponent {}

    const html = await renderApplication(
      (context) =>
        bootstrapApplication(SsrRootComponent, { providers: [provideServerRendering()] }, context),
      {
        document: '<!doctype html><html><body><fui-ssr-root></fui-ssr-root></body></html>',
      },
    );
    expect(html).toContain('fui-checkbox');
    expect(html).toContain('ssr-label');
    expect(html).toContain('type="checkbox"');
  });
});
