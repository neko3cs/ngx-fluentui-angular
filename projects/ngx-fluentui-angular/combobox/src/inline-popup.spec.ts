import { OVERLAY_DEFAULT_CONFIG } from '@angular/cdk/overlay';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FuiDropdown, FuiOption } from '@neko3cs/ngx-fluentui-angular/dropdown';
import { FuiCombobox } from './combobox';

describe('inlinePopup', () => {
  @Component({
    imports: [FuiCombobox, FuiDropdown, FuiOption],
    template: `
      <fui-dropdown [inlinePopup]="inline()" [(value)]="dropdown">
        <fui-option value="a">Apple</fui-option>
      </fui-dropdown>
      <fui-combobox [inlinePopup]="inline()" [(value)]="combobox">
        <fui-option value="a">Apple</fui-option>
      </fui-combobox>
    `,
  })
  class InlineHost {
    readonly inline = signal(true);
    readonly dropdown = signal('');
    readonly combobox = signal('');
  }

  // jsdom has no Popover API.
  beforeEach(() => {
    HTMLElement.prototype.showPopover = () => {};
  });
  afterEach(() => {
    delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
  });

  async function open(selector: string, inline: boolean) {
    const fixture = TestBed.createComponent(InlineHost);
    fixture.componentInstance.inline.set(inline);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const control = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(selector)!;
    const trigger = control.querySelector<HTMLElement>('[role="combobox"]')!;
    trigger.focus();
    trigger.click();
    await fixture.whenStable();
    return { fixture, control, trigger };
  }

  for (const selector of ['fui-dropdown', 'fui-combobox'] as const) {
    it(`renders the popup of ${selector} after its trigger`, async () => {
      const { fixture, control, trigger } = await open(selector, true);
      const listbox = control.querySelector<HTMLElement>('[role="listbox"]')!;
      expect(listbox.id).toBe(trigger.getAttribute('aria-controls'));
      // Browsers would otherwise move the focus to a scrollable list on Tab.
      expect(listbox.getAttribute('tabindex')).toBe('-1');
      expect(
        trigger.compareDocumentPosition(listbox) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();

      control.querySelector<HTMLElement>('fui-option')!.click();
      await fixture.whenStable();
      const { dropdown, combobox } = fixture.componentInstance;
      expect(selector === 'fui-dropdown' ? dropdown() : combobox()).toBe('a');
      expect(control.querySelector('[role="listbox"]')).toBeNull();
      expect(document.activeElement).toBe(trigger);
    });

    it(`renders the popup of ${selector} in the overlay container by default`, async () => {
      const { control } = await open(selector, false);
      expect(control.querySelector('[role="listbox"]')).toBeNull();
      expect(document.querySelector('.cdk-overlay-container [role="listbox"]')).not.toBeNull();
      expect(document.querySelector('.cdk-overlay-popover')).not.toBeNull();
    });
  }

  it('respects an app that turned popovers off', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: OVERLAY_DEFAULT_CONFIG, useValue: { usePopover: false } }],
    });
    await open('fui-dropdown', false);
    expect(document.querySelector('.cdk-overlay-container [role="listbox"]')).not.toBeNull();
    expect(document.querySelector('.cdk-overlay-popover')).toBeNull();
  });
});
