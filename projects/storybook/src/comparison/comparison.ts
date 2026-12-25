import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  type Type,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { FluentProvider, webDarkTheme, webLightTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { type ComponentType, createElement } from 'react';
import { type Root, createRoot } from 'react-dom/client';
import { comparisonDir, comparisonTheme } from './comparison-settings';
import { ReactSurface } from './react-surface';

/**
 * Shows the React v9 version next to the Angular version, with the same `args` and with the theme
 * and text direction selected in the Storybook toolbar.
 */
@Component({
  selector: 'sb-comparison',
  imports: [FluentProvider, NgComponentOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './comparison.css',
  templateUrl: './comparison.html',
  host: { class: 'sb-comparison' },
})
export class Comparison {
  /** Receives `args` as props. */
  readonly react = input.required<ComponentType<any>>();

  /**
   * Receives `args` as inputs. It is a component rather than projected content because projected
   * content cannot inject the `FluentProvider` of the frame, which popups need for their theme.
   */
  readonly angular = input.required<Type<unknown>>();

  readonly args = input<Record<string, unknown>>({});

  protected readonly dir = comparisonDir;
  protected readonly theme = computed(() =>
    comparisonTheme() === 'dark' ? webDarkTheme : webLightTheme,
  );

  private readonly reactHost = viewChild.required<ElementRef<HTMLElement>>('reactHost');
  private root: Root | undefined;

  constructor() {
    afterRenderEffect(() => {
      this.root ??= createRoot(this.reactHost().nativeElement);
      this.root.render(
        createElement(ReactSurface, {
          theme: comparisonTheme(),
          dir: comparisonDir(),
          children: createElement(this.react(), this.args()),
        }),
      );
    });
    inject(DestroyRef).onDestroy(() => this.root?.unmount());
  }
}
