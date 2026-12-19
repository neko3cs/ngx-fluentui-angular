import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  type Signal,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import type { PartialTheme } from '@fluentui/tokens';
import { FluentThemeService } from './fluent-theme.service';

/** Provides the resolved theme signal for descendant components within a `FluentProvider` subtree. */
export const FLUENT_SUBTREE_THEME = new InjectionToken<Signal<PartialTheme>>(
  'FLUENT_SUBTREE_THEME',
);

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
    .fui-fluent-provider {
      display: block;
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
  private readonly themeService = inject(FluentThemeService);
  private readonly parentTheme = inject(FLUENT_SUBTREE_THEME, { optional: true, skipSelf: true });

  /** Theme or partial token overrides to apply to this subtree. */
  readonly theme = input<PartialTheme | undefined>(undefined);

  /** Text direction (`ltr` or `rtl`) for this subtree. */
  readonly dir = input<'ltr' | 'rtl' | undefined>(undefined);

  /** Effective theme for this subtree, merging parent/root theme with local overrides. */
  readonly resolvedTheme: Signal<PartialTheme> = computed(() => {
    const base = this.parentTheme ? this.parentTheme() : this.themeService.theme();
    const override = this.theme();
    return override ? { ...base, ...override } : base;
  });

  protected readonly themeScopeId = computed(() => {
    const override = this.theme();
    return override ? this.themeService.registerScopedTheme(override) : null;
  });
}
