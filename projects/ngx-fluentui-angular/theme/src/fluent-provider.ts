import { Directionality, type Direction } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InjectionToken,
  type Signal,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import type { PartialTheme, Theme } from '@fluentui/tokens';
import { FluentDirectionality } from './fluent-directionality';
import { FluentScopedStyleRegistry } from './fluent-scoped-style-registry';
import { FLUENT_ACCUMULATED_THEME_OVERRIDE, FLUENT_THEME_SCOPE } from './fluent-theme-scope';
import { FluentThemeService } from './fluent-theme.service';
import { getThemeScopeId, mergeTheme } from './theme-css-vars';

/**
 * Provides the effective Fluent 2 theme signal for descendant components.
 * Outside any `FluentProvider`, falls back to the root `FluentThemeService.theme` signal.
 */
export const FLUENT_SUBTREE_THEME = new InjectionToken<Signal<Theme>>('FLUENT_SUBTREE_THEME', {
  providedIn: 'root',
  factory: () => inject(FluentThemeService).theme,
});

/**
 * Applies Fluent 2 base typography/surface tokens and optional theme overrides to a DOM subtree.
 * Supports both element (`<fui-fluent-provider>`) and attribute (`<div fuiFluentProvider>`) usage.
 */
@Component({
  selector: 'fui-fluent-provider, [fuiFluentProvider]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: FLUENT_SUBTREE_THEME,
      useFactory: () => inject(FluentProvider).resolvedTheme,
    },
    {
      provide: FLUENT_ACCUMULATED_THEME_OVERRIDE,
      useFactory: () => inject(FluentProvider).accumulatedOverride,
    },
    {
      provide: FLUENT_THEME_SCOPE,
      useFactory: () => inject(FluentProvider).effectiveScopeId,
    },
    {
      provide: Directionality,
      useFactory: () =>
        new FluentDirectionality(
          inject(FluentProvider).dir,
          inject(Directionality, { optional: true, skipSelf: true }),
        ),
    },
  ],
  host: {
    class: 'fui-fluent-provider',
    '[attr.dir]': 'dir() ?? null',
    '[attr.data-fui-theme-scope]': 'ownScopeId()',
  },
  styles: `
    :where(fui-fluent-provider:not([hidden])) {
      display: block;
    }

    .fui-fluent-provider {
      color: var(--colorNeutralForeground1);
      background-color: var(--colorNeutralBackground1);
      font-family: var(--fontFamilyBase);
      font-size: var(--fontSizeBase300);
      font-weight: var(--fontWeightRegular);
      line-height: var(--lineHeightBase300);
      text-align: start;
    }
  `,
  template: `<ng-content />`,
})
export class FluentProvider {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly scopedStyles = inject(FluentScopedStyleRegistry);
  private readonly parentTheme = inject(FLUENT_SUBTREE_THEME, { skipSelf: true });
  private readonly parentOverride = inject(FLUENT_ACCUMULATED_THEME_OVERRIDE, { skipSelf: true });
  private readonly parentScope = inject(FLUENT_THEME_SCOPE, { skipSelf: true });

  /** Theme or partial token overrides to apply to this subtree. */
  readonly theme = input<PartialTheme | undefined>(undefined);

  /** Text direction (`ltr` or `rtl`) for this subtree. */
  readonly dir = input<Direction | undefined>(undefined);

  /** Effective theme for this subtree, merging parent/root theme with defined local overrides. */
  readonly resolvedTheme: Signal<Theme> = computed(() => {
    const base = this.parentTheme();
    const override = this.theme();
    return override ? mergeTheme(base, override) : base;
  });

  /**
   * Overrides declared by this provider merged over those of all enclosing providers.
   * @internal
   */
  readonly accumulatedOverride: Signal<PartialTheme | undefined> = computed(() => {
    const parent = this.parentOverride();
    const own = this.theme();
    if (!own) {
      return parent;
    }
    return parent ? mergeTheme(parent, own) : own;
  });

  /** Scope id rendered on this host; `null` unless this provider declares its own `theme`. */
  protected readonly ownScopeId = computed(() => {
    if (!this.theme()) {
      return null;
    }
    const override = this.accumulatedOverride();
    return override ? getThemeScopeId(override) : null;
  });

  /** Scope id effective for descendants (and overlays): own scope, else the inherited one. */
  readonly effectiveScopeId: Signal<string | null> = computed(
    () => this.ownScopeId() ?? this.parentScope(),
  );

  constructor() {
    effect((onCleanup) => {
      const scopeId = this.ownScopeId();
      if (!scopeId) {
        return;
      }

      const override = untracked(() => this.accumulatedOverride());
      if (!override) {
        return;
      }

      this.scopedStyles.acquire(scopeId, override);
      onCleanup(() => {
        this.scopedStyles.release(scopeId, this.hostElement);
      });
    });
  }
}
