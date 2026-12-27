import { Component, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly } from '@angular/forms/signals';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiTag } from '@neko3cs/ngx-fluentui-angular/tags';
import { FuiTagPicker } from './tag-picker';
import { FuiTagPickerButton } from './tag-picker-button';
import { FuiTagPickerControl } from './tag-picker-control';
import { FuiTagPickerGroup } from './tag-picker-group';
import { FuiTagPickerInput } from './tag-picker-input';
import { FuiTagPickerList } from './tag-picker-list';
import { FuiTagPickerOption } from './tag-picker-option';
import { FuiTagPickerOptionGroup } from './tag-picker-option-group';

describe('FuiTagPicker', () => {
  it('filters options, selects via click/Enter, deletes via Backspace, and navigates between tags and input', async () => {
    @Component({
      imports: [
        FuiTag,
        FuiTagPicker,
        FuiTagPickerControl,
        FuiTagPickerGroup,
        FuiTagPickerInput,
        FuiTagPickerList,
        FuiTagPickerOption,
      ],
      template: `
        <fui-tag-picker [(value)]="selected" aria-label="Assignees">
          <fui-tag-picker-control>
            <fui-tag-picker-group>
              @for (item of selected(); track item) {
                <fui-tag [value]="item">{{ item }}</fui-tag>
              }
            </fui-tag-picker-group>
            <input fuiTagPickerInput [(value)]="query" placeholder="Add member" />
          </fui-tag-picker-control>
          <fui-tag-picker-list>
            @for (opt of filtered(); track opt) {
              <fui-tag-picker-option [value]="opt">{{ opt }}</fui-tag-picker-option>
            }
          </fui-tag-picker-list>
        </fui-tag-picker>
      `,
    })
    class HostComponent {
      readonly allOptions = ['Alice', 'Bob', 'Charlie', 'Diana'];
      readonly selected = signal<readonly string[]>(['Alice']);
      readonly query = signal('');
      readonly filtered = computed(() => {
        const q = this.query().trim().toLowerCase();
        const chosen = this.selected();
        return this.allOptions.filter(
          (opt) => !chosen.includes(opt) && opt.toLowerCase().includes(q),
        );
      });
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector('input[fuiTagPickerInput]') as HTMLInputElement;
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-expanded')).toBe('false');

    // Open popover via ArrowDown and navigate + select with Enter
    input.focus();
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(document.querySelectorAll('fui-tag-picker-option').length).toBe(3);

    // Move to second option ('Charlie') and press Enter
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();

    expect(fixture.componentInstance.selected()).toEqual(['Alice', 'Charlie']);
    expect(input.getAttribute('aria-expanded')).toBe('false');

    // ArrowLeft at start of input moves focus to last tag ('Charlie')
    input.setSelectionRange(0, 0);
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    const tagButtons = () =>
      Array.from(root.querySelectorAll<HTMLButtonElement>('button.fui-tag__surface'));
    expect(document.activeElement).toBe(tagButtons()[1]);

    // ArrowRight on last tag moves focus back to input
    tagButtons()[1].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(document.activeElement).toBe(input);

    // Backspace on empty input removes the last tag ('Charlie')
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toEqual(['Alice']);

    // Dismissing the last remaining tag restores focus to the input
    tagButtons()[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toEqual([]);
    expect(document.activeElement).toBe(input);
  });

  it('supports TagPickerButton, TagPickerOptionGroup, and noPopover', async () => {
    @Component({
      imports: [
        FuiTag,
        FuiTagPicker,
        FuiTagPickerButton,
        FuiTagPickerControl,
        FuiTagPickerGroup,
        FuiTagPickerList,
        FuiTagPickerOption,
        FuiTagPickerOptionGroup,
      ],
      template: `
        <fui-tag-picker [(value)]="selected" [noPopover]="noPopover()" aria-label="Categories">
          <fui-tag-picker-control>
            <fui-tag-picker-group>
              @for (item of selected(); track item) {
                <fui-tag [value]="item">{{ item }}</fui-tag>
              }
            </fui-tag-picker-group>
            <button fuiTagPickerButton>Select category</button>
          </fui-tag-picker-control>
          <fui-tag-picker-list>
            <fui-tag-picker-option-group label="Frontend">
              <fui-tag-picker-option value="Angular">Angular</fui-tag-picker-option>
              <fui-tag-picker-option value="CSS">CSS</fui-tag-picker-option>
            </fui-tag-picker-option-group>
          </fui-tag-picker-list>
        </fui-tag-picker>
      `,
    })
    class HostComponent {
      readonly selected = signal<readonly string[]>([]);
      readonly noPopover = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const button = fixture.nativeElement.querySelector(
      'button[fuiTagPickerButton]',
    ) as HTMLButtonElement;
    button.click();
    await fixture.whenStable();

    const group = document.querySelector('fui-tag-picker-option-group') as HTMLElement;
    expect(group).not.toBeNull();
    expect(group.getAttribute('role')).toBe('group');

    const angularOpt = document.querySelector('fui-tag-picker-option') as HTMLElement;
    angularOpt.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toEqual(['Angular']);

    // noPopover suppresses opening
    fixture.componentInstance.noPopover.set(true);
    await fixture.whenStable();
    button.click();
    await fixture.whenStable();
    expect(document.querySelector('fui-tag-picker-list .fui-tag-picker-list')).toBeNull();
  });

  it('syncs with Signal Forms ([formField]) and <fui-field>', async () => {
    @Component({
      imports: [
        FuiField,
        FuiTag,
        FuiTagPicker,
        FuiTagPickerControl,
        FuiTagPickerGroup,
        FuiTagPickerInput,
        FuiTagPickerList,
        FuiTagPickerOption,
        FormField,
      ],
      template: `
        <fui-field label="Labels" required>
          <fui-tag-picker [formField]="f.labels">
            <fui-tag-picker-control>
              <fui-tag-picker-group>
                @for (item of model().labels; track item) {
                  <fui-tag [value]="item">{{ item }}</fui-tag>
                }
              </fui-tag-picker-group>
              <input fuiTagPickerInput />
            </fui-tag-picker-control>
            <fui-tag-picker-list>
              <fui-tag-picker-option value="bug">bug</fui-tag-picker-option>
              <fui-tag-picker-option value="feat">feat</fui-tag-picker-option>
            </fui-tag-picker-list>
          </fui-tag-picker>
        </fui-field>
        <fui-tag-picker [formField]="f.locked" aria-label="Locked">
          <fui-tag-picker-control>
            <input fuiTagPickerInput />
          </fui-tag-picker-control>
        </fui-tag-picker>
        <fui-tag-picker [formField]="f.frozen" aria-label="Frozen">
          <fui-tag-picker-control>
            <input fuiTagPickerInput />
          </fui-tag-picker-control>
        </fui-tag-picker>
      `,
    })
    class HostComponent {
      readonly model = signal<{
        labels: readonly string[];
        locked: readonly string[];
        frozen: readonly string[];
      }>({
        labels: ['bug'],
        locked: ['x'],
        frozen: ['y'],
      });
      readonly f = form(this.model, (p) => {
        disabled(p.locked);
        readonly(p.frozen);
      });
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const inputs = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>(
        'input[fuiTagPickerInput]',
      ),
    );
    const [labelsInput, lockedInput, frozenInput] = inputs;

    expect(labelsInput.getAttribute('aria-required')).toBe('true');
    expect(lockedInput.disabled).toBe(true);
    expect(frozenInput.readOnly).toBe(true);

    // Backspace clears 'bug' in Signal Form model
    labelsInput.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.model().labels).toEqual([]);

    // Readonly blocks Backspace removal
    frozenInput.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.model().frozen).toEqual(['y']);
  });

  it('renders safely on the server (SSR)', async () => {
    @Component({
      selector: 'app-ssr-tag-picker',
      imports: [
        FuiTag,
        FuiTagPicker,
        FuiTagPickerControl,
        FuiTagPickerGroup,
        FuiTagPickerInput,
        FuiTagPickerList,
        FuiTagPickerOption,
      ],
      template: `
        <fui-tag-picker [value]="['Angular']" aria-label="SSR tags">
          <fui-tag-picker-control>
            <fui-tag-picker-group>
              <fui-tag value="Angular">Angular</fui-tag>
            </fui-tag-picker-group>
            <input fuiTagPickerInput placeholder="Add..." />
          </fui-tag-picker-control>
          <fui-tag-picker-list>
            <fui-tag-picker-option value="Fluent">Fluent</fui-tag-picker-option>
          </fui-tag-picker-list>
        </fui-tag-picker>
      `,
    })
    class SsrHost {}

    const html = await renderApplication(
      (context) =>
        bootstrapApplication(SsrHost, { providers: [provideServerRendering()] }, context),
      { document: '<app-ssr-tag-picker></app-ssr-tag-picker>' },
    );

    expect(html).toContain('fui-tag-picker');
    expect(html).toContain('fui-tag-picker-control');
    expect(html).toContain('Angular');
  });
});
