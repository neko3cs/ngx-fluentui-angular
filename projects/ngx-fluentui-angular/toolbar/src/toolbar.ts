import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import {
  FUI_TOOLBAR_CONTEXT,
  type FuiToolbarCheckedValueChangeEvent,
  type FuiToolbarCheckedValues,
  type FuiToolbarContext,
  type FuiToolbarSize,
} from './toolbar-context';

const TOOLBAR_ITEM_SELECTOR =
  'button.fui-toolbar-item:not(:disabled), a.fui-toolbar-item:not([aria-disabled="true"])';

/**
 * Fluent 2 Toolbar following `@fluentui/react-toolbar` v9.
 *
 * Implements `role="toolbar"` with roving tabindex arrow-key navigation,
 * `size`, `vertical` orientation, and `checkedValues` coordination for toggle and radio buttons.
 */
@Component({
  selector: 'fui-toolbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './toolbar.css',
  templateUrl: './toolbar-content.html',
  providers: [
    {
      provide: FUI_TOOLBAR_CONTEXT,
      useFactory: (): FuiToolbarContext => {
        const toolbar = inject(FuiToolbar);
        return {
          size: toolbar.size,
          vertical: toolbar.vertical,
          checkedValues: toolbar.checkedValues,
          isChecked: (name, value) => toolbar.isChecked(name, value),
          handleToggleButton: (name, value, event) =>
            toolbar.handleToggleButton(name, value, event),
          handleRadioButton: (name, value, event) => toolbar.handleRadioButton(name, value, event),
          registerItem: (el) => toolbar.registerItem(el),
          unregisterItem: (el) => toolbar.unregisterItem(el),
          getItemTabIndex: (el) => toolbar.getItemTabIndex(el),
        };
      },
    },
  ],
  host: {
    class: 'fui-toolbar',
    role: 'toolbar',
    '[attr.aria-orientation]': "vertical() ? 'vertical' : 'horizontal'",
    '[class.fui-toolbar--vertical]': 'vertical()',
    '[class.fui-toolbar--small]': "size() === 'small' && !vertical()",
    '[class.fui-toolbar--large]': "size() === 'large' && !vertical()",
    '(keydown)': 'onKeyDown($event)',
    '(focusin)': 'onFocusIn($event)',
  },
})
export class FuiToolbar {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly directionality = inject(Directionality, { optional: true });
  private readonly registeredItems = signal<readonly HTMLElement[]>([]);
  private readonly activeElement = signal<HTMLElement | null>(null);

  /** Toolbar size (`'small' | 'medium' | 'large'`). Defaults to `'medium'`. */
  readonly size = input<FuiToolbarSize>('medium');

  /** Arranges toolbar items vertically. */
  readonly vertical = input(false, { transform: booleanAttribute });

  /** Checked state map keyed by toggle/radio group `name`. Supports `[(checkedValues)]`. */
  readonly checkedValues = model<FuiToolbarCheckedValues>({});

  /** Emits whenever a toggle or radio button updates `checkedValues`. */
  readonly checkedValueChange = output<FuiToolbarCheckedValueChangeEvent>();

  /** @internal */
  isChecked(name: string, value: string): boolean {
    return !!this.checkedValues()[name]?.includes(value);
  }

  /** @internal */
  handleToggleButton(name: string, value: string, event: Event): void {
    const current = this.checkedValues();
    const existing = current[name] ?? [];
    const nextItems = existing.includes(value)
      ? existing.filter((item) => item !== value)
      : [...existing, value];

    this.checkedValues.set({ ...current, [name]: nextItems });
    this.checkedValueChange.emit({ name, checkedItems: nextItems, event });
  }

  /** @internal */
  handleRadioButton(name: string, value: string, event: Event): void {
    const current = this.checkedValues();
    const nextItems = [value];
    this.checkedValues.set({ ...current, [name]: nextItems });
    this.checkedValueChange.emit({ name, checkedItems: nextItems, event });
  }

  /** @internal */
  registerItem(element: HTMLElement): void {
    this.registeredItems.update((list) => (list.includes(element) ? list : [...list, element]));
  }

  /** @internal */
  unregisterItem(element: HTMLElement): void {
    this.registeredItems.update((list) => list.filter((el) => el !== element));
    if (this.activeElement() === element) {
      this.activeElement.set(null);
    }
  }

  /** @internal */
  getItemTabIndex(element: HTMLElement): '0' | '-1' {
    const active = this.activeElement();
    if (active) {
      return active === element ? '0' : '-1';
    }
    const items = this.registeredItems();
    const firstFocusable = items.find((el) => !el.hasAttribute('disabled'));
    return firstFocusable === element ? '0' : '-1';
  }

  /** @internal */
  protected onFocusIn(event: FocusEvent): void {
    const target = event.target as HTMLElement | null;
    if (target && this.registeredItems().includes(target)) {
      this.activeElement.set(target);
    }
  }

  /** @internal */
  protected onKeyDown(event: KeyboardEvent): void {
    const isVertical = this.vertical();
    const isRtl = this.isRtl();
    const prevKey = isVertical ? 'ArrowUp' : isRtl ? 'ArrowRight' : 'ArrowLeft';
    const nextKey = isVertical ? 'ArrowDown' : isRtl ? 'ArrowLeft' : 'ArrowRight';

    const key = event.key;
    if (key !== prevKey && key !== nextKey && key !== 'Home' && key !== 'End') {
      return;
    }

    const items = this.getFocusableItems();
    if (items.length === 0) {
      return;
    }

    const currentIndex = items.indexOf(event.target as HTMLElement);
    if (currentIndex === -1) {
      return;
    }

    let nextIndex = currentIndex;
    if (key === 'Home') {
      nextIndex = 0;
    } else if (key === 'End') {
      nextIndex = items.length - 1;
    } else if (key === nextKey) {
      nextIndex = (currentIndex + 1) % items.length;
    } else if (key === prevKey) {
      nextIndex = (currentIndex - 1 + items.length) % items.length;
    }

    event.preventDefault();
    const target = items[nextIndex];
    if (target) {
      this.activeElement.set(target);
      target.focus();
    }
  }

  private getFocusableItems(): HTMLElement[] {
    return Array.from(this.hostElement.querySelectorAll<HTMLElement>(TOOLBAR_ITEM_SELECTOR)).filter(
      (el) => el.closest('fui-toolbar') === this.hostElement,
    );
  }

  private isRtl(): boolean {
    const dirAttr = this.hostElement.closest?.('[dir]')?.getAttribute('dir');
    if (dirAttr === 'rtl' || dirAttr === 'ltr') {
      return dirAttr === 'rtl';
    }
    return this.directionality?.value === 'rtl';
  }
}
