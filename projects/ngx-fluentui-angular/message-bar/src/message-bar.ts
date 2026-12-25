import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  contentChild,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  FUI_INTENT_ICON_PATHS,
  FuiAnnouncer,
  FuiIdGenerator,
  type FuiIntent,
  type FuiPoliteness,
} from '@neko3cs/ngx-fluentui-angular/core';

/** Meaning of {@link FuiMessageBar}, matching `@fluentui/react-components` v9. */
export type FuiMessageBarIntent = FuiIntent;

/** Layout of {@link FuiMessageBar}. `'auto'` switches to `'multiline'` when the content overflows. */
export type FuiMessageBarLayout = 'auto' | 'singleline' | 'multiline';

/** Urgency of the screen reader announcement of {@link FuiMessageBar}. */
export type FuiMessageBarPoliteness = FuiPoliteness;

/** Corner shape for {@link FuiMessageBar}. Use `'square'` for page level messages. */
export type FuiMessageBarShape = 'rounded' | 'square';

/** Which message bars of {@link FuiMessageBarGroup} are animated. */
export type FuiMessageBarGroupAnimate = 'exit-only' | 'both';

/** Marks an icon that replaces the default intent icon of {@link FuiMessageBar}. */
@Directive({ selector: '[fuiMessageBarIcon]' })
export class FuiMessageBarIcon {}

/** Marks the action at the end of {@link FuiMessageBarActions}, usually a dismiss button. */
@Directive({ selector: '[fuiMessageBarContainerAction]' })
export class FuiMessageBarContainerAction {}

/** Title of {@link FuiMessageBar}, placed in `<fui-message-bar-body>`. Names the message bar. */
@Component({
  selector: 'fui-message-bar-title',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './message-bar-content.html',
  host: { class: 'fui-message-bar-title', '[id]': 'id' },
})
export class FuiMessageBarTitle {
  /** @internal */
  readonly id = inject(FuiIdGenerator).next('message-bar-title');
}

/** Text content of {@link FuiMessageBar}. */
@Component({
  selector: 'fui-message-bar-body',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './message-bar-content.html',
  host: { class: 'fui-message-bar-body' },
})
export class FuiMessageBarBody {}

/** Actions of {@link FuiMessageBar}: small buttons and an optional container action. */
@Component({
  selector: 'fui-message-bar-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './message-bar-actions.html',
  host: { class: 'fui-message-bar-actions' },
})
export class FuiMessageBarActions {}

/**
 * Container for several message bars, following `@fluentui/react-components` v9. Message bars fade
 * out when they are removed (e.g. from an `@for`), and fade in with `animate="both"`.
 */
@Component({
  selector: 'fui-message-bar-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './message-bar-content.html',
  host: { class: 'fui-message-bar-group' },
})
export class FuiMessageBarGroup {
  /** Which message bars are animated. Defaults to `'exit-only'`. */
  readonly animate = input<FuiMessageBarGroupAnimate>('exit-only');
}

/**
 * Fluent 2 MessageBar following `@fluentui/react-components` v9: an inline message about the state
 * of the page or a surface. Its text is announced to screen readers when it appears.
 *
 * The message bar has no visibility state. To dismiss it, remove it with `@if` / `@for`.
 */
@Component({
  selector: 'fui-message-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './message-bar.css',
  templateUrl: './message-bar.html',
  host: {
    role: 'group',
    '[class]': "'fui-message-bar fui-message-bar--' + intent()",
    '[class.fui-message-bar--multiline]': "resolvedLayout() === 'multiline'",
    '[class.fui-message-bar--square]': "shape() === 'square'",
    '[attr.aria-labelledby]': 'title()?.id ?? null',
    '[animate.enter]': "group?.animate() === 'both' ? 'fui-message-bar--enter' : ''",
    '[animate.leave]': "group ? 'fui-message-bar--leave' : ''",
  },
})
export class FuiMessageBar {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly group = inject(FuiMessageBarGroup, { optional: true });
  protected readonly title = contentChild(FuiMessageBarTitle, { descendants: true });
  protected readonly customIcon = contentChild(FuiMessageBarIcon);

  /** Whether the content does not fit in one line (only tracked for the `'auto'` layout). */
  private readonly isOverflowing = signal(false);
  /** Width that the content needs to fit in one line. */
  private singleLineWidth = Infinity;

  /** Meaning of the message. Defaults to `'info'`. */
  readonly intent = input<FuiMessageBarIntent>('info');

  /** Layout. Defaults to `'auto'`. */
  readonly layout = input<FuiMessageBarLayout>('auto');

  /** Corner shape. Defaults to `'rounded'`. */
  readonly shape = input<FuiMessageBarShape>('rounded');

  /** Urgency of the announcement. Defaults to `'polite'` for `'info'`, else `'assertive'`. */
  readonly politeness = input<FuiMessageBarPoliteness | undefined>(undefined);

  protected readonly iconPath = computed(() => FUI_INTENT_ICON_PATHS[this.intent()]);
  protected readonly resolvedLayout = computed(() => {
    const layout = this.layout();
    return layout === 'auto' ? (this.isOverflowing() ? 'multiline' : 'singleline') : layout;
  });
  private readonly resolvedPoliteness = computed<FuiPoliteness>(
    () => this.politeness() ?? (this.intent() === 'info' ? 'polite' : 'assertive'),
  );

  constructor() {
    const announcer = inject(FuiAnnouncer);
    const destroyRef = inject(DestroyRef);

    afterRenderEffect({
      read: () => announcer.announce(this.readText(), this.resolvedPoliteness()),
    });

    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(() => this.updateOverflow());
      observer.observe(this.hostElement, { box: 'border-box' });
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private readText(): string {
    return Array.from(
      this.hostElement.querySelectorAll('.fui-message-bar-body, .fui-message-bar-actions'),
      (element) => element.textContent.trim(),
    )
      .filter(Boolean)
      .join(', ');
  }

  private updateOverflow(): void {
    if (this.layout() !== 'auto') {
      return;
    }
    const width = this.hostElement.offsetWidth;
    if (this.isOverflowing()) {
      if (width >= this.singleLineWidth) {
        this.isOverflowing.set(false);
      }
    } else if (this.hostElement.scrollWidth > width) {
      this.singleLineWidth = this.hostElement.scrollWidth;
      this.isOverflowing.set(true);
    }
  }
}
