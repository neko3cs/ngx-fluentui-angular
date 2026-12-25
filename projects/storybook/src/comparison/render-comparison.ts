import type { Type } from '@angular/core';
import type { ComponentType } from 'react';
import { Comparison } from './comparison';

/** Story `render` function that shows `react` and `angular` side by side with the args of the story. */
export function renderComparison<TArgs extends object>(versions: {
  react: ComponentType<TArgs>;
  angular: Type<unknown>;
}) {
  return (args: TArgs) => ({
    moduleMetadata: { imports: [Comparison] },
    props: { ...versions, args },
    template: '<sb-comparison [react]="react" [angular]="angular" [args]="args" />',
  });
}
