import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { createKeptMotion } from '@neko3cs/ngx-fluentui-angular/core';
import {
  FUI_MODAL_SURFACE_OWNER,
  type FuiDialogOpenChange,
  type FuiDialogTriggerAction,
  FuiModalBase,
  type FuiModalType,
} from '@neko3cs/ngx-fluentui-angular/dialog';
import { DRAWER_TITLE_ID, FuiDrawerScroll } from './drawer-parts';

/** Edge that a drawer is attached to, matching `@fluentui/react-components` v9. */
export type FuiDrawerPosition = 'start' | 'end' | 'bottom';

/** Width of a drawer (height for the `bottom` position). */
export type FuiDrawerSize = 'small' | 'medium' | 'large' | 'full';

const BACKDROP_DURATIONS: Record<FuiDrawerSize, string> = {
  small: 'var(--durationGentle)',
  medium: 'var(--durationSlow)',
  large: 'var(--durationSlower)',
  full: 'var(--durationUltraSlow)',
};

/** How {@link FuiDrawer} is displayed. */
export type FuiDrawerType = 'overlay' | 'inline';

/** Mount target for {@link FuiOverlayDrawer} / {@link FuiDrawer}, matching `@fluentui/react-components` v9. */
export type FuiDrawerMountNode =
  | HTMLElement
  | {
      element?: HTMLElement | null;
      className?: string;
    }
  | null;

function resolveMountNode(mountNode: FuiDrawerMountNode | undefined): {
  element: HTMLElement | null;
  className: string | undefined;
} {
  if (!mountNode) {
    return { element: null, className: undefined };
  }
  if ('nodeType' in mountNode) {
    return { element: mountNode, className: undefined };
  }
  return { element: mountNode.element ?? null, className: mountNode.className };
}

/**
 * Content of a drawer, rendered while it is open, or always with `[unmountOnClose]="false"`:
 * `<ng-template fuiDrawerContent>...</ng-template>`.
 */
@Directive({
  selector: 'ng-template[fuiDrawerContent]',
  providers: [
    {
      provide: FUI_MODAL_SURFACE_OWNER,
      useFactory: () => inject(FuiModalBase, { optional: true }),
    },
  ],
})
export class FuiDrawerContent {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);

  /** Accessible name of an overlay drawer without a `<fui-drawer-header-title>`. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
}

/**
 * Fluent 2 OverlayDrawer following `@fluentui/react-components` v9: a drawer on top of the page
 * with the behavior of `FuiDialog`. Open it with `[(open)]` or a `[fuiDialogTrigger]` inside.
 */
@Component({
  selector: 'fui-overlay-drawer',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['../../dialog/src/modal.css', './drawer.css'],
  templateUrl: './overlay-drawer.html',
  providers: [
    FuiDrawerScroll,
    {
      provide: DRAWER_TITLE_ID,
      useFactory: () => {
        const { titleId } = inject(FuiModalBase);
        return () => titleId;
      },
    },
    { provide: FuiModalBase, useExisting: FuiOverlayDrawer },
  ],
})
export class FuiOverlayDrawer extends FuiModalBase {
  private readonly ownContent = contentChild(FuiDrawerContent);

  /** Edge that the drawer is attached to. Defaults to `'start'`. */
  readonly position = input<FuiDrawerPosition>('start');

  /** Size. Defaults to `'small'`. */
  readonly size = input<FuiDrawerSize>('small');

  /**
   * Element (or `{ element, className }` object) that contains the drawer, instead of `<body>`.
   * The drawer and its backdrop cover the closest positioned element, so give it e.g.
   * `position: relative` and `overflow: hidden`.
   */
  readonly mountNode = input<FuiDrawerMountNode | undefined>(undefined);

  /** Content passed on by {@link FuiDrawer}. @internal */
  readonly contentInput = input<FuiDrawerContent | undefined>(undefined, { alias: 'content' });

  /** Like in React v9, also for dialogs inside the drawer. */
  protected override readonly alwaysDims = true;
  protected readonly backdropDuration = computed(() => BACKDROP_DURATIONS[this.size()]);
  protected readonly content = computed(() => this.contentInput() ?? this.ownContent());
  private readonly mountElement = computed(() => resolveMountNode(this.mountNode()).element);
  private readonly mountClassName = computed(() => resolveMountNode(this.mountNode()).className);

  protected override getMountNode(): HTMLElement | null {
    return this.mountElement();
  }

