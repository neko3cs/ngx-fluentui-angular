import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiPersona } from '@neko3cs/ngx-fluentui-angular/persona';
import { PERSONA_SIZES, PERSONA_TEXT_POSITIONS } from './persona-options';

@Component({
  selector: 'sb-persona-matrix',
  imports: [FuiPersona],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './persona-matrix.html',
})
export class PersonaMatrix {
  protected readonly sizes = PERSONA_SIZES;
  protected readonly textPositions = PERSONA_TEXT_POSITIONS;
}
