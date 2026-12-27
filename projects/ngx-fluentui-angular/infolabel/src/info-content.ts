import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * Rich popover content template for {@link FuiInfoButton} or {@link FuiInfoLabel}:
 * `<ng-template fuiInfoContent>...</ng-template>`.
 */
@Directive({ selector: 'ng-template[fuiInfoContent]' })
export class FuiInfoContent {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