  protected override getMountClassName(): string | undefined {
    return this.mountClassName();
  }
}

/**
 * Fluent 2 InlineDrawer following `@fluentui/react-components` v9: a drawer that takes up space
 * next to the page content. Place it in a flex container with the content.
 */
@Component({
  selector: 'fui-inline-drawer',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './drawer.css',
  templateUrl: './inline-drawer.html',
  providers: [FuiDrawerScroll, { provide: DRAWER_TITLE_ID, useValue: null }],
})
export class FuiInlineDrawer {
  private readonly ownContent = contentChild(FuiDrawerContent);

  /** Whether the drawer is open (two-way bindable). */
  readonly open = model(false);

  /** Edge that the drawer is attached to. Defaults to `'start'`. */
  readonly position = input<FuiDrawerPosition>('start');

  /** Size. Defaults to `'small'`. */
  readonly size = input<FuiDrawerSize>('small');

  /** Shows a line between the drawer and the page content. */
  readonly separator = input(false, { transform: booleanAttribute });

  /**
   * Whether the content is removed from the DOM when it closes. Set it to `false` to keep the state
   * of the content; it is then rendered before it is opened for the first time. Defaults to `true`.
   */
  readonly unmountOnClose = input(true, { transform: booleanAttribute });

  /** Content passed on by {@link FuiDrawer}. @internal */
  readonly contentInput = input<FuiDrawerContent | undefined>(undefined, { alias: 'content' });

  protected readonly content = computed(() => this.contentInput() ?? this.ownContent());
  protected readonly keptMotion = createKeptMotion(this.open, this.unmountOnClose);
}

/**
 * Fluent 2 Drawer following `@fluentui/react-components` v9, which switches between
 * {@link FuiOverlayDrawer} and {@link FuiInlineDrawer}, e.g. depending on the screen width.
 */
@Component({
  selector: 'fui-drawer',
  imports: [FuiInlineDrawer, FuiOverlayDrawer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './drawer.html',
  providers: [
    FuiDrawerScroll,
    {
      provide: DRAWER_TITLE_ID,
      useFactory: () => {
        const drawer = inject(FuiDrawer);
        return computed(() =>
          drawer.type() === 'overlay' ? (drawer.overlayDrawer()?.titleId ?? null) : null,
        );
      },
    },
    {
      provide: FuiModalBase,
      useFactory: () => {
        const drawer = inject(FuiDrawer);
        return {
          alwaysDims: true,
          onTrigger(
            element: HTMLElement,
            action: FuiDialogTriggerAction | undefined,
            event: Event,
            isInsideByDi?: boolean,
          ) {
            drawer.overlayDrawer()?.onTrigger(element, action, event, isInsideByDi);
          },
        } as unknown as FuiModalBase;
      },
    },
  ],
})
export class FuiDrawer {
  protected readonly content = contentChild(FuiDrawerContent);
  /** @internal */
  readonly overlayDrawer = viewChild(FuiOverlayDrawer);

  /** Whether the drawer is open (two-way bindable). */
  readonly open = model(false);

  /** How the drawer is displayed. Defaults to `'overlay'`. */
  readonly type = input<FuiDrawerType>('overlay');

  /** Edge that the drawer is attached to. Defaults to `'start'`. */
  readonly position = input<FuiDrawerPosition>('start');

  /** Size. Defaults to `'small'`. */
  readonly size = input<FuiDrawerSize>('small');

  /** How an overlay drawer blocks the page. Defaults to `'modal'`. */
  readonly modalType = input<FuiModalType>('modal');

  /** Shows a line between an inline drawer and the page content. */
  readonly separator = input(false, { transform: booleanAttribute });

  /**
   * Whether the content is removed from the DOM when it closes. Set it to `false` to keep the state
   * of the content; it is then rendered before it is opened for the first time. Defaults to `true`.
   */
  readonly unmountOnClose = input(true, { transform: booleanAttribute });

  /**
   * Element (or `{ element, className }` object) that contains the overlay drawer, instead of
   * `<body>`. The drawer and its backdrop cover the closest positioned element, so give it e.g.
   * `position: relative` and `overflow: hidden`.
   */
  readonly mountNode = input<FuiDrawerMountNode | undefined>(undefined);

  /**
   * Emits before a trigger, the backdrop or Escape closes an overlay drawer. Call
   * `preventDefault()` to cancel that. Setting `open` does not emit.
   */
  readonly beforeOpenChange = output<FuiDialogOpenChange>();
}
