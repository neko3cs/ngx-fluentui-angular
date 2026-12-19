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
import { FluentScopedStyleRegistry } from './fluent-scoped-style-registry';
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
  ],
  host: {
    class: 'fui-fluent-provider',
    '[attr.dir]': 'dir() ?? null',
    '[attr.data-fui-theme-scope]': 'themeScopeId()',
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

  /** Theme or partial token overrides to apply to this subtree. */
  readonly theme = input<PartialTheme | undefined>(undefined);

  /** Text direction (`ltr` or `rtl`) for this subtree. */
  readonly dir = input<'ltr' | 'rtl' | undefined>(undefined);

  /** Effective theme for this subtree, merging parent/root theme with defined local overrides. */
  readonly resolvedTheme: Signal<Theme> = computed(() => {
    const base = this.parentTheme();
    const override = this.theme();
    return override ? mergeTheme(base, override) : base;
  });

  protected readonly themeScopeId = computed(() => {
    const override = this.theme();
    return override ? getThemeScopeId(override) : null;
  });

  constructor() {
    effect((onCleanup) => {
      const scopeId = this.themeScopeId();
      if (!scopeId) {
        return;
      }

      const override = untracked(() => this.theme());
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
