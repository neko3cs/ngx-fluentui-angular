import { Persona, type PersonaProps } from '@fluentui/react-components';
import {
  PERSONA_SIZES,
  PERSONA_TEXT_POSITIONS,
  type PersonaPresenceOption,
} from './persona-options';

export type ReactPersonaPlaygroundProps = Pick<
  PersonaProps,
  'name' | 'size' | 'textPosition' | 'textAlignment' | 'presenceOnly'
> & {
  secondaryText: string;
  tertiaryText: string;
  quaternaryText: string;
  presence: PersonaPresenceOption;
  outOfOffice: boolean;
};

export function ReactPersonaPlayground({
  secondaryText,
  tertiaryText,
  quaternaryText,
  presence,
  outOfOffice,
  ...props
}: ReactPersonaPlaygroundProps) {
  return (
    <Persona
      {...props}
      secondaryText={secondaryText || undefined}
      tertiaryText={tertiaryText || undefined}
      quaternaryText={quaternaryText || undefined}
      presence={presence === 'none' ? undefined : { status: presence, outOfOffice }}
    />
  );
}

export function ReactPersonaMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {PERSONA_TEXT_POSITIONS.map((textPosition) => (
            <th key={textPosition} scope="col">
              {textPosition}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {PERSONA_SIZES.map((size) => (
          <tr key={size}>
            <th scope="row">{size}</th>
            {PERSONA_TEXT_POSITIONS.map((textPosition) => (
              <td key={textPosition}>
                <Persona
                  name="Kevin Sturgis"
                  secondaryText="Available"
                  size={size}
                  textPosition={textPosition}
                  presence={{ status: 'available' }}
                />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
