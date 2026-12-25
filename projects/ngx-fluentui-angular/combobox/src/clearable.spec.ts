import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly } from '@angular/forms/signals';
import { FuiDropdown, FuiOption } from '@neko3cs/ngx-fluentui-angular/dropdown';
import { press, renderOnServer } from '../../testing/test-utils';
import { FuiCombobox } from './combobox';

@Component({
  selector: 'fui-ssr-root',
  imports: [FormField, FuiCombobox, FuiDropdown, FuiOption],
  template: `
    <fui-dropdown aria-label="Dropdown" [formField]="f.dropdown" [clearable]="clearable()">
      <fui-option value="a">Apple</fui-option>
    </fui-dropdown>
    <fui-dropdown aria-label="Dropdown many" [formField]="f.dropdowns" multiselect clearable>
      <fui-option value="a">Apple</fui-option>
    </fui-dropdown>
    <fui-combobox aria-label="Combobox" [formField]="f.combobox" [clearable]="clearable()">
      <fui-option value="a">Apple</fui-option>
    </fui-combobox>
    <fui-combobox aria-label="Combobox many" [formField]="f.comboboxes" multiselect clearable>
      <fui-option value="a">Apple</fui-option>
    </fui-combobox>
    <fui-combobox aria-label="Freeform" [formField]="f.freeform" freeform clearable />
  `,
})
class ClearableHost {
  readonly clearable = signal(true);
  readonly isDisabled = signal(false);
  readonly isReadonly = signal(false);
  readonly model = signal({
    dropdown: 'a',
    dropdowns: ['a'] as readonly string[],
    combobox: 'a',
    comboboxes: ['a'] as readonly string[],
    freeform: 'typed',
  });
  readonly f = form(this.model, (path) => {
    disabled(path, () => this.isDisabled());
    readonly(path, () => this.isReadonly());
  });
}

const CLEAR = '.fui-dropdown__clear, .fui-combobox__clear';

describe('clearable', () => {
  async function setup() {
    const fixture = TestBed.createComponent(ClearableHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const control = (label: string) => {
      const trigger = el.querySelector<HTMLElement>(`[aria-label="${label}"]`)!;
      const host = trigger.closest<HTMLElement>('.fui-dropdown')!;
      return { trigger, host, clear: () => host.querySelector<HTMLElement>(CLEAR) };
    };
    return { fixture, host: fixture.componentInstance, el, control };
  }

  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
  });

  it('clears the value to an empty string, or an empty array with multiselect', async () => {
    const { fixture, host, el, control } = await setup();
    const labels = ['Dropdown', 'Dropdown many', 'Combobox', 'Combobox many', 'Freeform'];
    labels.forEach((label) => control(label).clear()!.click());
    await fixture.whenStable();
    expect(host.model()).toEqual({
      dropdown: '',
      dropdowns: [],
      combobox: '',
      comboboxes: [],
      freeform: '',
    });
    expect(el.querySelector(CLEAR)).toBeNull();
    expect((control('Freeform').trigger as HTMLInputElement).value).toBe('');
  });

  it('replaces the expand icon only while there is a value that can be cleared', async () => {
    const { fixture, host, control } = await setup();
    const { host: dropdown, clear } = control('Dropdown');
    const chevron = () => dropdown.querySelector('.fui-dropdown__chevron');
    expect(chevron()).toBeNull();

    for (const state of [host.isDisabled, host.isReadonly]) {
      state.set(true);
      await fixture.whenStable();
      expect(clear()).toBeNull();
      expect(control('Combobox').clear()).toBeNull();
      state.set(false);
      await fixture.whenStable();
      expect(clear()).not.toBeNull();
    }

    host.clearable.set(false);
    await fixture.whenStable();
    expect(clear()).toBeNull();
    expect(control('Combobox').clear()).toBeNull();
    expect(chevron()).not.toBeNull();
  });

  it('moves the focus of a Dropdown to its trigger without marking it as touched', async () => {
    const { fixture, host, control } = await setup();
    const { trigger, clear } = control('Dropdown');
    trigger.focus();
    press(trigger, 'ArrowDown');
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    const button = clear() as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Clear selection');
    button.focus();
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    button.click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(trigger);
    expect(host.f.dropdown().touched()).toBe(false);

    trigger.blur();
    expect(host.f.dropdown().touched()).toBe(true);
  });

  it('marks a Dropdown as touched when the focus leaves from the clear button', async () => {
    const { host, control } = await setup();
    const button = control('Dropdown').clear()!;
    button.focus();
    button.blur();
    expect(host.f.dropdown().touched()).toBe(true);
  });

  it('keeps the focus when the clear icon of a Combobox is pressed', async () => {
    const { control } = await setup();
    const icon = control('Combobox').clear()!;
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    icon.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('renders on the server', async () => {
    const html = await renderOnServer(ClearableHost);
    expect(html).toContain('aria-label="Clear selection"');
    expect(html).toContain('fui-combobox__clear');
  });
});
