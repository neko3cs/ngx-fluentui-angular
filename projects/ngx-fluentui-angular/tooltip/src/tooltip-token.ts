import { InjectionToken } from '@angular/core';
import type { FuiTooltip } from './tooltip';

/** Connects the popup to its trigger directive. @internal */
export const FUI_TOOLTIP = new InjectionToken<FuiTooltip>('FUI_TOOLTIP');
