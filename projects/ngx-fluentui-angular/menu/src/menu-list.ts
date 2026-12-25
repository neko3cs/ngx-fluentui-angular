import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import {
  type FuiCheckedValues,
  FuiMenu,
  FuiMenuTrigger,
  MENU_LIST_OWNER,
  MENU_ITEM_SELECTOR,
} from './menu';

const optionalBoolean = (value: unknown): boolean | undefined =>
  value === undefined ? undefined : booleanAttribute(value);

/** Marks the icon of a menu item. */
@Directive({ selector: '[fuiMenuItemIcon]' })
export class FuiMenuItemIcon {}

/** Marks the content at the end of a menu item, e.g. a keyboard shortcut. */
@Directive({ selector: '[fuiMenuItemSecondaryContent]' })
export class FuiMenuItemSecondaryContent {}

/**
 * List of menu items, following `@fluentui/react-components` v9. Usually the content of
 * `<ng-template fuiMenuPopover>`, but it can also be used on its own.
 *
 * Arrow keys, Home, End and the first letter of an item move the focus.
 */
@Component({
  selector: 'fui-menu-list',
  providers: [{ provide: MENU_LIST_OWNER, useFactory: () => inject(FuiMenu, { optional: true }) }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './menu.css',
  templateUrl: './menu-list.html',
  host: {
    class: 'fui-menu-list',
    role: 'menu',
    '[attr.aria-labelledby]': 'menu?.labelledBy() ?? null',
    '(keydown)': 'onKeyDown($event)',
    '(focusin)': 'onFocusIn($event)',
  },
})
export class FuiMenuList {
  /** @internal */
  readonly menu = inject(FuiMenu, { optional: true });
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly items = signal<readonly HTMLElement[]>([]);
  private readonly current = signal<HTMLElement | null>(null);

  /** Aligns items without an icon with those that have one. Defaults to the one of the menu. */
  readonly hasIcons = input<boolean | undefined, unknown>(undefined, {
    transform: optionalBoolean,
  });

  /** Aligns items without a checkmark. Defaults to the one of the menu. */
  readonly hasCheckmarks = input<boolean | undefined, unknown>(undefined, {
    transform: optionalBoolean,
  });

  /** Values of the checked items (two-way bindable). In a menu, use those of the menu instead. */
  readonly checkedValues = model<FuiCheckedValues>({});

  /** @internal */
  readonly showsIcons = computed(() => this.hasIcons() ?? this.menu?.hasIcons() ?? false);
  /** @internal */
  readonly showsCheckmarks = computed(
    () => this.hasCheckmarks() ?? this.menu?.hasCheckmarks() ?? false,
  );

  /** @internal */
  register(item: HTMLElement): () => void {
    this.items.update((items) => [...items, item]);
    return () => {
      this.items.update((items) => items.filter((other) => other !== item));
      this.current.update((current) => (current === item ? null : current));
    };
  }

  /** A menu manages the focus itself; a list on its own is one tab stop. @internal */
  isTabStop(item: HTMLElement): boolean {
    return this.menu === null && (this.current() ?? this.items()[0]) === item;
  }

  /** @internal */
  checked(name: string): readonly string[] {
    return this.state()()[name] ?? [];
  }

  /** @internal */
  setChecked(name: string, values: readonly string[]): void {
    this.state().update((checked) => ({ ...checked, [name]: values }));
  }

  protected onFocusIn(event: FocusEvent): void {
    this.current.set((event.target as Element).closest<HTMLElement>(MENU_ITEM_SELECTOR));
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const items = Array.from(this.hostElement.querySelectorAll<HTMLElement>(MENU_ITEM_SELECTOR));
    const index = items.indexOf(event.target as HTMLElement);
    if (index === -1) {
      return;
    }
    const targets: Record<string, number> = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    const target = targets[event.key] ?? this.findByFirstLetter(items, index, event.key);
    if (target !== undefined) {
      event.preventDefault();
      items[target].focus();
    }
  }

  private findByFirstLetter(items: HTMLElement[], from: number, key: string): number | undefined {
    if (key.length !== 1 || key === ' ') {
      return undefined;
    }
    for (let step = 1; step <= items.length; step++) {
      const index = (from + step) % items.length;
      const text = items[index].querySelector('.fui-menu-item__text')?.textContent.trim() ?? '';
      if (text.toLowerCase().startsWith(key.toLowerCase())) {
        return index;
      }
    }
    return undefined;
  }

  private state() {
    return this.menu?.checkedValues ?? this.checkedValues;
  }
}

/** Behavior shared by the kinds of menu items. @internal */
@Directive({
  host: {
    '[class.fui-menu-item--disabled]': 'disabled()',
    '[class.fui-menu-item--multiline]': 'subText()',
    '[attr.tabindex]': "list.isTabStop(element) ? '0' : '-1'",
    '[attr.aria-disabled]': "disabled() ? 'true' : null",
    '(click)': 'onClick()',
    '(keydown.enter)': 'onActivationKey($event)',
    '(keydown.space)': 'onActivationKey($event)',
    '(mouseenter)': 'onMouseEnter()',
  },
})
export abstract class FuiMenuItemBase {
  protected readonly list = inject(FuiMenuList);
  protected readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly customIcon = contentChild(FuiMenuItemIcon);
  protected readonly submenuTrigger = inject(FuiMenuTrigger, { optional: true, self: true });

  /** Suppresses clicks. Like in React v9, the item can still be focused. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Description below the text. */
  readonly subText = input<string>('');

  /** Text at the end of the item, e.g. a keyboard shortcut. */
  readonly secondaryContent = input<string>('');

  /**
   * Keeps the menu open when the item is clicked. Defaults to `persistOnItemClick` of the menu, and
   * to `true` for checkbox and radio items.
   */
  readonly persistOnClick = input<boolean | undefined, unknown>(undefined, {
    transform: optionalBoolean,
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(this.list.register(this.element));

    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      // Registered in the capture phase so that template `(click)` listeners are suppressed too.
      const blockWhenDisabled = (event: Event): void => {
        if (this.disabled()) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      };
      for (const type of ['click', 'auxclick']) {
        this.element.addEventListener(type, blockWhenDisabled, true);
        destroyRef.onDestroy(() => this.element.removeEventListener(type, blockWhenDisabled, true));
      }
    }
  }

  /** Whether the menu stays open after a click by default. */
  protected persistsByDefault(): boolean {
    return this.list.menu?.persistOnItemClick() ?? true;
  }

  /** Runs when the item is clicked, before the menu closes. */
  protected activate(): void {}

  protected onClick(): void {
    this.activate();
    if (!this.submenuTrigger && !(this.persistOnClick() ?? this.persistsByDefault())) {
      this.list.menu?.closeAll();
    }
  }

  protected onActivationKey(event: Event): void {
    event.preventDefault();
    if (!(event as KeyboardEvent).repeat) {
      this.element.click();
    }
  }

  protected onMouseEnter(): void {
    this.element.focus({ preventScroll: true });
    this.list.menu?.onItemMouseEnter(this.element);
  }
}

/**
 * Fluent 2 MenuItem following `@fluentui/react-components` v9; handle `(click)` on it. Use
 * `<a fuiMenuItem>` for links, and `fuiMenuTrigger` to open a submenu.
 */
@Component({
  selector: 'fui-menu-item, a[fuiMenuItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './menu-item.html',
  host: { class: 'fui-menu-item', role: 'menuitem', '[attr.href]': 'disabled() ? null : href()' },
})
export class FuiMenuItem extends FuiMenuItemBase {
  readonly href = input<string | null>(null);
  protected readonly checked = signal(false).asReadonly();
}

/** Item that toggles `value` in the checked values of `name`. */
@Component({
  selector: 'fui-menu-item-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './menu-item.html',
  host: { class: 'fui-menu-item', role: 'menuitemcheckbox', '[attr.aria-checked]': 'checked()' },
})
export class FuiMenuItemCheckbox extends FuiMenuItemBase {
  /** Name of the group in `checkedValues`. */
  readonly name = input.required<string>();

  /** Value of the item. */
  readonly value = input.required<string>();

  readonly checked = computed(() => this.list.checked(this.name()).includes(this.value()));

  protected override persistsByDefault(): boolean {
    return true;
  }

  protected override activate(): void {
    const values = this.list.checked(this.name());
    const value = this.value();
    this.list.setChecked(
      this.name(),
      this.checked() ? values.filter((item) => item !== value) : [...values, value],
    );
  }
}

/** Item that replaces the checked values of `name` with `value`. */
@Component({
  selector: 'fui-menu-item-radio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './menu-item.html',
  host: { class: 'fui-menu-item', role: 'menuitemradio', '[attr.aria-checked]': 'checked()' },
})
export class FuiMenuItemRadio extends FuiMenuItemBase {
  /** Name of the group in `checkedValues`. */
  readonly name = input.required<string>();

  /** Value of the item. */
  readonly value = input.required<string>();

  readonly checked = computed(() => this.list.checked(this.name()).includes(this.value()));

  protected override persistsByDefault(): boolean {
    return true;
  }

  protected override activate(): void {
    this.list.setChecked(this.name(), [this.value()]);
  }
}

/** Line between menu items. */
@Component({
  selector: 'fui-menu-divider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './menu-divider.html',
  host: { class: 'fui-menu-divider', role: 'presentation', 'aria-hidden': 'true' },
})
export class FuiMenuDivider {}

/** Group of menu items, named by its {@link FuiMenuGroupHeader}. */
@Component({
  selector: 'fui-menu-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './menu-list.html',
  host: {
    class: 'fui-menu-group',
    role: 'group',
    '[attr.aria-labelledby]': 'header()?.id ?? null',
  },
})
export class FuiMenuGroup {
  protected readonly header = contentChild<FuiMenuGroupHeader>(
    forwardRef(() => FuiMenuGroupHeader),
  );
}

/** Title of {@link FuiMenuGroup}. */
@Component({
  selector: 'fui-menu-group-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './menu-list.html',
  host: { class: 'fui-menu-group-header', '[id]': 'id' },
})
export class FuiMenuGroupHeader {
  /** @internal */
  readonly id = inject(FuiIdGenerator).next('menu-group-header');
}
