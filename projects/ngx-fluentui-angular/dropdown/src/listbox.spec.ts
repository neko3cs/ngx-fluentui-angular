import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly, required } from '@angular/forms/signals';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { press, renderOnServer } from '../../testing/test-utils';
import { FuiListbox } from './listbox';
import { FuiOption } from './option';
import { FuiOptionGroup } from './option-group';

describe('FuiListbox', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiListbox, FuiOption, FuiOptionGroup],
    template: `
      <fui-listbox
        id="pets"
        aria-label="Pets"
        name="pet"
        [multiselect]="multiselect()"
        [disableAutoFocus]="disableAutoFocus()"
        [(value)]="value"
        (touch)="touches.set(touches() + 1)"
      >
        <fui-option-group label="Land">
          <fui-option value="cat">Cat</fui-option>
          <fui-option value="dog">Dog</fui-option>
        </fui-option-group>
        <fui-option value="ferret" disabled>Ferret</fui-option>
        @if (showFish()) {
          <fui-option value="fish">Fish</fui-option>
        }
      </fui-listbox>
    `,
  })
  class HostComponent {
    readonly value = signal<string | readonly string[]>('');
    readonly multiselect = signal(false);
    readonly disableAutoFocus = signal(false);
    readonly showFish = signal(true);
    readonly touches = signal(0);
  }

  async function setup(init: (host: HostComponent) => void = () => {}) {
    const fixture = TestBed.createComponent(HostComponent);
    init(fixture.componentInstance);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const root = el.querySelector<HTMLElement>('.fui-listbox')!;
    const key = async (name: string, options?: KeyboardEventInit) => {
      const event = press(root, name, options);
      await fixture.whenStable();
      return event;
    };
    const active = () => {
      const id = root.getAttribute('aria-activedescendant');
      return id && el.querySelector(`#${id}`)!.textContent!.trim();
    };
    return { fixture, host: fixture.componentInstance, el, root, key, active };
  }

  it('renders a focusable listbox with the forwarded id and label', async () => {
    const { el, root, active } = await setup();
    expect(root.getAttribute('role')).toBe('listbox');
    expect(root.tabIndex).toBe(0);
    expect(root.id).toBe('pets');
    expect(root.getAttribute('aria-label')).toBe('Pets');
    expect(el.querySelector('fui-listbox')!.hasAttribute('id')).toBe(false);
    expect(el.querySelectorAll('[role="option"]')).toHaveLength(4);
    expect(active()).toBe('Cat');
  });

  it('starts at the selected option, or without an active one', async () => {
    expect((await setup((host) => host.value.set('fish'))).active()).toBe('Fish');

    const { active, key } = await setup((host) => host.disableAutoFocus.set(true));
    expect(active()).toBeNull();
    await key('ArrowUp');
    expect(active()).toBe('Cat');
  });

  it('scrolls the list, but not the page, to the active option', async () => {
    const scrollIntoView = vi.fn();
    HTMLElement.prototype.scrollIntoView = scrollIntoView;
    const rect = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        return this.matches('fui-option')
          ? new DOMRect(0, 500, 10, 30)
          : new DOMRect(0, 0, 10, 100);
      });
    try {
      const { fixture, el, root } = await setup((host) => host.value.set('fish'));
      expect(root.scrollTop).toBe(432);

      document.body.appendChild(el);
      root.scrollTop = 0;
      document.body.dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true, buttons: 1, detail: 1 }),
      );
      root.focus();
      expect(root.scrollTop).toBe(0);
      root.blur();
      press(document.body, 'Tab');
      root.focus();
      await fixture.whenStable();
      expect(root.scrollTop).toBe(432);
      expect(scrollIntoView).not.toHaveBeenCalled();
    } finally {
      rect.mockRestore();
      delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
    }
  });

  it('moves the active option with the keyboard, including disabled options', async () => {
    const { active, key } = await setup();
    expect((await key('ArrowDown')).defaultPrevented).toBe(true);
    expect(active()).toBe('Dog');
    await key('ArrowDown');
    expect(active()).toBe('Ferret');
    await key('End');
    expect(active()).toBe('Fish');
    await key('ArrowDown');
    expect(active()).toBe('Fish');
    await key('PageUp');
    expect(active()).toBe('Cat');
    await key('ArrowUp');
    expect(active()).toBe('Cat');
    await key('PageDown');
    expect(active()).toBe('Fish');
    await key('Home');
    expect(active()).toBe('Cat');
    expect((await key('Tab')).defaultPrevented).toBe(false);
  });

  it('selects with Enter, Space, Alt+ArrowUp and click, except for disabled options', async () => {
    const { fixture, host, el, key, active } = await setup();
    await key('Enter');
    expect(host.value()).toBe('cat');
    await key('ArrowDown');
    expect((await key(' ')).defaultPrevented).toBe(true);
    expect(host.value()).toBe('dog');
    expect(el.querySelector('[aria-selected="true"]')!.textContent!.trim()).toBe('Dog');
    expect(el.querySelector<HTMLInputElement>('input[name="pet"]')!.value).toBe('dog');

    await key('ArrowDown');
    await key('Enter');
    el.querySelectorAll<HTMLElement>('fui-option')[2].click();
    expect(host.value()).toBe('dog');

    await key('End');
    await key('ArrowUp', { altKey: true });
    expect(host.value()).toBe('fish');

    el.querySelectorAll<HTMLElement>('fui-option')[0].click();
    await fixture.whenStable();
    expect(host.value()).toBe('cat');
    expect(active()).toBe('Cat');
  });

  it('toggles options with multiselect', async () => {
    const { host, el, root, key } = await setup((h) => {
      h.multiselect.set(true);
      h.value.set(['dog']);
    });
    expect(root.getAttribute('role')).toBe('menu');
    expect(el.querySelectorAll('[role="menuitemcheckbox"]')).toHaveLength(4);
    await key('Enter');
    expect(host.value()).toEqual(['dog', 'cat']);
    await key('ArrowDown');
    await key(' ');
    expect(host.value()).toEqual(['cat']);
  });

  it('does not change the active option on hover, and drops it when it is removed', async () => {
    const { fixture, host, el, root, key, active } = await setup();
    el.querySelectorAll('fui-option')[1].dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();
    expect(active()).toBe('Cat');
    await key('End');
    host.showFish.set(false);
    await fixture.whenStable();
    expect(root.hasAttribute('aria-activedescendant')).toBe(false);
  });

  it('emits touch on blur', async () => {
    const { host, root } = await setup();
    root.dispatchEvent(new FocusEvent('blur'));
    expect(host.touches()).toBe(1);
  });

  it('binds to Signal Forms and fui-field', async () => {
    @Component({
      imports: [FormField, FuiField, FuiListbox, FuiOption],
      template: `
        <fui-field label="Pet">
          <fui-listbox [formField]="f.pet">
            <fui-option value="cat">Cat</fui-option>
            <fui-option value="dog">Dog</fui-option>
          </fui-listbox>
        </fui-field>
      `,
    })
    class FormHost {
      readonly model = signal({ pet: 'dog' });
      readonly isDisabled = signal(false);
      readonly isReadonly = signal(false);
      readonly f = form(this.model, (path) => {
        required(path.pet);
        disabled(path.pet, () => this.isDisabled());
        readonly(path.pet, () => this.isReadonly());
      });
    }
    const fixture = TestBed.createComponent(FormHost);
    const host = fixture.componentInstance;
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const root = el.querySelector<HTMLElement>('.fui-listbox')!;
    expect(root.getAttribute('aria-labelledby')).toBe(el.querySelector('label')!.id);
    expect(root.getAttribute('aria-required')).toBe('true');

    const cat = el.querySelector<HTMLElement>('fui-option')!;
    cat.click();
    expect(host.model().pet).toBe('cat');
    root.dispatchEvent(new FocusEvent('blur'));
    expect(host.f.pet().touched()).toBe(true);

    host.model.set({ pet: '' });
    await fixture.whenStable();
    expect(root.getAttribute('aria-invalid')).toBe('true');

    host.isReadonly.set(true);
    await fixture.whenStable();
    expect(root.getAttribute('aria-readonly')).toBe('true');
    cat.click();
    expect(host.model().pet).toBe('');

    host.isReadonly.set(false);
    host.isDisabled.set(true);
    await fixture.whenStable();
    expect(root.getAttribute('aria-disabled')).toBe('true');
    expect(root.hasAttribute('tabindex')).toBe(false);
    cat.click();
    press(root, 'Enter');
    expect(host.model().pet).toBe('');
  });

  it('renders on the server', async () => {
    const html = await renderOnServer(HostComponent);
    expect(html).toContain('role="listbox"');
    expect(html).toContain('Ferret');
  });
});
