import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { PersonaMatrix } from './persona-matrix';
import {
  PERSONA_PRESENCES,
  PERSONA_SIZES,
  PERSONA_TEXT_ALIGNMENTS,
  PERSONA_TEXT_POSITIONS,
} from './persona-options';
import { PersonaPlayground } from './persona-playground';
import {
  ReactPersonaMatrix,
  ReactPersonaPlayground,
  type ReactPersonaPlaygroundProps,
} from './persona.react';

const meta = preview.type<{ args: ReactPersonaPlaygroundProps }>().meta({
  title: 'Persona',
  render: renderComparison({ react: ReactPersonaPlayground, angular: PersonaPlayground }),
  args: {
    name: 'Kevin Sturgis',
    secondaryText: 'Available',
    tertiaryText: '',
    quaternaryText: '',
    size: 'medium',
    textPosition: 'after',
    textAlignment: 'start',
    presence: 'available',
    outOfOffice: false,
    presenceOnly: false,
  },
  argTypes: {
    name: { control: 'text' },
    secondaryText: { control: 'text' },
    tertiaryText: { control: 'text' },
    quaternaryText: { control: 'text' },
    size: { control: 'select', options: PERSONA_SIZES },
    textPosition: { control: 'inline-radio', options: PERSONA_TEXT_POSITIONS },
    textAlignment: { control: 'inline-radio', options: PERSONA_TEXT_ALIGNMENTS },
    presence: { control: 'select', options: PERSONA_PRESENCES },
    outOfOffice: { control: 'boolean' },
    presenceOnly: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactPersonaMatrix, angular: PersonaMatrix })({}),
});
