import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  input,
  signal,
} from '@angular/core';
import { FuiButton, type FuiButtonAppearance } from '@neko3cs/ngx-fluentui-angular/button';

/** Size variant for {@link FuiBreadcrumb}, matching `@fluentui/react-components` v9. */
export type FuiBreadcrumbSize = 'small' | 'medium' | 'large';

/** Whether every button is a tab stop, or arrow keys move between them. */
export type FuiBreadcrumbFocusMode = 'tab' | 'arrow';

/**
 * Fluent 2 Breadcrumb following `@fluentui/react-components` v9: a navigation landmark with a list
 * of `<li fuiBreadcrumbItem>` and `<li fuiBreadcrumbDivider>` elements.
 */
@Component({
  selector: 'fui-breadcrumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './breadcrumb.css',
  templateUrl: './breadcrumb.html',
  host: { class: 'fui-breadcrumb', '[attr.aria-label]': 'null' },
})
export class FuiBreadcrumb {
  private readonly directionality = inject(Directionality);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly buttons = signal<readonly FuiBreadcrumbButton[]>([]);
  private readonly current = signal<FuiBreadcrumbButton | null>(null);

  /** Size. Defaults to `'medium'`. */
  readonly size = input<FuiBreadcrumbSize>('medium');

  /** Keyboard navigation between the buttons. Defaults to `'tab'`. */
  readonly focusMode = input<FuiBreadcrumbFocusMode>('tab');

  /** Accessible name of the landmark. Defaults to `'breadcrumb'`. */
  readonly ariaLabel = input('breadcrumb', { alias: 'aria-label' });

  /** @internal */
  register(button: FuiBreadcrumbButton): () => void {
    this.buttons.update((buttons) => [...buttons, button]);
    return () => {
      this.buttons.update((buttons) => buttons.filter((item) => item !== button));
      this.current.update((current) => (current === button ? null : current));
    };
  }

  /** @internal */
  tabIndexOf(button: FuiBreadcrumbButton): '0' | '-1' | null {
    if (this.focusMode() === 'tab') {
      return null;
    }
    if (!button.isKeyboardFocusable()) {
      return '-1';
    }
    const active = this.current();
    const target =
      active && active.isKeyboardFocusable()
        ? active
        : (this.buttons().find((item) => item.isKeyboardFocusable()) ?? null);
    return target === button ? '0' : '-1';
  }

  protected onFocusIn(event: FocusEvent): void {
    const button = this.buttons().find(
      (item) => item.isKeyboardFocusable() && item.element.contains(event.target as Node),
    );
    if (button) {
      this.current.set(button);
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.focusMode() === 'tab' || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const focusableElements = new Set(
      this.buttons()
        .filter((button) => button.isKeyboardFocusable())
        .map((button) => button.element),
    );
    const buttons = Array.from(
      this.hostElement.querySelectorAll<HTMLElement>('.fui-breadcrumb-button'),
    ).filter((element) => focusableElements.has(element) && !element.hasAttribute('disabled'));
    const index = buttons.indexOf(event.target as HTMLElement);
    const isRtl = this.directionality.valueSignal() === 'rtl';
    const targets: Record<string, number> = {
      ArrowRight: index + (isRtl ? -1 : 1),
      ArrowLeft: index + (isRtl ? 1 : -1),
      Home: 0,
      End: buttons.length - 1,
    };
    const target = targets[event.key];
    if (index !== -1 && target !== undefined) {
      event.preventDefault();
      buttons[(target + buttons.length) % buttons.length].focus();
    }
  }
}

/** Item of {@link FuiBreadcrumb}, containing a `fuiBreadcrumbButton` or text. */
@Component({
  selector: 'li[fuiBreadcrumbItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './breadcrumb-item.html',
  host: { class: 'fui-breadcrumb-item' },
})
export class FuiBreadcrumbItem {}

/** Separator between the items of {@link FuiBreadcrumb}. Content replaces the chevron. */
@Component({
  selector: 'li[fuiBreadcrumbDivider]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './breadcrumb-divider.html',
  host: { class: 'fui-breadcrumb-divider', 'aria-hidden': 'true' },
})
export class FuiBreadcrumbDivider {}

/**
 * Link or button in {@link FuiBreadcrumbItem}. Use `<a>` with `href` / `routerLink` for navigation,
 * and set `current` on the current page.
 */
@Component({
  selector: 'a[fuiBreadcrumbButton], button[fuiBreadcrumbButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: '../../button/src/button.css',
  templateUrl: './breadcrumb-button.html',
  host: {
    '[class]': "'fui-breadcrumb-button fui-breadcrumb-button--' + breadcrumb.size()",
    '[class.fui-breadcrumb-button--current]': 'current()',
    '[attr.aria-current]': "current() ? 'page' : null",
  },
})
export class FuiBreadcrumbButton extends FuiButton {
  protected readonly breadcrumb = inject(FuiBreadcrumb);

  /** Visual appearance. Defaults to `'subtle'`. */
  override readonly appearance = input<FuiButtonAppearance>('subtle');

  /** Marks the current page: sets `aria-current="page"` and suppresses interaction. */
  readonly current = input(false, { transform: booleanAttribute });

  /** @internal */
  get element(): HTMLElement {
    return this.hostElement;
  }

  constructor() {
    super();
    inject(DestroyRef).onDestroy(this.breadcrumb.register(this));
  }

  /** @internal */
  isKeyboardFocusable(): boolean {
    return !(this.disabled() && !this.disabledFocusable());
  }

  protected override isInert(): boolean {
    return this.current();
  }

  protected override groupTabIndex(): '0' | '-1' | null {
    return this.breadcrumb.tabIndexOf(this);
  }
}
