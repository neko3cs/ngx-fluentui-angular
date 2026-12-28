import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { FuiPresenceStatus } from '@neko3cs/ngx-fluentui-angular/badge';
import {
  FuiPersona,
  type FuiPersonaSize,
  type FuiPersonaTextPosition,
} from '@neko3cs/ngx-fluentui-angular/persona';
import type { PersonaPresenceOption } from './persona-options';

@Component({
  selector: 'sb-persona-playground',
  imports: [FuiPersona],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './persona-playground.html',
})
export class PersonaPlayground {
  readonly name = input('Kevin Sturgis');
  readonly secondaryText = input('Available');
  readonly tertiaryText = input('');
  readonly quaternaryText = input('');
  readonly size = input<FuiPersonaSize>('medium');
  readonly textPosition = input<FuiPersonaTextPosition>('after');
  readonly textAlignment = input<'start' | 'center'>('start');
  readonly presence = input<PersonaPresenceOption>('available');
  readonly outOfOffice = input(false);
  readonly presenceOnly = input(false);

  protected readonly resolvedPresence = computed<FuiPresenceStatus | undefined>(() => {
    const value = this.presence();
    return value === 'none' ? undefined : value;
  });
}
