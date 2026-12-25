import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, minLength } from '@angular/forms/signals';
import { FluentProvider, webDarkTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { press } from '../../testing/test-utils';
import { FuiDropdown } from './dropdown';
import { FuiOption } from './option';
import { FuiOptionGroup } from './option-group';

const overlay = (selector: string) =>
  Array.from(document.querySelectorAll<HTMLElement>(`.cdk-overlay-container ${selector}`));

describe('FuiDropdown multiselect, groups and overlay theme', () => {
  @Component({
    imports: [FluentProvider, FormField, FuiDropdown, FuiOption, FuiOptionGroup],
    template: `
      <fui-fluent-provider [theme]="theme" dir="rtl">
        <fui-dropdown multiselect placeholder="Pets" [formField]="f.pets">
          <fui-option-group label="Land">
            <fui-option value="cat">Cat</fui-option>
            <fui-option value="dog" disabled>Dog</fui-option>
          </fui-option-group>
          <fui-option-group label="Sea"
            ><fui-option value="fish">Fish</fui-option></fui-option-group
          >
        </fui-dropdown>
      </fui-fluent-provider>
    `,
  })
  class HostComponent {
    readonly theme = webDarkTheme;
    readonly model = signal<{ pets: string[] }>({ pets: [] });
    readonly f = form(this.model, (p) => minLength(p.pets, 1));
  }

  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el, host: fixture.componentInstance, trigger: el.querySelector('button')! };
  }

  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
  });

  it('toggles options without closing and syncs the array with [formField]', async () => {
    const { fixture, el, host, trigger } = await setup();
    expect(trigger.textContent).toContain('Pets');
    trigger.click();
    await fixture.whenStable();

    // Like React v9, the popup is a menu of checkable items.
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(overlay('[role="menu"]').length).toBe(1);
    const [cat, dog, fish] = overlay('[role="menuitemcheckbox"]');
    expect(cat.getAttribute('aria-checked')).toBe('false');
    expect(cat.hasAttribute('aria-selected')).toBe(false);

    fish.click();
    dog.click();
    cat.click();
    await fixture.whenStable();
    expect(host.model().pets).toEqual(['fish', 'cat']);
    expect(trigger.textContent).toContain('Fish, Cat');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(cat.getAttribute('aria-checked')).toBe('true');
    expect(
      [...el.querySelectorAll<HTMLInputElement>('input[type=hidden]')].map((i) => i.value),
    ).toEqual(['fish', 'cat']);

    press(trigger, 'Enter');
    await fixture.whenStable();
    expect(host.model().pets).toEqual(['fish']);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    host.model.set({ pets: ['cat'] });
    await fixture.whenStable();
    expect(trigger.textContent).toContain('Cat');

    const escape = press(trigger, 'Escape');
    await fixture.whenStable();
    expect(escape.defaultPrevented).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('labels option groups and navigates across them', async () => {
    const { fixture, trigger } = await setup();
    trigger.click();
    await fixture.whenStable();

    const groups = overlay('[role="group"]');
    expect(
      groups.map((g) => document.getElementById(g.getAttribute('aria-labelledby')!)?.textContent),
    ).toEqual(['Land', 'Sea']);

    const [cat, , fish] = overlay('[role="menuitemcheckbox"]');
    expect(trigger.getAttribute('aria-activedescendant')).toBe(cat.id);
    press(trigger, 'ArrowDown');
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-activedescendant')).toBe(fish.id);
    press(trigger, 'PageUp');
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-activedescendant')).toBe(cat.id);
  });

  it('propagates the subtree theme and dir to the popup', async () => {
    const { fixture, el, trigger } = await setup();
    trigger.click();
    await fixture.whenStable();

    const pane = overlay('.fui-listbox')[0].closest('.cdk-overlay-pane')!;
    const scope = el.querySelector('fui-fluent-provider')!.getAttribute('data-fui-theme-scope');
    expect(scope).toBeTruthy();
    expect(pane.getAttribute('data-fui-theme-scope')).toBe(scope);
    expect(pane.getAttribute('dir')).toBe('rtl');
  });
});
