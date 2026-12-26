import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CodeBlock } from '../../shared/code-block';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlock],
  selector: 'app-accessibility-page',
  templateUrl: './accessibility.page.html',
})
export class AccessibilityPage {
  protected readonly disabledFocusableSnippet = `<button
  fuiButton
  [disabledFocusable]="true"
  fuiTooltip="Save requires at least one change"
  type="button"
>
  Save
</button>`;

  protected readonly keyboardRows = [
    {
      family: 'Buttons & Links',
      keys: 'Enter / Space activation; disabledFocusable keeps buttons in tab order with aria-disabled="true" while blocking activation.',
    },
    {
      family: 'Dropdown, Combobox & Listbox',
      keys: 'ArrowUp / ArrowDown, Home / End, Enter / Space selection, Escape to close, typeahead search in Dropdown.',
    },
    {
      family: 'Menu',
      keys: 'ArrowUp / ArrowDown item traversal, ArrowRight / ArrowLeft submenu open/close, Enter / Space, Escape.',
    },
    {
      family: 'Dialog & Drawer',
      keys: 'Focus trapping for modal overlays, Escape dismissal (when not alert), focus restoration to the trigger on close.',
    },
    {
      family: 'Tabs & RadioGroup',
      keys: 'Roving focus with arrow keys (ArrowLeft / ArrowRight or ArrowUp / ArrowDown depending on orientation).',
    },
    {
      family: 'Slider & SpinButton',
      keys: 'Arrow keys, PageUp / PageDown, Home / End for step and boundary adjustments.',
    },
  ];
}
