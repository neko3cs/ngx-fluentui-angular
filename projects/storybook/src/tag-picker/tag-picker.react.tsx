import {
  Tag,
  TagPicker,
  TagPickerControl,
  TagPickerGroup,
  TagPickerInput,
  TagPickerList,
  TagPickerOption,
  type TagPickerProps,
} from '@fluentui/react-components';
import { useState } from 'react';
import { TAG_PICKER_APPEARANCES, TAG_PICKER_OPTIONS, TAG_PICKER_SIZES } from './tag-picker-options';

export type ReactTagPickerPlaygroundProps = Pick<
  TagPickerProps,
  'appearance' | 'size' | 'disabled' | 'noPopover'
>;

export function ReactTagPickerPlayground(props: ReactTagPickerPlaygroundProps) {
  const [selected, setSelected] = useState<string[]>(['Angular']);
  const [query, setQuery] = useState('');
  const options = TAG_PICKER_OPTIONS.filter(
    (opt) => !selected.includes(opt) && opt.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <TagPicker
      {...props}
      selectedOptions={selected}
      onOptionSelect={(_, data) => {
        setSelected(data.selectedOptions);
        setQuery('');
      }}
    >
      <TagPickerControl>
        <TagPickerGroup aria-label="Selected tags">
          {selected.map((opt) => (
            <Tag key={opt} value={opt}>
              {opt}
            </Tag>
          ))}
        </TagPickerGroup>
        <TagPickerInput
          aria-label="Select tags"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Select..."
        />
      </TagPickerControl>
      <TagPickerList>
        {options.map((opt) => (
          <TagPickerOption key={opt} value={opt}>
            {opt}
          </TagPickerOption>
        ))}
      </TagPickerList>
    </TagPicker>
  );
}

export function ReactTagPickerMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {TAG_PICKER_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {TAG_PICKER_APPEARANCES.map((appearance) => (
          <tr key={appearance}>
            <th scope="row">{appearance}</th>
            {TAG_PICKER_SIZES.map((size) => (
              <td key={size}>
                <TagPicker appearance={appearance} size={size} selectedOptions={['Angular']}>
                  <TagPickerControl>
                    <TagPickerGroup aria-label="Selected">
                      <Tag value="Angular">Angular</Tag>
                    </TagPickerGroup>
                    <TagPickerInput aria-label={`${appearance} ${size}`} placeholder="Select..." />
                  </TagPickerControl>
                  <TagPickerList>
                    <TagPickerOption value="Fluent 2">Fluent 2</TagPickerOption>
                  </TagPickerList>
                </TagPicker>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
