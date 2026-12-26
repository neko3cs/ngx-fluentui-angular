import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly, required } from '@angular/forms/signals';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiDropdown, type FuiDropdownAppearance, type FuiDropdownSize } from './dropdown';
import { FuiOption } from './option';

function trigger(root: HTMLElement): HTMLButtonElement {
  return root.querySelector('button[role="combobox"]') as HTMLButtonElement;
}

function options(): HTMLElement[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>('.cdk-overlay-container [role="option"]'),
  );
}

function press(el: HTMLElement, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  el.dispatchEvent(event);
  return event;
}

describe('FuiDropdown', () => {
  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
  });

  describe('standalone', () => {
    @Component({
      imports: [FuiDropdown, FuiOption],
      template: `
        <fui-dropdown
          [(value)]="selected"
          placeholder="Pick one"
          (touch)="touches.set(touches() + 1)"
        >
          <fui-option value="a">Apple</fui-option>
          <fui-option value="b" text="Banana!">Banana</fui-option>
          <fui-option value="c" disabled>Cherry</fui-option>
          <fui-option value="d">Date</fui-option>
        </fui-dropdown>
        <button id="outside" type="button">outside</button>
      `,
    })
    class HostComponent {
      readonly selected = signal('');
      readonly touches = signal(0);
    }

    it('searches by prefix and commits on Tab', async () => {
      const { btn, fixture } = await setup();
      press(btn, 'b');
      await fixture.whenStable();
      expect(press(btn, 'Tab').defaultPrevented).toBe(false);
      expect(fixture.componentInstance.selected()).toBe('b');
    });

    it('cycles through the enabled matches when a letter is repeated', async () => {
      @Component({
        imports: [FuiDropdown, FuiOption],
        template: `
          <fui-dropdown [(value)]="selected">
            <fui-option value="1">Apple</fui-option>
            <fui-option value="2">Banana</fui-option>
            <fui-option value="3" disabled>Blueberry</fui-option>
            <fui-option value="4">Cherry</fui-option>
            <fui-option value="5">Blackberry</fui-option>
          </fui-dropdown>
        `,
      })
      class CycleHost {
        readonly selected = signal('');
      }
      vi.useFakeTimers({ toFake: ['Date'] });
      try {
        const fixture = TestBed.createComponent(CycleHost);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
        const btn = trigger(fixture.nativeElement as HTMLElement);
        const type = async (text: string, pause = 500) => {
          vi.advanceTimersByTime(pause);
          [...text].forEach((key) => press(btn, key));
          await fixture.whenStable();
          return document.querySelector('.fui-option--active')!.textContent!.trim();
        };
        expect(await type('b')).toBe('Banana');
        expect(await type('b')).toBe('Blackberry');
        expect(await type('b')).toBe('Banana');
        // Quickly, too, and from an option between the matches.
        expect(await type('bb')).toBe('Banana');
        expect(await type('c')).toBe('Cherry');
        expect(await type('b')).toBe('Blackberry');
        // Several different letters are still a prefix, which the active option may match already.
        expect(await type('bl')).toBe('Blackberry');
        expect(await type('ba')).toBe('Banana');
        expect(await type('n', 100)).toBe('Banana');
        expect(await type('x')).toBe('Banana');

        // A closed dropdown opens at the selected option if it matches.
        fixture.componentInstance.selected.set('5');
        press(btn, 'Escape');
        await fixture.whenStable();
        expect(await type('b')).toBe('Blackberry');
      } finally {
        vi.useRealTimers();
      }
    });

    async function setup() {
      const fixture = TestBed.createComponent(HostComponent);
      document.body.appendChild(fixture.nativeElement);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      return {
        fixture,
        el,
        btn: trigger(el),
        host: el.querySelector('fui-dropdown') as HTMLElement,
      };
    }

    it('renders combobox semantics, placeholder and syncs [(value)] both ways', async () => {
      const { fixture, el, btn, host } = await setup();
      try {
        expect(host.classList.contains('fui-dropdown')).toBe(true);
        expect(host.className).not.toMatch(/--(underline|filled|small|large|disabled)/);
        expect(btn.getAttribute('aria-haspopup')).toBe('listbox');
        expect(btn.getAttribute('aria-expanded')).toBe('false');
        expect(btn.hasAttribute('aria-controls')).toBe(false);
        expect(btn.hasAttribute('aria-activedescendant')).toBe(false);
        expect(btn.hasAttribute('aria-invalid')).toBe(false);
        expect(btn.hasAttribute('aria-required')).toBe(false);
        expect(btn.textContent).toContain('Pick one');
        expect(el.querySelector('.fui-dropdown__value--placeholder')).not.toBeNull();

        fixture.componentInstance.selected.set('a');
        await fixture.whenStable();
        expect(btn.textContent).toContain('Apple');
        expect(btn.textContent).not.toContain('Pick one');

        // `text` overrides projected text
        fixture.componentInstance.selected.set('b');
        await fixture.whenStable();
        expect(btn.textContent).toContain('Banana!');
      } finally {
        el.remove();
      }
    });

    it('sizes the popup to the host, including its border', async () => {
      const { fixture, el, btn, host } = await setup();
      try {
        host.getBoundingClientRect = () => new DOMRect(10, 20, 250, 32);
        btn.getBoundingClientRect = () => new DOMRect(11, 21, 248, 30);
        btn.click();
        await fixture.whenStable();
        const pane = document.querySelector<HTMLElement>('.cdk-overlay-pane')!;
        expect(pane.style.width).toBe('250px');
      } finally {
        el.remove();
      }
    });

    it('opens on click, selects an option, closes and returns focus to the trigger', async () => {
      const { fixture, el, btn } = await setup();
      try {
        btn.focus();
        btn.click();
        await fixture.whenStable();
        expect(btn.getAttribute('aria-expanded')).toBe('true');
        const list = document.querySelector(
          '.cdk-overlay-container [role="listbox"]',
        ) as HTMLElement;
        expect(list.id).toBeTruthy();
        expect(btn.getAttribute('aria-controls')).toBe(list.id);
        expect(options().map((o) => o.textContent!.trim())).toEqual([
          'Apple',
          'Banana',
          'Cherry',
          'Date',
        ]);
        expect(options()[2].getAttribute('aria-disabled')).toBe('true');

        // disabled option is not selectable
        options()[2].click();
        await fixture.whenStable();
        expect(fixture.componentInstance.selected()).toBe('');
        expect(btn.getAttribute('aria-expanded')).toBe('true');

        options()[3].click();
        await fixture.whenStable();
        expect(fixture.componentInstance.selected()).toBe('d');
        expect(btn.getAttribute('aria-expanded')).toBe('false');
        expect(options().length).toBe(0);
        expect(btn.hasAttribute('aria-controls')).toBe(false);
        expect(document.activeElement).toBe(btn);
        expect(btn.textContent).toContain('Date');

        // Re-open: selected option is marked and checkmarked
        btn.click();
        await fixture.whenStable();
        expect(options().map((o) => o.getAttribute('aria-selected'))).toEqual([
          'false',
          'false',
          'false',
          'true',
        ]);
        expect(options()[3].querySelector('svg')).not.toBeNull();
        expect(options()[0].querySelector('svg')).toBeNull();
        expect(btn.getAttribute('aria-activedescendant')).toBe(options()[3].id);
      } finally {
        el.remove();
      }
    });

    it('closes on outside click and toggles on trigger click, and emits touch on blur', async () => {
      const { fixture, el, btn } = await setup();
      try {
        btn.focus();
        btn.click();
        await fixture.whenStable();
        expect(btn.getAttribute('aria-expanded')).toBe('true');

        btn.click();
        await fixture.whenStable();
        expect(btn.getAttribute('aria-expanded')).toBe('false');

        btn.click();
        await fixture.whenStable();
        (el.querySelector('#outside') as HTMLElement).click();
        await fixture.whenStable();
        expect(btn.getAttribute('aria-expanded')).toBe('false');
        expect(fixture.componentInstance.selected()).toBe('');

        expect(fixture.componentInstance.touches()).toBe(0);
        btn.dispatchEvent(new Event('blur'));
        expect(fixture.componentInstance.touches()).toBe(1);
      } finally {
        el.remove();
      }
    });

    it('supports keyboard navigation, skipping disabled options', async () => {
      const { fixture, el, btn } = await setup();
      try {
        btn.focus();
        // Closed: ArrowDown opens and highlights the first enabled option
        expect(press(btn, 'ArrowDown').defaultPrevented).toBe(true);
        await fixture.whenStable();
        expect(btn.getAttribute('aria-expanded')).toBe('true');
        expect(btn.getAttribute('aria-activedescendant')).toBe(options()[0].id);
        expect(options()[0].classList.contains('fui-option--active')).toBe(true);

        press(btn, 'ArrowDown'); // Banana
        await fixture.whenStable();
        expect(btn.getAttribute('aria-activedescendant')).toBe(options()[1].id);
        press(btn, 'ArrowDown'); // skips disabled Cherry -> Date
        await fixture.whenStable();
        expect(btn.getAttribute('aria-activedescendant')).toBe(options()[3].id);
        press(btn, 'ArrowDown'); // clamps at the last option
        await fixture.whenStable();
        expect(btn.getAttribute('aria-activedescendant')).toBe(options()[3].id);
        press(btn, 'ArrowUp'); // back to Banana (skips Cherry)
        await fixture.whenStable();
        expect(btn.getAttribute('aria-activedescendant')).toBe(options()[1].id);
        press(btn, 'Home');
        await fixture.whenStable();
        expect(btn.getAttribute('aria-activedescendant')).toBe(options()[0].id);
        press(btn, 'End');
        await fixture.whenStable();
        expect(btn.getAttribute('aria-activedescendant')).toBe(options()[3].id);

        // Enter selects the active option and closes
        press(btn, 'Enter');
        await fixture.whenStable();
        expect(fixture.componentInstance.selected()).toBe('d');
        expect(btn.getAttribute('aria-expanded')).toBe('false');
        expect(btn.hasAttribute('aria-activedescendant')).toBe(false);

        // Space opens (selected option is highlighted) and selects
        press(btn, ' ');
        await fixture.whenStable();
        expect(btn.getAttribute('aria-activedescendant')).toBe(options()[3].id);
        press(btn, 'ArrowUp');
        await fixture.whenStable();
        press(btn, ' ');
        await fixture.whenStable();
        expect(fixture.componentInstance.selected()).toBe('b');
        expect(btn.getAttribute('aria-expanded')).toBe('false');

        // Enter / ArrowUp open as well; Escape closes without changing the value
        press(btn, 'Enter');
        await fixture.whenStable();
        expect(btn.getAttribute('aria-expanded')).toBe('true');
        press(btn, 'ArrowDown');
        await fixture.whenStable();
        press(btn, 'Escape');
        await fixture.whenStable();
        expect(btn.getAttribute('aria-expanded')).toBe('false');
        expect(fixture.componentInstance.selected()).toBe('b');
        expect(document.activeElement).toBe(btn);
        press(btn, 'ArrowUp');
        await fixture.whenStable();
        expect(btn.getAttribute('aria-expanded')).toBe('true');

        // Space keyup does not synthesize a click
        const keyup = new KeyboardEvent('keyup', { key: ' ', bubbles: true, cancelable: true });
        btn.dispatchEvent(keyup);
        expect(keyup.defaultPrevented).toBe(true);
      } finally {
        el.remove();
      }
    });
  });

  it('applies appearance, size, disabled and readonly', async () => {
    @Component({
      imports: [FuiDropdown, FuiOption],
      template: `
        <fui-dropdown
          [appearance]="appearance()"
          [size]="size()"
          [disabled]="isDisabled()"
          [readonly]="isReadonly()"
          [(value)]="selected"
        >
          <fui-option value="a">A</fui-option>
        </fui-dropdown>
      `,
    })
    class HostComponent {
      readonly appearance = signal<FuiDropdownAppearance>('underline');
      readonly size = signal<FuiDropdownSize>('small');
      readonly isDisabled = signal(false);
      readonly isReadonly = signal(true);
      readonly selected = signal('a');
    }
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-dropdown') as HTMLElement;
    const btn = trigger(fixture.nativeElement);

    expect(host.classList.contains('fui-dropdown--underline')).toBe(true);
    expect(host.classList.contains('fui-dropdown--small')).toBe(true);
    expect(host.classList.contains('fui-dropdown--readonly')).toBe(true);
    expect(btn.getAttribute('aria-readonly')).toBe('true');

    // readonly: no popup, keyboard blocked, value unchanged
    btn.click();
    press(btn, 'ArrowDown');
    await fixture.whenStable();
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(options().length).toBe(0);

    fixture.componentInstance.appearance.set('filled-darker');
    fixture.componentInstance.size.set('large');
    fixture.componentInstance.isReadonly.set(false);
    fixture.componentInstance.isDisabled.set(true);
    await fixture.whenStable();
    expect(host.classList.contains('fui-dropdown--underline')).toBe(false);
    expect(host.classList.contains('fui-dropdown--filled-darker')).toBe(true);
    expect(host.classList.contains('fui-dropdown--large')).toBe(true);
    expect(host.classList.contains('fui-dropdown--disabled')).toBe(true);
    expect(btn.disabled).toBe(true);
    expect(btn.hasAttribute('aria-readonly')).toBe(false);

    fixture.componentInstance.appearance.set('filled-lighter');
    await fixture.whenStable();
    expect(host.classList.contains('fui-dropdown--filled-lighter')).toBe(true);
  });

  it.each(['disabled', 'readonly'] as const)(
    'closes an open popup when the control becomes %s',
    async (state) => {
      @Component({
        imports: [FuiDropdown, FuiOption],
        template: `
          <fui-dropdown [disabled]="isDisabled()" [readonly]="isReadonly()">
            <fui-option value="a">A</fui-option>
          </fui-dropdown>
        `,
      })
      class HostComponent {
        readonly isDisabled = signal(false);
        readonly isReadonly = signal(false);
      }
      const fixture = TestBed.createComponent(HostComponent);
      document.body.appendChild(fixture.nativeElement);
      try {
        await fixture.whenStable();
        const btn = trigger(fixture.nativeElement);
        btn.focus();
        btn.click();
        await fixture.whenStable();
        expect(btn.getAttribute('aria-expanded')).toBe('true');
        expect(btn.getAttribute('aria-activedescendant')).toBeTruthy();
        expect(options().length).toBe(1);

        (state === 'disabled'
          ? fixture.componentInstance.isDisabled
          : fixture.componentInstance.isReadonly
        ).set(true);
        await fixture.whenStable();
        expect(btn.getAttribute('aria-expanded')).toBe('false');
        expect(btn.hasAttribute('aria-controls')).toBe(false);
        expect(btn.hasAttribute('aria-activedescendant')).toBe(false);
        expect(options().length).toBe(0);
      } finally {
        fixture.nativeElement.remove();
      }
    },
  );

  it('clears aria-controls and the active option after closing', async () => {
    @Component({
      imports: [FuiDropdown, FuiOption],
      template: `<fui-dropdown><fui-option value="a">A</fui-option></fui-dropdown>`,
    })
    class HostComponent {}
    const fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    try {
      await fixture.whenStable();
      const btn = trigger(fixture.nativeElement);
      btn.focus();
      press(btn, 'ArrowDown');
      await fixture.whenStable();
      expect(btn.getAttribute('aria-controls')).toBe(
        document.querySelector('.cdk-overlay-container [role="listbox"]')!.id,
      );

      press(btn, 'Escape');
      await fixture.whenStable();
      expect(btn.hasAttribute('aria-activedescendant')).toBe(false);
      expect(btn.hasAttribute('aria-controls')).toBe(false);
    } finally {
      fixture.nativeElement.remove();
    }
  });

  it('keeps label and selection in sync with dynamic / async @for options', async () => {
    @Component({
      imports: [FuiDropdown, FuiOption],
      template: `
        <fui-dropdown [(value)]="selected" placeholder="none">
          @for (o of items(); track o.id) {
            <fui-option [value]="o.id">{{ o.label }}</fui-option>
          }
        </fui-dropdown>
      `,
    })
    class HostComponent {
      readonly selected = signal('2');
      readonly items = signal<{ id: string; label: string }[]>([]);
    }
    const fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    try {
      await fixture.whenStable();
      const btn = trigger(fixture.nativeElement);
      const text = () => btn.querySelector('.fui-dropdown__value')!.textContent!.trim();

      // initial value has no matching option yet: blank (not the placeholder)
      expect(text()).toBe('');

      // options arrive asynchronously
      fixture.componentInstance.items.set([
        { id: '1', label: 'One' },
        { id: '2', label: 'Two' },
      ]);
      await fixture.whenStable();
      expect(text()).toBe('Two');

      // options replaced: label follows the new matching option
      fixture.componentInstance.items.set([
        { id: '2', label: 'Zwei' },
        { id: '3', label: 'Drei' },
      ]);
      await fixture.whenStable();
      expect(text()).toBe('Zwei');

      // projected text updates in place
      fixture.componentInstance.items.set([{ id: '2', label: 'Deux' }]);
      await fixture.whenStable();
      expect(text()).toBe('Deux');

      // selected option removed
      fixture.componentInstance.items.set([{ id: '3', label: 'Drei' }]);
      await fixture.whenStable();
      expect(text()).toBe('');

      btn.click();
      await fixture.whenStable();
      expect(options().map((o) => o.getAttribute('aria-selected'))).toEqual(['false']);

      fixture.componentInstance.items.update((v) => [...v, { id: '2', label: 'Back' }]);
      await fixture.whenStable();
      expect(text()).toBe('Back');
      expect(options().map((o) => o.getAttribute('aria-selected'))).toEqual(['false', 'true']);
    } finally {
      fixture.nativeElement.remove();
    }
  });

  it('forwards id and aria attributes to the trigger without duplicating them on the host', async () => {
    @Component({
      imports: [FuiDropdown, FuiOption],
      template: `<fui-dropdown
        id="my-dd"
        aria-label="Fruit"
        aria-describedby="help"
        name="fruit"
        value="a"
      >
        <fui-option value="a">A</fui-option>
      </fui-dropdown>`,
    })
    class HostComponent {}
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-dropdown') as HTMLElement;
    const btn = trigger(fixture.nativeElement);

    expect(host.hasAttribute('id')).toBe(false);
    expect(host.hasAttribute('aria-label')).toBe(false);
    expect(btn.id).toBe('my-dd');
    expect(btn.getAttribute('aria-label')).toBe('Fruit');
    expect(btn.getAttribute('aria-describedby')).toBe('help');
    const hidden = host.querySelector('input[type="hidden"]') as HTMLInputElement;
    expect(hidden.name).toBe('fruit');
    expect(hidden.value).toBe('a');
  });

  describe('Signal Forms', () => {
    @Component({
      imports: [FuiDropdown, FuiOption, FormField],
      template: `
        <fui-dropdown id="a" [formField]="f.fruit">
          <fui-option value="apple">Apple</fui-option>
          <fui-option value="pear">Pear</fui-option>
        </fui-dropdown>
        <fui-dropdown id="b" [formField]="f.locked">
          <fui-option value="x">X</fui-option>
        </fui-dropdown>
        <fui-dropdown id="c" [formField]="f.frozen">
          <fui-option value="y">Y</fui-option>
        </fui-dropdown>
      `,
    })
    class HostComponent {
      readonly isLocked = signal(true);
      readonly model = signal({ fruit: '', locked: 'x', frozen: 'y' });
      readonly f = form(this.model, (p) => {
        required(p.fruit, { message: 'required' });
        disabled(p.locked, () => this.isLocked());
        readonly(p.frozen);
      });
    }

    it('syncs value, disabled, readonly, required and touched -> invalid', async () => {
      const fixture = TestBed.createComponent(HostComponent);
      document.body.appendChild(fixture.nativeElement);
      try {
        await fixture.whenStable();
        const el = fixture.nativeElement as HTMLElement;
        const [a, b, c] = ['a', 'b', 'c'].map(
          (id) => el.querySelector(`#${id}`) as HTMLButtonElement,
        );
        const hostA = a.closest('fui-dropdown') as HTMLElement;

        expect(a.getAttribute('aria-required')).toBe('true');
        expect(fixture.componentInstance.f.fruit().invalid()).toBe(true);
        expect(a.hasAttribute('aria-invalid')).toBe(false);
        expect(hostA.classList.contains('fui-dropdown--invalid')).toBe(false);
        expect(b.disabled).toBe(true);
        expect(b.closest('fui-dropdown')!.classList.contains('fui-dropdown--disabled')).toBe(true);
        expect(c.getAttribute('aria-readonly')).toBe('true');
        expect(c.textContent).toContain('Y');

        // readonly blocks opening
        c.click();
        await fixture.whenStable();
        expect(c.getAttribute('aria-expanded')).toBe('false');

        // touched via blur -> invalid becomes visible
        a.dispatchEvent(new Event('blur'));
        await fixture.whenStable();
        expect(a.getAttribute('aria-invalid')).toBe('true');
        expect(hostA.classList.contains('fui-dropdown--invalid')).toBe(true);
        expect(fixture.componentInstance.f.fruit().touched()).toBe(true);

        // view -> model
        a.focus();
        a.click();
        await fixture.whenStable();
        options()[1].click();
        await fixture.whenStable();
        expect(fixture.componentInstance.model().fruit).toBe('pear');
        expect(a.hasAttribute('aria-invalid')).toBe(false);
        expect(a.textContent).toContain('Pear');

        // model -> view
        fixture.componentInstance.model.update((m) => ({ ...m, fruit: 'apple' }));
        await fixture.whenStable();
        expect(a.textContent).toContain('Apple');

        fixture.componentInstance.isLocked.set(false);
        await fixture.whenStable();
        expect(b.disabled).toBe(false);
      } finally {
        fixture.nativeElement.remove();
      }
    });
  });

  it('exposes focus() that focuses the trigger', async () => {
    @Component({ imports: [FuiDropdown], template: `<fui-dropdown />` })
    class HostComponent {
      readonly dropdown = viewChild.required(FuiDropdown);
    }
    const fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    try {
      await fixture.whenStable();
      fixture.componentInstance.dropdown().focus();
      expect(document.activeElement).toBe(trigger(fixture.nativeElement));
    } finally {
      fixture.nativeElement.remove();
    }
  });

  describe('inside <fui-field>', () => {
    it('wires id, label[for], aria-describedby, aria-invalid, aria-required and size', async () => {
      @Component({
        imports: [FuiField, FuiDropdown, FuiOption],
        template: `
          <fui-field
            label="Fruit"
            required
            hint="Pick"
            validationState="error"
            validationMessage="Bad"
            size="large"
          >
            <fui-dropdown><fui-option value="a">A</fui-option></fui-dropdown>
          </fui-field>
        `,
      })
      class HostComponent {}
      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const label = el.querySelector('label') as HTMLLabelElement;
      const btn = trigger(el);

      expect(btn.id).not.toBe('');
      expect(label.htmlFor).toBe(btn.id);
      expect(btn.hasAttribute('aria-labelledby')).toBe(false);
      expect(btn.getAttribute('aria-invalid')).toBe('true');
      expect(btn.getAttribute('aria-required')).toBe('true');
      const describedBy = btn.getAttribute('aria-describedby')!.split(' ');
      expect(describedBy.length).toBe(2);
      for (const id of describedBy) {
        expect(el.querySelector(`#${id}`)).not.toBeNull();
      }
      expect(el.querySelector('fui-dropdown')!.classList.contains('fui-dropdown--large')).toBe(
        true,
      );
    });

    it('lets explicit size override the field size and registers a user id', async () => {
      @Component({
        imports: [FuiField, FuiDropdown],
        template: `
          <fui-field label="Name" size="large">
            <fui-dropdown id="custom-id" size="small" />
          </fui-field>
        `,
      })
      class HostComponent {}
      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      expect((el.querySelector('label') as HTMLLabelElement).htmlFor).toBe('custom-id');
      expect(trigger(el).id).toBe('custom-id');
      expect(el.querySelector('fui-dropdown')!.classList.contains('fui-dropdown--small')).toBe(
        true,
      );
    });

    it('merges aria-describedby without duplicates and falls back to aria-labelledby', async () => {
      @Component({
        imports: [FuiField, FuiDropdown],
        template: `
          <fui-field label="L" hint="Hint" controlId="override">
            <fui-dropdown id="mine" [aria-describedby]="extra()" />
          </fui-field>
        `,
      })
      class HostComponent {
        readonly extra = signal('extra');
      }
      const fixture = TestBed.createComponent(HostComponent);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const btn = trigger(el);
      const label = el.querySelector('label') as HTMLLabelElement;

      expect(btn.getAttribute('aria-labelledby')).toBe(label.id);
      const ids = btn.getAttribute('aria-describedby')!.split(' ');
      expect(ids.length).toBe(2);
      expect(ids).toContain('extra');

      fixture.componentInstance.extra.set(`${ids[0]} extra`);
      await fixture.whenStable();
      const merged = btn.getAttribute('aria-describedby')!.split(' ');
      expect(merged.length).toBe(2);
      expect(new Set(merged).size).toBe(2);
    });

    it('unregisters a destroyed dropdown id from <fui-field>', async () => {
      @Component({
        imports: [FuiField, FuiDropdown],
        template: `
          <fui-field label="Label">
            @if (show()) {
              <fui-dropdown id="custom" />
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

    it('shows Signal Forms validation errors through <fui-field>', async () => {
      @Component({
        imports: [FuiField, FuiDropdown, FuiOption, FormField],
        template: `
          <fui-field
            label="Fruit"
            [validationState]="f.fruit().touched() && f.fruit().invalid() ? 'error' : 'none'"
            [validationMessage]="f.fruit().touched() ? f.fruit().errors()[0]?.message : undefined"
          >
            <fui-dropdown [formField]="f.fruit">
              <fui-option value="apple">Apple</fui-option>
            </fui-dropdown>
          </fui-field>
        `,
      })
      class HostComponent {
        readonly model = signal({ fruit: '' });
        readonly f = form(this.model, (p) => required(p.fruit, { message: 'Fruit is required' }));
      }
      const fixture = TestBed.createComponent(HostComponent);
      document.body.appendChild(fixture.nativeElement);
      try {
        await fixture.whenStable();
        const el = fixture.nativeElement as HTMLElement;
        const btn = trigger(el);

        expect(el.querySelector('.fui-field__validation-message')).toBeNull();
        btn.dispatchEvent(new Event('blur'));
        await fixture.whenStable();
        expect(el.querySelector('.fui-field__validation-message')?.textContent).toContain(
          'Fruit is required',
        );
        expect(btn.getAttribute('aria-invalid')).toBe('true');

        btn.focus();
        btn.click();
        await fixture.whenStable();
        options()[0].click();
        await fixture.whenStable();
        expect(el.querySelector('.fui-field__validation-message')).toBeNull();
        expect(btn.hasAttribute('aria-invalid')).toBe(false);
      } finally {
        fixture.nativeElement.remove();
      }
    });
  });

  it('reflects standalone invalid', async () => {
    @Component({
      imports: [FuiDropdown],
      template: `<fui-dropdown [invalid]="bad()" required />`,
    })
    class HostComponent {
      readonly bad = signal(true);
    }
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fui-dropdown') as HTMLElement;
    const btn = trigger(fixture.nativeElement);
    expect(btn.getAttribute('aria-invalid')).toBe('true');
    expect(btn.getAttribute('aria-required')).toBe('true');
    expect(host.classList.contains('fui-dropdown--invalid')).toBe(true);

    fixture.componentInstance.bad.set(false);
    await fixture.whenStable();
    expect(btn.hasAttribute('aria-invalid')).toBe(false);
  });

  it('adds fui-listbox--keyboard only during keyboard modality', async () => {
    @Component({
      imports: [FuiDropdown, FuiOption],
      template: `
        <fui-dropdown>
          <fui-option value="a">Alpha</fui-option>
          <fui-option value="b">Beta</fui-option>
        </fui-dropdown>
      `,
    })
    class ModalityHost {}
    const fixture = TestBed.createComponent(ModalityHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    try {
      const btn = trigger(fixture.nativeElement);
      btn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, buttons: 1, detail: 1 }));
      btn.click();
      await fixture.whenStable();
      const list = document.querySelector<HTMLElement>('.fui-listbox')!;
      expect(list.classList.contains('fui-listbox--keyboard')).toBe(false);

      press(btn, 'ArrowDown');
      await fixture.whenStable();
      expect(list.classList.contains('fui-listbox--keyboard')).toBe(true);
    } finally {
      fixture.nativeElement.remove();
    }
  });

  it('does not overwrite the active option on mouseenter', async () => {
    @Component({
      imports: [FuiDropdown, FuiOption],
      template: `
        <fui-dropdown>
          <fui-option value="a">Alpha</fui-option>
          <fui-option value="b">Beta</fui-option>
        </fui-dropdown>
      `,
    })
    class HoverHost {}
    const fixture = TestBed.createComponent(HoverHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    try {
      const btn = trigger(fixture.nativeElement);
      press(btn, 'ArrowDown');
      await fixture.whenStable();
      const opts = options();
      expect(opts[0].classList.contains('fui-option--active')).toBe(true);
      opts[1].dispatchEvent(new MouseEvent('mouseenter'));
      await fixture.whenStable();
      expect(opts[0].classList.contains('fui-option--active')).toBe(true);
      expect(opts[1].classList.contains('fui-option--active')).toBe(false);
    } finally {
      fixture.nativeElement.remove();
    }
  });

  it('renders options added or replaced while the popup is open without NG0950', async () => {
    @Component({
      imports: [FuiDropdown, FuiOption],
      template: `
        <fui-dropdown [(value)]="selected">
          @for (item of items(); track item) {
            <fui-option [value]="item">{{ item }}</fui-option>
          }
        </fui-dropdown>
      `,
    })
    class DynamicOptionsHost {
      readonly items = signal<string[]>([]);
      readonly selected = signal('');
    }
    const fixture = TestBed.createComponent(DynamicOptionsHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    try {
      trigger(fixture.nativeElement).click();
      await fixture.whenStable();
      expect(options()).toHaveLength(0);

      fixture.componentInstance.items.set(['Kiwi', 'Lemon']);
      await fixture.whenStable();
      expect(options().map((o) => o.textContent!.trim())).toEqual(['Kiwi', 'Lemon']);
      options()[1].click();
      await fixture.whenStable();
      expect(fixture.componentInstance.selected()).toBe('Lemon');
    } finally {
      fixture.nativeElement.remove();
    }
  });

  it('uses a 1px popup min-height and scrolls the active option into view on positionChange', async () => {
    const scrolled: HTMLElement[] = [];
    HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) {
      scrolled.push(this);
    };
    try {
      @Component({
        imports: [FuiDropdown, FuiOption],
        template: `
          <fui-dropdown value="b">
            <fui-option value="a">Alpha</fui-option>
            <fui-option value="b">Beta</fui-option>
          </fui-dropdown>
        `,
      })
      class PopupHost {}
      const fixture = TestBed.createComponent(PopupHost);
      document.body.appendChild(fixture.nativeElement);
      await fixture.whenStable();
      try {
        trigger(fixture.nativeElement).click();
        await fixture.whenStable();
        const pane = document.querySelector<HTMLElement>('.cdk-overlay-pane')!;
        expect(pane.style.minHeight).toBe('1px');
        const active = document.querySelector<HTMLElement>('.fui-option--active')!;
        // Once in afterRenderEffect and once on CDK overlay positionChange.
        expect(scrolled.filter((el) => el === active).length).toBeGreaterThanOrEqual(2);
      } finally {
        fixture.nativeElement.remove();
      }
    } finally {
      delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
    }
  });

  it('renders on the server without touching browser globals', async () => {
    @Component({
      selector: 'fui-ssr-root',
      imports: [FuiField, FuiDropdown, FuiOption],
      template: `
        <fui-field label="SSR">
          <fui-dropdown value="b" placeholder="p">
            <fui-option value="a">Alpha</fui-option>
            <fui-option value="b">Beta</fui-option>
          </fui-dropdown>
        </fui-field>
      `,
    })
    class SsrRootComponent {}

    const html = await renderApplication(
      (context) =>
        bootstrapApplication(SsrRootComponent, { providers: [provideServerRendering()] }, context),
      {
        document: '<!doctype html><html><body><fui-ssr-root></fui-ssr-root></body></html>',
      },
    );
    expect(html).toContain('fui-dropdown');
    expect(html).toContain('role="combobox"');
    expect(html).toContain('Beta');
  });
});
