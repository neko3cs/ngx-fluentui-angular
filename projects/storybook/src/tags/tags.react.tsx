import {
  InteractionTag,
  InteractionTagPrimary,
  InteractionTagSecondary,
  Tag,
  TagGroup,
  type TagProps,
} from '@fluentui/react-components';
import { TAG_APPEARANCES, TAG_SHAPES, TAG_SIZES } from './tags-options';

export type ReactTagsPlaygroundProps = Pick<
  TagProps,
  'appearance' | 'size' | 'shape' | 'dismissible' | 'selected' | 'disabled'
> & {
  label: string;
};

export function ReactTagsPlayground({ label, ...props }: ReactTagsPlaygroundProps) {
  return (
    <TagGroup>
      <Tag {...props}>{label}</Tag>
      <InteractionTag
        appearance={props.appearance}
        size={props.size}
        shape={props.shape}
        selected={props.selected}
        disabled={props.disabled}
      >
        <InteractionTagPrimary hasSecondaryAction={props.dismissible}>
          {label}
        </InteractionTagPrimary>
        {props.dismissible && <InteractionTagSecondary aria-label="Remove" />}
      </InteractionTag>
    </TagGroup>
  );
}

export function ReactTagsMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {TAG_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {TAG_APPEARANCES.map((appearance) =>
          TAG_SHAPES.map((shape) => (
            <tr key={`${appearance} ${shape}`}>
              <th scope="row">
                {appearance} / {shape}
              </th>
              {TAG_SIZES.map((size) => (
                <td key={size}>
                  <TagGroup appearance={appearance} size={size}>
                    <Tag shape={shape} dismissible>
                      Tag
                    </Tag>
                  </TagGroup>
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}
